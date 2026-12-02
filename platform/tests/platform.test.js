/*
 * 平台單元測試（不需要瀏覽器）
 * 執行：node --test platform/tests/
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const ST = require('../js/stats.js');
const CV = require('../js/convert.js');
const AI = require('../js/ai.js');
const { LocalStore } = require('../js/store.js');
const DEMO = require('../js/demo.js');
const META = require('../data/english-topics.json');

const DAY = 86400000;
const NOW = new Date(2026, 11, 2, 20, 0).getTime();   // 2026-12-02 20:00（當地時間）
const at = (daysAgo, h = 10) => { const d = new Date(NOW - daysAgo * DAY); d.setHours(h, 0, 0, 0); return d.getTime(); };
const A = (key, ok, daysAgo, extra = {}) => ({ id: key + '@' + daysAgo + ':' + Math.random(), key, ok, at: at(daysAgo), subject: 'english', chapter: 'g06', topic: 'perf', type: 'mc', q: 'Q ' + key, ...extra });

/* ---------- 統計 ---------- */
test('summary：已掌握、未掌握、正確率', () => {
  const list = [
    A('q1', false, 3), A('q1', true, 1),     // 錯過後答對 → 已掌握
    A('q2', false, 2),                       // 仍答錯 → 未掌握
    A('q3', true, 0),                        // 一次就對 → 不算錯題
  ];
  const s = ST.summary(list, NOW);
  assert.equal(s.total, 4);
  assert.equal(s.correct, 2);
  assert.equal(s.accuracy, 50);
  assert.equal(s.wrongEver, 2);
  assert.equal(s.mastered, 1);
  assert.equal(s.notMastered, 1);
  assert.equal(s.masteryRate, 50);
});

test('summary：答對後又答錯，回到未掌握', () => {
  const s = ST.summary([A('q1', false, 3), A('q1', true, 2), A('q1', false, 1)], NOW);
  assert.equal(s.mastered, 0);
  assert.equal(s.notMastered, 1);
});

test('streak：今天還沒寫不算中斷，中間空一天就斷', () => {
  assert.equal(ST.streak([A('a', true, 1), A('b', true, 2), A('c', true, 3)], NOW), 3);
  assert.equal(ST.streak([A('a', true, 0), A('b', true, 1), A('c', true, 3)], NOW), 2);
  assert.equal(ST.streak([A('a', true, 2)], NOW), 0);
  assert.equal(ST.streak([], NOW), 0);
});

test('daily：每天作答數、答錯數、累計未掌握', () => {
  const d = ST.daily([A('q1', false, 2), A('q2', false, 2), A('q1', true, 0)], 3, NOW);
  assert.deepEqual(d.map((x) => x.total), [2, 0, 1]);
  assert.deepEqual(d.map((x) => x.wrong), [2, 0, 0]);
  assert.deepEqual(d.map((x) => x.open), [2, 2, 1]);
  assert.deepEqual(d.map((x) => x.mastered), [0, 0, 1]);
});

test('byTopic：使用知識點中文名稱，弱點排序會打折樣本少的', () => {
  const list = [
    A('a', false, 1, { topic: 'perf' }),                        // 1 錯 / 1
    ...[1, 2, 3, 4, 5, 6].map((i) => A('p' + i, i > 2, 1, { topic: 'past' })),  // 2 錯 / 6
    ...[1, 2, 3, 4, 5, 6].map((i) => A('f' + i, i > 5, 1, { topic: 'fut' })),   // 5 錯 / 6
  ];
  const rows = ST.byTopic(list, META);
  assert.equal(rows[0].topic, 'fut');
  assert.equal(rows[0].label, '未來式');
  assert.equal(rows[0].chapterLabel, 'G6 動詞的時態');
  assert.equal(rows[0].area, '文法');
  assert.equal(rows[0].errRate, 83.3);
  // perf 錯誤率 100% 但只有 1 題，不應排第一
  assert.notEqual(rows[0].topic, 'perf');
});

test('wrongBook 只列最近一次仍答錯的題目', () => {
  const list = [A('q1', false, 3), A('q1', true, 1), A('q2', false, 2)];
  assert.deepEqual(ST.wrongBook(list).map((a) => a.key), ['q2']);
});

