/* ===== T5 圖表與生活文本 ===== */
var T05 = (function () {

/* 共用：三個分頁都是「選題目 → 逐步播放」 */
function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}
function fillSel(id, list, cur) {
  var el = $(id);
  if (!el.options.length) el.innerHTML = list.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + d.label) + '</option>'; }).join('');
  el.value = String(cur);
}
function rng(text, sub) { var i = text.indexOf(sub); return i < 0 ? null : { s: i, e: i + sub.length }; }
function fitBox(ctx, text, maxW, f, maxH) {
  for (var n = 0; n < 14; n++) { if (richHeight(ctx, text, maxW, f) <= maxH) break; f *= 0.92; }
  return f;
}
function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
/* 左對齊多行字（中英混排），回傳下一行的 y */
function wrapL(ctx, text, x, y, maxW, f, col, bold, en, max) {
  var L = mmLines(ctx, text, maxW, f, bold, en, max || 9);
  ctx.font = font(f, bold, en); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  L.forEach(function (l, i) { ctx.fillText(l, x, y + f * 0.7 + i * f * 1.4); });
  return y + L.length * f * 1.4;
}
function wrapH(ctx, text, maxW, f, bold, en, max) { return mmLines(ctx, text, maxW, f, bold, en, max || 9).length * f * 1.4; }
var STEP_C = ['warning', 'teal', 'purple'];
var ABCD = ['(A)', '(B)', '(C)', '(D)'];

/* 右半邊：題目（step 1 圈出條件）＋ 三張步驟卡 ＋ 答案 */
function drawSide(ctx, x, y, w, h, d, step, a, k) {
  var pad = 8, f = fitBox(ctx, d.q, w - pad * 2, 16 * k + 4, h * 0.36), marks = [];
  if (step >= 1) d.kw.forEach(function (kw) { var r = rng(d.q, kw); if (r) marks.push({ s: r.s, e: r.e, c: C.warning }); });
  var qh = richHeight(ctx, d.q, w - pad * 2, f) + pad * 2;
  rr(ctx, x, y, w, qh, 10); ctx.fillStyle = hexA(C.secondary, 0.06); ctx.fill(); ctx.strokeStyle = C.secondary; ctx.lineWidth = 1.6; ctx.stroke();
  drawRich(ctx, d.q, x + pad, y + pad, w - pad * 2, f, marks);
  var top = y + qh + h * 0.03, ansH = (15 * k + 4) * 2.1, avail = h - (top - y) - ansH, fc = 14 * k + 4, n = Math.min(step, 3), hs;
  for (var t = 0; t < 12; t++) {
    hs = d.say.slice(0, 3).map(function (s) { return wrapH(ctx, '①' + s, w - pad * 2 - 4, fc, false, false) + pad * 1.4; });
    if (sum(hs) + h * 0.02 * 2 <= avail) break;
    fc *= 0.92;
  }
  var cy = top;
  for (var i = 0; i < n; i++) {
    var col = C[STEP_C[i]];
    ctx.save(); ctx.globalAlpha = step === i + 1 ? a : 1;
    rr(ctx, x, cy, w, hs[i], 9); ctx.fillStyle = hexA(col, 0.1); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke();
    wrapL(ctx, '①②③'[i] + ' ' + d.say[i], x + pad, cy + pad * 0.7 - fc * 0.05, w - pad * 2 - 4, fc, C.text, false, false);
    ctx.restore();
    cy += hs[i] + h * 0.02;
  }
  if (step >= 4) {
    ctx.save(); ctx.globalAlpha = a;
    pill(ctx, '✓ ' + ABCD[d.a] + ' ' + d.o[d.a], x + w / 2, Math.min(cy + ansH / 2, y + h - ansH / 2), C.success, 15 * k + 4, x, x + w);
    ctx.restore();
  }
}
function drawFrame(ctx, w, h, d, step, stepAt, now, ST, left) {
  var k = textK(w, h), a = clamp((now - stepAt) / 600, 0, 1);
  fitFont(ctx, ST[step], 21 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ST[step], w / 2, h * 0.055);
  var y = h * 0.11, H = h * 0.87;
  left(ctx, w * 0.015, y, w * 0.545, H, d, step, a, k);
  drawSide(ctx, w * 0.58, y, w * 0.405, H, d, step, a, k);
}
function hiBox(ctx, x, y, w, h, col) { ctx.fillStyle = hexA(col, 0.18); ctx.fillRect(x, y, w, h); ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.strokeRect(x, y, w, h); }

/* ===== 1. 生活文本：rows 是表格，hit 是要找的列（rN）、欄（cN）、格（rNcM）、小字（nN） ===== */
var DOC = [
  { src: '104 年會考 19 題', label: '點菜單（算錢）', t: 'calc', title: 'Howell’s Bowl　Order List', hdr: ['#', 'item', 'price'],
    rows: [['1', 'pumpkin pie', '220 x 2'], ['2', 'cheese cake', '120 x 1'], ['3', 'milk shake (chocolate) (large)', '200 x 2'], ['4', 'milk shake (banana)', '110 x 1'], ['5', 'chicken sandwich', '100 x 1'], ['6', 'chicken sandwich (with cheese)', '120 x 1'], ['7', 'cola (no ice)', '65 x 1'], ['8', 'orange juice (no ice)', '90 x 1'], ['9', 'grape juice', '95 x 1']],
    q: 'Ginny ordered a sandwich with cheese, a fruit milk shake, and a fruit drink without ice. How much did she have to pay for her food?',
    kw: ['a sandwich with cheese', 'a fruit milk shake', 'a fruit drink without ice'], hit: ['r5', 'r3', 'r7'],
    say: ['條件有三個：起司三明治、水果口味的奶昔、去冰的水果飲料', '對到第 6、4、8 列；巧克力不是水果、葡萄汁沒有去冰', '120 ＋ 110 ＋ 90 ＝ 320'],
    o: ['$300.', '$320.', '$385.', '$410.'], a: 1, why: '起司三明治 120＋香蕉奶昔 110＋柳橙汁去冰 90＝320。' },
  { src: '104 年會考 20 題', label: '營業時間（Joy Time）', t: 'cond', title: 'Howell’s Bowl　Poster',
    rows: [['Open Hours:', '11:30 am - 11:30 pm'], ['', 'Tues. to Sun.'], ['Joy Time: 20% off', '2:00 - 4:00 pm'], ['', '9:30 - 11:30 pm']],
    q: 'Ginny wants to go to Howell’s Bowl again during Joy Time. When will she possibly go there?',
    kw: ['during Joy Time'], hit: ['r1', 'r2', 'r3'],
    say: ['條件：要在 Joy Time（打八折的時段）去', 'Joy Time 是 2:00–4:00 pm、9:30–11:30 pm；而且只開星期二到星期日', '星期一不營業 ✗、11 a.m. 還沒開 ✗、8 p.m. 不是 Joy Time ✗'],
    o: ['11:00 a.m. on Wednesday.', '2:30 p.m. on Monday.', '8:00 p.m. on Friday.', '10:00 p.m. on Thursday.'], a: 3, why: 'Joy Time 晚上 9:30–11:30，星期四有營業 → 星期四晚上十點。' },
  { src: '105 年會考 22 題', label: '課表（哪一天）', t: 'cond', title: 'Tina’s Summer School', hdr: ['Time', 'Mon.', 'Tues.', 'Wed.', 'Thurs.', 'Fri.'],
    rows: [['09:30', 'English', 'Computer', 'English', 'English', 'Piano'], ['10:40', 'Piano', 'English', 'Painting', 'Dancing', 'Dancing'], ['13:30', 'Tennis', 'Painting', 'Tennis', 'Painting', 'Computer'], ['14:40', 'Baseball', 'Baseball', 'Swimming', 'Basketball', 'Basketball']],
    q: 'Tina had English and an art class. Then she had two hours of PE classes in the afternoon, and there was no computer class today. Which day was Tina talking about?',
    kw: ['English', 'an art class', 'two hours of PE classes in the afternoon', 'no computer class'], hit: ['c3'],
    say: ['四個條件：英文課、美術課、下午兩堂體育、沒有電腦課', '一天一欄往下看：星期三＝English、Painting、Tennis、Swimming', '星期一沒有美術 ✗、星期二有電腦 ✗、星期四下午只有一堂體育 ✗'],
    o: ['Monday.', 'Tuesday.', 'Wednesday.', 'Thursday.'], a: 2, why: '星期三有英文、美術，下午網球和游泳兩堂體育，也沒有電腦課。' },
  { src: '109 年會考 21 題', label: '集點廣告（怎麼換）', t: 'calc', title: 'Sunny Market', hdr: ['Sunny Sun pictures', 'You can get…'],
    rows: [['12 pictures', 'a Sunny Cup for free'], ['10 pictures', 'any dessert for free'], ['6 pictures', 'a Sunny Cup for $200, or a dessert for $100'], ['each $50 you spend', '1 picture (not books and CDs)']],
    q: 'Sammy has 7 Sunny Sun pictures. She wants to get a Sunny Cup. How can she get one?',
    kw: ['7 Sunny Sun pictures', 'a Sunny Cup'], hit: ['r0', 'r2', 'r3'],
    say: ['條件：手上有 7 張、想要的是杯子', '免費換杯子要 12 張；滿 6 張可以用 $200 買', '再花 $150 → 10 張、花 $200 → 11 張，都不到 12 張 ✗ → 用 6 張加 $200'],
    o: ['Use 6 Sunny Sun pictures and pay $100.', 'Use 6 Sunny Sun pictures and pay $200.', 'Spend $150 to get 3 more Sunny Sun pictures.', 'Spend $200 to get 4 more Sunny Sun pictures.'], a: 1, why: '7 張不到 12 張不能免費換；滿 6 張可以 $200 買杯子。' },
  { src: '113 年會考 24 題', label: '出爐時間（全部買到）', t: 'calc', title: 'Baker’s Kitchen　Fresh out of the Oven', hdr: ['bread', 'time'],
    rows: [['French bread', '7:30am'], ['bread rolls', '8:30am'], ['croissants', '9:30am (*Friday only)'], ['white bread', '10:30am'], ['bagels', '11:30am'], ['pretzels', '2:30pm (*Friday only)'], ['challah', '3:30pm'], ['farm bread', '4:30pm']],
    q: 'Kevin loves white bread, his mom likes farm bread, his father enjoys bagels, and his sister eats only challah. Which is the earliest possible time for him to get all these breads?',
    kw: ['white bread', 'farm bread', 'bagels', 'challah', 'earliest possible time', 'all these breads'], hit: ['r3', 'r4', 'r6', 'r7'],
    say: ['四種麵包都要買到，問「最早」什麼時候', '白吐司 10:30、貝果 11:30、哈拉麵包 3:30pm、農場麵包 4:30pm', '要全部都有，就看最晚的 4:30pm → 選項裡最早的是 5:00pm'],
    o: ['11:00am.', '4:00pm.', '5:00pm.', '7:00pm.'], a: 2, why: '最晚出爐的農場麵包 4:30pm，所以 5:00pm 才能全部買到。' },
  { src: '113 年會考 25 題', label: '營業時間與半價', t: 'cond', title: 'Baker’s Kitchen　Business Hours', hdr: ['', 'open', 'half price'],
    rows: [['Mon. to Fri.', '7:30am - 9pm', 'after 8pm'], ['Sat. & Sun.', '7:30am - 8pm', 'after 7pm']],
    notes: ['croissants, pretzels: *Friday only', 'MEMBERS ONLY: $100 to join, save 10% on all your shopping'],
    q: 'What do we know about Baker’s Kitchen?', kw: ['What do we know'], hit: ['r0', 'r1'],
    say: ['題目沒有給條件 → 一個一個選項回去核對', '平日 9pm 打烊、8pm 後半價；週末 8pm 打烊、7pm 後半價', '都是「打烊前一小時」半價 ✓；天天營業、可頌只在星期五、會員是打九折'],
    o: ['It is open five days a week.', 'Its breads are half price one hour before closing.', 'Its croissants and pretzels are sold on weekends.', 'Its members can save $100 when they shop on Fridays.'], a: 1, why: '平日 9pm 關、8pm 起半價；週末 8pm 關、7pm 起半價 → 打烊前一小時。' },
  { src: '114 年會考 25 題', label: '票價表（最省錢）', t: 'calc', title: 'White Lake City Card', hdr: ['Card', 'Zone 1', 'Zones 1-2', 'Zones 1-3'],
    rows: [['1-day', '$20', '$40', '$60'], ['3-day', '$40', '$60', '$80'], ['5-day', '$50', '$80', '$110'], ['Weekend', '$30', '$50', '$80']],
    notes: ['1-day, 3-day, 5-day Cards: Monday to Friday', 'Weekend Card: weekends and holidays', 'Map: ⓑ History Museum is in Zone 1; ⓓ White Lake is in Zone 2'],
    q: 'Stacy wants to visit the Museum of White Lake City History on Friday and see White Lake on Saturday. Which choice will be best for her and cost her the least?',
    kw: ['Museum of White Lake City History', 'on Friday', 'see White Lake', 'on Saturday', 'cost her the least'], hit: ['r0c1', 'r3c2', 'n2'],
    say: ['星期五去 Zone 1 的博物館；星期六去 Zone 2 的白湖', '星期五用平日卡 1-day Zone 1：$20；星期六用 Weekend Zones 1-2：$50', '$20 ＋ $50 ＝ $70；(D) 是 $40 ＋ $50 ＝ $90，比較貴'],
    o: ['A 3-day Card for Zone 1.', 'A Weekend Card for Zones 1-3.', 'A 1-day Card for Zone 1 and a Weekend Card for Zones 1-2.', 'A 1-day Card for Zones 1-2 and a Weekend Card for Zones 1-2.'], a: 2, why: '星期五 1-day Zone 1 $20＋星期六 Weekend Zones 1-2 $50＝$70 最省。' },
  { src: '115 年會考 25 題', label: '參觀規則', t: 'cond', title: 'The Marigolds’ Home　Rules',
    rows: [['1.', 'Pets are not allowed in any areas.'], ['2.', 'No eating or drinking inside the buildings, except in the café.'], ['3.', 'No picture-taking inside Sir Archie’s House.'], ['4.', 'Take off your shoes before entering the Rabbit’s Temple.']],
    q: 'What breaks the rules for visitors to the Marigolds’ Home?', kw: ['breaks the rules'], hit: ['r0'],
    say: ['breaks the rules ＝ 違反規定：找哪一個選項「做了不能做的事」', '規則 1：所有區域都不能帶寵物', '玫瑰園在戶外可以吃 ✓、Main House 能拍照 ✓、脫鞋進廟是守規矩 ✓ → 帶狗去遊戲場 ✗'],
    o: ['Eating burgers in the Rose Garden.', 'Taking pictures in the Main House.', 'Entering the Rabbit’s Temple without shoes.', 'Taking pet dogs for a walk on the playground.'], a: 3, why: '規則 1：任何區域都不能帶寵物 → 帶狗去遊戲場散步違規。' }
];
function drawDoc(ctx, x, y, w, h, d, step, a, k) {
  var pad = 9 * k + 3, rows = (d.hdr ? [d.hdr] : []).concat(d.rows), off = d.hdr ? 1 : 0, notes = d.notes || [], tf = 17 * k + 3;
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = '#fffdf7'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
  fitFont(ctx, d.title, tf, w - pad * 2, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.title, x + w / 2, y + pad + tf * 0.55);
  var top = y + pad + tf * 1.35, avail = h - (top - y) - pad * 0.6, f = 15 * k + 3, cw, rh, nl;
  for (var t = 0; t < 16; t++) {
    ctx.font = font(f, false, true); cw = [];
    rows.forEach(function (r) { r.forEach(function (c, j) { cw[j] = Math.max(cw[j] || 0, ctx.measureText(c).width + f * 0.9); }); });
    rh = f * 1.7;
    nl = notes.map(function (n) { return mmLines(ctx, n, w - pad * 2, f * 0.9, false, true, 3); });
    var nh = sum(nl.map(function (L) { return L.length * f * 0.9 * 1.4; })) + (notes.length ? f * 0.4 : 0);
    if (sum(cw) <= w - pad * 2 && rows.length * rh + nh <= avail) break;
    f *= 0.93;
  }
  rh = Math.max(rh, Math.min(f * 2.5, (avail - sum(nl.map(function (L) { return L.length * f * 0.9 * 1.4; })) - (notes.length ? f * 0.4 : 0)) / rows.length));
  var sc = (w - pad * 2) / sum(cw), cx = [x + pad];
  cw = cw.map(function (c) { return c * sc; });
  cw.forEach(function (c, j) { cx.push(cx[j] + c); });
  rows.forEach(function (r, i) {
    var ry = top + i * rh;
    if (i < off) { ctx.fillStyle = hexA(C.secondary, 0.13); ctx.fillRect(x + pad, ry, w - pad * 2, rh); }
    else if ((i - off) % 2) { ctx.fillStyle = 'rgba(0,0,0,0.03)'; ctx.fillRect(x + pad, ry, w - pad * 2, rh); }
    r.forEach(function (c, j) { fitFont(ctx, c, f, cw[j] - f * 0.4, i < off, true); ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.fillText(c, cx[j] + f * 0.3, ry + rh / 2); });
  });
  ctx.strokeStyle = C.border; ctx.lineWidth = 1; ctx.strokeRect(x + pad, top, w - pad * 2, rows.length * rh);
  var ny = top + rows.length * rh + f * 0.4, nr = [];
  nl.forEach(function (L) {
    var lh = f * 0.9 * 1.4; nr.push({ y: ny, h: L.length * lh });
    ctx.font = font(f * 0.9, false, true); ctx.fillStyle = C.muted; ctx.textAlign = 'left';
    L.forEach(function (l, i) { ctx.fillText(l, x + pad, ny + lh * (i + 0.5)); });
    ny += L.length * lh;
  });
  if (step < 2) return;
  ctx.save(); ctx.globalAlpha = step === 2 ? a : 1;
  d.hit.forEach(function (s) {
    var m;
    if ((m = /^r(\d+)c(\d+)$/.exec(s))) hiBox(ctx, cx[+m[2]], top + (+m[1] + off) * rh, cw[+m[2]], rh, C.teal);
    else if ((m = /^r(\d+)$/.exec(s))) hiBox(ctx, x + pad, top + (+m[1] + off) * rh, w - pad * 2, rh, C.teal);
    else if ((m = /^c(\d+)$/.exec(s))) hiBox(ctx, cx[+m[1]], top, cw[+m[1]], rows.length * rh, C.teal);
    else if ((m = /^n(\d+)$/.exec(s)) && nr[+m[1]]) hiBox(ctx, x + pad * 0.6, nr[+m[1]].y, w - pad * 1.2, nr[+m[1]].h, C.teal);
  });
  ctx.restore();
}
var DOC_ST = ['先看題目，再回去找資料', '① 圈出題目的條件', '② 回到表格，找對應的那一列', '③ 計算、一個一個刪', '④ 選出答案'];
function drawDocScene(ctx, w, h, d, step, stepAt, now) { drawFrame(ctx, w, h, d, step, stepAt, now, DOC_ST, drawDoc); }

