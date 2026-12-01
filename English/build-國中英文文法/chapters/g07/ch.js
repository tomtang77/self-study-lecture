var G07 = (function () {
/* ===== 1. 主動變被動：S 主詞、V 動詞、O 受詞、R 其他、P 新主詞、Sb by 後面（null 表示省略） ===== */
var FL = [
  { S: 'Wang Xin', V: 'wrote', O: 'the song', P: 'The song', be: 'was', pp: 'written', Sb: 'Wang Xin', tz: '過去式', zh: '這首歌是王鑫寫的。' },
  { S: 'The students', V: 'clean', O: 'the classroom', R: 'every day', P: 'The classroom', be: 'is', pp: 'cleaned', Sb: 'the students', tz: '現在式', zh: '教室每天由學生打掃。' },
  { S: 'My grandpa', V: 'planted', O: 'these trees', R: 'ten years ago', P: 'These trees', be: 'were', pp: 'planted', Sb: 'my grandpa', tz: '過去式', zh: '這些樹是爺爺十年前種的。', note: 'these trees 是複數 → were planted' },
  { S: 'We', V: 'will hold', O: 'an English speech contest', R: 'next week', P: 'An English speech contest', be: 'will be', pp: 'held', Sb: null, tz: '未來式', zh: '下週將舉辦英語演講比賽。', note: '誰舉辦不重要 → by us 省略' },
  { S: 'People', V: 'speak', O: 'English', R: 'all over the world', P: 'English', be: 'is', pp: 'spoken', Sb: null, tz: '現在式', zh: '全世界都有人說英語。', note: 'people 指一般人 → by people 省略' },
  { S: 'A mouse', V: 'bit', O: 'Doraemon’s ears', P: 'Doraemon’s ears', be: 'were', pp: 'bitten', Sb: 'a mouse', tz: '過去式', zh: '哆啦A夢的耳朵被老鼠咬了。', note: 'ears 是複數 → were bitten（112 年會考）' },
  { S: 'A truck', V: 'hit', O: 'the little girl', P: 'The little girl', be: 'was', pp: 'hit', Sb: 'a truck', tz: '過去式', zh: '小女孩被卡車撞了。', note: 'hit 三態同形：hit、hit、hit（106 年會考）' },
  { S: 'She', V: 'invited', O: 'me', R: 'to the party', P: 'I', be: 'was', pp: 'invited', Sb: 'her', byEnd: true, tz: '過去式', zh: '我被她邀請去參加派對。', note: '受格 me → 主格 I；主格 she → by her' },
  { S: 'Mom', V: 'is cooking', O: 'dinner', P: 'Dinner', be: 'is being', pp: 'cooked', Sb: 'Mom', tz: '現在進行式', zh: '晚餐正由媽媽在煮。', note: '進行式被動：is being + p.p.' },
  { S: 'Tom', V: 'has finished', O: 'the work', P: 'The work', be: 'has been', pp: 'finished', Sb: 'Tom', tz: '現在完成式', zh: '工作已經由 Tom 完成了。', note: '完成式被動：has been + p.p.' },
  { S: 'We', V: 'must take', O: 'action', R: 'now', P: 'Action', be: 'must be', pp: 'taken', Sb: null, tz: '助動詞 must', zh: '必須立刻採取行動。', note: '助動詞被動：must be + p.p.（107 年會考）' },
  { S: 'They', V: 'built', O: 'this temple', R: 'in 1900', P: 'This temple', be: 'was', pp: 'built', Sb: null, tz: '過去式', zh: '這座廟建於一九零零年。', note: '誰蓋的不重要 → by them 省略' }
];
function flActive(d) { return [d.S, d.V, d.O].concat(d.R ? [d.R] : []).join(' ') + '.'; }
function flPassive(d) {
  return d.P + ' ' + d.be + ' ' + d.pp + (d.Sb && !d.byEnd ? ' by ' + d.Sb : '') + (d.R ? ' ' + d.R : '') + (d.Sb && d.byEnd ? ' by ' + d.Sb : '') + '.';
}
function flKeys(d) {
  var T = function (id, t, c, f, lb) { return { id: id, t: t, c: c, f: !!f, lb: lb || '' }; };
  var S = C.secondary, O = C.warning, V = C.purple, R = C.border, dot = { id: 'pd', t: '.', c: null };
  var r = d.R ? [T('r', d.R, R)] : [];
  var k0 = [T('s', d.S, S, false, '主詞'), T('v', d.V, V, false, '動詞'), T('o', d.O, O, false, '受詞')].concat(r, [dot]);
  var k1 = [T('o', d.P, O, true, '新主詞'), T('s', d.S, S), T('v', d.V, V)].concat(r, [dot]);
  var k2 = [T('o', d.P, O, true), T('s', d.S, S), T('v', d.be + ' ' + d.pp, V, true, 'be + p.p.')].concat(r, [dot]);
  var by = d.Sb ? [T('by', 'by', S, true), T('s', d.Sb, S, false, d.Sb.toLowerCase() !== d.S.toLowerCase() ? '受格' : '')] : [];
  var k3 = [T('o', d.P, O, true), T('v', d.be + ' ' + d.pp, V, true)].concat(d.byEnd ? r.concat(by) : by.concat(r), [dot]);
  return [k0, k1, k2, k3];
}
var FL_STEP = ['主動句', '① 受詞搬到句首，當新的主詞', '② 動詞改成 be + 過去分詞', '③ 原來的主詞放到 by 後面'];
function drawFlip(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), K = flKeys(d), a = clamp((now - stepAt) / 800, 0, 1);
  var ttl = step === 0 ? '主動句（' + d.tz + '）' : step === 2 ? '② 動詞改成 be + 過去分詞（' + d.tz + '）' : step === 3 && !d.Sb ? '③ 誰做的不重要 → by 省略' : FL_STEP[step];
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.08);
  var f = cardFitBox(ctx, K, 28 * k + 6, w * 0.92, h * 0.42, 3.0, w < 560 ? 4 : 2), lh = f * 3.0, cy = h * 0.38;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  var dx = Math.min(w * 0.2, 150), dy = h * 0.67;
  [1, 2, 3].forEach(function (n) {
    var x = w / 2 + (n - 2) * dx, on = step >= n;
    ctx.beginPath(); ctx.arc(x, dy, 11 * k + 5, 0, Math.PI * 2); ctx.fillStyle = on ? C.purple : '#fff'; ctx.fill();
    ctx.strokeStyle = on ? C.purple : C.border; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = font(13 * k + 4, true); ctx.fillStyle = on ? '#fff' : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), x, dy + 1);
    if (n < 3) { ctx.strokeStyle = step > n ? C.purple : C.border; ctx.beginPath(); ctx.moveTo(x + 13 * k + 6, dy); ctx.lineTo(x + dx - 13 * k - 6, dy); ctx.stroke(); }
  });
  if (step === 3 && a > 0.6) {
    var v = clamp((a - 0.6) / 0.4, 0, 1);
    ctx.save(); ctx.globalAlpha = v;
    fitFont(ctx, '主動：' + flActive(d), 16 * k + 4, w * 0.94, false, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('主動：' + flActive(d), w / 2, h * 0.77);
    fitFont(ctx, '被動：' + flPassive(d), 19 * k + 4, w * 0.94, true, true); ctx.fillStyle = C.text;
    ctx.fillText('被動：' + flPassive(d), w / 2, h * 0.85);
    pill(ctx, d.note || '被動 = be + 過去分詞', w / 2, h * 0.94, C.purple, 15 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 2. 先定語態，再定時態 ===== */
var JG = [
  { s: 'If such photos ___ (take) in a fine mist, there seems to be magic in them.', o: ['take', 'took', 'are taken', 'were taken'], a: 2, subj: 'photos', clue: 'seems', v1: '照片「拍」✗ 照片「被拍」✓ → 被動', v2: '主要子句 seems → 現在式', v3: 'photos 複數 → are', cat: 'pres', t: 'pres' },
  { s: 'Last night, Uncle Jason ___ (send) to help an old couple.', o: ['sent', 'sends', 'was sent', 'is sent'], a: 2, subj: 'Jason', clue: 'Last', v1: 'Jason「派」✗ Jason「被派去」✓ → 被動', v2: 'Last night → 過去式', v3: 'Jason 單數 → was', cat: 'past', t: 'past' },
  { s: 'When they ___ (return), Uncle Jason told me they saved a pet.', o: ['returned', 'were returned', 'return', 'are returned'], a: 0, subj: 'they', clue: 'told', v1: '他們「回來」✓ 自己做的 → 主動', v2: '主要子句 told → 過去式', v3: '', cat: 'act', t: 'when' },
  { s: 'Nowadays, tanghulu ___ (enjoy) around the world.', o: ['enjoys', 'enjoyed', 'is enjoyed', 'was enjoyed'], a: 2, subj: 'tanghulu', clue: 'Nowadays', v1: '糖葫蘆「被喜愛」→ 被動', v2: 'Nowadays → 現在式', v3: 'tanghulu 單數 → is', cat: 'pres', t: 'pres' },
  { s: 'English ___ (speak) by many people all over the world.', o: ['speaks', 'spoke', 'is spoken', 'was spoken'], a: 2, subj: 'English', clue: 'by', v1: '英語「被說」，後面還有 by → 被動', v2: '一般的事實 → 現在式', v3: 'English 單數 → is', cat: 'pres', t: 'pres' },
  { s: 'The new library ___ (open) next month.', o: ['opens', 'opened', 'was opened', 'will be opened'], a: 3, subj: 'library', clue: 'next', v1: '圖書館「被開放」→ 被動', v2: 'next month → 未來式', v3: '未來式 → will be', cat: 'fut', t: 'fut' },
  { s: 'A traffic accident ___ (happen) on Zhongshan Road yesterday.', o: ['happened', 'was happened', 'is happened', 'happens'], a: 0, subj: 'accident', clue: 'yesterday', v1: 'happen 是不及物動詞，沒有被動 → 主動', v2: 'yesterday → 過去式', v3: '', cat: 'act', t: 'intrans' },
  { s: 'These photos ___ (take) in Hualien last summer.', o: ['took', 'were taken', 'are taken', 'was taken'], a: 1, subj: 'photos', clue: 'last', v1: '照片「被拍」→ 被動', v2: 'last summer → 過去式', v3: 'photos 複數 → were', cat: 'past', t: 'past' },
  { s: 'The housework in the Wang family ___ (share) between them and their kids.', o: ['shares', 'share', 'is shared', 'are shared'], a: 2, subj: 'housework', clue: '', v1: '家事「被分擔」→ 被動', v2: '一般的習慣 → 現在式', v3: 'housework 不可數 → is', cat: 'pres', t: 'pres' },
  { s: 'Doraemon has hated mice since his ears ___ (bite) by a mouse.', o: ['bit', 'bite', 'were bitten', 'have bitten'], a: 2, subj: 'ears', clue: 'since', v1: '耳朵「被咬」→ 被動', v2: 'since 後面是過去發生的事 → 過去式', v3: 'ears 複數 → were', cat: 'past', t: 'past' },
  { s: 'The little girl ___ (hit) by a truck on her way home yesterday.', o: ['hit', 'hits', 'was hit', 'is hit'], a: 2, subj: 'girl', clue: 'yesterday', v1: '小女孩「被撞」→ 被動', v2: 'yesterday → 過去式', v3: 'girl 單數 → was（hit 三態同形）', cat: 'past', t: 'past' },
  { s: 'My dad ___ (wash) the car every Sunday.', o: ['washes', 'is washed', 'was washed', 'washed'], a: 0, subj: 'dad', clue: 'every', v1: '爸爸「洗車」✓ 自己去做 → 主動', v2: 'every Sunday → 現在式', v3: 'dad 單數 → washes', cat: 'act', t: 'when' },
  { s: 'The cellphones that ___ (make) in that country are good.', o: ['make', 'are making', 'have made', 'are made'], a: 3, subj: 'cellphones', clue: 'are', v1: '手機「被製造」→ 被動', v2: '主要子句 are → 現在式', v3: 'cellphones 複數 → are', cat: 'pres', t: 'pres' },
  { s: 'Some shirts were blown away and ___ (fall) in the pond.', o: ['fell', 'were fallen', 'fallen', 'falls'], a: 0, subj: 'shirts', clue: 'were', v1: 'fall 是不及物動詞，沒有被動 → 主動', v2: '前面 were blown → 過去式', v3: '', cat: 'act', t: 'intrans' },
  { s: 'A big party ___ (hold) at our school next Friday.', o: ['holds', 'held', 'was held', 'will be held'], a: 3, subj: 'party', clue: 'next', v1: '派對「被舉辦」→ 被動', v2: 'next Friday → 未來式', v3: '未來式 → will be', cat: 'fut', t: 'fut' },
  { s: 'Many trees ___ (plant) by the students last spring.', o: ['planted', 'were planted', 'are planted', 'plant'], a: 1, subj: 'trees', clue: 'last', v1: '樹「被種」，後面有 by → 被動', v2: 'last spring → 過去式', v3: 'trees 複數 → were', cat: 'past', t: 'past' }
];
var JG_CAT = { act: { name: '主動', c: 'teal' }, pres: { name: '現在式被動', c: 'secondary' }, past: { name: '過去式被動', c: 'warning' }, fut: { name: '未來式被動', c: 'purple' } };
function jgHint(d) { return /\(([^)]+)\)/.exec(d.s)[1]; }
function jgFull(d) { return d.s.replace(/___ \([^)]+\)/, d.o[d.a]); }
function jgWhy(d) { return [d.v1, d.v2, d.v3].filter(Boolean).join('；'); }
function drawJudge(ctx, w, h, d, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, act = d.cat === 'act', col = act ? C.teal : C.purple, u = shown ? clamp((t - 0.2) / 0.6, 0, 1) : 0;
  fitFont(ctx, '先定語態，再定時態', 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('先定語態，再定時態', w / 2, h * 0.07);
  var sDone = false, cDone = false, toks = [];
  splitWords(d.s).forEach(function (q, i) {
    if (q.punct) { toks.push({ id: 'p' + i, t: q.punct, c: null }); return; }
    if (/^\(.*\)$/.test(q)) return;
    if (q === '___') { toks.push(shown ? { id: 'b', t: d.o[d.a], c: col, f: u > 0.4, lb: act ? '主動' : '被動' } : { id: 'b', t: '? (' + jgHint(d) + ')', c: C.muted, lb: '' }); return; }
    if (shown && !sDone && q === d.subj) { sDone = true; toks.push({ id: 'w' + i, t: q, c: C.secondary, lb: '主詞' }); return; }
    if (shown && !cDone && d.clue && q === d.clue) { cDone = true; toks.push({ id: 'w' + i, t: q, c: C.warning, lb: '時態線索' }); return; }
    toks.push({ id: 'w' + i, t: q, c: C.border });
  });
  var f = cardFitBox(ctx, [toks], 28 * k + 6, w * 0.92, h * (w < 560 ? 0.42 : 0.38), 3.0, w < 560 ? 4 : 2), lh = f * 3.0, cy = h * 0.34;
  drawMorph(ctx, null, toks, 1, w / 2, cy, f, w * 0.92, lh);
  if (!shown) {
    var hs = '把主詞和動詞連起來說一遍：主詞是「去做」，還是「被做」？';
    fitFont(ctx, hs, 15 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(hs, w / 2, h * 0.86);
    return;
  }
  [['① 語態：' + d.v1, col], ['② 時態：' + d.v2, C.warning], d.v3 ? ['③ 單複數：' + d.v3, C.secondary] : null].forEach(function (r, i) {
    if (!r) return;
    var v = clamp((t - 0.8 - i * 0.6) / 0.4, 0, 1);
    if (v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, r[0], w / 2, h * (0.66 + i * 0.11), r[1], 15 * k + 4, 8, w - 8); ctx.restore(); }
  });
}

/* ===== 3. 各種時態的被動 ===== */
var TF = {
  pres: { lab: '現在式', be: ['is', 'are'], tail: 'every day', rule: 'am／is／are + p.p.', zh: '每天都會被打掃' },
  past: { lab: '過去式', be: ['was', 'were'], tail: 'yesterday', rule: 'was／were + p.p.', zh: '昨天被打掃了' },
  fut: { lab: '未來式', be: ['will be', 'will be'], tail: 'tomorrow', rule: 'will be + p.p.', zh: '明天會被打掃' },
  prog: { lab: '現在進行式', be: ['is being', 'are being'], tail: 'now', rule: 'am／is／are being + p.p.', zh: '現在正在被打掃' },
  perf: { lab: '現在完成式', be: ['has already been', 'have already been'], tail: '', rule: 'has／have been + p.p.', zh: '已經被打掃好了' },
  modal: { lab: '助動詞', be: ['must be', 'must be'], tail: 'today', rule: '助動詞 + be + p.p.', zh: '今天一定要被打掃' }
};
var TF_KEYS = ['pres', 'past', 'fut', 'prog', 'perf', 'modal'];
function tfSentence(key, pl) { var T = TF[key]; return (pl ? 'The rooms ' : 'The room ') + T.be[pl ? 1 : 0] + ' cleaned' + (T.tail ? ' ' + T.tail : '') + '.'; }
function tfToks(key, pl) {
  var T = TF[key], out = [{ id: 's', t: pl ? 'The rooms' : 'The room', c: C.secondary, lb: pl ? '複數' : '單數' }, { id: 'be', t: T.be[pl ? 1 : 0], c: C.purple, f: true, lb: 'be 的形式' }, { id: 'pp', t: 'cleaned', c: C.teal, f: true, lb: '過去分詞' }];
  if (T.tail) out.push({ id: 'tl', t: T.tail, c: C.border });
  out.push({ id: 'pd', t: '.', c: null });
  return out;
}
function drawTF(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, T = TF[st.key];
  var ttl = T.lab + '的被動：' + T.rule;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.08);
  var bw = Math.min(w * 0.13, 120), gap = bw * 0.12, x0 = w / 2 - (TF_KEYS.length * bw + (TF_KEYS.length - 1) * gap) / 2, ty = h * 0.22;
  if (w >= 560) TF_KEYS.forEach(function (q, i) {
    var x = x0 + i * (bw + gap), on = q === st.key;
    rr(ctx, x, ty - 16 * k - 6, bw, 32 * k + 12, 10); ctx.fillStyle = on ? C.purple : '#fff'; ctx.fill(); ctx.strokeStyle = on ? C.purple : C.border; ctx.lineWidth = 1.5; ctx.stroke();
    fitFont(ctx, TF[q].lab, 14 * k + 4, bw * 0.9, on); ctx.fillStyle = on ? '#fff' : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(TF[q].lab, x + bw / 2, ty + 1);
  });
  var from = st.prev ? tfToks(st.prev, st.prevPl) : null, to = tfToks(st.key, st.pl);
  var nar = w < 560, f = cardFitBox(ctx, [to], 30 * k + (nar ? 10 : 6), w * 0.92, h * (nar ? 0.46 : 0.36), 3.0, nar ? 3 : 1), lh = f * 3.0;
  drawMorph(ctx, from, to, from ? clamp(t / 0.8, 0, 1) : 1, w / 2, h * (nar ? 0.42 : 0.5), f, w * 0.92, lh);
  var v = clamp((t - 0.8) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    var zh = '房間' + T.zh + '。';
    fitFont(ctx, zh, 17 * k + 4, w * 0.92, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(zh, w / 2, h * 0.76);
    pill(ctx, '時態看 be 的部分；過去分詞 cleaned 永遠不變', w / 2, h * 0.88, C.purple, 15 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 4. 題庫 ===== */
var TOPICS = {
  when: { name: '主動還是被動' }, flip: { name: '主動變被動' }, pres: { name: '現在式被動' }, past: { name: '過去式被動' }, fut: { name: '未來式被動' },
  perf: { name: '進行式與完成式被動' }, modal: { name: '助動詞被動' }, nonfin: { name: 'to be／being + p.p.' }, intrans: { name: '不及物動詞' }, special: { name: '特殊說法' }
};
var TOPIC_KEYS = ['when', 'flip', 'pres', 'past', 'fut', 'perf', 'modal', 'nonfin', 'intrans', 'special'];
var MC = [
  { src: '113 年會考', q: 'The housework in Mr. and Mrs. Wang’s family ___ between them and their kids. Everyone’s got their own job to do.', o: ['is shared', 'are shared', 'shares', 'share'], a: 0, t: 'pres', why: '家事是「被分擔」的，要用被動；主詞 housework 是不可數名詞，視為單數，用 is shared。' },
  { src: '112 年會考', q: 'Doraemon, a blue Japanese robot cat, has hated mice since his ears ___ by a mouse.', o: ['bit', 'bite', 'were bitten', 'have bitten'], a: 2, t: 'past', why: '耳朵是「被老鼠咬」，用被動 be + 過去分詞；since 後面是過去發生的事，用過去式 were bitten，by a mouse 帶出動作者。' },
  { src: '111 年會考', q: 'The police haven’t found the little girl who ___ at a supermarket. They’ll keep doing all they can to find her.', o: ['took away', 'taken away', 'has taken away', 'was taken away'], a: 3, t: 'past', why: '小女孩是「被帶走」的，關係子句要用被動；事情已經發生、主詞單數，用 was taken away。' },
  { src: '109 年會考', q: 'Alison doesn’t like ___ what to do. She only does things she wants to do.', o: ['told', 'to tell', 'be told', 'to be told'], a: 3, t: 'nonfin', why: 'Alison 不喜歡「被告知」該做什麼；like 後面接不定詞，被動要用 to be + 過去分詞。' },
  { src: '107 年會考', q: 'Many famous people visit this restaurant. Popular singers like A-mei and Jay Chou ___ here with their friends.', o: ['to be often seen', 'often seen', 'are often seen', 'and are often seen'], a: 2, t: 'pres', why: '歌手是「被看到」的，句子缺動詞，要用被動 are seen；頻率副詞 often 放在 be 動詞後面。' },
  { src: '106 年會考', q: 'The little girl was ___ by a truck on her way home and was badly hurt.', o: ['hit', 'led', 'lost', 'paid'], a: 0, t: 'past', why: '小女孩「被卡車撞到」而受重傷；was + 過去分詞 + by 是過去式被動，hit 三態同形。' },
  { src: '105 年會考', q: 'My dog Jimmy loves ___ with a comb. Every time I comb his hair, he will close his eyes and fall asleep.', o: ['to brush', 'brushing', 'to be brushing', 'being brushed'], a: 3, t: 'nonfin', why: '狗是「被梳毛」的一方；love 後面接動名詞，被動形式是 being + 過去分詞。' },
  { src: '104 年會考', q: 'B&J Café ___ known as the tallest building in town. However, O&G Restaurant became the tallest building in 2010.', o: ['has been', 'had been', 'is', 'would be'], a: 1, t: 'perf', why: '在 2010 年（過去）之前，B&J Café「一直被稱為」最高的建築；比過去更早的狀態，用過去完成式被動 had been known as。' },
  { src: '110 年會考補考', q: 'The cellphones that ___ in that country are good but expensive.', o: ['make', 'are making', 'have made', 'are made'], a: 3, t: 'pres', why: '手機是「被製造」的，關係子句要用被動 are made（in 某國）。' },
  { src: '111 年會考補考', q: 'Nothing ___ in the fridge! Where have all the food and drinks gone?', o: ['is left', 'is leaving', 'has left', 'to leave'], a: 0, t: 'pres', why: '冰箱裡什麼都沒「被留下」，用被動 is left（剩下）；Nothing 視為單數。' },
  { src: '107 年會考', q: 'The factory has been throwing trash into the river for years. Now ___ must be taken to stop this.', o: ['action', 'chances', 'exercise', 'notes'], a: 0, t: 'modal', why: '「採取行動」是 take action，改成被動就是 action must be taken（助動詞 + be + 過去分詞）。' },
  { src: '114 年會考', q: 'It was very windy this morning. Some of the shirts on the balcony were blown away ___ in the pond.', o: ['fell', 'and fell', 'fallen', 'and fallen'], a: 1, t: 'intrans', why: '兩個動作要用 and 連接；fall 是不及物動詞，不能用被動，所以不能說 were … fallen，要用主動過去式 and fell。' },
  { src: '自編', q: 'English ___ by many people all over the world.', o: ['speaks', 'spoke', 'is spoken', 'was spoken'], a: 2, t: 'pres', why: '英語是「被說」的，用被動；說的是現在的一般情況，用現在式 is spoken。' },
  { src: '自編', q: 'The new library ___ next month. We can borrow books there then.', o: ['opens', 'opened', 'was opened', 'will be opened'], a: 3, t: 'fut', why: '圖書館「被開放」；next month 是未來 → will be + 過去分詞。' },
  { src: '自編', q: 'A traffic accident ___ on Zhongshan Road yesterday.', o: ['happened', 'was happened', 'is happened', 'happens'], a: 0, t: 'intrans', why: 'happen 是不及物動詞，沒有被動；yesterday 是過去 → happened。' },
  { src: '自編', q: '—Where ___ these photos ___? —In Yunnan, last summer.', o: ['did; take', 'were; taken', 'are; taken', 'was; taken'], a: 1, t: 'past', why: '照片是「被拍」的，用被動；last summer 是過去；photos 複數 → were … taken。' },
  { src: '自編', q: 'The bridge ___ now. You can’t walk on it.', o: ['is building', 'is being built', 'was built', 'builds'], a: 1, t: 'perf', why: '橋「正在被蓋」，進行式被動 is being + 過去分詞。' },
  { src: '自編', q: 'Don’t worry. The work ___ already ___.', o: ['has; finished', 'has; been finished', 'is; finishing', 'was; finish'], a: 1, t: 'perf', why: '工作「已經被完成」，完成式被動 has been + 過去分詞。' },
  { src: '自編', q: 'Your homework must ___ today.', o: ['finish', 'finished', 'be finished', 'be finishing'], a: 2, t: 'modal', why: '作業是「被完成」的；助動詞後面接 be + 過去分詞。' },
  { src: '自編', q: 'This kind of paper ___ wood.', o: ['is made of', 'is made from', 'makes of', 'made from'], a: 1, t: 'special', why: '紙是木頭做的，但看不出原料（材料起了變化）→ be made from。' },
  { src: '自編', q: 'The table ___ wood.', o: ['is made of', 'is made from', 'is made in', 'makes'], a: 0, t: 'special', why: '桌子看得出是木頭做的 → be made of；be made in 後面接地點。' },
  { src: '自編', q: 'The boy was made ___ the room again.', o: ['clean', 'to clean', 'cleaning', 'cleaned'], a: 1, t: 'special', why: '主動 make sb. do，改成被動要補回 to：be made to do。' },
  { src: '自編', q: 'Taipei 101 ___ as one of the tallest buildings in the world.', o: ['knows', 'is known', 'knew', 'is knowing'], a: 1, t: 'special', why: 'be known as 以…聞名、被稱為。' },
  { src: '自編', q: 'The letter ___ by Amy last week.', o: ['wrote', 'writes', 'was written', 'is written'], a: 2, t: 'past', why: '信是「被寫」的，last week 是過去 → was written。' },
  { src: '自編', q: 'The meeting will ___ next Monday.', o: ['hold', 'be held', 'held', 'holding'], a: 1, t: 'fut', why: '會議「被舉行」；will 後面接 be + 過去分詞 → will be held。' }
];
var FILL = [
  { src: '改編', q: 'If such photos ___ (take) in a fine mist, there seems to be magic in them.', a: ['are taken'], t: 'pres', why: '照片被拍 → 被動；主要子句 seems 是現在式；photos 複數 → are taken。' },
  { src: '改編', q: 'Last night, an old couple found a snake in their house, and Uncle Jason ___ (send) to offer help.', a: ['was sent'], t: 'past', why: 'Jason 是被派去的 → 被動；Last night → 過去；單數 → was sent。' },
  { src: '改編', q: 'When they ___ (return), Uncle Jason told me they saved a family’s pet.', a: ['returned'], t: 'when', why: '他們自己回來 → 主動；主要子句 told 是過去式 → returned。' },
  { src: '改編', q: 'Nowadays, tanghulu ___ (enjoy) not only in China but also around the world.', a: ['is enjoyed'], t: 'pres', why: '糖葫蘆被喜愛 → 被動；Nowadays → 現在式；單數 → is enjoyed。' },
  { src: '自編', q: 'The classroom ___ (clean) by the students every day.', a: ['is cleaned'], t: 'flip', why: '教室被打掃；every day → 現在式；classroom 單數 → is cleaned。' },
  { src: '自編', q: 'These trees ___ (plant) by my grandpa ten years ago.', a: ['were planted'], t: 'flip', why: 'ten years ago → 過去式；trees 複數 → were planted。' },
  { src: '自編', q: 'An English speech contest ___ (hold) next week.', a: ['will be held'], t: 'fut', why: 'next week → 未來式被動 will be held（hold 的過去分詞是 held）。' },
  { src: '自編', q: 'The song ___ (write) by Wang Xin many years ago.', a: ['was written'], t: 'past', why: 'many years ago → 過去式；write 的過去分詞是 written。' },
  { src: '自編', q: 'A traffic accident ___ (happen) on Zhongshan Road yesterday.', a: ['happened'], t: 'intrans', why: 'happen 不及物，沒有被動 → happened。' },
  { src: '自編', q: 'You can’t use the road now. It ___ (repair) at the moment.', a: ['is being repaired'], t: 'perf', why: 'at the moment → 現在進行式被動 is being repaired。' },
  { src: '自編', q: 'The work must ___ (finish) today.', a: ['be finished'], t: 'modal', why: '助動詞 must 後面接 be + 過去分詞。' },
  { src: '自編', q: 'The cake has already ___ (eat) by the kids.', a: ['been eaten'], t: 'perf', why: '完成式被動 has been + 過去分詞；eat 的過去分詞是 eaten。' },
  { src: '自編', q: 'Alison doesn’t like ___ (tell) what to do.', a: ['to be told'], t: 'nonfin', why: 'like + to V；「被告知」→ to be told。' },
  { src: '自編', q: 'My dog loves ___ (brush) with a comb.', a: ['being brushed'], t: 'nonfin', why: 'love + V-ing；「被梳毛」→ being brushed。' },
  { src: '自編', q: 'Chinese ___ (speak) by many people around the world.', a: ['is spoken'], t: 'pres', why: '中文被說 → 被動；一般的事實 → 現在式 is spoken。' },
  { src: '自編', q: 'The window ___ (break) by Tom yesterday.', a: ['was broken'], t: 'past', why: 'yesterday → 過去式；break 的過去分詞是 broken。' }
];
var CLOZE = {
  title: '短文填空：學校運動會',
  direction: '用括號內動詞的正確形式填空。先問「主詞是去做，還是被做」決定語態，再看時間線索決定時態，最後讓 be 和主詞的單複數一致。',
  parts: ['Our school sports day ', 0, ' every year in October. This year, it ', 1, ' last Friday. Before the big day, the playground ', 2,
    ' by the students, and many flags ', 3, ' up. On that day, the first race ', 4, ' at nine. Ben ', 5, ' in the race, but he ', 6,
    ' it anyway. Everyone cheered for him. At the end of the day, the prizes ', 7, ' to the winners by our principal. Next year, the sports day ', 8, ' in a new stadium.'],
  blanks: [
    { v: 'hold', a: ['is held'], t: 'pres', why: '運動會「被舉辦」；every year → 現在式；單數 → is held。' },
    { v: 'hold', a: ['was held'], t: 'past', why: 'last Friday → 過去式被動 was held。' },
    { v: 'clean', a: ['was cleaned'], t: 'past', why: '操場被打掃（by the students）；過去式、單數 → was cleaned。' },
    { v: 'put', a: ['were put'], t: 'past', why: '旗子被掛起來；flags 複數 → were put（put 三態同形）。' },
    { v: 'start', a: ['started'], t: 'when', why: '比賽「開始」，主詞自己開始 → 主動過去式 started。' },
    { v: 'hurt', a: ['was hurt'], t: 'past', why: 'Ben 在比賽中「受傷」（被弄傷）→ was hurt（hurt 三態同形）。' },
    { v: 'finish', a: ['finished'], t: 'when', why: 'Ben 自己跑完 → 主動 finished。' },
    { v: 'give', a: ['were given'], t: 'past', why: '獎品被頒發；prizes 複數 → were given。' },
    { v: 'hold', a: ['will be held'], t: 'fut', why: 'Next year → 未來式被動 will be held。' }
  ],
  note: '被動的空要寫兩個部分：be 的正確形式 + 過去分詞（is held、were given）。只寫 held、given 不得分。'
};

/* ===== 5. 講師場景 ===== */
var PANELS = {
  when: { title: '主動還是被動？', cols: [
    { h: '主動：主詞「去做」', c: 'teal', rows: [['✍️', 'Wang Xin wrote the song.', 'ok', '王鑫寫歌'], ['🏠', 'They returned home.', 'ok', '他們回家']] },
    { h: '被動：主詞「被做」', c: 'purple', rows: [['🎵', 'The song was written by Wang Xin.', 'ok', '歌被寫'], ['📷', 'The photos are taken.', 'ok', '照片被拍']] }] },
  formula: { title: '被動 = be + 過去分詞', cols: [
    { h: '時態看 be', c: 'purple', rows: [['🔵', '現在：am／is／are + p.p.', ''], ['🟠', '過去：was／were + p.p.', ''], ['🟣', '未來：will be + p.p.', '']] },
    { h: '例句', c: 'success', rows: [['🧹', 'The room is cleaned every day.', 'ok'], ['🎵', 'The song was written in 2019.', 'ok'], ['🏆', 'The match will be held next Friday.', 'ok']] }] },
  pp: { title: '常考的過去分詞', cols: [
    { h: '規則：加 ed', c: 'secondary', rows: [['🧹', 'clean → cleaned', ''], ['🌱', 'plant → planted', ''], ['🔑', 'open → opened', '']] },
    { h: '不規則：要背', c: 'warning', rows: [['📷', 'take → taken', ''], ['✍️', 'write → written', ''], ['🗣', 'speak → spoken', ''], ['📮', 'send → sent', ''], ['🏟', 'hold → held', '']] },
    { h: '三態同形', c: 'teal', rows: [['🚚', 'hit → hit', ''], ['🤕', 'hurt → hurt', ''], ['📌', 'put → put', '']] }] },
  neg: { title: '被動的否定句與疑問句', stack: true, cols: [
    { h: '否定：be 後面加 not', c: 'primary', rows: [['🚫', 'The song was not written in 2020.', 'ok']] },
    { h: '是非問句：be 搬到主詞前', c: 'secondary', rows: [['❓', 'Was the song written by Wang Xin?', 'ok']] },
    { h: '疑問詞問句：疑問詞 + be + 主詞 + p.p.', c: 'teal', rows: [['📍', 'Where were these photos taken?', 'ok']] }] },
  tenses: { title: '更多時態的被動', cols: [
    { h: '公式', c: 'purple', rows: [['⏳', '進行式：is being + p.p.', ''], ['✅', '完成式：has been + p.p.', ''], ['🔧', '助動詞：must be + p.p.', '']] },
    { h: '例句', c: 'success', rows: [['🌉', 'The bridge is being built.', 'ok'], ['📝', 'The work has been finished.', 'ok'], ['⚠️', 'Action must be taken.', 'ok']] }] },
  nonfin: { title: '不定詞和動名詞的被動', cols: [
    { h: 'to be + p.p.', c: 'secondary', rows: [['🙅', 'Alison doesn’t like to be told what to do.', 'ok', '109 年會考']] },
    { h: 'being + p.p.', c: 'warning', rows: [['🐶', 'My dog loves being brushed.', 'ok', '105 年會考']] }] },
  intrans: { title: '不及物動詞沒有被動', cols: [
    { h: '這些字不能被動', c: 'primary', rows: [['💥', 'happen 發生', ''], ['🎉', 'take place 舉行', ''], ['🍂', 'fall 掉落', ''], ['👀', 'appear 出現', ''], ['🚉', 'arrive 到達', '']] },
    { h: '例句', c: 'success', rows: [['', 'The accident was happened.', 'ng'], ['🚗', 'The accident happened.', 'ok'], ['👕', '… and fell in the pond.', 'ok', '114 年會考']] }] },
  special: { title: '特殊的被動說法', cols: [
    { h: '固定說法', c: 'secondary', rows: [['🪵', 'be made of 看得出材料', ''], ['📄', 'be made from 看不出材料', ''], ['🏭', 'be made in 在某地製造', ''], ['🏙', 'be known as 被稱為', '']] },
    { h: '被動要補 to', c: 'warning', rows: [['🧹', 'He was made to clean the room.', 'ok', 'make sb. do'], ['👀', 'He was seen to go out.', 'ok', 'see sb. do']] }] },
  sum: { title: '總整理：被動語態', cols: [
    { h: '判斷', c: 'teal', rows: [['🗣', '主詞＋動詞說一遍', ''], ['➡️', '去做 → 主動', ''], ['⬅️', '被做 → 被動', ''], ['🚫', 'happen、fall 沒有被動', '']] },
    { h: '結構', c: 'purple', rows: [['🔵', 'am／is／are + p.p.', ''], ['🟠', 'was／were + p.p.', ''], ['🟣', 'will be + p.p.', ''], ['🔧', 'must be + p.p.', '']] },
    { h: '變被動', c: 'warning', rows: [['①', '受詞搬到句首', ''], ['②', 'be + p.p.，時態不變', ''], ['③', 'by + 受格，或省略', '']] }] }
};
function flipAuto(startAt, now) { var n = Math.floor((now - startAt - 800) / 1800) + 1; return clamp(n, 0, 3); }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'flip') { var st = flipAuto(startAt, now); drawFlip(ctx, w, h, FL[s.i], st, startAt + 800 + (st - 1) * 1800, now); }
  else if (s.type === 'judge') { var sh = now - startAt > 1800; drawJudge(ctx, w, h, JG[s.i], sh ? startAt + 1800 : startAt, now, sh); }
  else if (s.type === 'tf') drawTF(ctx, w, h, { key: s.key, pl: !!s.pl }, startAt, now);
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：主動變被動 ===== */
var fl = { i: 0, step: 0, stepAt: 0, auto: true };
function flRender() {
  var el = $('flSel');
  if (!el.options.length) el.innerHTML = FL.map(function (d, i) { return '<option value="' + i + '">' + esc(d.tz + '｜' + flActive(d)) + '</option>'; }).join('');
  el.value = String(fl.i);
  var d = FL[fl.i];
  $('flNote').innerHTML = '主動：' + sayBtn(enKey(flActive(d))) + '<span class="en">' + esc(flActive(d)) + '</span><br>被動：' + sayBtn(enKey(flPassive(d))) + '<b class="en">' + esc(flPassive(d)) + '</b>　' + esc(d.zh);
  $('flStepBtn').disabled = fl.step >= 3;
}
function flPick(v) { fl.i = +v; fl.step = 0; fl.stepAt = performance.now(); fl.auto = true; flRender(); }
function flStep() { if (fl.step < 3) { fl.step++; fl.stepAt = performance.now(); fl.auto = false; flRender(); } }
function flReplay() { fl.step = 0; fl.stepAt = performance.now(); fl.auto = true; flRender(); }
function flTick(now) { if (fl.auto && fl.step < 3 && now - fl.stepAt > (fl.step === 0 ? 1200 : 1900)) { fl.step++; fl.stepAt = now; flRender(); } }
var fq = { round: [], i: 0, score: 0, checked: false, rec: null, retry: false, done: false };
function fqStart(items) {
  fq.retry = !!items;
  fq.round = items ? items.map(function (d) { return d.i; }).slice(0, 8) : shuffle(FL.map(function (d, i) { return i; })).slice(0, 8);
  fq.i = 0; fq.score = 0; fq.done = false;
  fq.rec = newRec('flip', fq.round.length, fq.retry);
  $('fqTitle').textContent = fq.retry ? '🔁 錯題重練：主動改被動（' + fq.round.length + ' 題）' : '✍️ 改寫：把主動句改成被動句（每輪 8 題）';
  fqLoad();
}
function fqBlank(d) { return flPassive(d).replace(d.be + ' ' + d.pp, '___'); }
function fqLoad() {
  var d = FL[fq.round[fq.i]];
  $('fqQ').innerHTML = '<span class="en">' + esc(flActive(d)) + '</span><br>→ <span class="en">' + esc(fqBlank(d)).replace('___', '<b style="color:' + C.purple + '">________</b>') + '</span>';
  var inp = $('fqInput'); inp.value = ''; inp.className = 'fill'; inp.disabled = false;
  $('fqFb').innerHTML = ''; $('fqCheckBtn').disabled = false; $('fqNextBtn').disabled = true;
  $('fqNextBtn').textContent = fq.i === fq.round.length - 1 ? '完成這一輪 🏁' : '下一題 ➡';
  fq.checked = false;
  $('fqScore').textContent = '⭐ ' + fq.score + ' / ' + fq.i + '　第 ' + (fq.i + 1) + ' / ' + fq.round.length + ' 題';
}
function fqCheck() {
  if (fq.checked || fq.done) return;
  var idx = fq.round[fq.i], d = FL[idx], inp = $('fqInput'), user = normAns(inp.value);
  if (!user) { $('fqFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  var ok = user === normAns(d.be + ' ' + d.pp);
  fq.checked = true; if (ok) fq.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.disabled = true;
  logItem(fq.rec, { key: CUR.id + ':flip:' + idx, pool: 'flip', data: { i: idx }, t: 'flip', q: flActive(d) + ' → ' + fqBlank(d), user: inp.value.trim(), correct: d.be + ' ' + d.pp, ok: ok,
    tip: d.tz + '的被動：' + d.be + ' + ' + d.pp + (d.note ? '；' + d.note : '') });
  $('fqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確答案是 <span class="en">' + esc(d.be + ' ' + d.pp) + '</span>。</span> ') + esc(d.tz + '，' + (d.note || '主詞 ' + d.P + ' → ' + d.be)) + '（上方動畫示範三個步驟）';
  fl.i = idx; flReplay();
  $('fqCheckBtn').disabled = true; $('fqNextBtn').disabled = false;
  $('fqScore').textContent = '⭐ ' + fq.score + ' / ' + (fq.i + 1) + '　第 ' + (fq.i + 1) + ' / ' + fq.round.length + ' 題';
}
function fqNext() {
  if (!fq.checked) return;
  if (fq.i < fq.round.length - 1) { fq.i++; fqLoad(); $('fqInput').focus(); return; }
  fq.done = true;
  var pct = Math.round(fq.score / fq.round.length * 100);
  $('fqQ').innerHTML = '<div class="final">🏁 這一輪完成：' + fq.score + ' / ' + fq.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>';
  $('fqFb').innerHTML = '<div class="controls"><button class="btn green" onclick="G07.fqStart()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  $('fqInput').disabled = true; $('fqCheckBtn').disabled = true; $('fqNextBtn').disabled = true;
}
var PP_ROWS = [
  ['規則', '加 ed', 'clean, cleaned, cleaned / plant, planted, planted'],
  ['不規則', '過去分詞和過去式不一樣', 'take, took, taken / write, wrote, written / speak, spoke, spoken / bite, bit, bitten / break, broke, broken / eat, ate, eaten'],
  ['不規則', '過去分詞和過去式一樣', 'send, sent, sent / hold, held, held / build, built, built / make, made, made / tell, told, told'],
  ['三態同形', '三個都一樣', 'hit, hit, hit / hurt, hurt, hurt / put, put, put']
];
function rowsHtml(R) {
  return R.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>'; }).join('');
}
function ppTable() { $('ppTable').innerHTML = '<tr><th>類型</th><th>說明</th><th>原形、過去式、過去分詞（點 🔊 聽）</th></tr>' + rowsHtml(PP_ROWS); }

/* ===== 7. 分頁：先定語態，再定時態 ===== */
var jq = { round: [], i: 0, score: 0, ans: null, at: 0, rec: null, retry: false, over: false };
function jqStart(items) {
  jq.retry = !!items;
  jq.round = items ? items.map(function (d) { return d.i; }).slice(0, 10) : shuffle(JG.map(function (d, i) { return i; })).slice(0, 10);
  jq.i = 0; jq.score = 0; jq.over = false;
  jq.rec = newRec('judge', jq.round.length, jq.retry);
  $('jqTitle').textContent = jq.retry ? '🔁 錯題重練：主動還是被動（' + jq.round.length + ' 題）' : '⚖️ 挑戰：先定語態，再定時態（每輪 10 題）';
  jqLoad();
}
function jqLoad() {
  jq.ans = null; jq.at = performance.now();
  var d = JG[jq.round[jq.i]];
  $('jqQ').innerHTML = '<span class="en">' + esc(d.s).replace('___', '<b style="color:' + C.secondary + '">_____</b>') + '</span>';
  $('jqOpts').innerHTML = d.o.map(function (o, j) { return '<button class="opt en" onclick="G07.jqAnswer(' + j + ', this)">' + esc(o) + '</button>'; }).join('');
  $('jqFb').innerHTML = ''; $('jqNextBtn').disabled = true; $('jqNextBtn').style.display = '';
  $('jqNextBtn').textContent = jq.i === jq.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('jqScore').textContent = '⭐ ' + jq.score + ' / ' + jq.i + '　第 ' + (jq.i + 1) + ' / ' + jq.round.length + ' 題';
}
function jqAnswer(j, btn) {
  if (jq.ans != null || jq.over) return;
  var idx = jq.round[jq.i], d = JG[idx], ok = j === d.a;
  jq.ans = j; jq.at = performance.now(); if (ok) jq.score++;
  $('jqOpts').querySelectorAll('.opt').forEach(function (b, q) { b.disabled = true; if (q === d.a) b.classList.add('right'); });
  if (!ok && btn) btn.classList.add('wrong');
  logItem(jq.rec, { key: CUR.id + ':judge:' + idx, pool: 'judge', data: { i: idx }, cat: 'jg:' + d.cat, t: d.t, q: d.s, user: d.o[j], correct: d.o[d.a], ok: ok, tip: jgWhy(d) });
  $('jqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(d.o[d.a]) + '</span>。</span> ') + sayBtn(enKey(jgFull(d))) + esc(jgWhy(d)) + '。';
  $('jqNextBtn').disabled = false;
  $('jqScore').textContent = '⭐ ' + jq.score + ' / ' + (jq.i + 1) + '　第 ' + (jq.i + 1) + ' / ' + jq.round.length + ' 題';
}
function jqNext() {
  if (jq.ans == null) return;
  if (jq.i < jq.round.length - 1) { jq.i++; jqLoad(); return; }
  jq.over = true;
  var pct = Math.round(jq.score / jq.round.length * 100);
  $('jqQ').innerHTML = ''; $('jqOpts').innerHTML = ''; $('jqNextBtn').style.display = 'none';
  $('jqFb').innerHTML = '<div class="final">🏁 完成：' + jq.score + ' / ' + jq.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G07.jqStart()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
}
var TRAP_ROWS = [
  ['be 跟主詞一致', 'photos 複數 → are；housework 不可數 → is', 'The photos are taken in Hualien. / The housework is shared by everyone.'],
  ['別漏了 be', '被動 = be + 過去分詞，兩個部分都要有', 'The song was written by Wang Xin.'],
  ['不及物動詞沒有被動', 'happen、take place、fall、appear、arrive', 'A traffic accident happened yesterday. / The shirts were blown away and fell in the pond.'],
  ['不定詞、動名詞的被動', 'to be + p.p.；being + p.p.', 'Alison doesn’t like to be told what to do. / My dog loves being brushed.'],
  ['be made of／from／in', '看得出材料 of；看不出材料 from；在某地 in', 'The table is made of wood. / Paper is made from wood. / These cellphones are made in Taiwan.'],
  ['被動要補 to', 'make sb. do、see sb. do 改被動時補 to', 'The boy was made to clean the room.']
];
function trapTable() { $('trapTable').innerHTML = '<tr><th>易錯點</th><th>說明</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(TRAP_ROWS); }

/* ===== 8. 分頁：各種時態的被動 ===== */
var tf = { key: 'pres', pl: false, prev: null, prevPl: false, changeAt: 0 };
function tfRender() {
  buildChips('tfTense', TF_KEYS.map(function (q) { return { k: q, label: TF[q].lab }; }), tf.key, function (q) { tf.prev = tf.key; tf.prevPl = tf.pl; tf.key = q; tf.changeAt = performance.now(); tfRender(); });
  buildChips('tfNum', [{ k: 0, label: 'The room（單數）' }, { k: 1, label: 'The rooms（複數）' }], tf.pl ? 1 : 0, function (q) { tf.prev = tf.key; tf.prevPl = tf.pl; tf.pl = !!q; tf.changeAt = performance.now(); tfRender(); });
  var s = tfSentence(tf.key, tf.pl);
  $('tfOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br>' + esc('房間' + TF[tf.key].zh + '。') + '　<span style="color:' + C.purple + '">' + esc(TF[tf.key].lab + '：' + TF[tf.key].rule) + '</span>';
}
var NEG_ROWS = [
  ['否定句', 'be 後面加 not', 'The song was not written in 2020. / The room isn’t cleaned every day.'],
  ['是非問句', 'be 搬到主詞前面', 'Was the song written by Wang Xin? / Are these cellphones made in Taiwan?'],
  ['疑問詞問句', '疑問詞 + be + 主詞 + 過去分詞', 'Where were these photos taken? / When was the temple built?'],
  ['助動詞', '助動詞 + be + 過去分詞', 'The work must be finished today. / Action must be taken now.']
];
function negTable() { $('negTable').innerHTML = '<tr><th>句型</th><th>規則</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(NEG_ROWS); }

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  FL.forEach(function (d) { out.push(flActive(d), flPassive(d)); });
  JG.forEach(function (d) { out.push(jgFull(d)); });
  TF_KEYS.forEach(function (q) { out.push(tfSentence(q, false), tfSentence(q, true)); });
  PP_ROWS.concat(TRAP_ROWS, NEG_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g07 = {
  tabs: [{ id: 'flip', label: '🔄 主動變被動' }, { id: 'judge', label: '⚖️ 主動還是被動' }, { id: 'forms', label: '📋 各種時態的被動' }],
  mindmap: {
    title: '被動語態',
    root: { t: '被動＝be＋過去分詞', kids: [
      { t: '⚖️ 主動還是被動', kids: [{ t: '主詞＋動詞說一遍：「被做」就用被動' }, { t: '看到 by＋做動作的人 → 被動' }, { t: '不及物動詞沒有被動', en: 'A traffic accident happened yesterday.' }] },
      { t: '🔄 主動變被動', kids: [{ t: '① 受詞搬到前面當主詞' }, { t: '② 動詞改 be＋p.p.，時態不變', en: 'The song was written by Wang Xin.' }, { t: '③ 原來的主詞改 by＋受格' }, { t: 'by people 可以省略', en: 'English is spoken all over the world.' }] },
      { t: '📋 各種時態的被動', kids: [{ t: '現在：is／are＋p.p.', en: 'The room is cleaned every day.' }, { t: '過去：was／were＋p.p.' }, { t: '未來：will be＋p.p.', en: 'An English speech contest will be held next week.' }, { t: '進行：is being＋p.p.；完成：has been＋p.p.' }, { t: '助動詞：must be＋p.p.' }, { t: 'being＋p.p.', en: 'My dog Jimmy loves being brushed with a comb.' }] },
      { t: '🔁 過去分詞', kids: [{ t: '規則：clean → cleaned' }, { t: 'take → taken；write → written' }, { t: 'send → sent；build → built' }, { t: 'hit、hurt、put 三態同形' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'was happened ✗ → happened' }, { t: 'was made clean ✗ → was made to clean' }, { t: 'made of 看得出材料；made from 看不出' }, { t: '疑問句：Where were these photos taken?' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '被動語態填空', fillTitle: '填空：用括號內動詞的正確形式（被動要寫 be + 過去分詞）', fillHolder: '輸入答案' },
  stat2: {
    title: '⚖️ 主動還是被動挑戰：各類正確率',
    groups: ['act', 'pres', 'past', 'fut'].map(function (c) { return { label: JG_CAT[c].name, cats: ['jg:' + c], color: function () { return C[JG_CAT[c].c]; } }; })
  },
  recTypes: { flip: { label: '✍️ 主動改被動', c: '--success' }, judge: { label: '⚖️ 主動還是被動挑戰', c: '--warning' } },
  pools: [{ id: 'flip', label: '改寫錯題', cls: 'blue' }, { id: 'judge', label: '語態判斷錯題', cls: 'purple' }],
  demoTitle: '🧭 先定語態，再定時態：解題示範',
  demoHint: '💡 解題三步：① 把主詞和動詞連起來說一遍：主詞「去做」用主動，「被做」用被動；② 找時間線索決定時態（時態表現在 be 上）；③ be 要跟主詞的單複數一致。happen、fall 這類不及物動詞沒有被動。',
  prTips: '<b class="ttl">📌 會考被動語態常見考法</b>' +
    '<div>① <span class="hl">主詞是「被做」的就用被動：照片被拍、手機被製造、女孩被帶走</span>；後面有 by 通常是被動。</div>' +
    '<div>② <span class="hlt">be 決定時態和單複數：is／are、was／were、will be；不可數名詞、Nothing 用單數</span>。</div>' +
    '<div>③ <span class="hlg">like to be told、love being brushed；happen、fall 沒有被動</span>。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function (s) { return !s.type || s.type === 'panel' || s.type === 'flip' || s.type === 'judge' || s.type === 'tf'; },
  setup: function () {
    var c = { when: 'teal', flip: 'success', pres: 'secondary', past: 'warning', fut: 'purple', perf: 'pink', modal: 'teal', nonfin: 'secondary', intrans: 'primary', special: 'warning' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    flRender(); fqStart(); ppTable();
    onEnter($('fqInput'), function () { if (fq.checked) fqNext(); else fqCheck(); });
    jqStart(); trapTable();
    tfRender(); negTable();
  },
  onTab: function (id, now) {
    if (id === 'flip') { fl.step = 0; fl.stepAt = now; fl.auto = true; flRender(); }
    if (id === 'judge') jq.at = now;
    if (id === 'forms') { tf.prev = null; tf.changeAt = now; }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'flip') { flTick(now); c = fitCanvas('cvFlip'); if (c) drawFlip(c.ctx, c.w, c.h, FL[fl.i], fl.step, fl.stepAt, now); }
    else if (tab === 'judge') { c = fitCanvas('cvJudge'); if (c && !jq.over) drawJudge(c.ctx, c.w, c.h, JG[jq.round[jq.i]], jq.at, now, jq.ans != null); }
    else if (tab === 'forms') { c = fitCanvas('cvTF'); if (c) drawTF(c.ctx, c.w, c.h, tf, tf.changeAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'flip') { goTab('flip'); fqStart(items); scrollToId('fqCard'); }
    else { goTab('judge'); jqStart(items); }
  }
};
return {
  flPick: flPick, flStep: flStep, flReplay: flReplay, fqStart: fqStart, fqCheck: fqCheck, fqNext: fqNext,
  jqStart: jqStart, jqAnswer: jqAnswer, jqNext: jqNext,
  _: { FL: FL, JG: JG, TF: TF, TF_KEYS: TF_KEYS, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, fl: fl, fq: fq, jq: jq, tf: tf,
    flActive: flActive, flPassive: flPassive, flKeys: flKeys, jgFull: jgFull, jgWhy: jgWhy, tfSentence: tfSentence, tfRender: tfRender, flRender: flRender,
    drawFlip: drawFlip, drawJudge: drawJudge, drawTF: drawTF, allEn: allEn }
};
})();