test('wrongByType 用該章的練習類型名稱', () => {
  const r = ST.wrongByType([A('x', false, 1, { chapter: 'g02', type: 'pl' }), A('y', false, 1, { type: 'mc' })], META);
  assert.deepEqual(r.map((x) => x.label).sort(), ['會考選擇題', '複數與序數自測'].sort());
});

/* ---------- 課件紀錄轉換 ---------- */
test('recordsToAttempts：攤平成一題一筆，去掉 HTML', () => {
  const recs = [{ id: 'r1', ch: 'g06', type: 'mix', start: 1, end: 2, items: [
    { key: 'g06:mc:3', t: 'perf', q: '［會考］<b>Q</b>', user: 'a', correct: 'b', ok: false, tip: '看 <span>since</span>', at: 100 },
    { key: 'g06:mc:4', t: 'past', q: 'Q2', user: 'c', correct: 'c', ok: true, at: 200 },
    { broken: true },
  ] }];
  const out = CV.recordsToAttempts(recs, 'english', 'grammar');
  assert.equal(out.length, 2);
  assert.equal(out[0].id, 'english:r1:0');
  assert.equal(out[0].type, 'mc');           // mix 視為選擇題
  assert.equal(out[0].q, '［會考］Q');
  assert.equal(out[0].tip, '看 since');
  assert.equal(out[0].topic, 'perf');
  assert.equal(out[1].ok, true);
});

/* ---------- AI 出題 ---------- */
test('buildPrompt 包含弱點、知識點代碼與輸出格式', () => {
  const weak = ST.weakTopics([A('q1', false, 1), A('q2', false, 1)], META, 5);
  const p = AI.buildPrompt(weak, { count: 8, grade: '國三' });
  assert.match(p, /現在完成式/);
  assert.match(p, /g06:perf/);
  assert.match(p, /共 8 題/);
  assert.match(p, /"items"/);
});

test('parseHomework：接受 ```json 包起來的回覆，略過格式錯誤的題目', () => {
  const reply = '好的，這是作業：\n```json\n' + JSON.stringify({ title: '完成式補強', items: [
    { type: 'mc', topic: 'g06:perf', q: 'I ___ here since 2020.', options: ['live', 'have lived', 'lived', 'am living'], answer: 1, why: 'since → 完成式' },
    { type: 'fill', topic: 'g02:plural', q: 'two ___ (box)', answer: 'boxes', accept: ['Boxes'] },
    { type: 'mc', q: '沒有選項' },
    { type: 'essay', q: '不支援' },
  ] }) + '\n```\n加油！';
  const hw = AI.parseHomework(reply);
  assert.equal(hw.title, '完成式補強');
  assert.equal(hw.items.length, 2);
  assert.equal(hw.skipped.length, 2);
  assert.equal(hw.items[0].chapter, 'g06');
  assert.equal(hw.items[0].topic, 'perf');
  assert.ok(AI.checkFill(hw.items[1], ' Boxes. '));
  assert.ok(!AI.checkFill(hw.items[1], 'boxs'));
});

test('parseHomework：完全不是 JSON 時給中文錯誤訊息', () => {
  assert.throws(() => AI.parseHomework('今天天氣很好'), /找不到 JSON/);
  assert.throws(() => AI.parseHomework('{"items": [ }'), /JSON 格式有誤/);
});