/* ===== 2. 圖表 ===== */
var CORT = [[0, 6], [5, 6], [6, 6.5], [7, 9], [7.6, 15], [8.3, 23], [9, 19], [10, 15], [11, 10], [11.6, 9], [12.4, 13], [13, 12], [14, 9], [15, 7], [16, 6], [17, 7], [17.7, 13.5], [18.3, 12], [19, 7], [20, 5.5], [21, 5], [22, 6], [22.6, 7.5], [23.3, 6.5], [24, 6]];
var CHT = [
  { src: '107 年會考 31 題', label: '四張長條圖（甩幾下）', type: 'bars4', kind: 'bar', title: 'shakes in a second', names: ['tiger', 'cat', 'mouse'], groups: [[10, 18, 10], [4, 9, 29], [7, 4, 7], [29, 9, 4]], hit: 1,
    q: 'Smaller animals must shake faster than bigger animals to get water off. Which picture is most likely correct?', kw: ['Smaller animals must shake faster'],
    say: ['每張圖：老虎、貓、老鼠「一秒甩幾下」', '規則：越小的動物甩得越快 → 老鼠 ＞ 貓 ＞ 老虎', '(A) 貓最快 ✗、(C) 貓最慢 ✗、(D) 老虎最快 ✗ → (B) 4 ＜ 9 ＜ 29'],
    o: ['Picture A.', 'Picture B.', 'Picture C.', 'Picture D.'], a: 1, why: '越小甩越快：老虎 4、貓 9、老鼠 29。' },
  { src: '108 年會考 31 題', label: '折線圖（皮質醇）', type: 'line', kind: 'line', title: 'cortisol levels in a day', pts: CORT, marks: [['A', 7, 9], ['B', 7.6, 15], ['C', 8.3, 23], ['D', 15, 7]], hit: 3,
    q: 'The best time for coffee is when the cortisol levels are going down. From the news, which is a good time for coffee?', kw: ['when the cortisol levels are going down'],
    say: ['橫軸是一天的時間，縱軸是皮質醇的數值', '找「正在往下降」的線段（圖上變色的部分）', 'A、B 還在往上爬，C 是最高點 → D 在下午往下降 ✓'],
    o: ['A.', 'B.', 'C.', 'D.'], a: 3, why: 'D 在中午高峰之後往下降，最適合喝咖啡。' },
  { src: '111 年會考 23 題', label: '資訊圖表（糖）', type: 'pict', kind: 'pict', title: 'Sugar that is hidden in foods and drinks',
    rows: [['ice cream (66 g)', 4], ['cheesecake (95 g)', 5], ['orange juice (300 ml)', 7], ['rice milk (400 ml)', 8], ['cola (330 ml)', 9], ['sports drink (590 ml)', 10], ['grape juice (400 ml)', 12]],
    foot: 'A day: man 9, woman 6, child 3 teaspoons ｜ UK 17.1, Taiwan 17.75, US 18.75', hit: [3, 6],
    q: 'What can we learn about sugar from the infographic?', kw: ['about sugar', 'from the infographic'],
    say: ['先看圖例：一支湯匙 ＝ 4 g 糖（1 teaspoon）', '米漿 400 ml：8 匙；葡萄汁 400 ml：12 匙', '8 ＜ 12 → 米漿的糖比較少 ✓；冰淇淋 4 匙＝16 g，不是 4 g'],
    o: ['There are 4 g of sugar in 66 g of ice cream.', 'A woman can eat as much sugar a day as a man can.', 'Taiwan eats more sugar for each person than the US does.', '400 ml of rice milk has less sugar than 400 ml of grape juice.'], a: 3, why: '米漿 8 匙、葡萄汁 12 匙。' },
  { src: '106 年會考 33 題', label: '長條圖 Chart 2（國片）', type: 'gbar', kind: 'bar', title: 'Chart 2: % of domestic movies', cats: ['France', 'Italy', 'Spain', 'UK', 'Germany'], A: [45, 34, 22, 17, 17], B: [42, 19, 18, 5, 16], la: '1984', lb: '2001', hit: [0, 1, 2, 3, 4],
    q: 'From the charts, which is true?', kw: ['From the charts'],
    say: ['深色是 1984 年、淺色是 2001 年；Chart 2 是「本國電影」的比例', '一國一國看：五個國家都是深色比淺色高', '五國都下降 ✓；降最少的是 Germany（17→16），不是 UK'],
    o: ['The percentage (%) of US movies has changed the least in Spain.', 'In each of the five countries, the percentage (%) of domestic movies has fallen.', 'Of all five countries, UK’s domestic movies have the smallest drop in percentage (%).', 'When the percentage (%) of domestic movies drops, the percentage of US movies rises.'], a: 1, why: 'France 45→42、Italy 34→19、Spain 22→18、UK 17→5、Germany 17→16，全部下降。' },
  { src: '106 年會考 Chart 1', label: '長條圖 Chart 1（美國片）', type: 'gbar', kind: 'bar', title: 'Chart 1: % of US movies', cats: ['France', 'Italy', 'Spain', 'UK', 'Germany'], A: [39, 48, 53, 81, 66], B: [47, 60, 62, 74, 77], la: '1984', lb: '2001', hit: [3],
    q: 'In Chart 1, which country’s percentage (%) of US movies has changed the least?', kw: ['changed the least'],
    say: ['深色 1984、淺色 2001；Chart 1 是「美國電影」的比例', '算差距：France ＋8、Italy ＋12、Spain ＋9、UK −7、Germany ＋11', '變化最小的是 UK（7）；會考 (A) 說 Spain 變最少，所以是錯的'],
    o: ['France.', 'Spain.', 'The UK.', 'Germany.'], a: 2, why: 'UK 81→74 只差 7，是五國中變化最小的。' }
];
function axisBox(ctx, x, y, w, h, k, legend) { var f = 13 * k + 3; return { L: x + 36 * k + 8, R: x + w - 10, T: y + f * (legend ? 4.4 : 2.8), B: y + h - f * 3 }; }
function drawChart(ctx, x, y, w, h, d, step, a, k) {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
  var f = 13 * k + 3, pad = 8;
  fitFont(ctx, d.title, f * 1.15, w - pad * 2, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.title, x + w / 2, y + pad + f * 0.7);
  if (step === 1) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.warning; ctx.lineWidth = 2.5; rr(ctx, x + 4, y + 4, w - 8, f * 1.9, 8); ctx.stroke(); ctx.restore(); }
  var u = step === 2 ? a : 1;
  if (d.type === 'bars4') {
    var gw = (w - pad * 3) / 2, top = y + f * 2.3, gh = (y + h - pad - top - pad) / 2;
    d.groups.forEach(function (g, i) {
      var gx = x + pad + (i % 2) * (gw + pad), gy = top + Math.floor(i / 2) * (gh + pad), isH = i === d.hit;
      rr(ctx, gx, gy, gw, gh, 8); ctx.fillStyle = step >= 2 && isH ? hexA(C.success, 0.1 * u) : '#fafafa'; ctx.fill();
      ctx.strokeStyle = step >= 2 && isH ? C.success : C.border; ctx.lineWidth = step >= 2 && isH ? 3 : 1; ctx.stroke();
      ctx.font = font(f * 1.2, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.fillText('ABCD'[i], gx + 6, gy + f * 0.9);
      var base = gy + gh - f * 1.5, maxH = gh - f * 3.4, bw = gw * 0.16;
      g.forEach(function (v, j) {
        var bx = gx + gw * (0.2 + j * 0.27), bh = v / 30 * maxH;
        ctx.fillStyle = [C.warning, C.secondary, C.teal][j]; ctx.fillRect(bx, base - bh, bw, bh);
        ctx.font = font(f * 0.9, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(String(v), bx + bw / 2, base - bh - f * 0.55);
        ctx.font = font(f * 0.8, false, true); ctx.fillStyle = C.muted; ctx.fillText(d.names[j], bx + bw / 2, base + f * 0.75);
      });
      if (step >= 3) { ctx.font = font(f * 1.4, true); ctx.textAlign = 'right'; ctx.fillStyle = isH ? C.success : C.primary; ctx.fillText(isH ? '✓' : '✗', gx + gw - 6, gy + f * 1); }
    });
  } else if (d.type === 'line') {
    var A = axisBox(ctx, x, y, w, h, k), X = function (t) { return A.L + t / 24 * (A.R - A.L); }, Y = function (v) { return A.B - v / 25 * (A.B - A.T); };
    ctx.font = font(f * 0.85, false, true); ctx.fillStyle = C.muted; ctx.textAlign = 'right';
    for (var v = 0; v <= 25; v += 5) { ctx.strokeStyle = '#e6e6e6'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(A.L, Y(v)); ctx.lineTo(A.R, Y(v)); ctx.stroke(); ctx.fillText(String(v), A.L - 5, Y(v)); }
    ctx.textAlign = 'center';
    ['12AM', '3', '6', '9', '12PM', '3', '6', '9', '12AM'].forEach(function (s, i) { ctx.fillText(s, X(i * 3), A.B + f * 0.8); });
    ctx.fillStyle = step === 1 ? C.warning : C.muted; ctx.font = font(f * 0.85, step === 1, true);
    ctx.fillText('time of day →', (A.L + A.R) / 2, A.B + f * 1.9);
    ctx.save(); ctx.translate(x + f * 0.8, (A.T + A.B) / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('cortisol (mg/dl)', 0, 0); ctx.restore();
    ctx.strokeStyle = C.text; ctx.lineWidth = 2.2; ctx.beginPath();
    d.pts.forEach(function (p, i) { if (i) ctx.lineTo(X(p[0]), Y(p[1])); else ctx.moveTo(X(p[0]), Y(p[1])); }); ctx.stroke();
    if (step >= 2) {
      ctx.save(); ctx.globalAlpha = u; ctx.strokeStyle = C.teal; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (var i = 1; i < d.pts.length; i++) if (d.pts[i][1] < d.pts[i - 1][1]) { ctx.beginPath(); ctx.moveTo(X(d.pts[i - 1][0]), Y(d.pts[i - 1][1])); ctx.lineTo(X(d.pts[i][0]), Y(d.pts[i][1])); ctx.stroke(); }
      ctx.restore();
    }
    d.marks.forEach(function (m, i) {
      var px = X(m[1]), py = Y(m[2]), ok = i === d.hit;
      ctx.beginPath(); ctx.arc(px, py, 5 * k + 2, 0, Math.PI * 2); ctx.fillStyle = step >= 3 && ok ? C.success : C.primary; ctx.fill();
      ctx.font = font(f * 1.15, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'right'; ctx.fillText(m[0], px - 8, py - 10);
      if (step >= 3) { ctx.font = font(f * 0.9, true); ctx.textAlign = 'left'; ctx.fillStyle = ok ? C.success : C.primary; ctx.fillText(['↗', '↗', '最高', '↘ ✓'][i], px + 8, py - 10); }
    });
  } else if (d.type === 'pict') {
    var top2 = y + f * 3.7, lw = w * 0.4, labW = w * 0.2, rowH = (y + h - top2 - f * 2.4) / d.rows.length, sp = Math.min(rowH * 0.8, (w - lw - labW - pad) / 12.3);
    ctx.font = font(f * 0.95, step === 1, true); ctx.fillStyle = step === 1 ? C.warning : C.muted; ctx.textAlign = 'center'; ctx.fillText('🥄 = 4 g of sugar (1 teaspoon)', x + w / 2, y + f * 2.8);
    d.rows.forEach(function (r, i) {
      var ry = top2 + i * rowH, isH = d.hit.indexOf(i) >= 0;
      if (step >= 2 && isH) { ctx.save(); ctx.globalAlpha = u; hiBox(ctx, x + pad * 0.5, ry, w - pad, rowH * 0.94, C.teal); ctx.restore(); }
      fitFont(ctx, r[0], f, lw - pad * 2, false, true); ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.fillText(r[0], x + pad, ry + rowH / 2);
      ctx.font = font(sp * 0.85, false); ctx.textAlign = 'left';
      for (var j = 0; j < r[1]; j++) ctx.fillText('🥄', x + lw + j * sp, ry + rowH / 2);
      if (step >= 3 && isH) { fitFont(ctx, r[1] + ' × 4 g = ' + r[1] * 4 + ' g', f, labW - pad, true, true); ctx.fillStyle = C.purple; ctx.textAlign = 'right'; ctx.fillText(r[1] + ' × 4 g = ' + r[1] * 4 + ' g', x + w - pad, ry + rowH / 2); }
    });
    fitFont(ctx, d.foot, f * 0.85, w - pad * 2, false, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(d.foot, x + w / 2, y + h - f * 1.1);
  } else if (d.type === 'gbar') {
    var B = axisBox(ctx, x, y, w, h, k, true), mx = Math.ceil(Math.max.apply(null, d.A.concat(d.B)) / 10) * 10 + 10, gw2 = (B.R - B.L) / d.cats.length;
    var Yb = function (v) { return B.B - v / mx * (B.B - B.T); };
    ctx.font = font(f * 0.9, step === 1, true); ctx.textAlign = 'left';
    var ly = y + f * 2.9, lx = x + w / 2 - 70 * k - 20;
    ctx.fillStyle = C.secondary; ctx.fillRect(lx, ly - 6, 12, 12); ctx.fillStyle = step === 1 ? C.warning : C.text; ctx.fillText(d.la, lx + 16, ly);
    ctx.fillStyle = hexA(C.secondary, 0.35); ctx.fillRect(lx + 80 * k + 30, ly - 6, 12, 12); ctx.fillStyle = step === 1 ? C.warning : C.text; ctx.fillText(d.lb, lx + 80 * k + 46, ly);
    ctx.strokeStyle = C.text; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(B.L, B.B); ctx.lineTo(B.R, B.B); ctx.stroke();
    d.cats.forEach(function (c, i) {
      var gx = B.L + i * gw2, bw = gw2 * 0.3, isH = d.hit.indexOf(i) >= 0;
      if (step >= 2 && isH) { ctx.save(); ctx.globalAlpha = u; hiBox(ctx, gx + gw2 * 0.08, B.T - f * 0.3, gw2 * 0.84, B.B - B.T + f * 0.3, C.teal); ctx.restore(); }
      [[d.A[i], C.secondary], [d.B[i], hexA(C.secondary, 0.35)]].forEach(function (p, j) {
        var bx = gx + gw2 * 0.18 + j * bw * 1.05;
        ctx.fillStyle = p[1]; ctx.fillRect(bx, Yb(p[0]), bw, B.B - Yb(p[0]));
        ctx.font = font(f * 0.85, false, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(String(p[0]), bx + bw / 2, Yb(p[0]) - f * 0.55);
      });
      ctx.font = font(f * 0.9, false, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(c, gx + gw2 / 2, B.B + f * 0.8);
      if (step >= 3) {
        var df = d.B[i] - d.A[i];
        ctx.font = font(f, true, true); ctx.fillStyle = df < 0 ? C.primary : C.success; ctx.fillText((df > 0 ? '+' : '−') + Math.abs(df), gx + gw2 / 2, B.B + f * 1.9);
      }
    });
  }
}
var CHT_ST = ['圖表題：先看題目問什麼', '① 先看標題、圖例和座標軸', '② 找到題目要的數據', '③ 比較、刪去', '④ 選出答案'];
function drawChartScene(ctx, w, h, d, step, stepAt, now) { drawFrame(ctx, w, h, d, step, stepAt, now, CHT_ST, drawChart); }
/* 圖表練習題：c 是用哪一張圖 */
var CQ = [
  { c: 0, q: 'In Picture B, which animal shakes the fastest?', o: ['The tiger.', 'The cat.', 'The mouse.', 'They shake at the same speed.'], a: 2, why: '圖 B：老鼠一秒 29 下最多。' },
  { c: 0, q: 'Smaller animals must shake faster than bigger animals. Which picture is most likely correct?', o: ['Picture A.', 'Picture B.', 'Picture C.', 'Picture D.'], a: 1, why: '老虎 4 ＜ 貓 9 ＜ 老鼠 29，越小甩越快。', src: '107 年會考' },
  { c: 1, q: 'The best time for coffee is when the cortisol levels are going down. Which is a good time for coffee?', o: ['A.', 'B.', 'C.', 'D.'], a: 3, why: 'A、B 在上升，C 是最高點，D 在下降。', src: '108 年會考' },
  { c: 1, q: 'When are the cortisol levels the highest in a day?', o: ['Around 6 a.m.', 'Around 8 a.m.', 'Around 3 p.m.', 'Around 9 p.m.'], a: 1, why: '最高點在早上八點多（約 23）。' },
  { c: 2, q: 'What can we learn about sugar from the infographic?', o: ['There are 4 g of sugar in 66 g of ice cream.', 'A woman can eat as much sugar a day as a man can.', 'Taiwan eats more sugar for each person than the US does.', '400 ml of rice milk has less sugar than 400 ml of grape juice.'], a: 3, why: '米漿 8 匙比葡萄汁 12 匙少；冰淇淋是 16 g；女生 6 匙、男生 9 匙；台灣 17.75 比美國 18.75 少。', src: '111 年會考' },
  { c: 2, q: 'Which drink has the most sugar?', o: ['Cola.', 'Rice milk.', 'Grape juice.', 'Orange juice.'], a: 2, why: '葡萄汁 12 匙最多。' },
  { c: 2, q: 'How much sugar is there in the cola (330 ml)?', o: ['9 g.', '27 g.', '36 g.', '48 g.'], a: 2, why: '可樂 9 匙 × 4 g ＝ 36 g。' },
  { c: 3, q: 'From the charts, which is true?', o: ['The percentage (%) of US movies has changed the least in Spain.', 'In each of the five countries, the percentage (%) of domestic movies has fallen.', 'Of all five countries, UK’s domestic movies have the smallest drop in percentage (%).', 'When the percentage (%) of domestic movies drops, the percentage of US movies rises.'], a: 1, why: 'Chart 2 五國都是 1984 比 2001 高 → 全部下降。', src: '106 年會考' },
  { c: 3, q: 'In which country did the percentage (%) of domestic movies fall the most?', o: ['France.', 'Italy.', 'Spain.', 'The UK.'], a: 1, why: 'Italy 34→19，掉了 15，最多；UK 掉 12。' },
  { c: 4, q: 'In which country did the percentage (%) of US movies go down?', o: ['France.', 'Italy.', 'Spain.', 'The UK.'], a: 3, why: 'UK 81→74，是唯一下降的國家。' }
];

/* ===== 3. 地圖與路線 ===== */
var GRID = {
  roads: [['Cow Road', 0, 0.08], ['Bear Road', 0.36, 0.44], ['Lion Road', 0.68, 0.76], ['Hippo Road', 0.94, 1]],
  streets: [['Goat St', 0, 0.05, 0.08, 0.94], ['Turtle St', 0.95, 1, 0.08, 0.94], ['Duck St', 0.33, 0.37, 0.08, 0.36], ['Hen St', 0.56, 0.6, 0.08, 0.36], ['Koala St', 0.37, 0.41, 0.44, 0.94], ['Fox St', 0.6, 0.64, 0.44, 0.68], ['Puppy St', 0.64, 0.68, 0.76, 0.94]],
  blocks: [
    ['t1', 0.05, 0.08, 0.33, 0.36, ['🚌 Free Festival Bus', '🚇 Metro']], ['t2', 0.37, 0.08, 0.56, 0.36, []], ['t3', 0.6, 0.08, 0.95, 0.36, ['🚇 Metro', '🚏 28 103 125 259']],
    ['m1', 0.05, 0.44, 0.37, 0.68, ['🚏 28 157 259']], ['m2', 0.41, 0.44, 0.6, 0.68, ['Faun’s Weekend', 'Flower Market']], ['m3', 0.64, 0.44, 0.95, 0.68, ['Satyr’s Park', '🎉 GREEN FESTIVAL']],
    ['b1', 0.05, 0.76, 0.37, 0.94, []], ['b2', 0.41, 0.76, 0.64, 0.94, ['🚇 Metro  Garden Square', '(FARMERS’ MARKET)', '🚏 125 908 157 1086']], ['b3', 0.68, 0.76, 0.95, 0.94, ['🚏 28 125 505']]]
};
var NET = {
  nodes: { 'Peach City': [0.14, 0.12], 'Bean Town': [0.23, 0.24], 'Apple City': [0.45, 0.25], 'Orange Island': [0.76, 0.12], 'Lemon City': [0.12, 0.36], 'Melon City': [0.77, 0.57], 'Banana Town': [0.16, 0.6], 'Papaya City': [0.62, 0.69], 'Guava Town': [0.36, 0.77], 'Grape Town': [0.2, 0.88], 'Berry City': [0.55, 0.9], 'Mango Island': [0.8, 0.9] },
  edges: ['Peach City', 'Bean Town', 'Lemon City', 'Orange Island', 'Melon City', 'Banana Town', 'Papaya City', 'Guava Town', 'Berry City', 'Mango Island'].map(function (n) { return 'Apple City|' + n; }).concat(['Banana Town|Grape Town', 'Guava Town|Grape Town'])
};
var MAP = [
  { src: '114 年會考（改編）', label: '分區圖（White Lake）', type: 'zones', kind: 'zone', hit: ['c', 'd'], zones: [2],
    q: 'Stacy has a Card for Zones 1-2. Which two places can she visit with it?', kw: ['Zones 1-2'],
    say: ['中間是 Zone 1，越往外數字越大；圖例告訴你 ⓐ～ⓕ 是哪裡', 'Zones 1-2 的卡 → 只能到 Zone 1 和 Zone 2', 'ⓒ 現代美術館、ⓓ 白湖都在 Zone 2 ✓；ⓔ 城堡在 Zone 3 ✗'],
    o: ['White Lake Castle and White Lake.', 'White Lake and the Museum of Modern Art.', 'White Lake Castle and the Museum of Modern Art.', 'White Lake Castle and the White Lake Airport.'], a: 1, why: 'ⓒ Museum of Modern Art 和 ⓓ White Lake 都在 Zone 2。' },
  { src: '113 年會考 27 題', label: '街道圖（農夫市集）', type: 'grid', kind: 'street', hit: ['b2'],
    note: '② Free Festival Bus at the Goat Street Station　④ Fox Street is closed　⑤ farmers’ market at Garden Square',
    q: 'What can we learn about the farmers’ market from the map?', kw: ['farmers’ market', 'from the map'],
    say: ['先找 farmers’ market：在 Garden Square（Lion Road 和 Hippo Road 中間）', 'Garden Square 旁邊就有 Metro，貼著 Koala Street → Koala Street Station', '花市隔著 Lion Road ✗；節慶在別的街區 ✗；Puppy Street 那站沒有 157 ✗'],
    o: ['The farmers’ market is next to the flower market.', 'The farmers’ market and the festival are on the same block.', 'You can go to the farmers’ market by taking Bus No. 157 to Puppy Street.', 'The nearest metro station to the farmers’ market is the Koala Street Station.'], a: 3, why: 'Garden Square 的地鐵站就在 Koala Street 旁。' },
  { src: '113 年會考 26 題', label: '街道圖（推薦方式）', type: 'grid', kind: 'street', hit: ['t1'],
    note: '② Free Festival Bus at the Goat Street Station　④ Fox Street is closed　⑤ Garden Square: no car parking',
    q: 'What is recommended to people who want to visit the festival?', kw: ['recommended'],
    say: ['recommend ＝ 推薦；回去看說明 1～6 條', '第 2 條：歡迎搭 Goat Street 站的免費節慶公車（左上角）', 'Fox Street 封路 ✗、Garden Square 不能停車 ✗、沒說要週末去 ✗'],
    o: ['Using the free festival bus service.', 'Visiting the festival on the weekend.', 'Entering Satyr’s Park from Fox Street.', 'Parking in Garden Square and walking to the festival.'], a: 0, why: '說明第 2 條：歡迎搭免費節慶公車。' },
  { src: '106 年會考 29 題', label: '路線圖（Orange Island）', type: 'net', kind: 'route', hit: ['Apple City|Orange Island'],
    note: '③ Dashing Shuttle is the first in the country to open a bus line between Apple City and Orange Island. From July 1, …',
    q: 'What can we learn from the reading?', kw: ['from the reading'],
    say: ['每一條線是一條公車路線；這張是 7 月 1 日以後的路線', '第 3 點：Dashing 是全國「第一家」開 Apple City–Orange Island 路線的', '所以改線前沒有車到 Orange Island ✓；Grape Town 改線後要轉車，變慢 ✗'],
    o: ['No buses go from Apple City to Orange Island before the bus line changes.', 'Before July 1, those who want to visit Mango Island have to take a bus at Berry City.', 'Traveling from Apple City to Grape Town will take less time after the bus line changes.', 'Before July 1, Dashing Shuttle does not have buses from Apple City to Peach City.'], a: 0, why: '「全國第一家」開這條線 → 以前沒有。' },
  { src: '106 年會考（改編）', label: '路線圖（去 Grape Town）', type: 'net', kind: 'route', hit: ['Apple City|Guava Town', 'Guava Town|Grape Town', 'Apple City|Banana Town', 'Banana Town|Grape Town'],
    note: '④ The bus line between Apple City and Grape Town will stop running on June 30.',
    q: 'From July 1, how can you travel from Apple City to Grape Town?', kw: ['From July 1', 'from Apple City to Grape Town'],
    say: ['找 Apple City 和 Grape Town：兩個點之間沒有直接的線', '沿著線走：Apple → Guava → Grape，或 Apple → Banana → Grape', '要在 Guava Town 或 Banana Town 轉車（第 4 點也這樣說）'],
    o: ['Take a bus from Apple City to Grape Town.', 'Change buses at Guava Town or Banana Town.', 'Change buses at Melon City.', 'Take a bus to Berry City and walk.'], a: 1, why: '6 月 30 日後沒有直達車，要在 Guava Town 或 Banana Town 轉車。' }
];
var MQ = [
  { m: 0, q: 'Stacy has a Card for Zones 1-2. Which two places can she visit with it?', o: MAP[0].o, a: 1, why: MAP[0].why },
  { m: 0, q: 'Which place is in Zone 3?', o: ['The White Lake Main Station.', 'The Museum of White Lake City History.', 'White Lake.', 'The White Lake Castle.'], a: 3, why: 'ⓔ White Lake Castle 在最外圈的 Zone 3。' },
  { m: 1, q: MAP[1].q, o: MAP[1].o, a: 3, why: MAP[1].why, src: '113 年會考' },
  { m: 2, q: MAP[2].q, o: MAP[2].o, a: 0, why: MAP[2].why, src: '113 年會考' },
  { m: 1, q: 'Which street is closed during the festival?', o: ['Duck Street.', 'Fox Street.', 'Koala Street.', 'Puppy Street.'], a: 1, why: '說明第 4 條：Fox Street 封路，地圖上也有路障。' },
  { m: 3, q: 'What can we learn from the reading?', o: MAP[3].o, a: 0, why: MAP[3].why, src: '106 年會考' },
  { m: 4, q: MAP[4].q, o: MAP[4].o, a: 1, why: MAP[4].why },
  { m: 4, q: 'From July 1, which place can you NOT go to from Apple City without changing buses?', o: ['Lemon City.', 'Berry City.', 'Grape Town.', 'Mango Island.'], a: 2, why: 'Apple City 和 Grape Town 之間沒有線，要轉車。' }
];
var ZP = { a: [0.06, 0.24, 'Main Station'], b: [0.02, -0.03, 'History Museum'], c: [-0.5, 0.2, 'Modern Art Museum'], d: [0.5, -0.2, 'White Lake'], e: [0.72, -0.48, 'Castle'], f: [-0.8, 0.48, 'Airport'] };
function drawMap(ctx, x, y, w, h, d, step, a, k) {
  rr(ctx, x, y, w, h, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
  var f = 12 * k + 3, pad = 8, u = step === 2 ? a : 1, mh = d.note ? h - f * 3.4 : h;
  if (d.type === 'zones') {
    var R = Math.min(w * 0.3, mh * 0.44), cx = x + w * 0.36, cy = y + mh * 0.5;
    [[1, hexA(C.muted, 0.45), 'Zone 3'], [0.66, '#ececec', 'Zone 2'], [0.34, '#fff', 'Zone 1']].forEach(function (z, i) {
      ctx.beginPath(); ctx.arc(cx, cy, R * z[0], 0, Math.PI * 2); ctx.fillStyle = z[1]; ctx.fill();
      var hz = step >= 2 && d.zones.indexOf(3 - i) >= 0;
      ctx.save(); if (hz) ctx.globalAlpha = u; ctx.setLineDash(hz ? [] : [5, 4]); ctx.strokeStyle = hz ? C.teal : C.muted; ctx.lineWidth = hz ? 3.5 : 1.2; ctx.stroke(); ctx.restore();
      ctx.font = font(f * (step === 1 ? 1.05 : 0.95), true, true); ctx.fillStyle = step === 1 ? C.warning : C.text; ctx.textAlign = 'center'; ctx.fillText(z[2], cx, cy - R * z[0] + f * 1.1);
    });
    Object.keys(ZP).forEach(function (key) {
      var p = ZP[key], px = cx + p[0] * R, py = cy + p[1] * R, isH = step >= 2 && d.hit.indexOf(key) >= 0;
      ctx.beginPath(); ctx.arc(px, py, f * 0.85, 0, Math.PI * 2); ctx.fillStyle = isH ? C.success : '#fff'; ctx.fill(); ctx.strokeStyle = isH ? C.success : C.text; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = font(f, true, true); ctx.fillStyle = isH ? '#fff' : C.text; ctx.textAlign = 'center'; ctx.fillText(key, px, py + 1);
    });
    var lx = x + w * 0.7, ly = y + mh * 0.18;
    ctx.font = font(f * 0.95, false, true); ctx.textAlign = 'left';
    Object.keys(ZP).forEach(function (key, i) { var isH = step >= 2 && d.hit.indexOf(key) >= 0; ctx.fillStyle = isH ? C.success : C.text; fitFont(ctx, key + '  ' + ZP[key][2], f * 0.95, w * 0.29, isH, true); ctx.fillText(key + '  ' + ZP[key][2], lx, ly + i * f * 1.9); });
  } else if (d.type === 'grid') {
    var gx = x + pad, gy = y + pad, gw = w - pad * 2, gh = mh - pad * 2, P = function (v, s) { return s ? gy + v * gh : gx + v * gw; };
    ctx.fillStyle = '#d9d9d9'; ctx.fillRect(gx, gy, gw, gh);
    GRID.blocks.forEach(function (b) {
      var bx = P(b[1]), by = P(b[2], 1), bw = P(b[3]) - bx, bh = P(b[4], 1) - by, isH = step >= 2 && d.hit.indexOf(b[0]) >= 0;
      ctx.fillStyle = '#fff'; ctx.fillRect(bx, by, bw, bh);
      if (isH) { ctx.save(); ctx.globalAlpha = u; hiBox(ctx, bx, by, bw, bh, C.teal); ctx.restore(); }
      var fs = f * 0.88;
      b[5].forEach(function (t, i) { fitFont(ctx, t, fs, bw - 6, i === 0 || /Park|Square|Market/.test(t), true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(t, bx + bw / 2, by + bh / 2 + (i - (b[5].length - 1) / 2) * fs * 1.35); });
    });
    ctx.font = font(f * 0.82, step === 1, true); ctx.fillStyle = step === 1 ? C.warning : '#555'; ctx.textAlign = 'center';
    GRID.roads.forEach(function (r) { ctx.fillText(r[0], gx + gw / 2, P((r[1] + r[2]) / 2, 1)); });
    GRID.streets.forEach(function (s) {
      var sx = P((s[1] + s[2]) / 2), sy = P((s[3] + s[4]) / 2, 1);
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.PI / 2); ctx.fillText(s[0], 0, 0); ctx.restore();
    });
    var fx0 = P(0.6), fx1 = P(0.64);
    [0.44, 0.68].forEach(function (v) { var by = P(v, 1); ctx.fillStyle = C.primary; for (var i = 0; i < 4; i++) ctx.fillRect(fx0 + i * (fx1 - fx0) / 4, by - 3, (fx1 - fx0) / 8, 6); });
  } else if (d.type === 'net') {
    var nx = x + pad + w * 0.04, ny = y + pad, nw = w - pad * 2 - w * 0.08, nh = mh - pad * 2, Q = function (n) { var p = NET.nodes[n]; return [nx + p[0] * nw, ny + p[1] * nh]; };
    rr(ctx, nx - w * 0.02, ny, nw + w * 0.04, nh, 30); ctx.fillStyle = '#eef0f2'; ctx.fill();
    var hit = step >= 2 ? d.hit : [];
    NET.edges.forEach(function (e) {
      var ab = e.split('|'), p = Q(ab[0]), q = Q(ab[1]), isH = hit.indexOf(e) >= 0;
      ctx.save(); if (isH) ctx.globalAlpha = u;
      ctx.strokeStyle = isH ? C.success : '#777'; ctx.lineWidth = isH ? 4 : 1.6; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); ctx.restore();
    });
    Object.keys(NET.nodes).forEach(function (n) {
      var p = Q(n), on = hit.some(function (e) { return e.split('|').indexOf(n) >= 0; });
      ctx.beginPath(); ctx.arc(p[0], p[1], 4 * k + 2, 0, Math.PI * 2); ctx.fillStyle = on ? C.success : C.text; ctx.fill();
      ctx.font = font(f * 0.9, on || n === 'Apple City', true); ctx.fillStyle = on ? C.success : C.text;
      if (n === 'Apple City') { ctx.textAlign = 'left'; ctx.fillText(n, p[0] + 10, p[1] + 2); return; }
      var right = NET.nodes[n][0] < 0.5;
      ctx.textAlign = right ? 'left' : 'right'; ctx.fillText(n, p[0] + (right ? 8 : -8), p[1] - f * 0.7);
    });
    ctx.font = font(f * 0.82, step === 1, true); ctx.fillStyle = step === 1 ? C.warning : C.muted; ctx.textAlign = 'right'; ctx.fillText('each ●—● = a bus line', x + w - pad, ny + nh - f * 0.5);
  }
  if (d.note) {
    var top = y + mh + f * 0.2;
    wrapL(ctx, d.note, x + pad, top, w - pad * 2, f * 0.9, step >= 2 ? C.secondary : C.muted, step >= 2, true, 2);
  }
}
var MAP_ST = ['地圖題：先看題目要找什麼', '① 先看圖例、路名和方位', '② 在圖上找到題目說的地方', '③ 沿著路線或區域推', '④ 選出答案'];
function drawMapScene(ctx, w, h, d, step, stepAt, now) { drawFrame(ctx, w, h, d, step, stepAt, now, MAP_ST, drawMap); }

/* 練習題的圖：用畫布畫一次、存成圖片 */
function figImg(d, draw) {
  if (d._img) return d._img;
  var W = 600, H = 400, cv = document.createElement('canvas'), ctx;
  cv.width = W * 2; cv.height = H * 2; ctx = cv.getContext('2d'); ctx.scale(2, 2);
  draw(ctx, 0, 0, W, H, d, 0, 1, textK(W * 1.4, H));
  d._img = cv.toDataURL('image/png');
  return d._img;
}
function adapted(src) { return /改編/.test(src) ? src : src.replace(/\s*(\d+ 題|Chart \d)$/, '') + '（改編）'; }
function figHtml(src) { return '<img alt="" src="' + src + '" style="display:block;width:100%;max-width:560px;margin:8px auto;border-radius:10px;border:1px solid var(--border)">'; }
function docHtml(d) {
  var rows = (d.hdr ? '<tr>' + d.hdr.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' : '') + d.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('');
  return '<div class="passage en"><div class="doc"><h4>' + esc(d.title) + '</h4><table>' + rows + '</table>' + (d.notes ? '<ul>' + d.notes.map(function (n) { return '<li class="small">' + esc(n) + '</li>'; }).join('') + '</ul>' : '') + '</div></div>';
}

/* ===== 4. 題組（會考原題） ===== */
var SETS = [{"src": "104 年會考 19–20 題", "title": "Howell’s Bowl 的點菜單", "kind": "read", "direction": "先看題目找條件（哪幾樣、什麼時間），再回到點菜單和海報找對應的那一列。", "html": "<p>Last Saturday, Ginny and her friends had lunch at Howell’s Bowl. Here is their order, and the poster of the restaurant.</p><div class=\"doc\"><h4>Howell’s Bowl</h4><div class=\"small\" style=\"text-align:center\">Table 2　3 person(s)　Order taken by Fred　12:30 12/23</div><table><tr><td>1</td><td>pumpkin pie</td><td>220 x 2</td></tr><tr><td>2</td><td>cheese cake</td><td>120 x 1</td></tr><tr><td>3</td><td>milk shake (chocolate) (large)</td><td>200 x 2</td></tr><tr><td>4</td><td>milk shake (banana)</td><td>110 x 1</td></tr><tr><td>5</td><td>chicken sandwich</td><td>100 x 1</td></tr><tr><td>6</td><td>chicken sandwich (with cheese)</td><td>120 x 1</td></tr><tr><td>7</td><td>cola (no ice)</td><td>65 x 1</td></tr><tr><td>8</td><td>orange juice (no ice)</td><td>90 x 1</td></tr><tr><td>9</td><td>grape juice</td><td>95 x 1</td></tr></table><p style=\"text-align:right;margin:6px 0 0\"><b>Total Price: $ 1,540</b></p></div><div class=\"doc\"><h4>Howell’s Bowl</h4><div class=\"small\" style=\"text-align:center\">poster 海報</div><table><tr><td>Open Hours:</td><td>11:30 am - 11:30 pm</td></tr><tr><td></td><td>Tues. to Sun.</td></tr><tr><td>Joy Time: 20% off</td><td>2:00 - 4:00 pm</td></tr><tr><td></td><td>9:30 - 11:30 pm</td></tr></table></div>", "qs": [{"q": "On the order list, Ginny ordered a sandwich with cheese, a fruit milk shake, and a fruit drink without ice. How much did she have to pay for her food?", "o": ["$300.", "$320.", "$385.", "$410."], "a": 1, "t": "calc", "why": "起司三明治 120＋香蕉奶昔 110（水果口味）＋柳橙汁去冰 90（水果飲料、no ice）＝ 320。葡萄汁沒有去冰，不是她點的。", "ev": "chicken sandwich (with cheese)"}, {"q": "Ginny wants to go to Howell’s Bowl again during Joy Time. When will she possibly go there?", "o": ["11:00 a.m. on Wednesday.", "2:30 p.m. on Monday.", "8:00 p.m. on Friday.", "10:00 p.m. on Thursday."], "a": 3, "t": "cond", "why": "Joy Time 是 2:00–4:00 pm 和 9:30–11:30 pm，而且只開星期二到星期日 → 星期四晚上十點。星期一不營業；11:00 a.m. 還沒開門；8:00 p.m. 不在 Joy Time。", "ev": "Joy Time: 20% off"}]}, {"src": "105 年會考 21–22 題", "title": "Tina 的暑期課表", "kind": "read", "direction": "課表題：先找題目給的條件，再一欄一欄（一天一天）核對。", "html": "<p>Here is the schedule with the notice of the summer school that Tina goes to.</p><div class=\"doc\"><table><tr><th>Time</th><th>Mon.</th><th>Tues.</th><th>Wed.</th><th>Thurs.</th><th>Fri.</th></tr><tr><td>09:30 ~ 10:30</td><td>English</td><td>Computer</td><td>English</td><td>English</td><td>Piano</td></tr><tr><td>10:40 ~ 11:40</td><td>Piano</td><td>English</td><td>Painting</td><td>Dancing</td><td>Dancing</td></tr><tr><td>13:30 ~ 14:30</td><td>Tennis</td><td>Painting</td><td>Tennis</td><td>Painting</td><td>Computer</td></tr><tr><td>14:40 ~ 15:40</td><td>Baseball</td><td>Baseball</td><td>Swimming</td><td>Basketball</td><td>Basketball</td></tr></table></div><div class=\"doc\"><h4>NOTICE</h4><ul><li>The school restaurant is closed during the summer school (7/4~7/31). Please bring your own lunch. If you need to order lunch, please tell your class leader the day before.</li><li>Dancing shoes can be borrowed with your summer school card. Please find Mr. Shum in Room 117.</li><li>During the third week, the gym will be used for the High School Ball Games. Please go to the playground for the basketball classes of the week.</li></ul></div><p class=\"small\">schedule 課表</p>", "qs": [{"q": "What do we know from the notice?", "o": ["The summer school is three weeks long.", "Students can order lunch from the school restaurant.", "There are basketball classes in the gym every week except the third week.", "Those who need to borrow dancing shoes must tell Mr. Shum the day before."], "a": 2, "t": "cond", "why": "第三週體育館借給高中球賽，籃球課改到操場 → 其他週都在體育館上。7/4～7/31 是四週；餐廳暑假不開；要「前一天說」的是訂午餐，不是借舞鞋。", "ev": "Please go to the playground for the basketball classes of the week."}, {"q": "Which day was Tina talking about?", "o": ["Monday.", "Tuesday.", "Wednesday.", "Thursday."], "a": 2, "t": "cond", "why": "有英文課（Mr. Reed 給單字）、有美術課、下午兩堂體育、沒有電腦課 → 星期三（English、Painting、Tennis、Swimming）。星期二有電腦課；星期一沒有美術課；星期四下午只有一堂體育。", "ev": "", "lead": "Below is what Tina told her friends about the classes in her summer school schedule.\n\nMr. Reed was really crazy to give us so many new words at one time. Who can possibly remember all of them in a night? In our art class, when Ms. Grant asked us to draw a picture, I just drew a mad me looking at Mr. Reed. But then I totally forgot about Mr. Reed after two hours of PE classes in the afternoon. I was just too tired to think! Luckily, there was no computer class today to make it a really bad day."}]}, {"src": "109 年會考 20–21 題", "title": "Sunny Market 的集點廣告", "kind": "read", "direction": "廣告題：注意日期、數字和 EXCEPT、only 這類條件字。", "html": "<p>Here is an ad for Sunny Market.</p><div class=\"doc\"><h4>Sunny Market</h4><p>From Jan. 4 to Feb. 4, for each $50 you spend (on anything EXCEPT books and CDs) at Sunny Market, you’ll get a Sunny Sun picture ☀. (2 pictures for every $100, 3 pictures for every $150, …)</p><p>With Sunny Sun pictures, you can get one of the prizes below for free or at low prices!!　Prizes: Sunny Cup ☕｜Desserts: Chocolate, Fruitcake, Ice cream</p><ul><li>★ Collect 12 pictures, and you can get a Sunny Cup for free!</li><li>★ Collect 10 pictures, and you can get any of the desserts on the right for free!</li><li>★ Collect 6 pictures, and you can buy a Sunny Cup for $200, or any of the desserts on the right for $100!</li><li>★ From Jan. 4 to Feb. 10, you can use Sunny Sun pictures to get Sunny Cups or desserts.</li></ul></div>", "qs": [{"q": "From the ad, which is true about Sunny Sun pictures?", "o": ["The first day to use Sunny Sun pictures is Feb. 4.", "The last day to collect Sunny Sun pictures is Feb. 10.", "You cannot use Sunny Sun pictures to get free desserts.", "You cannot get Sunny Sun pictures when you buy books."], "a": 3, "t": "cond", "why": "買東西「除了書和 CD」才送貼紙 → 買書拿不到。集點到 2/4、兌換到 2/10；集 10 張可以免費換甜點。", "ev": "on anything EXCEPT books and CDs"}, {"q": "Sammy has 7 Sunny Sun pictures. She wants to get a Sunny Cup. How can she get one?", "o": ["Use 6 Sunny Sun pictures and pay $100.", "Use 6 Sunny Sun pictures and pay $200.", "Spend $150 to get 3 more Sunny Sun pictures.", "Spend $200 to get 4 more Sunny Sun pictures."], "a": 1, "t": "calc", "why": "7 張不到 12 張，不能免費換；滿 6 張可以用 $200 買杯子。再花 $150 只到 10 張、花 $200 只到 11 張，都不夠 12 張。", "ev": "buy a Sunny Cup for $200"}]}, {"src": "113 年會考 24–25 題", "title": "Baker’s Kitchen 的出爐時間", "kind": "read", "direction": "時刻表題：要「全部都買到」，就看最晚的那一個時間。", "html": "<div class=\"doc\"><h4>BAKER’S KITCHEN</h4><div class=\"small\" style=\"text-align:center\">Since 1993</div><p>We Give You the Taste of the Good Life. Want to be the first to bring our popular breads home? Here is when they come fresh out of the oven every day.</p><table><tr><td>French bread</td><td>7:30am</td><td>bagels</td><td>11:30am</td></tr><tr><td>bread rolls</td><td>8:30am</td><td>pretzels</td><td>2:30pm (*Friday only)</td></tr><tr><td>croissants</td><td>9:30am (*Friday only)</td><td>challah</td><td>3:30pm</td></tr><tr><td>white bread</td><td>10:30am</td><td>farm bread</td><td>4:30pm</td></tr></table><p>All breads at half price after 8pm (after 7pm on Saturdays and Sundays)</p><p>MEMBERS ONLY: Become a Baker’s Kitchen member for only $100 and you can save 10% on all your shopping at Baker’s Kitchen.</p><p>Business hours: Mon. to Fri., 7:30am to 9pm, Sat. &amp; Sun., 7:30am to 8pm</p></div><p class=\"small\">oven 烤爐</p>", "qs": [{"q": "Kevin is going to buy some fresh bread at Baker’s Kitchen. He loves white bread, his mom likes farm bread, his father enjoys bagels, and his sister eats only challah. Which is the earliest possible time for him to get all these breads for his family?", "o": ["11:00am.", "4:00pm.", "5:00pm.", "7:00pm."], "a": 2, "t": "calc", "why": "白吐司 10:30、貝果 11:30、哈拉麵包 3:30、農場麵包 4:30 → 最晚出爐的是 4:30pm，選項裡最早能全部買到的是 5:00pm。", "ev": "farm bread"}, {"q": "What do we know about Baker’s Kitchen?", "o": ["It is open five days a week.", "Its breads are half price one hour before closing.", "Its croissants and pretzels are sold on weekends.", "Its members can save $100 when they shop on Fridays."], "a": 1, "t": "cond", "why": "平日 9pm 打烊、8pm 後半價；週末 8pm 打烊、7pm 後半價 → 都是打烊前一小時。它天天營業；可頌和蝴蝶餅只在星期五；會員是「花 $100 入會、打九折」。", "ev": "All breads at half price after 8pm (after 7pm on Saturdays and Sundays)"}]}, {"src": "114 年會考 24–25 題", "title": "White Lake City Card", "kind": "read", "direction": "票價表題：先確定「哪一天、去哪一區」，再查表、算錢。", "html": "<div class=\"doc\"><h4>Buy a White Lake City Card When You’re in the City</h4><p>① With any of the Cards, you can</p><ul><li>visit the city by metro, bus, or train as many times as you want. *</li><li>take one child under 12 with you for free.</li><li>save 20% on tickets to public museums.</li></ul><p>② The 1-day, 3-day, and 5-day Cards are for trips from Monday to Friday, and the Weekend Card is for trips on weekends and holidays.</p><p>③ Check the map and buy the right Card for the zones you’ll be entering.</p><table><tr><th>Card</th><th>Zone 1</th><th>Zones 1-2</th><th>Zones 1-3</th></tr><tr><td>1-day</td><td>$20</td><td>$40</td><td>$60</td></tr><tr><td>3-day</td><td>$40</td><td>$60</td><td>$80</td></tr><tr><td>5-day</td><td>$50</td><td>$80</td><td>$110</td></tr><tr><td>Weekend</td><td>$30</td><td>$50</td><td>$80</td></tr></table><p class=\"small\">* The Cards are only for trips inside the three zones.</p><p>Map（原卷是同心圓地圖）：Zone 1 — ⓐ White Lake Main Station, ⓑ Museum of White Lake City History｜Zone 2 — ⓒ Museum of Modern Art, ⓓ White Lake｜Zone 3 — ⓔ White Lake Castle｜ⓕ White Lake Airport</p></div><p class=\"small\">zone 區</p>", "qs": [{"q": "What can you do with a White Lake City Card?", "o": ["Save 20% on children’s train tickets.", "Visit any public museum in the city for free.", "Take a train to places out of the three zones.", "Move around the city by metro as much as you want."], "a": 3, "t": "cond", "why": "卡片可以無限次搭地鐵、公車、火車。博物館是打八折不是免費；只限三區內；免費的是「帶一位 12 歲以下的小孩」，不是小孩車票打折。", "ev": "visit the city by metro, bus, or train as many times as you want"}, {"q": "Stacy is going to White Lake City and is staying at a hotel near the White Lake Main Station. She wants to visit the Museum of White Lake City History on Friday and see White Lake on Saturday. If she plans to buy (a) White Lake City Card(s), which of the four choices will be best for her and cost her the least?", "o": ["A 3-day Card for Zone 1.", "A Weekend Card for Zones 1-3.", "A 1-day Card for Zone 1 and a Weekend Card for Zones 1-2.", "A 1-day Card for Zones 1-2 and a Weekend Card for Zones 1-2."], "a": 2, "t": "calc", "why": "星期五去 ⓑ（Zone 1）→ 1-day Zone 1 $20；星期六去 ⓓ（Zone 2）→ Weekend Zones 1-2 $50；共 $70 最省。3 日卡只能平日用、也到不了 Zone 2；週末卡星期五不能用；(D) 要 $90。", "ev": "the Weekend Card is for trips on weekends and holidays"}]}, {"src": "115 年會考 24–25 題", "title": "The Marigolds’ Home 宣傳手冊", "kind": "read", "direction": "手冊題：看清楚規則寫的「哪裡」不可以做「什麼」。（第 26 題需要看地圖，這裡略過。）", "html": "<p>This is a brochure for the Marigolds’ Home.</p><div class=\"doc\"><h4>The Marigolds’ Home</h4><p>Opening times: March to October 10:00-17:00｜November to February 10:00-16:00｜Closed on Mondays</p><p>Map: ❶ Main Gate ❷ Butterfly Garden ❸ Playground ❹ Family Library ❺ Main House ❻ The Rabbit’s Temple ❼ Sir Archie’s House ❽ Farmyard ❾ Rose Garden　🎁 Gift Shops　☕ Café</p><p>To make sure you enjoy your visit to The Marigolds’ Home, we’d like to ask you to follow the rules below:</p><ul><li>1. Pets are not allowed in any areas of the Marigolds’ Home.</li><li>2. Eating and drinking are not allowed inside the buildings, except in the café.</li><li>3. Picture-taking is not allowed inside Sir Archie’s House.</li><li>4. Please take off your shoes before entering the Rabbit’s Temple.</li></ul><p>Become a member and save 10% on tickets and 30% on all items in the gift shops. To join, visit www.themarigoldshome.com.</p></div><p class=\"small\">brochure 宣傳手冊</p>", "qs": [{"q": "Which question can the brochure answer?", "o": ["Can I order tickets online?", "How much are the tickets?", "How can I get to the Marigolds’ Home?", "When can I visit the Marigolds’ Home?"], "a": 3, "t": "detail", "why": "手冊寫了開放時間和星期一休館 → 能回答「什麼時候可以去」。網路上能入會，但沒說能訂票；票價、交通方式都沒寫。", "ev": "Opening times"}, {"q": "What breaks the rules for visitors to the Marigolds’ Home?", "o": ["Eating burgers in the Rose Garden.", "Taking pictures in the Main House.", "Entering the Rabbit’s Temple without shoes.", "Taking pet dogs for a walk on the playground."], "a": 3, "t": "cond", "why": "規則 1：所有區域都不能帶寵物 → 帶狗去遊戲場散步違規。玫瑰園在戶外，可以吃東西；只有 Sir Archie’s House 不能拍照；進 Rabbit’s Temple 本來就要脫鞋。", "ev": "1. Pets are not allowed in any areas of the Marigolds’ Home."}]}, {"src": "108 年會考 29–32 題", "title": "什麼時候喝咖啡最好？", "kind": "read", "direction": "文章配圖表：先讀懂文章說的規則，再到圖上找符合的點。", "html": "<div class=\"doc\"><h4>VOF News　16/01/2015</h4><p>For many people, having a cup of coffee right out of bed is the best way to start a day. But a report from Asap Science says otherwise. It says the worst time for coffee is soon after we get up. When we wake up, our bodies start to make cortisol. Cortisol helps us to think clearly and be quick to understand and act. The cortisol levels rise after we wake up and climb to the highest in about an hour. So there are two problems when we drink coffee during this time: (1) our bodies will make less cortisol, and (2) the cortisol will make coffee less useful. And that’s why some of us drink more and more coffee.</p><p>Then, when’s the best time to have coffee? When the cortisol levels are going down, the report says. Cortisol levels are usually highest between 8 a.m. and 9 a.m., between noon and 1 p.m., and between 5:30 p.m. and 6:30 p.m. So if you want to have coffee, enjoy it after these times, and this popular drink will help you the most.</p></div><p class=\"small\">cortisol 皮質醇　level 數值；濃度</p><p class=\"small\">第 31 題的圖（依原卷重繪）：</p><svg viewBox=\"0 0 640 260\" width=\"640\" font-family=\"sans-serif\" font-size=\"12\"><line x1=\"50\" y1=\"220.0\" x2=\"620\" y2=\"220.0\" stroke=\"#ddd\"/><text x=\"44\" y=\"224.0\" text-anchor=\"end\">0</text><line x1=\"50\" y1=\"180.0\" x2=\"620\" y2=\"180.0\" stroke=\"#ddd\"/><text x=\"44\" y=\"184.0\" text-anchor=\"end\">5</text><line x1=\"50\" y1=\"140.0\" x2=\"620\" y2=\"140.0\" stroke=\"#ddd\"/><text x=\"44\" y=\"144.0\" text-anchor=\"end\">10</text><line x1=\"50\" y1=\"100.0\" x2=\"620\" y2=\"100.0\" stroke=\"#ddd\"/><text x=\"44\" y=\"104.0\" text-anchor=\"end\">15</text><line x1=\"50\" y1=\"60.0\" x2=\"620\" y2=\"60.0\" stroke=\"#ddd\"/><text x=\"44\" y=\"64.0\" text-anchor=\"end\">20</text><line x1=\"50\" y1=\"20.0\" x2=\"620\" y2=\"20.0\" stroke=\"#ddd\"/><text x=\"44\" y=\"24.0\" text-anchor=\"end\">25</text><text x=\"50.0\" y=\"236\" text-anchor=\"middle\">12 Midnight</text><text x=\"121.2\" y=\"236\" text-anchor=\"middle\">3</text><text x=\"192.5\" y=\"236\" text-anchor=\"middle\">6</text><text x=\"263.8\" y=\"236\" text-anchor=\"middle\">9</text><text x=\"335.0\" y=\"236\" text-anchor=\"middle\">12 Noon</text><text x=\"406.2\" y=\"236\" text-anchor=\"middle\">3</text><text x=\"477.5\" y=\"236\" text-anchor=\"middle\">6</text><text x=\"548.8\" y=\"236\" text-anchor=\"middle\">9</text><text x=\"620.0\" y=\"236\" text-anchor=\"middle\">12 Midnight</text><text x=\"335.0\" y=\"254\" text-anchor=\"middle\">AM ←　→ PM</text><polyline fill=\"none\" stroke=\"#333\" stroke-width=\"2.5\" points=\"50.0,172.0 168.8,172.0 192.5,168.0 216.2,148.0 230.5,100.0 247.1,36.0 263.8,68.0 287.5,100.0 311.2,140.0 325.5,148.0 344.5,116.0 358.8,124.0 382.5,148.0 406.2,164.0 430.0,172.0 453.8,164.0 470.4,112.0 484.6,124.0 501.2,164.0 525.0,176.0 548.8,180.0 572.5,172.0 586.8,160.0 603.4,168.0 620.0,172.0\"/><circle cx=\"216.2\" cy=\"148.0\" r=\"4\" fill=\"#b55\"/><text x=\"198.2\" y=\"142.0\" font-weight=\"bold\" font-size=\"15\">A</text><circle cx=\"230.5\" cy=\"100.0\" r=\"4\" fill=\"#b55\"/><text x=\"212.5\" y=\"94.0\" font-weight=\"bold\" font-size=\"15\">B</text><circle cx=\"247.1\" cy=\"36.0\" r=\"4\" fill=\"#b55\"/><text x=\"229.1\" y=\"30.0\" font-weight=\"bold\" font-size=\"15\">C</text><circle cx=\"406.2\" cy=\"164.0\" r=\"4\" fill=\"#b55\"/><text x=\"388.2\" y=\"158.0\" font-weight=\"bold\" font-size=\"15\">D</text><text x=\"14\" y=\"130\" transform=\"rotate(-90 14 130)\" text-anchor=\"middle\">cortisol levels (mg/dl)</text></svg>", "qs": [{"q": "Which idea is talked about in the news?", "o": ["How often we should drink coffee.", "What happens when we have too much coffee.", "How to help the body make the cortisol we need.", "What happens when we have coffee at the wrong time."], "a": 3, "t": "detail", "why": "整篇在說起床後馬上喝咖啡會有什麼問題，以及什麼時候喝最好 → 在錯的時間喝咖啡會怎樣。", "ev": "It says the worst time for coffee is soon after we get up."}, {"q": "What does it mean when someone thinks otherwise about something?", "o": ["They are serious about it.", "They have no idea about it.", "They think differently about it.", "They do not think it is a problem."], "a": 2, "t": "detail", "why": "很多人說起床喝咖啡最好，But 報告說那是最糟的時間 → 想法不同。", "ev": "But a report from Asap Science says otherwise."}, {"q": "The picture below shows how the cortisol levels rise and fall during the day. From the news, which is a good time for coffee?", "o": ["A.", "B.", "C.", "D."], "a": 3, "t": "chart", "why": "文章說：皮質醇「正在下降」時最適合喝咖啡。A、B 在上升，C 在最高點；D 在中午高峰之後往下降。", "ev": "When the cortisol levels are going down, the report says."}, {"q": "What did they think about the news?", "o": ["They wanted to try what it said.", "They were sad about what it said.", "They did not agree with what it said.", "They were not surprised at what it said."], "a": 2, "t": "detail", "why": "四個人都在開玩笑反駁：想喝就喝、喝了才會醒、要別人告訴你什麼時候喝很可悲 → 他們不同意。", "ev": "", "lead": "Four people read the news and wrote what they thought about it.\n\nMike: The best time to drink coffee is when you want to drink coffee.\nSarah: I usually wake up AFTER I drink coffee!\nCharlie: The worst time to drink coffee is when you’re DEAD.\nLisa: If you need someone to tell you when to drink coffee, well, that’s just sad."}]}, {"src": "106 年會考 31–33 題", "title": "全球化與電影市場", "kind": "read", "direction": "文章配長條圖：比較兩個年份時，一國一國看「變多還是變少、變了多少」。", "html": "<div class=\"doc\"><h4>Cinema Times　June 5th, 2005</h4><p>Thanks to globalization, we get to see movies from around the world. If anyone should feel most excited about globalization, it is US movie makers. A study in 2001 shows that, for every 100 people who go to the theater, 85 see US movies. This may be good news for US movie makers, but not for those in other countries.</p><p>Chart 1 shows the percentages (%) of US movies in five countries in 1984 and in 2001; Chart 2 shows the percentages (%) of domestic movies in the five countries in 1984 and in 2001. In Chart 1, we can see that US movies have been popular in foreign markets. In Chart 2, we can see that domestic movies in the five countries are not doing well in their domestic market. The falling market for domestic movies may be a serious problem, but there is something more important. When people welcome US movies with open arms, they in fact also say yes to the American way of thinking. Some people in these countries worry that what is lost may not just be their domestic market for domestic movies, but also their own way of thinking that has been passed down from parents to children.</p><svg viewBox=\"0 0 640 230\" width=\"640\" font-family=\"sans-serif\" font-size=\"13\"><text x=\"320\" y=\"16\" text-anchor=\"middle\" font-weight=\"bold\" font-size=\"15\">Chart 1</text><rect x=\"30\" y=\"24\" width=\"12\" height=\"12\" fill=\"#333\"/><text x=\"46\" y=\"34\">% of US movies in 1984</text><rect x=\"320\" y=\"24\" width=\"12\" height=\"12\" fill=\"#999\"/><text x=\"336\" y=\"34\">% of US movies in 2001</text><rect x=\"54.0\" y=\"136.7\" width=\"33.6\" height=\"59.3\" fill=\"#333\"/><text x=\"70.8\" y=\"132.7\" text-anchor=\"middle\">39</text><rect x=\"90.0\" y=\"124.6\" width=\"33.6\" height=\"71.4\" fill=\"#999\"/><text x=\"106.8\" y=\"120.6\" text-anchor=\"middle\">47</text><text x=\"88.8\" y=\"214\" text-anchor=\"middle\">France</text><rect x=\"174.0\" y=\"123.0\" width=\"33.6\" height=\"73.0\" fill=\"#333\"/><text x=\"190.8\" y=\"119.0\" text-anchor=\"middle\">48</text><rect x=\"210.0\" y=\"104.8\" width=\"33.6\" height=\"91.2\" fill=\"#999\"/><text x=\"226.8\" y=\"100.8\" text-anchor=\"middle\">60</text><text x=\"208.8\" y=\"214\" text-anchor=\"middle\">Italy</text><rect x=\"294.0\" y=\"115.4\" width=\"33.6\" height=\"80.6\" fill=\"#333\"/><text x=\"310.8\" y=\"111.4\" text-anchor=\"middle\">53</text><rect x=\"330.0\" y=\"101.8\" width=\"33.6\" height=\"94.2\" fill=\"#999\"/><text x=\"346.8\" y=\"97.8\" text-anchor=\"middle\">62</text><text x=\"328.8\" y=\"214\" text-anchor=\"middle\">Spain</text><rect x=\"414.0\" y=\"72.9\" width=\"33.6\" height=\"123.1\" fill=\"#333\"/><text x=\"430.8\" y=\"68.9\" text-anchor=\"middle\">81</text><rect x=\"450.0\" y=\"83.5\" width=\"33.6\" height=\"112.5\" fill=\"#999\"/><text x=\"466.8\" y=\"79.5\" text-anchor=\"middle\">74</text><text x=\"448.8\" y=\"214\" text-anchor=\"middle\">UK</text><rect x=\"534.0\" y=\"95.7\" width=\"33.6\" height=\"100.3\" fill=\"#333\"/><text x=\"550.8\" y=\"91.7\" text-anchor=\"middle\">66</text><rect x=\"570.0\" y=\"79.0\" width=\"33.6\" height=\"117.0\" fill=\"#999\"/><text x=\"586.8\" y=\"75.0\" text-anchor=\"middle\">77</text><text x=\"568.8\" y=\"214\" text-anchor=\"middle\">Germany</text><line x1=\"30\" y1=\"196\" x2=\"630\" y2=\"196\" stroke=\"#333\"/></svg><svg viewBox=\"0 0 640 230\" width=\"640\" font-family=\"sans-serif\" font-size=\"13\"><text x=\"320\" y=\"16\" text-anchor=\"middle\" font-weight=\"bold\" font-size=\"15\">Chart 2</text><rect x=\"30\" y=\"24\" width=\"12\" height=\"12\" fill=\"#333\"/><text x=\"46\" y=\"34\">% of domestic movies in 1984</text><rect x=\"320\" y=\"24\" width=\"12\" height=\"12\" fill=\"#999\"/><text x=\"336\" y=\"34\">% of domestic movies in 2001</text><rect x=\"54.0\" y=\"127.6\" width=\"33.6\" height=\"68.4\" fill=\"#333\"/><text x=\"70.8\" y=\"123.6\" text-anchor=\"middle\">45</text><rect x=\"90.0\" y=\"132.2\" width=\"33.6\" height=\"63.8\" fill=\"#999\"/><text x=\"106.8\" y=\"128.2\" text-anchor=\"middle\">42</text><text x=\"88.8\" y=\"214\" text-anchor=\"middle\">France</text><rect x=\"174.0\" y=\"144.3\" width=\"33.6\" height=\"51.7\" fill=\"#333\"/><text x=\"190.8\" y=\"140.3\" text-anchor=\"middle\">34</text><rect x=\"210.0\" y=\"167.1\" width=\"33.6\" height=\"28.9\" fill=\"#999\"/><text x=\"226.8\" y=\"163.1\" text-anchor=\"middle\">19</text><text x=\"208.8\" y=\"214\" text-anchor=\"middle\">Italy</text><rect x=\"294.0\" y=\"162.6\" width=\"33.6\" height=\"33.4\" fill=\"#333\"/><text x=\"310.8\" y=\"158.6\" text-anchor=\"middle\">22</text><rect x=\"330.0\" y=\"168.6\" width=\"33.6\" height=\"27.4\" fill=\"#999\"/><text x=\"346.8\" y=\"164.6\" text-anchor=\"middle\">18</text><text x=\"328.8\" y=\"214\" text-anchor=\"middle\">Spain</text><rect x=\"414.0\" y=\"170.2\" width=\"33.6\" height=\"25.8\" fill=\"#333\"/><text x=\"430.8\" y=\"166.2\" text-anchor=\"middle\">17</text><rect x=\"450.0\" y=\"188.4\" width=\"33.6\" height=\"7.6\" fill=\"#999\"/><text x=\"466.8\" y=\"184.4\" text-anchor=\"middle\">5</text><text x=\"448.8\" y=\"214\" text-anchor=\"middle\">UK</text><rect x=\"534.0\" y=\"170.2\" width=\"33.6\" height=\"25.8\" fill=\"#333\"/><text x=\"550.8\" y=\"166.2\" text-anchor=\"middle\">17</text><rect x=\"570.0\" y=\"171.7\" width=\"33.6\" height=\"24.3\" fill=\"#999\"/><text x=\"586.8\" y=\"167.7\" text-anchor=\"middle\">16</text><text x=\"568.8\" y=\"214\" text-anchor=\"middle\">Germany</text><line x1=\"30\" y1=\"196\" x2=\"630\" y2=\"196\" stroke=\"#333\"/></svg></div><p class=\"small\">globalization 全球化　domestic 當地的；國產的；本國的</p>", "qs": [{"q": "What does the report say about globalization’s influence on the movie world?", "o": ["It has changed the way of making movies.", "It has changed a country’s domestic market for movies.", "It has brought together movie makers from around the world.", "It has helped US movies make more money abroad than in the US."], "a": 1, "t": "detail", "why": "文章說各國的國產片在本國市場表現不好 → 全球化改變了一個國家的國產電影市場。", "ev": "domestic movies in the five countries are not doing well in their domestic market"}, {"q": "What can we learn from the report?", "o": ["The American way of thinking may be changed when it is brought to other countries.", "More and more people are asking their country to help their domestic movie business.", "US movies are popular in foreign markets because English is spoken in many countries.", "The fact that US movies are popular may mean the American way of thinking is popular."], "a": 3, "t": "detail", "why": "大家熱烈歡迎美國電影，其實也接受了美國人的想法 → 美國片受歡迎，可能表示美式思考也受歡迎。", "ev": "When people welcome US movies with open arms, they in fact also say yes to the American way of thinking."}, {"q": "From the charts, which is true?", "o": ["The percentage (%) of US movies has changed the least in Spain.", "In each of the five countries, the percentage (%) of domestic movies has fallen.", "Of all five countries, UK’s domestic movies have the smallest drop in percentage (%).", "When the percentage (%) of domestic movies drops, the percentage of US movies rises."], "a": 1, "t": "chart", "why": "Chart 2：France 45→42、Italy 34→19、Spain 22→18、UK 17→5、Germany 17→16，五國都下降。美國片變化最小的是 UK（−7），不是 Spain（+9）；國產片降最少的是 Germany；UK 的美國片比例也下降了。", "ev": ""}]}, {"src": "111 年會考 23–24 題", "title": "Dangerously Sweet: Sugar", "kind": "read", "direction": "資訊圖表：先看圖例（一支湯匙代表多少），再數、再比較。", "html": "<p>Below is an infographic.</p><div class=\"doc\"><h4>Dangerously Sweet: Sugar</h4><p><b>How much sugar can we have a day?</b>　Man: 9 teaspoons of sugar｜Woman: 6 teaspoons of sugar｜Child: 3 teaspoons of sugar</p><p><b>How much sugar do we have a day?</b>　The UK: 17.1 teaspoons for each person｜Taiwan: 17.75 teaspoons for each person｜The US: 18.75 teaspoons for each person</p><p><b>What does sugar do to our body?</b>　remembering less well, holes in our teeth, liver problems, spending longer time in the bathroom, feeling worried or unhappy easily, getting fat, sleeping less well, looking older than our age, heart problems, stomach problems</p><p><b>Sugar that is hidden in foods and drinks</b>　（🥄 = 4 g of sugar, 1 teaspoon）</p><table><tr><td>ice cream (66 g)</td><td>🥄🥄🥄🥄</td></tr><tr><td>cheesecake (95 g)</td><td>🥄🥄🥄🥄🥄</td></tr><tr><td>orange juice (300 ml)</td><td>🥄🥄🥄🥄🥄🥄🥄</td></tr><tr><td>rice milk (400 ml)</td><td>🥄🥄🥄🥄🥄🥄🥄🥄</td></tr><tr><td>cola (330 ml)</td><td>🥄🥄🥄🥄🥄🥄🥄🥄🥄</td></tr><tr><td>sports drink (590 ml)</td><td>🥄🥄🥄🥄🥄🥄🥄🥄🥄🥄</td></tr><tr><td>grape juice (400 ml)</td><td>🥄🥄🥄🥄🥄🥄🥄🥄🥄🥄🥄🥄</td></tr></table></div><p class=\"small\">infographic 資訊圖表</p>", "qs": [{"q": "What can we learn about sugar from the infographic?", "o": ["There are 4 g of sugar in 66 g of ice cream.", "A woman can eat as much sugar a day as a man can.", "Taiwan eats more sugar for each person than the US does.", "400 ml of rice milk has less sugar than 400 ml of grape juice."], "a": 3, "t": "chart", "why": "米漿 8 匙（32 g）比葡萄汁 12 匙（48 g）少。冰淇淋是 4 匙＝16 g，不是 4 g；女生一天 6 匙、男生 9 匙；台灣 17.75 比美國 18.75 少。", "ev": "rice milk (400 ml)"}, {"q": "What can be a reason why the list of “Sugar that is hidden in foods and drinks” is put in the infographic?", "o": ["To help us understand how sugar hurts our body.", "To show what kinds of foods and drinks are popular with children.", "To tell us that we often have more sugar than we can without knowing it.", "To let us know how much sugar is enough to make foods and drinks taste good."], "a": 2, "t": "detail", "why": "列出常見食物裡「藏」了幾匙糖：一瓶葡萄汁就有 12 匙，超過一個男人一天的量 → 我們常在不知不覺中吃太多糖。", "ev": "Sugar that is hidden in foods and drinks"}]}, {"src": "107 年會考 29–31 題", "title": "動物怎麼甩乾自己", "kind": "read", "direction": "第 31 題原卷是四張長條圖，這裡用文字列出每張圖的數字。", "html": "<p>When we get wet, we need a towel to get ourselves dry. When a dog gets wet, all it needs is to shake its body. A study in 2010 showed that a wet dog can throw off half the water on its body by shaking for less than a second. In fact, this common act of dogs works better than a washing machine.</p><p>The study found that animal shaking begins with the head and ends with the tail. During a shake, the animal’s head, body and skin all move. Smaller animals must shake faster than bigger animals to get water off. For example, in one second, a rat can shake 18 times, a dog 6 times, and a bear 4 times. Bigger animals can get their bodies dry with fewer shakes.</p><p>For animals, shaking is not just about getting themselves dry. It is also about saving their lives. Being wet makes animals heavier, and that makes it harder to run. In the animal world, how fast an animal can run often decides whether it will live or not. Maybe that’s why the “wet-dog shake” has become a common habit of many animals.</p><p class=\"small\">skin 皮膚</p>", "qs": [{"q": "What does the reading say about shaking?", "o": ["Different animals’ shaking begins with different body parts.", "Shaking is a way that animals use to make other animals scared.", "Animals that are not kept as pets do the shaking better than those that are.", "Shaking themselves dry may help animals run faster in dangerous moments."], "a": 3, "t": "detail", "why": "濕了會變重、跑不快，甩乾可以救命 → 危險時跑得比較快。每種動物都是從頭甩到尾。", "ev": "Being wet makes animals heavier, and that makes it harder to run."}, {"q": "What can we learn from the reading?", "o": ["The animal’s tail can help it run more quickly and easily.", "Some animals shake more than they need to get water off.", "The idea of washing machines came from the shaking of dogs.", "Larger animals get themselves drier at each shake than smaller animals."], "a": 3, "t": "detail", "why": "大動物甩比較少次就乾了 → 每甩一次，甩掉的水比小動物多。", "ev": "Bigger animals can get their bodies dry with fewer shakes."}, {"q": "The four pictures show how fast tigers, cats and mice can shake (number of shakes in a second). From the reading, which picture is most likely correct?", "o": ["tiger 10, cat 18, mouse 10", "tiger 4, cat 9, mouse 29", "tiger 7, cat 4, mouse 7", "tiger 29, cat 9, mouse 4"], "a": 1, "t": "chart", "why": "越小的動物甩得越快：老虎最少、貓中間、老鼠最多 → (B)。(D) 剛好相反。", "ev": "Smaller animals must shake faster than bigger animals to get water off."}]}];

/* ===== 5. 講師場景 ===== */
var TOPICS = { calc: { name: '計算（價錢、時間）' }, cond: { name: '對條件（規則、時段）' }, chart: { name: '讀圖表' }, map: { name: '讀地圖、路線' }, detail: { name: '文章細節與主旨' } };
var TOPIC_KEYS = ['calc', 'cond', 'chart', 'map', 'detail'];
var PANELS = {
  map: { title: '圖表與生活文本：先看題目，再找資料', cols: [
    { h: '生活文本', c: 'warning', rows: [['🧾', '菜單、課表、廣告', ''], ['🔎', '圈條件 → 找那一列', '']] },
    { h: '圖表', c: 'secondary', rows: [['📊', '長條圖、折線圖', ''], ['🏷️', '先看標題和圖例', '']] },
    { h: '地圖與路線', c: 'teal', rows: [['🗺️', '分區、街道、路線', ''], ['🧭', '先找起點和終點', '']] }] },
  cond: { title: '條件字：一個字就能改變答案', cols: [
    { h: 'EXCEPT', c: 'primary', rows: [['🚫', '除了…以外', '']] },
    { h: 'only', c: 'warning', rows: [['☝️', '只有（Friday only）', '']] },
    { h: 'not allowed', c: 'purple', rows: [['⛔', '不可以', '']] },
    { h: '* 星號', c: 'teal', rows: [['🔍', '去看下面的小字', '']] }] },
  sum: { title: '總整理：圖表與生活文本', cols: [
    { h: '生活文本', c: 'warning', rows: [['①', '圈出題目的條件', ''], ['②', '回到表格找那一列', ''], ['③', '計算或一個一個刪', '']] },
    { h: '圖表', c: 'secondary', rows: [['🏷️', '標題、圖例、座標軸', ''], ['📈', '比高低、看升降', '']] },
    { h: '地圖', c: 'teal', rows: [['🧭', '起點、終點、路名', ''], ['🔁', '有沒有線相連、要不要轉車', '']] }] }
};
function stAt(t, n, gap) { return clamp(Math.floor((t - 1200) / gap) + 1, 0, n); }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var t = now - startAt, st = stAt(t, 4, 2200), at = startAt + 1200 + (st - 1) * 2200;
  if (s.type === 'dc') drawDocScene(ctx, w, h, DOC[s.i], st, at, now);
  else if (s.type === 'ct') drawChartScene(ctx, w, h, CHT[s.i], st, at, now);
  else if (s.type === 'mp') drawMapScene(ctx, w, h, MAP[s.i], st, at, now);
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：生活文本、圖表、地圖 ===== */
function noteHtml(d, step) {
  return sayBtn(enKey(d.q)) + '<span class="en">' + esc(d.q) + '</span>' + (step >= 4 ? '<br><b style="color:' + C.success + '">✓ <span class="en">' + esc(ABCD[d.a] + ' ' + d.o[d.a]) + '</span></b>　' + esc(d.why) : '');
}
function wait(s) { return s === 0 ? 1800 : 2600; }
var dc = stepper(function () { return 4; }, wait), ct = stepper(function () { return 4; }, wait), mp = stepper(function () { return 4; }, wait);
dc.render = function () { fillSel('dcSel', DOC, dc.i); $('dcNote').innerHTML = noteHtml(DOC[dc.i], dc.step); $('dcStepBtn').disabled = dc.step >= 4; };
ct.render = function () { fillSel('ctSel', CHT, ct.i); $('ctNote').innerHTML = noteHtml(CHT[ct.i], ct.step); $('ctStepBtn').disabled = ct.step >= 4; };
mp.render = function () { fillSel('mpSel', MAP, mp.i); $('mpNote').innerHTML = noteHtml(MAP[mp.i], mp.step); $('mpStepBtn').disabled = mp.step >= 4; };
var dq = makeQuiz({
  p: 'dcq', items: DOC, n: 8, type: 'doc', pool: 'doc', name: '生活文本', title: '🧾 挑戰：看表格回答（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { return srcTag(d.src) + docHtml(d) + '<b class="en">' + esc(d.q) + '</b>'; },
  qText: function (d) { return d.q; },
  t: function (d) { return d.t; }, cat: function (d) { return 'dc:' + d.t; }, why: function (d) { return d.why; }, full: function (d) { return d.q; }
});
var cq = makeQuiz({
  p: 'ctq', items: CQ, n: 8, type: 'chart', pool: 'chart', name: '圖表', title: '📊 挑戰：看圖表回答（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { var c = CHT[d.c]; return srcTag(d.src || adapted(c.src)) + figHtml(figImg(c, drawChart)) + '<b class="en">' + esc(d.q) + '</b>'; },
  qText: function (d) { return d.q; },
  t: function () { return 'chart'; }, cat: function (d) { return 'ct:' + CHT[d.c].kind; }, why: function (d) { return d.why; }, full: function (d) { return d.q; }
});
var mq = makeQuiz({
  p: 'mpq', items: MQ, n: 8, type: 'map', pool: 'map', name: '地圖與路線', title: '🗺️ 挑戰：看地圖回答（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { var m = MAP[d.m]; return srcTag(d.src || adapted(m.src)) + figHtml(figImg(m, drawMap)) + '<b class="en">' + esc(d.q) + '</b>'; },
  qText: function (d) { return d.q; },
  t: function () { return 'map'; }, cat: function (d) { return 'mp:' + MAP[d.m].kind; }, why: function (d) { return d.why; }, full: function (d) { return d.q; }
});

/* ===== 7. 章節介面 ===== */
function allEn() {
  var out = [];
  [DOC, CHT, MAP, CQ, MQ].forEach(function (L) { L.forEach(function (d) { out.push(d.q); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.t05 = {
  tabs: [{ id: 'doc', label: '🧾 生活文本' }, { id: 'chart', label: '📊 圖表' }, { id: 'map', label: '🗺️ 地圖與路線' }],
  mindmap: {
    title: '圖表與生活文本',
    root: { t: '先看題目，再找資料', kids: [
      { t: '🧾 生活文本', c: 'warning', kids: [
        { t: '常見種類', kids: [{ t: '菜單、價目表' }, { t: '課表、時刻表' }, { t: '廣告、海報' }, { t: '規則、宣傳手冊' }] },
        { t: '三步驟', kids: [{ t: '① 圈出題目的條件' }, { t: '② 回到表格找那一列、那一欄' }, { t: '③ 計算，或一個一個選項刪' }] },
        { t: '條件字', kids: [{ t: 'EXCEPT ＝ 除了…以外', en: 'on anything EXCEPT books and CDs' }, { t: 'not allowed ＝ 不可以', en: 'Pets are not allowed in any areas of the Marigolds’ Home.' }, { t: '* 星號：去看下面的小字' }] },
        { t: '計算題', kids: [{ t: '加總：120 ＋ 110 ＋ 90 ＝ 320' }, { t: '全部都要 → 看最晚的時間' }, { t: '最省錢 → 每個選項都算一遍' }] }
      ] },
      { t: '📊 圖表', c: 'secondary', kids: [
        { t: '先看標題和圖例', kids: [{ t: '一支湯匙 ＝ 4 g 糖' }, { t: '深色、淺色各代表哪一年' }, { t: '橫軸、縱軸各是什麼' }] },
        { t: '長條圖', kids: [{ t: '比高低、算差距' }, { t: '兩個年份：一國一國看變多還是變少' }, { t: '例：越小的動物甩得越快', en: 'Smaller animals must shake faster than bigger animals to get water off.' }] },
        { t: '折線圖', kids: [{ t: '看上升、最高點、下降' }, { t: '例：皮質醇下降時喝咖啡', en: 'When the cortisol levels are going down, the report says.' }] },
        { t: '資訊圖表', kids: [{ t: '圖示代表數量：數一數再換算' }] }
      ] },
      { t: '🗺️ 地圖與路線', c: 'teal', kids: [
        { t: '分區圖', kids: [{ t: '中間是 Zone 1，越外面數字越大' }, { t: '先確定地點在第幾區' }] },
        { t: '街道圖', kids: [{ t: '看路名、街名、站牌號碼' }, { t: '路障、封路的街不能走' }] },
        { t: '路線圖', kids: [{ t: '兩點之間有線 → 不用轉車' }, { t: '沒有線 → 找中間的轉車站' }] }
      ] },
      { t: '⚠️ 常見陷阱', c: 'pink', kids: [
        { t: '選項的數字表上有，但條件不對' }, { t: '漏看星號和小字' }, { t: '比較題看錯年份或顏色' }
      ] }
    ] }
  },
  topicTitle: '各題型正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: [], fill: [], clozes: [], sets: SETS },
  stat2: {
    title: '🧾 生活文本、圖表與地圖：各類正確率',
    groups: [
      { label: '生活文本：計算', cats: ['dc:calc'], color: function () { return C.warning; } },
      { label: '生活文本：對條件', cats: ['dc:cond'], color: function () { return C.primary; } },
      { label: '長條圖', cats: ['ct:bar'], color: function () { return C.secondary; } },
      { label: '折線圖、資訊圖表', cats: ['ct:line', 'ct:pict'], color: function () { return C.purple; } },
      { label: '分區與街道圖', cats: ['mp:zone', 'mp:street'], color: function () { return C.teal; } },
      { label: '路線圖', cats: ['mp:route'], color: function () { return C.success; } }
    ]
  },
  recTypes: { doc: { label: '🧾 生活文本', c: '--warning' }, chart: { label: '📊 圖表', c: '--secondary' }, map: { label: '🗺️ 地圖與路線', c: '--teal' } },
  pools: [{ id: 'doc', label: '生活文本錯題', cls: 'purple' }, { id: 'chart', label: '圖表錯題', cls: 'blue' }, { id: 'map', label: '地圖錯題', cls: 'green' }],
  demoTitle: '🧭 解題示範：圈條件 → 找資料 → 計算或刪去',
  demoHint: '💡 圖表和生活文本不用從頭讀到尾：先看題目、圈出條件，再回去找那一列、那一根長條、那一條路線，最後計算或一個一個刪。',
  prTips: '<b class="ttl">📌 會考圖表題常見考法</b>' +
    '<div>① <span class="hl">算錢、算時間：條件一個都不能漏</span>（104、113、114 年會考）。</div>' +
    '<div>② <span class="hlt">EXCEPT、only、not allowed、星號（*）這些小字常常就是答案</span>（109、113、115 年會考）。</div>' +
    '<div>③ <span class="hlg">圖表題先看標題和圖例，再比高低、看升降</span>（106、108、111 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { calc: 'warning', cond: 'primary', chart: 'secondary', map: 'teal', detail: 'purple' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    dc.render(); dq.start();
    ct.render(); cq.start();
    mp.render(); mq.start();
  },
  onTab: function (id, now) {
    if (id === 'doc') dc.reset(now);
    if (id === 'chart') ct.reset(now);
    if (id === 'map') mp.reset(now);
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'doc') { dc.tick(now); c = fitCanvas('cvDoc'); if (c) drawDocScene(c.ctx, c.w, c.h, DOC[dc.i], dc.step, dc.stepAt, now); }
    else if (tab === 'chart') { ct.tick(now); c = fitCanvas('cvChart'); if (c) drawChartScene(c.ctx, c.w, c.h, CHT[ct.i], ct.step, ct.stepAt, now); }
    else if (tab === 'map') { mp.tick(now); c = fitCanvas('cvMap'); if (c) drawMapScene(c.ctx, c.w, c.h, MAP[mp.i], mp.step, mp.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'chart') { goTab('chart'); cq.start(items); scrollToId('ctqCard'); }
    else if (pool === 'map') { goTab('map'); mq.start(items); scrollToId('mpqCard'); }
    else { goTab('doc'); dq.start(items); scrollToId('dcqCard'); }
  }
};
return {
  dcPick: dc.pick, dcStep: dc.next, dcReplay: dc.replay, ctPick: ct.pick, ctStep: ct.next, ctReplay: ct.replay, mpPick: mp.pick, mpStep: mp.next, mpReplay: mp.replay,
  _: { DOC: DOC, CHT: CHT, CQ: CQ, MAP: MAP, MQ: MQ, GRID: GRID, NET: NET, SETS: SETS, PANELS: PANELS, dc: dc, ct: ct, mp: mp, dq: dq, cq: cq, mq: mq,
    drawDoc: drawDoc, drawChart: drawChart, drawMap: drawMap, drawDocScene: drawDocScene, drawChartScene: drawChartScene, drawMapScene: drawMapScene, figImg: figImg, allEn: allEn }
};
})();
