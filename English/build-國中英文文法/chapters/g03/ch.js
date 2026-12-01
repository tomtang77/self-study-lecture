var G03 = (function () {
/* ===== 1. 人稱代名詞的五種形式 ===== */
var CASES = ['subj', 'obj', 'adj', 'pron', 'refl'];
var CASE_NAME = { subj: '主格', obj: '受格', adj: '所有格', pron: '所有格代名詞', refl: '反身代名詞' };
var CASE_COL = { subj: 'secondary', obj: 'teal', adj: 'warning', pron: 'purple', refl: 'success' };
var CASE_RULE = {
  subj: '當主詞（動詞前面）→ 主格',
  obj: '在動詞或介系詞後面 → 受格',
  adj: '後面緊跟名詞 → 所有格',
  pron: '後面沒有名詞 → 所有格代名詞（＝所有格＋名詞）',
  refl: '主詞和受詞是同一個人，或固定說法 → 反身代名詞'
};
/* [主格, 受格, 所有格, 所有格代名詞, 反身代名詞, 中文, 畫布上的短寫] */
var PR = [
  ['I', 'me', 'my', 'mine', 'myself', '我'],
  ['you', 'you', 'your', 'yours', 'yourself / yourselves', '你／你們', 'yourself(ves)'],
  ['he', 'him', 'his', 'his', 'himself', '他'],
  ['she', 'her', 'her', 'hers', 'herself', '她'],
  ['it', 'it', 'its', 'its', 'itself', '它'],
  ['we', 'us', 'our', 'ours', 'ourselves', '我們'],
  ['they', 'them', 'their', 'theirs', 'themselves', '他們']
];
function prSay(r) { return r.slice(0, 5).join(', ').replace(' / ', ', '); }

/* 看位置選格：s 句子（___ 是空格）、b 提示詞、a 答案、c 格、cl 線索字、why 說明 */
var CS = [
  { s: 'Uncle Jason says the hardest part for him is being away from ___ family.', b: 'he', a: 'his', c: 'adj', cl: ['family'], zh: 'Jason 叔叔說，對他來說最難的是離開家人。', why: '空格後面緊跟名詞 family → 所有格 his' },
  { s: 'Tom lost ___ key yesterday.', b: 'he', a: 'his', c: 'adj', cl: ['key'], zh: 'Tom 昨天弄丟了他的鑰匙。', why: '後面緊跟名詞 key → 所有格 his（不是 him）' },
  { s: 'Look at the dog. ___ tail is very long.', b: 'it', a: 'Its', c: 'adj', cl: ['tail'], zh: '看那隻狗，牠的尾巴好長。', why: '後面緊跟名詞 tail → Its（It’s 是 it is）' },
  { s: 'This is between you and ___.', b: 'I', a: 'me', c: 'obj', cl: ['between'], zh: '這是你我之間的事。', why: '介系詞 between 後面 → 受格 me（不是 I）' },
  { s: 'Grandma gave ___ all a warm hug.', b: 'we', a: 'us', c: 'obj', cl: ['gave'], zh: '奶奶給了我們大家一個溫暖的擁抱。', why: '動詞 gave 後面 → 受格 us' },
  { s: 'I like the twins. I often play with ___.', b: 'they', a: 'them', c: 'obj', cl: ['with'], zh: '我喜歡那對雙胞胎，常常和他們玩。', why: '介系詞 with 後面 → 受格 them' },
  { s: 'Please tell ___ the answer.', b: 'she', a: 'her', c: 'obj', cl: ['tell'], zh: '請告訴她答案。', why: '動詞 tell 後面 → 受格 her' },
  { s: 'Can you help ___ with my homework?', b: 'I', a: 'me', c: 'obj', cl: ['help'], zh: '你可以幫我寫作業嗎？', why: '動詞 help 後面 → 受格 me' },
  { s: 'Mary and ___ are good friends.', b: 'I', a: 'I', c: 'subj', cl: ['are'], zh: 'Mary 和我是好朋友。', why: 'Mary and ___ 是主詞（動詞 are 前面）→ 主格 I' },
  { s: '___ must stay strong to save people.', b: 'they', a: 'They', c: 'subj', cl: ['must'], zh: '他們必須保持堅強去救人。', why: '句首、動詞前面當主詞 → 主格 They' },
  { s: '___ often goes jogging in the park.', b: 'she', a: 'She', c: 'subj', cl: ['goes'], zh: '她常常去公園慢跑。', why: '動詞 goes 前面的主詞 → 主格 She' },
  { s: 'My bike is broken. Can I borrow ___?', b: 'you', a: 'yours', c: 'pron', cl: ['bike'], zh: '我的腳踏車壞了，可以借你的嗎？', why: '後面沒有名詞，yours ＝ your bike' },
  { s: 'The cake isn’t mine. It’s ___.', b: 'she', a: 'hers', c: 'pron', cl: ['cake'], zh: '這個蛋糕不是我的，是她的。', why: '後面沒有名詞，hers ＝ her cake' },
  { s: 'Is this your pencil? No, ___ is in my bag.', b: 'I', a: 'mine', c: 'pron', cl: ['pencil'], zh: '這是你的鉛筆嗎？不是，我的在書包裡。', why: 'mine ＝ my pencil，可以當主詞' },
  { s: 'Their house is big, but ___ is small.', b: 'we', a: 'ours', c: 'pron', cl: ['house'], zh: '他們的房子很大，我們的很小。', why: 'ours ＝ our house' },
  { s: 'Those books are ___.', b: 'they', a: 'theirs', c: 'pron', cl: ['books'], zh: '那些書是他們的。', why: '後面沒有名詞，theirs ＝ their books' },
  { s: 'The little boy can dress ___ now.', b: 'he', a: 'himself', c: 'refl', cl: ['boy'], zh: '這個小男孩現在會自己穿衣服了。', why: '自己幫自己穿：主詞和受詞是同一個人' },
  { s: 'Help ___ to some fish, kids!', b: 'you', a: 'yourselves', c: 'refl', cl: ['Help', 'kids'], zh: '孩子們，魚隨便吃！', why: 'help oneself to 隨便吃；kids 是複數 → yourselves' },
  { s: 'We enjoyed ___ at the party.', b: 'we', a: 'ourselves', c: 'refl', cl: ['enjoyed'], zh: '我們在派對上玩得很開心。', why: 'enjoy oneself 玩得開心' },
  { s: 'I like to watch TV at home by ___.', b: 'I', a: 'myself', c: 'refl', cl: ['by'], zh: '我喜歡一個人在家看電視。', why: 'by oneself 獨自' },
  { s: 'The cat is washing ___.', b: 'it', a: 'itself', c: 'refl', cl: ['cat'], zh: '貓正在幫自己洗澡。', why: '主詞和受詞是同一隻貓 → itself' }
];
function csFull(d) { return d.s.replace('___', d.a); }

/* ===== 2. 字卡：把句子切成卡片（標點另成一張） ===== */
function caseToks(d, done) {
  var ws = splitWords(d.s), col = C[CASE_COL[d.c]];
  return ws.map(function (w, i) {
    if (w.punct) return { id: 'p' + i, t: w.punct, c: null };
    if (w === '___') return done ? { id: 'b', t: d.a, c: col, f: true, lb: CASE_NAME[d.c] } : { id: 'b', t: '( ' + d.b + ' )', c: C.muted, lb: '？' };
    var clue = d.cl.indexOf(w) >= 0;
    return { id: 'w' + i, t: w, c: clue ? col : C.border, lb: clue ? '線索' : '' };
  });
}
function drawCase(ctx, w, h, d, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, col = C[CASE_COL[d.c]];
  var ttl = '空格要用 ' + d.b + ' 的哪一種形式？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.09);
  var from = caseToks(d, false), to = caseToks(d, true);
  var f = cardFitBox(ctx, [from, to], 30 * k + 6, w * 0.92, h * (w < 560 ? 0.62 : 0.5), 3.0, w < 560 ? 5 : 3), lh = f * 3.0, cy = h * 0.47;
  var a = clamp((t - 1.6) / 0.8, 0, 1);
  if (a <= 0) drawMorph(ctx, null, from, 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, from, to, a, w / 2, cy, f, w * 0.92, lh);
  var P = cardLayout(ctx, a < 0.5 ? from : to, w / 2, cy, f, w * 0.92, lh), ci = null;
  Object.keys(P).forEach(function (id) { if (!ci && P[id].k.lb === '線索') ci = P[id]; });
  linkArrow(ctx, ci, P.b, f, clamp((t - 0.6) / 0.7, 0, 1), hexA(col, 0.8));
  var u = clamp((t - 2.5) / 0.4, 0, 1);
  if (u > 0) {
    ctx.save(); ctx.globalAlpha = u;
    pill(ctx, d.why, w / 2, h * 0.86, col, 16 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
/* 五種形式總表（逐列出場，可以亮一欄） */
function drawPronTable(ctx, w, h, s, startAt, now) {
  var k = textK(w, h), t = now - startAt;
  var head = ['', '主格', '受格', '所有格', '所有格代名詞', '反身代名詞'], wt = [0.75, 1, 1, 1, 1.3, 1.55], sum = 6.6;
  var x0 = w * 0.03, tw = w * 0.94, top = h * 0.05, rh = (h * 0.9) / 8, xs = [x0];
  wt.forEach(function (q) { xs.push(xs[xs.length - 1] + tw * q / sum); });
  if (s.col != null) {
    var cc = C[CASE_COL[CASES[s.col]]];
    rr(ctx, xs[s.col + 1] + 2, top, xs[s.col + 2] - xs[s.col + 1] - 4, rh * 8, 10); ctx.fillStyle = hexA(cc, 0.12); ctx.fill();
  }
  head.forEach(function (hd, j) {
    if (!hd) return;
    var cc = C[CASE_COL[CASES[j - 1]]], cw = xs[j + 1] - xs[j];
    fitFont(ctx, hd, 17 * k + 4, cw * 0.92, true);
    ctx.fillStyle = cc; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(hd, (xs[j] + xs[j + 1]) / 2, top + rh * 0.5);
  });
  ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, top + rh); ctx.lineTo(x0 + tw, top + rh); ctx.stroke();
  var fs = Math.min(22 * k + 4, rh * 0.5);
  PR.forEach(function (r, i) {
    var u = clamp((t - 200 - i * 220) / 350, 0, 1);
    if (u <= 0) return;
    var cy = top + rh * (i + 1.5);
    ctx.save(); ctx.globalAlpha = u * (s.row != null && s.row !== i ? 0.4 : 1);
    for (var j = 0; j < 6; j++) {
      var txt = j === 0 ? r[5] : (j === 5 && r[6] ? r[6] : r[j - 1]), cw = xs[j + 1] - xs[j];
      var on = s.col === j - 1;
      ctx.font = font(fs, on || j === 0, j > 0);
      var mw = ctx.measureText(txt).width, sc = Math.min(1, cw * 0.92 / mw);
      ctx.font = font(fs * sc, on || j === 0, j > 0);
      ctx.fillStyle = j === 0 ? C.muted : on ? C[CASE_COL[CASES[j - 1]]] : C.text;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, (xs[j] + xs[j + 1]) / 2, cy);
    }
    ctx.restore();
  });
}

/* ===== 3. other 家族 ===== */
var OT = [
  { name: 'one … the other', e: '🖊', n: 2, closed: true, g: [[0, 0, 'one', 'secondary'], [1, 1, 'the other', 'warning']],
    s: 'I have two pens. One is red, and the other is blue.', zh: '我有兩支筆，一支是紅的，另一支是藍的。', note: '兩個之中：一個 one，另一個 the other' },
  { name: 'one … another … the other', e: '👧', n: 3, closed: true, g: [[0, 0, 'one', 'secondary'], [1, 1, 'another', 'teal'], [2, 2, 'the other', 'warning']],
    s: 'I have three sisters. One is a nurse, another is a cook, and the other is a student.', zh: '我有三個姊妹，一個是護理師，一個是廚師，最後一個是學生。', note: '三個之中：one、another，最後剩下的那一個 the other' },
  { name: 'another', e: '🍰', n: 5, closed: false, eaten: 1, g: [[0, 0, '吃掉了', 'muted'], [1, 1, 'another', 'teal']],
    s: 'This cake is delicious. Can I have another piece?', zh: '這蛋糕好好吃，我可以再吃一塊嗎？', note: '不限定範圍裡的「再一個、另一個」→ another + 單數名詞' },
  { name: 'some … others', e: '🧑', n: 8, closed: false, g: [[0, 2, 'some', 'secondary'], [3, 5, 'others', 'teal']],
    s: 'Some students play basketball, while others read.', zh: '有些學生打籃球，另一些在看書。', note: '沒有範圍：一些 some，另一些 others（不是全部）' },
  { name: 'some … the others', e: '🧑', n: 8, closed: true, g: [[0, 2, 'some', 'secondary'], [3, 7, 'the others', 'warning']],
    s: 'Some of us went home, and the others stayed at school.', zh: '我們有些人回家了，其餘的人都留在學校。', note: '固定範圍裡「剩下的全部」→ the others' },
  { name: 'other + 複數名詞', e: '🌏', n: 5, closed: false, eaten: 1, g: [[0, 0, '這一個', 'muted'], [1, 4, 'other countries', 'purple']],
    s: 'I want to visit some other countries.', zh: '我想去其他一些國家看看。', note: 'other 當形容詞，後面接複數名詞：其他的…' }
];
/* 太長就在最靠近中間的空格（或中文標點）拆成兩行 */
function wrap2(ctx, text, size, maxW, zh) {
  ctx.font = font(size, !zh, !zh);
  if (ctx.measureText(text).width <= maxW) return [text];
  var best = -1, re = zh ? /[，、；：（]/g : / /g, m;
  while ((m = re.exec(text))) if (best < 0 || Math.abs(m.index - text.length / 2) < Math.abs(best - text.length / 2)) best = m.index;
  if (best < 0) return [text];
  var cut = zh && text.charAt(best) !== '（' ? best + 1 : best;
  return [text.slice(0, cut).trim(), text.slice(cut).trim()];
}
function drawOther(ctx, w, h, O, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000;
  fitFont(ctx, O.name, 24 * k + 4, w * 0.9, true, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(O.name, w / 2, h * 0.09);
  var n = O.n, extra = O.closed ? 0 : 1, slot = Math.min(w * 0.88 / (n + extra), h * 0.26), es = slot * 0.62;
  var bw = slot * (n + extra), bx = w / 2 - bw / 2, by = h * 0.2, bh = slot * 1.15, cy = by + bh / 2;
  rr(ctx, bx - 8, by, bw + 16, bh, 16 * k + 4);
  ctx.fillStyle = O.closed ? '#fbf9f4' : 'rgba(255,255,255,0)'; ctx.fill();
  if (!O.closed) ctx.setLineDash([9, 7]);
  ctx.strokeStyle = O.closed ? C.text : C.muted; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
  fitFont(ctx, O.closed ? '固定範圍' : '沒有固定範圍', 13 * k + 4, w * 0.4, true);
  ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
  ctx.fillText(O.closed ? '固定範圍' : '沒有固定範圍', bx - 4, by - 4);
  var gi = function (i) { for (var q = 0; q < O.g.length; q++) if (i >= O.g[q][0] && i <= O.g[q][1]) return q; return -1; };
  for (var i = 0; i < n; i++) {
    var x = bx + slot * (i + 0.5), q = gi(i), on = q >= 0 && t > 0.6 + q * 0.9;
    var dim = O.eaten && i < O.eaten ? 0.3 : (on || q < 0 ? 1 : 0.75);
    drawEmoji(ctx, O.e, x, cy, es, dim);
  }
  if (!O.closed) { ctx.font = font(es * 0.6, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('…', bx + slot * (n + 0.5), cy); }
  O.g.forEach(function (g, q) {
    var u = clamp((t - 0.6 - q * 0.9) / 0.5, 0, 1);
    if (u <= 0) return;
    var col = C[g[3]] || C.muted, xa = bx + slot * g[0] + 4, xb = bx + slot * (g[1] + 1) - 4, yb = by + bh + 10;
    ctx.save(); ctx.globalAlpha = u;
    rr(ctx, xa, by + 6, xb - xa, bh - 12, 12); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(xa, yb); ctx.lineTo(xa, yb + 8); ctx.lineTo(xb, yb + 8); ctx.lineTo(xb, yb); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    pill(ctx, g[2], (xa + xb) / 2, yb + 8 + (15 * k + 10), col, 17 * k + 4, 4, w - 4);
    ctx.restore();
  });
  var v = clamp((t - 0.8 - O.g.length * 0.9) / 0.5, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    var lines = wrap2(ctx, O.s, 21 * k + 4, w * 0.94), fs = fitFont(ctx, lines[0], 21 * k + 4, w * 0.94, true, true), sy = h * (lines.length > 1 ? 0.7 : 0.74);
    lines.forEach(function (ln) { fs = Math.min(fs, fitFont(ctx, ln, 21 * k + 4, w * 0.94, true, true)); });
    ctx.font = font(fs, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    lines.forEach(function (ln, i) { ctx.fillText(ln, w / 2, sy + i * fs * 1.3); });
    var notes = wrap2(ctx, O.note, 15 * k + 4, w * 0.94, true), ns = 15 * k + 4;
    notes.forEach(function (ln) { ns = Math.min(ns, fitFont(ctx, ln, 15 * k + 4, w * 0.94, false)); });
    ctx.font = font(ns, false); ctx.fillStyle = C.muted;
    notes.forEach(function (ln, i) { ctx.fillText(ln, w / 2, sy + (lines.length - 1) * fs * 1.3 + fs * 1.4 + i * ns * 1.35); });
    ctx.restore();
  }
}
var OQ_OPTS = ['another', 'the other', 'other', 'others', 'the others'];
var OQ = [
  { s: 'I have two sisters. One is a nurse, and ___ is a cook.', a: 'the other', k: 0, why: '兩個之中的另一個 → the other。' },
  { s: 'He has two pets. One is a dog, and ___ is a cat.', a: 'the other', k: 0, why: '兩隻寵物，剩下那一隻 → the other。' },
  { s: 'I have three pens. One is red, ___ is blue, and the other is black.', a: 'another', k: 1, why: '三個之中的「另一個」（還沒到最後一個）→ another。' },
  { s: 'Mr. and Mrs. Wu have three daughters. Two are in high school, and ___ is in elementary school.', a: 'the other', k: 1, why: '三個女兒說完兩個，剩下的最後一個 → the other（114 年會考）。' },
  { s: 'This cake is delicious. Can I have ___ piece?', a: 'another', k: 2, why: '再一塊，數量不限定 → another + 單數名詞。' },
  { s: 'Just when she thought she could finally leave work, ___ call came in.', a: 'another', k: 2, why: '已經接了很多通，又來「另一通」→ another（109 年會考）。' },
  { s: 'I don’t like this color. Please show me ___ one.', a: 'another', k: 2, why: '換一個別的，不限定範圍 → another one。' },
  { s: 'Some people like coffee, while ___ like tea.', a: 'others', k: 3, why: '沒有固定範圍，「另一些人」→ others。' },
  { s: 'Be kind to ___. Don’t only think about yourself.', a: 'others', k: 3, why: '泛指「別人」→ others。' },
  { s: 'There are thirty students in our class. Ten of them are boys, and ___ are girls.', a: 'the others', k: 4, why: '全班三十人是固定範圍，剩下的全部 → the others。' },
  { s: 'Only Tom is here. Where are ___?', a: 'the others', k: 4, why: '一群人裡其餘的全部 → the others。' },
  { s: 'There are many ___ ways to solve this problem.', a: 'other', k: 5, why: '後面有複數名詞 ways → other（當形容詞）。' }
];
function oqFull(d) { return d.s.replace('___', d.a); }
/* 兩者／三者以上 */
var TW = {
  two: { all: ['both', 'Both of my parents are teachers.', '兩者都；當主詞動詞用複數'], any: ['either', 'You can take either of the two roads.', '兩者之中任何一個'], none: ['neither', 'Neither of them is here.', '兩者都不；當主詞動詞多用單數'] },
  more: { all: ['all', 'All of the windows are closed.', '三者以上都'], any: ['any', 'You can choose any of these books.', '三者以上任何一個'], none: ['none', 'None of the answers is right.', '三者以上都不'] }
};
var tw = { num: 'two', mean: 'all' };

/* ===== 4. 指代偵探：[ ] 是指的東西，{ } 是代名詞 ===== */
var REF = [
  { s: 'Chris loves [walking with Anna on snowy days], but Anna hates {it} very much.', o: ['snowy days', 'walking with Anna on snowy days', 'Chris'], a: 1, why: 'it 可以代替前面提過的一件事：在下雪天和 Anna 散步。（113 年會考）' },
  { s: '[Jenny’s bag] is very heavy because {it} is filled with toy cars.', o: ['Jenny', 'Jenny’s bag', 'toy cars'], a: 1, why: '裝滿玩具車的是「包包」；it 代替前面的單數名詞 Jenny’s bag。（106 年會考）' },
  { s: '[Buses to the airport] only come once every hour, and we just missed {one}.', o: ['任何一班去機場的公車', 'the airport', 'every hour'], a: 0, why: 'one ＝ a bus：同一類裡不特定的「一個」。（111 年會考）' },
  { s: 'I lost [my umbrella] yesterday, so I bought a new {one}.', o: ['昨天弄丟的那一把傘', '同類的「一把」傘', 'yesterday'], a: 1, why: 'a new one ＝ a new umbrella：同類，但不是同一把 → one。', ref: '同類的一把' },
  { s: 'I lost [my umbrella] yesterday. My brother found {it} in the park.', o: ['弄丟的那一把傘', '另一把新傘', 'the park'], a: 0, why: '找到的就是弄丟的那一把：同一個東西 → it。' },
  { s: '[The weather] in Tainan is warmer than {that} in Taipei.', o: ['the weather', 'Tainan', 'Taipei'], a: 0, why: 'that ＝ the weather：比較時代替前面的 the + 名詞，避免重複。' },
  { s: '[My parents] work in Taichung. {They} go there by train every day.', o: ['My parents', 'Taichung', 'every day'], a: 0, why: '每天搭火車去台中的是「我爸媽」；They 代替複數名詞。' },
  { s: 'Many students like Ms. Lin because she always listens to {them}.', o: ['Ms. Lin', 'many students', 'because'], a: 1, why: 'them 是複數受格，指前面的 many students；she 才是 Ms. Lin。', mark: 'Many students' },
  { s: '{It} is important for us [to protect the environment].', o: ['us', 'to protect the environment', 'the environment'], a: 1, why: 'It 是虛主詞，真正的主詞是後面的 to protect the environment。' },
  { s: '{It} took me two hours [to finish the report].', o: ['two hours', 'to finish the report', 'the report'], a: 1, why: 'It takes + 人 + 時間 + to V：It 代替後面的 to finish the report。（111 年會考考過這個句型）' },
  { s: '[Ken missed the bus again this morning]. {This} made his teacher angry.', o: ['the bus', 'Ken 早上又沒趕上公車這件事', 'this morning'], a: 1, why: 'This 可以代替前面一整件事。閱讀題常問「劃線的 this／it 指什麼」。' },
  { s: 'The two friends often help {each other} with [their homework].', o: ['兩個朋友「互相」', 'their homework', 'often'], a: 0, why: 'each other 是「互相」，指那兩個朋友彼此幫忙。', refIsSubj: true }
];
/* 把 [ ] { } 標記轉成字卡；mark 屬性可另外指定要亮的字串 */
function refParse(R) {
  var src = R.s, toks = [], inR = false, inP = false, i = 0;
  if (R.mark) src = src.replace(R.mark, '[' + R.mark + ']');
  if (R.refIsSubj) src = src.replace('The two friends', '[The two friends]').replace('[their homework]', 'their homework');
  src.split(' ').forEach(function (p) {
    var r0 = inR, p0 = inP;
    if (p.charAt(0) === '[') { inR = true; r0 = true; p = p.slice(1); }
    if (p.charAt(0) === '{') { inP = true; p0 = true; p = p.slice(1); }
    var endR = p.indexOf(']') >= 0, endP = p.indexOf('}') >= 0;
    p = p.replace(']', '').replace('}', '');
    var m = /^(.*?)([.,!?;:]+)?$/.exec(p);
    if (m[1]) toks.push({ id: 't' + (i++), t: m[1], r: r0 || inR, p: p0 || inP });
    if (m[2]) toks.push({ id: 't' + (i++), t: m[2], punct: true });
    if (endR) inR = false;
    if (endP) inP = false;
  });
  return toks;
}
function refPlain(R) { return R.s.replace(/[\[\]{}]/g, ''); }
function refPron(R) { return /\{([^}]+)\}/.exec(R.s)[1]; }
function drawRef(ctx, w, h, R, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, P0 = refParse(R), pron = refPron(R);
  var ans = shown ? 1 : 0, u = shown ? clamp((t - 0.3) / 0.8, 0, 1) : 0;
  var ttl = shown ? '「' + pron + '」指的是…' : '「' + pron + '」指的是什麼？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.09);
  var toks = P0.map(function (q) {
    if (q.punct) return { id: q.id, t: q.t, c: null };
    if (q.p) return { id: q.id, t: q.t, c: C.purple, f: true, lb: q.t === pron.split(' ')[0] ? '代名詞' : '' };
    if (q.r && ans) return { id: q.id, t: q.t, c: C.teal, f: u > 0.5, lb: '' };
    return { id: q.id, t: q.t, c: C.border };
  });
  var f = cardFitBox(ctx, [toks], 28 * k + 6, w * 0.92, h * (w < 560 ? 0.64 : 0.56), 3.0, w < 560 ? 5 : 3), lh = f * 3.0, cy = h * 0.48;
  var L = cardLayout(ctx, toks, w / 2, cy, f, w * 0.92, lh), pp = null, rp = [], mid = null;
  toks.forEach(function (q) { if (q.c === C.purple && !pp) pp = L[q.id]; if (q.c === C.teal) rp.push(L[q.id]); });
  if (pp && rp.length) {
    var dy = Math.min.apply(null, rp.map(function (p) { return Math.abs(p.y - pp.y); }));
    var row = rp.filter(function (p) { return Math.abs(Math.abs(p.y - pp.y) - dy) < 2; });
    mid = row[Math.floor((row.length - 1) / 2)]; mid.k.lb = '指這個';
  }
  drawMorph(ctx, null, toks, 1, w / 2, cy, f, w * 0.92, lh);
  if (shown && mid) {
    linkArrow(ctx, pp, mid, f, u, hexA(C.teal, 0.85));
    var v = clamp((t - 1.2) / 0.4, 0, 1);
    if (v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, R.o[R.a], w / 2, h * 0.88, C.teal, 17 * k + 4, 8, w - 8); ctx.restore(); }
  } else if (!shown) {
    fitFont(ctx, '往前找：單複數一樣、放進去意思通順的名詞或整件事', 15 * k + 4, w * 0.92, false);
    ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText('往前找：單複數一樣、放進去意思通順的名詞或整件事', w / 2, h * 0.88);
  }
}

/* ===== 5. 題庫 ===== */
var TOPICS = {
  case: { name: '主格與受格' }, poss: { name: '所有格與所有格代名詞' }, refl: { name: '反身代名詞' }, oneit: { name: 'one／it／that' },
  it: { name: 'it 的用法' }, some: { name: 'some／any' }, two: { name: '兩者與三者以上' }, each: { name: 'each／every' },
  cpd: { name: '複合不定代名詞' }, other: { name: 'other 家族' }
};
var TOPIC_KEYS = ['case', 'poss', 'refl', 'oneit', 'it', 'some', 'two', 'each', 'cpd', 'other'];
var MC = [
  { src: '114 年會考', q: 'Mr. and Mrs. Wu have three daughters. Two are in high school, and ___ is in elementary school.', o: ['each', 'the other', 'the one', 'the next'], a: 1, t: 'other', why: '三個女兒已提到兩個，剩下的最後一個用 the other，後面動詞用單數 is。' },
  { src: '109 年會考', q: 'Ms. Johnson has been taking phone calls since she entered the office this morning. Just when she thought she could finally leave work, ___ call came in.', o: ['another', 'each', 'the next', 'the other'], a: 0, t: 'other', why: '已經接了很多通電話，又來了「另一通」，數量不限定時用 another＋單數名詞；the other 只用於限定範圍中剩下的那一個。' },
  { src: '109 年會考', q: '___ of my sisters are older than I am. I’m the youngest of the three children in my family.', o: ['Both', 'Few', 'Most', 'Some'], a: 0, t: 'two', why: '家裡三個小孩、我最小，所以姊姊有兩個，「兩者都」用 both，後面接複數動詞 are。' },
  { src: '114 年會考', q: 'I guess the rainwater has come in from the kitchen. See? ___ of the windows are closed except the one in the kitchen.', o: ['All', 'Both', 'Most', 'Some'], a: 0, t: 'two', why: '除了廚房那扇以外「全部」窗戶都關著，三者以上的全部用 all；有 except（除了…），要搭配表示全部的字。' },
  { src: '114 年會考', q: 'Jane’s parents are always happy to see their grandchildren, but mine ___ less so when I visit them with my kids.', o: ['is', 'are', 'do', 'does'], a: 1, t: 'poss', why: '所有格代名詞 mine 在這裡等於 my parents（複數），當主詞時動詞用 are；less so 是「沒那麼高興」，接 be 動詞。' },
  { src: '113 年會考', q: 'I want to find another dentist because ___ pulled out a good tooth last time I went to him.', o: ['I', 'me', 'mine', 'myself'], a: 2, t: 'poss', why: '拔錯牙的是「我的牙醫」，mine ＝ my dentist，可以當 because 子句的主詞；I 語意不通，me 是受格，myself 不能單獨當主詞。' },
  { src: '109 年會考', q: 'My wife enjoys going to the movies with her friends, but I like to watch TV at home by ___.', o: ['I', 'me', 'myself', 'mine'], a: 2, t: 'refl', why: 'by oneself 是慣用語，意思是「獨自」；主詞是 I，所以用 by myself。' },
  { src: '110 年會考', q: 'Nora: Can I check your drawer for some tools we can use?\nMatt: Sure. Take a look. See if you can find ___ in there.', o: ['any', 'it', 'others', 'those'], a: 0, t: 'some', why: '在 if（是否）子句中用 any 表示「任何（工具）」，代替前面提到、但不特定的 tools；it 是單數特定，those 指特定那些，都不合語意。' },
  { src: '111 年會考', q: 'Buses to the airport only come once every hour, and we just missed ___. Why don’t we take a taxi?', o: ['another', 'it', 'one', 'them'], a: 2, t: 'oneit', why: '錯過的是「一班」公車（同類但不特定），用 one；it 要指前面提過的特定那一個。' },
  { src: '113 年會考', q: 'Chris loves walking with Anna on snowy days, but Anna hates ___ very much.', o: ['them', 'so', 'one', 'it'], a: 3, t: 'it', why: 'Anna 討厭的是前面提到的「下雪天一起散步」這件事，代替一件事用 it。' },
  { src: '106 年會考', q: 'Jenny’s bag is very heavy because ___ filled with toy cars.', o: ['it is', 'they are', 'there is', 'there are'], a: 0, t: 'it', why: '空格要代替前面的單數名詞 Jenny’s bag，用 it is（它裝滿了）；there is／are 是「有」，後面不能接 filled。' },
  { src: '111 年會考', q: 'Although it took me lots of time ___ a big meal for ten people, I was happy that everyone enjoyed it.', o: ['prepare', 'to prepare', 'preparing', 'prepared'], a: 1, t: 'it', why: '「It takes＋人＋時間＋to V」表示做某事花了某人多少時間；it 是虛主詞，真正的主詞是後面的 to prepare…。' },
  { src: '自編', q: 'There are two shops on the street. One sells fruit, and ___ sells books.', o: ['another', 'other', 'the other', 'others'], a: 2, t: 'other', why: '兩者中的另一個：one … the other …。' },
  { src: '自編', q: 'Some of the students went to the zoo, and ___ stayed at school.', o: ['others', 'the others', 'another', 'the other'], a: 1, t: 'other', why: '「學生們」是固定的一群，其餘的全部 → the others。' },
  { src: '自編', q: '—Would you like ___ juice? —Yes, please.', o: ['some', 'any', 'many', 'few'], a: 0, t: 'some', why: '表示請求、建議的問句用 some；juice 不可數，不用 many、few。' },
  { src: '自編', q: '—Which do you want, the red cap or the blue one? —___. I don’t like caps at all.', o: ['Both', 'Either', 'None', 'Neither'], a: 3, t: 'two', why: '兩者都不要，用 neither；none 用於三者以上。' },
  { src: '自編', q: '___ of the four answers is right. They’re all wrong.', o: ['Neither', 'None', 'Both', 'All'], a: 1, t: 'two', why: '四個答案（三者以上）都不對 → none；neither 只用於兩者。' },
  { src: '自編', q: 'You can take ___ of the two roads. They both go to the station.', o: ['both', 'either', 'neither', 'all'], a: 1, t: 'two', why: '兩條路「任何一條」都可以 → either。' },
  { src: '自編', q: 'I think ___ important to protect the environment.', o: ['that', 'this', 'it', 'its'], a: 2, t: 'it', why: 'think it + 形容詞 + to V：it 當虛受詞，真正的受詞是 to protect…。' },
  { src: '自編', q: 'This is between you and ___.', o: ['I', 'me', 'my', 'mine'], a: 1, t: 'case', why: '介系詞 between 後面用受格 me。' },
  { src: '自編', q: 'Look at the cat. ___ eyes are blue.', o: ['It’s', 'Its', 'It', 'Itself'], a: 1, t: 'poss', why: '後面接名詞 eyes，用所有格 its；It’s 是 it is。' },
  { src: '自編', q: 'Help ___ to some fish, children.', o: ['you', 'your', 'yourself', 'yourselves'], a: 3, t: 'refl', why: 'help oneself to 隨便吃；children 是複數 → yourselves。' },
  { src: '自編', q: 'This T-shirt is too small. Do you have a bigger ___?', o: ['it', 'one', 'that', 'ones'], a: 1, t: 'oneit', why: '要的是同類的「另一件」T 恤，不是這一件 → one。' },
  { src: '自編', q: 'The weather in Tainan is warmer than ___ in Taipei.', o: ['it', 'that', 'this', 'one'], a: 1, t: 'oneit', why: '比較時代替前面的 the weather（不可數）→ that。' },
  { src: '自編', q: 'Each of them ___ a dictionary.', o: ['have', 'has', 'are having', 'were'], a: 1, t: 'each', why: 'each 當主詞，動詞用單數 has。' },
  { src: '自編', q: 'Is there ___ with your bike?', o: ['wrong anything', 'anything wrong', 'something wrong', 'wrong something'], a: 1, t: 'cpd', why: '疑問句多用 any-；形容詞放在複合不定代名詞後面 → anything wrong。' },
  { src: '自編', q: 'Nobody ___ the answer to this question.', o: ['know', 'knows', 'are knowing', 'have known'], a: 1, t: 'cpd', why: 'nobody、everyone 這類複合不定代名詞當主詞，動詞用單數 knows。' }
];
var FILL = [
  { src: '自編', q: 'Uncle Jason says the hardest part for him is being away from ___ (he) family.', a: ['his'], t: 'poss', why: '名詞 family 前面用所有格 his。' },
  { src: '自編', q: 'Look at the dog. ___ (it) tail is very short.', a: ['its'], t: 'poss', why: '名詞 tail 前面用所有格 Its（不是 It’s）。' },
  { src: '自編', q: 'My bike is broken. Can I borrow ___ (you)?', a: ['yours'], t: 'poss', why: '後面沒有名詞，yours ＝ your bike。' },
  { src: '自編', q: 'The cake isn’t mine. It’s ___ (she).', a: ['hers'], t: 'poss', why: '後面沒有名詞，hers ＝ her cake。' },
  { src: '自編', q: 'Those aren’t our books. ___ (we) are in the bag.', a: ['ours'], t: 'poss', why: 'Ours ＝ Our books，當主詞，動詞用 are。' },
  { src: '自編', q: 'Grandma came onto the stage and gave ___ (we) all a warm hug.', a: ['us'], t: 'case', why: '動詞 gave 後面當受詞，用受格 us。' },
  { src: '自編', q: 'Please tell ___ (she) the good news.', a: ['her'], t: 'case', why: '動詞 tell 後面用受格 her。' },
  { src: '自編', q: 'Jack carried the cake ___ (he).', a: ['himself'], t: 'refl', why: '放在句末強調「親自」→ himself。' },
  { src: '自編', q: 'The little boy can dress ___ (he) now.', a: ['himself'], t: 'refl', why: '主詞和受詞是同一個人 → 反身代名詞 himself。' },
  { src: '自編', q: 'We enjoyed ___ (we) at the party last night.', a: ['ourselves'], t: 'refl', why: 'enjoy oneself 玩得開心 → ourselves。' },
  { src: '自編', q: 'Each of the students ___ (have) a dictionary.', a: ['has'], t: 'each', why: 'each 當主詞，動詞用單數 has。' },
  { src: '自編', q: 'Nobody ___ (know) the answer.', a: ['knows'], t: 'cpd', why: 'nobody 當主詞，動詞用單數 knows。' },
  { src: '自編', q: 'Is there ___ wrong with your computer? It doesn’t work.（填一個字）', a: ['anything'], t: 'cpd', why: '疑問句用 any-；形容詞 wrong 放在後面。' },
  { src: '自編', q: '___ takes me twenty minutes to get to school by bike.（填一個字）', a: ['it'], t: 'it', why: 'It takes + 人 + 時間 + to V。' },
  { src: '自編', q: 'The twins look the same, and they often help each ___ with their homework.（填一個字）', a: ['other'], t: 'each', why: 'each other 互相。' },
  { src: '自編', q: 'I have two brothers. One is a doctor, and ___ other is a teacher.（填一個字）', a: ['the'], t: 'other', why: '兩者中的另一個 → the other。' }
];
var CLOZE = {
  title: '短文填空：墾丁畢業旅行',
  direction: '用括號內提示的正確形式填空；沒有括號的空格，填一個代名詞。先讀完全文，再一空一空找線索。',
  parts: ['Last month, my classmates and I went to Kenting for ', 0, ' graduation trip. Our teacher, Mr. Chen, told ', 1, ' to take good care of ', 2,
    '. On the first day, we rented bikes. My bike was broken, so Amy let me use ', 3, '. Twenty of us swam in the sea, and all ', 4,
    ' stayed on the beach to play volleyball. In the evening, ', 5, ' was windy and cool. Ben lost his cap, so he bought a new ', 6,
    ' at a shop. At dinner, Mr. Chen said, “Help ', 7, ' to the seafood, everyone!” ', 8, ' of us wanted to go home. We all want to go back to Kenting again!'],
  blanks: [
    { v: 'we', a: ['our'], t: 'poss', why: '後面緊跟名詞 graduation trip → 所有格 our。' },
    { v: 'we', a: ['us'], t: 'case', why: '動詞 told 後面當受詞 → 受格 us。' },
    { v: 'we', a: ['ourselves'], t: 'refl', why: 'take care of oneself 照顧自己；主詞是我們 → ourselves。' },
    { v: 'she', a: ['hers'], t: 'poss', why: '後面沒有名詞，hers ＝ her bike。' },
    { v: 'other', a: ['the others'], t: 'other', why: '我們全班是固定範圍，「其餘的全部」→ the others。' },
    { v: '', a: ['it'], t: 'it', why: '天氣用 it 當主詞：it was windy。' },
    { v: '', a: ['one'], t: 'oneit', why: '買的是同類的「一頂」新帽子，不是弄丟的那一頂 → a new one。' },
    { v: 'you', a: ['yourselves'], t: 'refl', why: 'help oneself to 隨便吃；對著大家說（複數）→ yourselves。' },
    { v: '', a: ['none'], t: 'two', why: '全班（三者以上）都不想回家 → None of us。' }
  ],
  note: '代名詞的空先看位置：後面有名詞用所有格，後面沒名詞用所有格代名詞，動詞或介系詞後面用受格，同一個人用反身代名詞。'
};

/* ===== 6. 講師場景 ===== */
var PANELS = {
  some: { title: 'some 和 any', cols: [
    { h: 'some：肯定句、請求或建議', c: 'secondary', rows: [['🍎', 'I have some apples.', 'ok'], ['🧃', 'Would you like some juice?', 'ok', '請別人吃喝'], ['🙋', 'Can I have some water?', 'ok', '請求']] },
    { h: 'any：否定句、疑問句、if', c: 'teal', rows: [['🚫', 'I don’t have any money.', 'ok'], ['❓', 'Do you have any questions?', 'ok'], ['🔧', 'See if you can find any.', 'ok', 'if 子句']] }] },
  two: { title: '兩者還是三者以上？', cols: [
    { h: '兩者 👫', c: 'secondary', rows: [['✅', 'both 都', '', '動詞用複數'], ['☝️', 'either 任何一個', ''], ['🚫', 'neither 都不', '', '動詞多用單數']] },
    { h: '三者以上 👨‍👩‍👧‍👦', c: 'warning', rows: [['✅', 'all 都', ''], ['☝️', 'any 任何一個', ''], ['🚫', 'none 都不', '']] }] },
  each: { title: 'each／every 與複合不定代名詞', cols: [
    { h: 'each 和 every', c: 'teal', rows: [['👤', 'Each of them has a book.', 'ok', 'each 可單獨用'], ['👥', 'Every student has a book.', 'ok', 'every 後面要接名詞'], ['', 'Each of them have a book.', 'ng', '→ has']] },
    { h: 'something、anyone、nobody…', c: 'purple', rows: [['📰', 'something interesting', 'ok', '形容詞放後面'], ['', 'interesting something', 'ng'], ['🙌', 'Everyone is ready.', 'ok', '動詞用單數'], ['🤷', 'Nobody knows.', 'ok']] }] },
  oneit: { title: 'it、one、that 差在哪？', stack: true, cols: [
    { h: 'it：同一個', c: 'purple', rows: [['☂️', 'I lost my umbrella. Tom found it.', 'ok', '就是那一把']] },
    { h: 'one：同類的另一個', c: 'teal', rows: [['☂️', 'I lost my umbrella. I bought a new one.', 'ok', '同類，不是同一把']] },
    { h: 'that：比較時代替 the + 名詞', c: 'warning', rows: [['🌤', 'The weather here is warmer than that in Taipei.', 'ok', 'that ＝ the weather']] }] },
  itUse: { title: 'it 的用法', stack: true, cols: [
    { h: '指東西、指一件事', c: 'purple', rows: [['🎒', 'Jenny’s bag is heavy because it is full.', 'ok'], ['❄️', 'Anna hates it very much.', 'ok', '指前面那件事']] },
    { h: '虛主詞', c: 'success', rows: [['🌤', 'It was a lovely morning.', 'ok', '時間、天氣、距離'], ['🌱', 'It is important to protect the earth.', 'ok', 'It is + 形容詞 + to V'], ['⏱', 'It took me two hours to cook.', 'ok', 'It takes + 人 + 時間 + to V']] }] },
  sum: { title: '總整理：代名詞', cols: [
    { h: '看位置選格', c: 'secondary', rows: [['👤', '主詞 → I、he', ''], ['➡️', '動詞、介系詞後 → me、him', ''], ['🏷', '名詞前 → my、his', ''], ['📦', '沒有名詞 → mine、hers', ''], ['🪞', '同一個人 → myself', '']] },
    { h: '不定代名詞', c: 'teal', rows: [['👫', '兩者：both、either、neither', ''], ['👨‍👩‍👧‍👦', '多者：all、any、none', ''], ['🍎', 'some 肯定，any 否定、疑問', ''], ['📰', 'something + 形容詞', '']] },
    { h: 'other 與 it', c: 'warning', rows: [['2️⃣', 'one … the other', ''], ['➕', 'another：再一個', ''], ['👥', 'others／the others', ''], ['🔍', 'it 同一個，one 同類', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'case') drawCase(ctx, w, h, CS[s.i], startAt, now);
  else if (s.type === 'pron') drawPronTable(ctx, w, h, s, startAt, now);
  else if (s.type === 'other') drawOther(ctx, w, h, OT[s.k], startAt, now);
  else if (s.type === 'ref') { var sh = !s.ask && now - startAt > 1800; drawRef(ctx, w, h, REF[s.i], sh ? startAt + 1800 : startAt, now, sh); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 7. 分頁：代名詞變身＋自測 ===== */
var cs = { i: 0, changeAt: 0 };
function csRender() {
  var el = $('csSel');
  if (!el.options.length) el.innerHTML = CS.map(function (d, i) { return '<option value="' + i + '">' + esc(CASE_NAME[d.c] + '｜' + d.s) + '</option>'; }).join('');
  el.value = String(cs.i);
  var d = CS[cs.i];
  $('csRule').innerHTML = sayBtn(enKey(csFull(d))) + '<b class="en">' + esc(csFull(d)) + '</b><br>' + esc(d.zh) + '　<span style="color:' + C[CASE_COL[d.c]] + '">' + esc(CASE_RULE[d.c]) + '</span>';
}
function csPick(v) { cs.i = +v; cs.changeAt = performance.now(); csRender(); }
function csStep(n) { cs.i = (cs.i + n + CS.length) % CS.length; cs.changeAt = performance.now(); csRender(); }
function csReplay() { cs.changeAt = performance.now(); }
function pronTable() {
  $('pronTable').innerHTML = '<tr><th></th>' + CASES.map(function (c) { return '<th style="color:' + C[CASE_COL[c]] + '">' + CASE_NAME[c] + '</th>'; }).join('') + '<th>🔊</th></tr>' +
    PR.map(function (r) { return '<tr><td>' + r[5] + '</td>' + r.slice(0, 5).map(function (x) { return '<td class="en">' + esc(x) + '</td>'; }).join('') + '<td>' + sayBtn(enKey(prSay(r))) + '</td></tr>'; }).join('');
}
var cq = { round: [], i: 0, score: 0, checked: false, rec: null, retry: false, done: false };
function cqStart(items) {
  cq.retry = !!items;
  cq.round = items ? items.map(function (d) { return d.i; }).slice(0, 10) : shuffle(CS.map(function (d, i) { return i; })).slice(0, 10);
  cq.i = 0; cq.score = 0; cq.done = false;
  cq.rec = newRec('case', cq.round.length, cq.retry);
  $('cqTitle').textContent = cq.retry ? '🔁 錯題重練：看位置選格（' + cq.round.length + ' 題）' : '✍️ 自測：看位置寫出正確的代名詞（每輪 10 題）';
  cqLoad();
}
function cqLoad() {
  var d = CS[cq.round[cq.i]];
  $('cqQ').innerHTML = '<span class="en">' + esc(d.s).replace('___', '<b style="color:' + C.secondary + '">____ (' + esc(d.b) + ')</b>') + '</span>';
  var inp = $('cqInput'); inp.value = ''; inp.className = 'fill'; inp.disabled = false;
  $('cqFb').innerHTML = ''; $('cqCheckBtn').disabled = false; $('cqNextBtn').disabled = true;
  $('cqNextBtn').textContent = cq.i === cq.round.length - 1 ? '完成這一輪 🏁' : '下一題 ➡';
  cq.checked = false;
  $('cqScore').textContent = '⭐ ' + cq.score + ' / ' + cq.i + '　第 ' + (cq.i + 1) + ' / ' + cq.round.length + ' 題';
}
function cqCheck() {
  if (cq.checked || cq.done) return;
  var idx = cq.round[cq.i], d = CS[idx], inp = $('cqInput'), user = normAns(inp.value);
  if (!user) { $('cqFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  var ok = user === normAns(d.a);
  cq.checked = true; if (ok) cq.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.disabled = true;
  logItem(cq.rec, { key: CUR.id + ':case:' + idx, pool: 'case', data: { i: idx }, cat: 'case:' + d.c, t: d.c === 'refl' ? 'refl' : d.c === 'adj' || d.c === 'pron' ? 'poss' : 'case',
    q: d.s + '（' + d.b + '）', user: inp.value.trim(), correct: d.a, ok: ok, tip: d.why });
  $('cqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確答案是 <span class="en">' + esc(d.a) + '</span>。</span> ') + esc(d.why) + '（上方動畫示範給你看）';
  cs.i = idx; cs.changeAt = performance.now(); csRender();
  $('cqCheckBtn').disabled = true; $('cqNextBtn').disabled = false;
  $('cqScore').textContent = '⭐ ' + cq.score + ' / ' + (cq.i + 1) + '　第 ' + (cq.i + 1) + ' / ' + cq.round.length + ' 題';
}
function cqNext() {
  if (!cq.checked) return;
  if (cq.i < cq.round.length - 1) { cq.i++; cqLoad(); $('cqInput').focus(); return; }
  cq.done = true;
  var pct = Math.round(cq.score / cq.round.length * 100);
  $('cqQ').innerHTML = '<div class="final">🏁 這一輪完成：' + cq.score + ' / ' + cq.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>';
  $('cqFb').innerHTML = '<div class="controls"><button class="btn green" onclick="G03.cqStart()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  $('cqInput').disabled = true; $('cqCheckBtn').disabled = true; $('cqNextBtn').disabled = true;
}

/* ===== 8. 分頁：other 家族 ===== */
var ot = { k: 0, changeAt: 0 };
function otRender() {
  var el = $('otSel');
  if (!el.options.length) el.innerHTML = OT.map(function (O, i) { return '<option value="' + i + '">' + esc(O.name) + '</option>'; }).join('');
  el.value = String(ot.k);
  var O = OT[ot.k];
  $('otNote').innerHTML = sayBtn(enKey(O.s)) + '<b class="en">' + esc(O.s) + '</b><br>' + esc(O.zh) + '　' + esc(O.note);
}
function otPick(v) { ot.k = +v; ot.changeAt = performance.now(); otRender(); }
function otReplay() { ot.changeAt = performance.now(); }
var oq = { round: [], i: 0, score: 0, ans: null, rec: null, retry: false, over: false };
function oqStart(items) {
  oq.retry = !!items;
  oq.round = items ? items.map(function (d) { return d.i; }).slice(0, 8) : shuffle(OQ.map(function (d, i) { return i; })).slice(0, 8);
  oq.i = 0; oq.score = 0; oq.over = false;
  oq.rec = newRec('other', oq.round.length, oq.retry);
  $('oqTitle').textContent = oq.retry ? '🔁 錯題重練：other 家族（' + oq.round.length + ' 題）' : '🍎 挑戰：選出正確的 other 家族成員（每輪 8 題）';
  oqLoad();
}
function oqLoad() {
  oq.ans = null;
  var d = OQ[oq.round[oq.i]];
  $('oqQ').innerHTML = '<span class="en">' + esc(d.s).replace('___', '<b style="color:' + C.secondary + '">_____</b>') + '</span>';
  $('oqOpts').innerHTML = OQ_OPTS.map(function (o, j) { return '<button class="opt en" onclick="G03.oqAnswer(' + j + ', this)">' + esc(o) + '</button>'; }).join('');
  $('oqFb').innerHTML = ''; $('oqNextBtn').disabled = true; $('oqNextBtn').style.display = '';
  $('oqNextBtn').textContent = oq.i === oq.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('oqScore').textContent = '⭐ ' + oq.score + ' / ' + oq.i + '　第 ' + (oq.i + 1) + ' / ' + oq.round.length + ' 題';
}
function oqAnswer(j, btn) {
  if (oq.ans != null || oq.over) return;
  var idx = oq.round[oq.i], d = OQ[idx], u = OQ_OPTS[j], ok = u === d.a;
  oq.ans = u; if (ok) oq.score++;
  var bs = $('oqOpts').querySelectorAll('.opt');
  bs.forEach(function (b, q) { b.disabled = true; if (OQ_OPTS[q] === d.a) b.classList.add('right'); });
  if (!ok && btn) btn.classList.add('wrong');
  logItem(oq.rec, { key: CUR.id + ':other:' + idx, pool: 'other', data: { i: idx }, t: 'other', q: d.s, user: u, correct: d.a, ok: ok, tip: d.why });
  $('oqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(d.a) + '</span>。</span> ') + sayBtn(enKey(oqFull(d))) + esc(d.why) + '（上方動畫示範同一種情況）';
  ot.k = d.k; ot.changeAt = performance.now(); otRender();
  $('oqNextBtn').disabled = false;
  $('oqScore').textContent = '⭐ ' + oq.score + ' / ' + (oq.i + 1) + '　第 ' + (oq.i + 1) + ' / ' + oq.round.length + ' 題';
}
function oqNext() {
  if (oq.ans == null) return;
  if (oq.i < oq.round.length - 1) { oq.i++; oqLoad(); return; }
  oq.over = true;
  var pct = Math.round(oq.score / oq.round.length * 100);
  $('oqQ').innerHTML = ''; $('oqOpts').innerHTML = ''; $('oqNextBtn').style.display = 'none';
  $('oqFb').innerHTML = '<div class="final">🏁 完成：' + oq.score + ' / ' + oq.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G03.oqStart()">🔄 再來一輪</button></div>';
}
function twRender() {
  buildChips('twNum', [{ k: 'two', label: '👫 兩者' }, { k: 'more', label: '👨‍👩‍👧‍👦 三者以上' }], tw.num, function (k) { tw.num = k; twRender(); });
  buildChips('twMean', [{ k: 'all', label: '都' }, { k: 'any', label: '任何一個' }, { k: 'none', label: '都不' }], tw.mean, function (k) { tw.mean = k; twRender(); });
  var r = TW[tw.num][tw.mean];
  $('twOut').innerHTML = '<b class="en" style="font-size:24px;color:' + C.secondary + '">' + r[0] + '</b>　' + esc(r[2]) + '<br>' + sayBtn(enKey(r[1])) + '<span class="en">' + esc(r[1]) + '</span>';
}
var INDEF_ROWS = [
  ['some', '肯定句；請求、建議的問句', 'Some of the elderly even joined us. / Would you like some tea?'],
  ['any', '否定句、疑問句、if 子句', 'I don’t have any brothers. / Do you have any questions?'],
  ['each', '兩者以上的「每一個」，可以單獨用', 'Each of them has a dictionary.'],
  ['every', '三者以上的「每一個」，後面一定接名詞', 'Every student in our class has a bike.'],
  ['each other', '互相', 'The two friends often help each other.'],
  ['something 等', '形容詞放後面；當主詞動詞用單數', 'There is something interesting in today’s newspaper. / Everyone is ready.']
];
function rowsHtml(R) {
  return R.map(function (r) { return '<tr><td><b class="en">' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>'; }).join('');
}
function indefTable() { $('indefTable').innerHTML = '<tr><th>代名詞</th><th>用法</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(INDEF_ROWS); }

/* ===== 9. 分頁：指代偵探 ===== */
var rf = { round: [], i: 0, score: 0, ans: null, order: [], at: 0, rec: null, retry: false, over: false };
function rfStart(items) {
  rf.retry = !!items;
  rf.round = items ? items.map(function (d) { return d.i; }).slice(0, 8) : shuffle(REF.map(function (d, i) { return i; })).slice(0, 8);
  rf.i = 0; rf.score = 0; rf.over = false;
  rf.rec = newRec('ref', rf.round.length, rf.retry);
  $('rfTitle').textContent = rf.retry ? '🔁 錯題重練：指代偵探（' + rf.round.length + ' 題）' : '🔍 指代偵探：劃線的字指的是什麼？（每輪 8 題）';
  rfLoad();
}
function rfLoad() {
  rf.ans = null; rf.at = performance.now();
  var R = REF[rf.round[rf.i]];
  rf.order = shuffle(R.o.map(function (o, j) { return j; }));
  $('rfQ').innerHTML = sayBtn(enKey(refPlain(R))) + '<span class="en">' + esc(R.s).replace(/\[|\]/g, '').replace(/\{([^}]+)\}/, '<u style="color:' + C.purple + ';font-weight:bold">$1</u>') + '</span>';
  $('rfOpts').innerHTML = rf.order.map(function (j) { return '<button class="opt" onclick="G03.rfAnswer(' + j + ', this)">' + esc(R.o[j]) + '</button>'; }).join('');
  $('rfFb').innerHTML = ''; $('rfNextBtn').disabled = true; $('rfNextBtn').style.display = '';
  $('rfNextBtn').textContent = rf.i === rf.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('rfScore').textContent = '⭐ ' + rf.score + ' / ' + rf.i + '　第 ' + (rf.i + 1) + ' / ' + rf.round.length + ' 題';
}
function rfAnswer(j, btn) {
  if (rf.ans != null || rf.over) return;
  var idx = rf.round[rf.i], R = REF[idx], ok = j === R.a;
  rf.ans = j; rf.at = performance.now(); if (ok) rf.score++;
  $('rfOpts').querySelectorAll('.opt').forEach(function (b, q) { b.disabled = true; if (rf.order[q] === R.a) b.classList.add('right'); });
  if (!ok && btn) btn.classList.add('wrong');
  logItem(rf.rec, { key: CUR.id + ':ref:' + idx, pool: 'ref', data: { i: idx }, t: /^\{It\}/.test(R.s) || refPron(R) === 'it' ? 'it' : refPron(R) === 'each other' ? 'each' : 'oneit',
    q: refPlain(R) + '（' + refPron(R) + ' 指什麼？）', user: R.o[j], correct: R.o[R.a], ok: ok, tip: R.why });
  $('rfFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 指的是「' + esc(R.o[R.a]) + '」。</span> ') + esc(R.why);
  $('rfNextBtn').disabled = false;
  $('rfScore').textContent = '⭐ ' + rf.score + ' / ' + (rf.i + 1) + '　第 ' + (rf.i + 1) + ' / ' + rf.round.length + ' 題';
}
function rfNext() {
  if (rf.ans == null) return;
  if (rf.i < rf.round.length - 1) { rf.i++; rfLoad(); return; }
  rf.over = true;
  var pct = Math.round(rf.score / rf.round.length * 100);
  $('rfQ').innerHTML = ''; $('rfOpts').innerHTML = ''; $('rfNextBtn').style.display = 'none';
  $('rfFb').innerHTML = '<div class="final">🏁 完成：' + rf.score + ' / ' + rf.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G03.rfStart()">🔄 再來一輪</button></div>';
}
var IT_ROWS = [
  ['指前面的東西', '代替前面提過的單數名詞', 'Jenny’s bag is very heavy because it is filled with toy cars.'],
  ['指一件事', '代替前面說的整件事', 'Chris loves walking with Anna on snowy days, but Anna hates it very much.'],
  ['時間、天氣、距離', 'it 當主詞，沒有實際意思', 'It was a lovely morning. / It’s about two kilometers from here.'],
  ['虛主詞', 'It is + 形容詞 + (for 人) + to V', 'It is important for us to protect the environment.'],
  ['花費時間', 'It takes + 人 + 時間 + to V', 'It takes me ten minutes to walk to school.'],
  ['虛受詞（延伸）', 'find／think it + 形容詞 + to V', 'I find it hard to say no.']
];
var ONE_ROWS = [
  ['it', '同一個（前面提過的那一個）', 'I lost my umbrella yesterday. My brother found it in the park.'],
  ['one', '同類的「一個」，不是同一個', 'I lost my umbrella yesterday, so I bought a new one.'],
  ['ones', 'one 的複數', 'These shoes are too small. I need bigger ones.'],
  ['that', '比較時代替 the + 名詞（單數或不可數）', 'The weather in Tainan is warmer than that in Taipei.']
];
function itTables() {
  $('itTable').innerHTML = '<tr><th>it 的用法</th><th>規則</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(IT_ROWS);
  $('oneTable').innerHTML = '<tr><th>字</th><th>代替什麼</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(ONE_ROWS);
}

/* ===== 10. 章節介面 ===== */
function allEn() {
  var out = [];
  PR.forEach(function (r) { out.push(prSay(r)); });
  CS.forEach(function (d) { out.push(csFull(d)); });
  OT.forEach(function (O) { out.push(O.s); });
  OQ.forEach(function (d) { out.push(oqFull(d)); });
  ['two', 'more'].forEach(function (n) { ['all', 'any', 'none'].forEach(function (m) { out.push(TW[n][m][1]); }); });
  REF.forEach(function (R) { out.push(refPlain(R)); });
  INDEF_ROWS.concat(IT_ROWS, ONE_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g03 = {
  tabs: [{ id: 'case', label: '🧩 代名詞變身' }, { id: 'oth', label: '🍎 other 家族' }, { id: 'ref', label: '🔍 指代偵探' }],
  mindmap: {
    title: '代名詞',
    root: { t: '代名詞：先看位置，再看範圍', kids: [
      { t: '🧩 五種形式', kids: [{ t: '主格：當主詞', en: 'Mary and I are good friends.' }, { t: '受格：動詞、介系詞後面', en: 'Grandma gave us all a warm hug.' }, { t: '所有格＋名詞：its ≠ it’s' }, { t: '所有格代名詞＝所有格＋名詞', en: 'My bike is broken. Can I borrow yours?' }, { t: '反身代名詞：自己', en: 'The little boy can dress himself now.' }] },
      { t: '🔍 it／one／that', kids: [{ t: 'it：同一個' }, { t: 'one：同類的另一個', en: 'I lost my umbrella yesterday, so I bought a new one.' }, { t: 'that：比較時代替前面的名詞', en: 'The weather in Tainan is warmer than that in Taipei.' }, { t: 'It is＋形容詞＋to V', en: 'It is important for us to protect the environment.' }] },
      { t: '🔢 不定代名詞', kids: [{ t: 'some 肯定句；any 否定、疑問句' }, { t: '兩者：both、either、neither', en: 'Both of my parents are teachers.' }, { t: '三者以上：all、any、none' }, { t: 'each＋單數動詞', en: 'Each of them has a dictionary.' }, { t: 'something＋形容詞' }] },
      { t: '🍎 other 家族', kids: [{ t: '兩個：one … the other' }, { t: '三個：one … another … the other' }, { t: 'another：不限定的再一個', en: 'Can I have another piece?' }, { t: 'others 另一些；the others 其餘全部' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'between you and I ✗ → me' }, { t: 'Its 和 It’s 搞混' }, { t: 'every of them ✗ → each of them' }, { t: 'interesting something ✗' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '代名詞填空', fillTitle: '填空：用括號內提示的正確形式，或填一個字', fillHolder: '輸入答案' },
  stat2: {
    title: '✍️ 看位置選格自測：各種形式正確率',
    groups: CASES.map(function (c) { return { label: CASE_NAME[c], cats: ['case:' + c], color: function () { return C[CASE_COL[c]]; } }; })
  },
  recTypes: { case: { label: '✍️ 看位置選格自測', c: '--success' }, other: { label: '🍎 other 家族挑戰', c: '--warning' }, ref: { label: '🔍 指代偵探', c: '--teal' } },
  pools: [{ id: 'case', label: '選格錯題', cls: 'blue' }, { id: 'other', label: 'other 家族錯題', cls: 'purple' }, { id: 'ref', label: '指代錯題', cls: 'blue' }],
  demoTitle: '🧭 先看空格前後，再決定代名詞：解題示範',
  demoHint: '💡 解題三步：① 空格後面有沒有名詞？有 → 所有格（my、his），沒有 → 所有格代名詞（mine、his）或受格；② 它在句子裡當什麼？主詞用主格，動詞、介系詞後用受格；③ other 家族先看「有沒有固定範圍」和「剩下幾個」。',
  prTips: '<b class="ttl">📌 會考代名詞常見考法</b>' +
    '<div>① <span class="hl">看位置選格：名詞前用所有格；後面沒名詞用所有格代名詞（mine ＝ my + 名詞，單複數看它代替的名詞）</span>。</div>' +
    '<div>② <span class="hlt">other 家族：兩個中的另一個 the other；不限定的再一個 another；其餘全部 the others</span>；both／all 看兩者或三者以上。</div>' +
    '<div>③ <span class="hlg">it 指同一個或一件事，one 指同類的一個；It takes + 人 + 時間 + to V</span>。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function (s) { return !s.type || s.type === 'panel' || s.type === 'pron' || s.type === 'ref' || s.type === 'case'; },
  setup: function () {
    var c = { case: 'secondary', poss: 'warning', refl: 'success', oneit: 'teal', it: 'purple', some: 'secondary', two: 'pink', each: 'teal', cpd: 'purple', other: 'warning' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    csRender(); pronTable(); cqStart();
    onEnter($('cqInput'), function () { if (cq.checked) cqNext(); else cqCheck(); });
    otRender(); oqStart(); twRender(); indefTable();
    rfStart(); itTables();
  },
  onTab: function (id, now) {
    if (id === 'case') cs.changeAt = now;
    if (id === 'oth') ot.changeAt = now;
    if (id === 'ref') rf.at = now;
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'case') { c = fitCanvas('cvCase'); if (c) drawCase(c.ctx, c.w, c.h, CS[cs.i], cs.changeAt, now); }
    else if (tab === 'oth') { c = fitCanvas('cvOth'); if (c) drawOther(c.ctx, c.w, c.h, OT[ot.k], ot.changeAt, now); }
    else if (tab === 'ref') { c = fitCanvas('cvRef'); if (c && !rf.over) drawRef(c.ctx, c.w, c.h, REF[rf.round[rf.i]], rf.at, now, rf.ans != null); }
  },
  retry: function (pool, items) {
    if (pool === 'case') { goTab('case'); cqStart(items); scrollToId('cqCard'); }
    else if (pool === 'other') { goTab('oth'); oqStart(items); scrollToId('oqCard'); }
    else { goTab('ref'); rfStart(items); }
  }
};
return {
  csPick: csPick, csStep: csStep, csReplay: csReplay, cqStart: cqStart, cqCheck: cqCheck, cqNext: cqNext,
  otPick: otPick, otReplay: otReplay, oqStart: oqStart, oqAnswer: oqAnswer, oqNext: oqNext, rfStart: rfStart, rfAnswer: rfAnswer, rfNext: rfNext,
  _: { CS: CS, PR: PR, OT: OT, OQ: OQ, OQ_OPTS: OQ_OPTS, REF: REF, TW: TW, tw: tw, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, CASES: CASES,
    cs: cs, cq: cq, ot: ot, oq: oq, rf: rf, csFull: csFull, refParse: refParse, refPlain: refPlain, refPron: refPron, twRender: twRender,
    drawCase: drawCase, drawPronTable: drawPronTable, drawOther: drawOther, drawRef: drawRef, allEn: allEn }
};
})();