/* ---------- 資料層（本機模式）：權限 ---------- */
function memStorage() { const m = {}; return { getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; }

test('LocalStore：學生看不到另一位學生，管理者看得到全部', async () => {
  const st = new LocalStore(memStorage());
  await st.init();
  await assert.rejects(st.signIn('s1', '9999'), /PIN/);
  await st.signIn('s1', '1111');
  assert.equal(await st.addAttempts('s1', [A('q1', false, 1)]), 1);
  assert.equal(await st.addAttempts('s1', (await st.getAttempts('s1'))), 0);   // 重複不會再加
  await assert.rejects(st.getAttempts('s2'), /沒有權限/);
  await assert.rejects(st.listStudents(), /只有管理者/);
  await st.signOut();
  await st.signIn('admin', '0000');
  assert.equal((await st.getAttempts('s1')).length, 1);
  assert.equal((await st.listStudents()).length, 2);
  await st.updateUser('s1', { name: '小明', pin: '4321' });
  await st.signOut();
  assert.equal((await st.signIn('s1', '4321')).name, '小明');
});

test('LocalStore：作業存取與示範資料清除', async () => {
  const st = new LocalStore(memStorage());
  await st.signIn('admin', '0000');
  const hw = await st.saveHomework('s2', { title: 'T', items: [], createdAt: 1 });
  assert.ok(hw.id);
  assert.equal((await st.getHomework('s2')).length, 1);
  await st.addAttempts('s2', DEMO.generate(META, { seed: 3, now: NOW }));
  assert.ok((await st.getAttempts('s2')).length > 50);
  await st.clearDemo('s2');
  assert.equal((await st.getAttempts('s2')).length, 0);
});

test('知識點對照表涵蓋 25 章', () => {
  assert.equal(Object.keys(META.chapters).length, 25);
  assert.equal(META.chapters.t06.area, '聽力');
  assert.ok(META.courses.grammar.file.endsWith('.html'));
});

test('buildReport：成績摘要含整體成績、弱點代碼與最近錯題', () => {
  const list = [A('q1', false, 1), A('q2', false, 1), A('q3', true, 1), A('q4', true, 1, { topic: 'past' }), A('q5', true, 1, { topic: 'past' }), A('q6', true, 1, { topic: 'past' })];
  const wrongs = list.filter((a) => !a.ok).map((a) => ({ ...a, label: 'G6 現在完成式', user: 'live', correct: 'have lived' }));
  const txt = AI.buildReport(ST.summary(list, NOW), ST.byTopic(list, META), wrongs, { studentName: '奕諠', periodLabel: '近 7 天' });
  assert.match(txt, /奕諠 的英文學習成績（近 7 天）/);
  assert.match(txt, /作答 6 題，正確率 66.7%/);
  assert.match(txt, /\| 現在完成式 \| G6 動詞的時態 \| g06:perf \| 3 \| 2 \| 66.7% \|/);
  assert.match(txt, /表現穩定.*\n過去簡單式/);
  assert.match(txt, /學生答：live／正解：have lived/);
});

test('reviewQueue：答錯隔 1 天到期，到期答對升級，太早答對不算', () => {
  const w = A('q1', false, 10);
  let q = ST.reviewQueue([w], NOW);
  assert.equal(q.length, 1);
  assert.equal(q[0].stage, 0);
  assert.equal(q[0].due, true);
  // 同一天又答對（還沒到期）→ 不升級
  q = ST.reviewQueue([w, { ...A('q1', true, 10), at: w.at + 3600000 }], NOW);
  assert.equal(q[0].stage, 0);
  // 隔天答對 → 第 1 級，下次 3 天後；10-1=9 天前答對，3 天後到期 → 已到期
  q = ST.reviewQueue([w, A('q1', true, 9)], NOW);
  assert.equal(q[0].stage, 1);
  assert.equal(q[0].due, true);
  // 昨天才答錯 → 今天到期；今天答錯 → 明天才到期
  assert.equal(ST.reviewQueue([A('q2', false, 1)], NOW)[0].due, true);
  assert.equal(ST.reviewQueue([A('q3', false, 0)], NOW)[0].due, false);
  // 再答錯 → 回到第 0 級
  q = ST.reviewQueue([w, A('q1', true, 9), A('q1', false, 2)], NOW);
  assert.equal(q[0].stage, 0);
  assert.equal(q[0].wrongs, 2);
  // 從沒答錯的題目不在排程裡
  assert.equal(ST.reviewQueue([A('q4', true, 3)], NOW).length, 0);
});

test('reviewQueue：依 1、3、7、14、30 天連續答對 5 次就畢業', () => {
  const list = [A('q1', false, 60), A('q1', true, 59), A('q1', true, 56), A('q1', true, 49), A('q1', true, 35)];
  assert.equal(ST.reviewQueue(list, NOW)[0].stage, 4);
  assert.equal(ST.reviewQueue(list.concat([A('q1', true, 5)]), NOW).length, 0);
});
