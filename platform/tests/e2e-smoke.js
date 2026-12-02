/*
 * 瀏覽器實測（不需要架網站）：用 Playwright 開平台，從硬碟直接供應檔案，
 * 走一遍「管理者載入示範資料 → 學生同步課件紀錄 → AI 作業交卷 → 權限檢查 → 手機版面」。
 *
 * 執行：node platform/tests/e2e-smoke.js
 *   - 需要 Playwright（npm i -D playwright 後 npx playwright install chromium）
 *   - 環境沒網路時，可用 CHARTJS_FILE=/path/to/chart.umd.js 指定本機的 Chart.js
 *   - 截圖存到 SHOT_DIR（預設目前資料夾）
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '../..');
const BASE = 'http://lp.test/';
const SHOTS = process.env.SHOT_DIR || '.';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };

function check(cond, msg) { if (!cond) throw new Error('FAIL: ' + msg); console.log('  ✔ ' + msg); }

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 } });
  // 平台檔案直接從硬碟讀
  await ctx.route(BASE + '**', (route) => {
    const rel = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\//, '') || 'index.html';
    const f = path.join(ROOT, rel);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) return route.fulfill({ status: 404, body: 'not found' });
    // 課件 HTML 很大（60MB），測試只需要確認連結存在，回一個小頁面就好
    if (rel.startsWith('English/')) return route.fulfill({ contentType: 'text/html', body: '<title>course</title>' });
    route.fulfill({ contentType: TYPES[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  if (process.env.CHARTJS_FILE) {
    await ctx.route('https://cdnjs.cloudflare.com/**', (r) => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(process.env.CHARTJS_FILE) }));
  }
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('dialog', (d) => d.accept());

  async function login(id, pin) {
    await page.goto(BASE + 'index.html');
    await page.click(`.who button[data-id="${id}"]`);
    await page.fill('#pin', pin);
    await page.click('#loginBtn');
    await page.waitForSelector('#app:not(.hidden)');
  }
  async function logout() { await page.click('#logoutBtn'); await page.waitForSelector('#login:not(.hidden)'); }

  console.log('1. 管理者登入、載入示範資料');
  await login('admin', '0000');
  check(await page.isVisible('#studentSeg'), '管理者看得到學生切換列');
  await page.goto(BASE + 'index.html#/admin');
  await page.waitForSelector('[data-demo]');
  for (const id of ['s1', 's2']) { await page.click(`[data-demo="${id}"]`); await page.waitForTimeout(300); }
  // 段考日期：替學生 A 設定 10 天後的段考
  const d10 = new Date(Date.now() + 10 * 86400000), iso = d10.getFullYear() + '-' + String(d10.getMonth() + 1).padStart(2, '0') + '-' + String(d10.getDate()).padStart(2, '0');
  await page.fill('[data-nen="s1"]', '第二次段考');
  await page.fill('[data-ned="s1"]', iso);
  await page.click('[data-nes="s1"]');
  await page.waitForTimeout(300);
  check((await page.textContent('#examBox')).includes('第二次段考'), '設定段考日期後側邊欄顯示倒數');
  await page.goto(BASE + 'index.html#/overview');
  await page.click('[data-sub="english"]');
  await page.waitForSelector('#trend');
  await page.waitForTimeout(800);
  const total = await page.textContent('.kpi .v');
  check(parseInt(total, 10) > 50, '學生 A 概覽有示範資料：' + total);
  await page.screenshot({ path: path.join(SHOTS, 'overview-desktop.png'), fullPage: true });
  await page.goto(BASE + 'index.html#/weak');
  await page.waitForSelector('.tbl');
  await page.screenshot({ path: path.join(SHOTS, 'weak.png') });
  // 測試帳號：把學生 B 標成測試帳號，管理者畫面預設藏起來，學生管理頁底部可以打開
  await page.evaluate(() => { const d = JSON.parse(localStorage.getItem('lp-platform-v1')); d.users.find((u) => u.id === 's2').isTest = true; localStorage.setItem('lp-platform-v1', JSON.stringify(d)); });
  await page.goto(BASE + 'index.html#/admin');
  await page.reload();
  await page.waitForSelector('#showTest');
  check(await page.locator('#studentSeg button').count() === 1, '測試帳號不出現在上方切換列');
  check(await page.locator('[data-nen="s2"]').count() === 0 && await page.locator('[data-view="s2"]').count() === 0, '學生管理頁預設不顯示測試帳號');
  await page.check('#showTest');
  await page.waitForSelector('[data-view="s2"]');
  check(await page.locator('#studentSeg button.test').count() === 1, '勾選「顯示測試帳號」後切換列出現（灰色）');
  await page.click('#studentSeg button.test');
  await page.waitForTimeout(300);
  await page.goto(BASE + 'index.html#/admin');
  await page.waitForSelector('#showTest');
  await page.uncheck('#showTest');
  await page.waitForTimeout(300);
  check(await page.getAttribute('#studentSeg button.on', 'data-sid') === 's1' && await page.locator('#studentSeg button').count() === 1, '取消勾選後若正在看測試帳號，自動切回一般學生');
  await logout();

  console.log('2. 學生 A 登入：同步課件紀錄、看不到別人');
  await page.evaluate(() => localStorage.setItem('k12-grammar-records-v1', JSON.stringify([
    { id: 'rec1', ch: 'g06', type: 'mc', start: Date.now() - 5000, end: Date.now(), items: [
      { key: 'g06:mc:1', t: 'perf', q: 'I ___ here since 2020.', user: 'live', correct: 'have lived', ok: false, tip: 'since → 完成式', at: Date.now() - 4000 },
      { key: 'g06:mc:2', t: 'past', q: 'He ___ to school yesterday.', user: 'went', correct: 'went', ok: true, at: Date.now() - 3000 }] }])));
  await login('s1', '1111');
  check(!(await page.isVisible('#studentSeg')), '學生看不到學生切換列');
  check(!(await page.isVisible('[data-nav="admin"]')), '學生看不到學生管理選單');
  check((await page.textContent('#examBox')).includes('第二次段考'), '學生 A 看到自己的段考倒數');
  await page.goto(BASE + 'index.html#/wrong');
  await page.waitForSelector('.qcard');
  check((await page.textContent('#content')).includes('I ___ here since 2020.'), '課件的錯題同步進錯題本');
  const denied = await page.evaluate(async () => { try { await LPStore.create(LP_CONFIG).getAttempts('s2'); return false; } catch (e) { return e.message; } });
  check(denied && denied.includes('沒有權限'), '學生讀取別人資料被拒絕');

  // 間隔複習：示範資料裡有到期的錯題
  await page.goto(BASE + 'index.html#/review');
  await page.waitForSelector('#content .card');
  const dueCount = async () => parseInt(await page.textContent('#content .card h2 .tag'), 10);
  const before = await dueCount();
  check(before > 0, '今日複習有到期題目：' + before + ' 題');
  await page.click('[data-show="0"]');
  check(await page.isVisible('.rv-ans:not(.hidden)'), '按「看答案」顯示正解');
  await page.click('[data-ok="0"]');
  await page.waitForTimeout(400);
  const after = await dueCount();
  check(after === before - 1, '自評「我會了」後到期題目少一題（' + before + ' → ' + after + '）');
  await page.screenshot({ path: path.join(SHOTS, 'review.png'), fullPage: false });
  // 物理：課程頁有三份教材
  await page.goto(BASE + 'index.html#/courses');
  await page.click('[data-sub="all"]');
  await page.waitForSelector('.course');
  const txt = await page.textContent('#content');
  check(['八年級物理（上）', '八年級物理（下）', '九年級物理（上）'].every((t) => txt.includes(t)), '課程頁有三份物理教材');
  // 科目頁籤：切到物理，課程頁只剩物理、概覽顯示「目前只有教材」
  await page.click('[data-sub="physics"]');
  await page.waitForTimeout(300);
  const physTxt = await page.textContent('#content');
  check(physTxt.includes('九年級物理') && !physTxt.includes('國中英文文法'), '切到物理後課程頁只顯示物理');
  await page.goto(BASE + 'index.html#/overview');
  await page.waitForTimeout(300);
  check((await page.textContent('#content')).includes('目前只有教材'), '物理概覽顯示「目前只有教材」');
  await page.click('[data-sub="all"]');
  await page.waitForSelector('[data-gosub="english"]');
  check(true, '全部科目概覽有各科摘要卡');
  await page.screenshot({ path: path.join(SHOTS, 'overview-all.png') });
  await page.click('[data-gosub="english"]');
  await page.waitForSelector('#subjectSeg button.on[data-sub="english"]');
  check(true, '點英文摘要卡切到英文');
  check(!(await page.isVisible('[data-nav="ai"]')), '學生看不到 AI 補強作業選單');
  await page.goto(BASE + 'index.html#/ai');
  await page.waitForTimeout(300);
  check((await page.textContent('#pageTitle')) === '學習概覽', '學生直接輸入 AI 頁網址會被導回概覽');
  await logout();

  console.log('3. 管理者：成績報表、建立補強作業');
  await login('admin', '0000');
  await page.goto(BASE + 'index.html#/report');
  await page.waitForSelector('#copyRep');
  check((await page.textContent('#content')).includes('練習紀錄'), '成績報表顯示練習紀錄');
  const rep = await page.evaluate(() => { const ST = LPStats, A = ST.summary([]); return LPAI.buildReport(A, [], [], { studentName: 'X' }); });
  check(rep.includes('X 的英文學習成績'), '成績摘要可產生');
  await page.screenshot({ path: path.join(SHOTS, 'report.png'), fullPage: true });
  await page.goto(BASE + 'index.html#/ai');
  await page.click('#mkPrompt');
  check((await page.inputValue('#promptTxt')).includes('知識點代碼'), '產生出題指令');
  await page.fill('#hwJson', '```json\n' + JSON.stringify({ title: '完成式補強', items: [
    { type: 'mc', topic: 'g06:perf', q: 'She ___ in Taipei for ten years.', options: ['lives', 'has lived', 'lived', 'is living'], answer: 1, why: 'for ten years → 完成式' },
    { type: 'fill', topic: 'g06:past', q: 'We ___ (see) a movie last night.', answer: 'saw', why: 'last night → 過去式' }] }) + '\n```');
  await page.click('#mkHw');
  await page.waitForSelector('a[href^="#/hw/"]');
  await logout();

  console.log('4. 學生在「我的作業」作答');
  await login('s1', '1111');
  await page.goto(BASE + 'index.html#/homework');
  await page.waitForSelector('a[href^="#/hw/"]');
  await page.click('a[href^="#/hw/"]');
  await page.waitForSelector('#submitHw');
  await page.click('.opt[data-q="0"][data-j="1"]');
  await page.fill('[data-fill="1"]', 'Saw');
  await page.click('#submitHw');
  await page.waitForSelector('.tag.green');
  check((await page.textContent('.card h2')).includes('得分 2 / 2'), '作業交卷得 2 / 2');
  await page.screenshot({ path: path.join(SHOTS, 'homework.png'), fullPage: true });

  console.log('5. 手機版面');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(BASE + 'index.html#/overview');
  await page.waitForSelector('#trend');
  await page.waitForTimeout(600);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 0, '手機寬度沒有橫向捲動（多出 ' + overflow + 'px）');
  await page.screenshot({ path: path.join(SHOTS, 'overview-mobile.png'), fullPage: false });

  check(errors.length === 0, '沒有 JavaScript 錯誤' + (errors.length ? '：' + errors.join(' | ') : ''));
  await browser.close();
  console.log('全部通過');
})().catch((e) => { console.error(e.message); process.exit(1); });
