var G04 = (function () {
/* ===== 1. 比較級與最高級的變化 ===== */
var RULES = {
  er: { name: '一般：加 er／est', long: '一般的字：直接加 er／est', col: 'secondary' },
  e: { name: 'e 結尾：加 r／st', long: '字尾是 e：只加 r／st', col: 'teal' },
  dbl: { name: '短母音＋子音：重複字尾', long: '短母音＋一個子音結尾：重複字尾子音，再加 er／est', col: 'warning' },
  y: { name: '子音＋y：改 i 加 er／est', long: '子音＋y 結尾：把 y 改成 i，再加 er／est', col: 'pink' },
  more: { name: '多音節、-ly：加 more／most', long: '兩個音節以上、-ly 副詞：前面加 more／most（early 除外）', col: 'purple' },
  irr: { name: '不規則：整組背', long: '不規則變化：要整組背起來', col: 'primary' }
};
var RULE_KEYS = ['er', 'e', 'dbl', 'y', 'more', 'irr'];
/* [原級, 比較級, 最高級, 規則, 中文] */
var AJ = [
  ['tall', 'taller', 'tallest', 'er', '高的'],
  ['cold', 'colder', 'coldest', 'er', '冷的'],
  ['fast', 'faster', 'fastest', 'er', '快的；快地'],
  ['hard', 'harder', 'hardest', 'er', '努力的；努力地'],
  ['nice', 'nicer', 'nicest', 'e', '好的'],
  ['large', 'larger', 'largest', 'e', '大的'],
  ['safe', 'safer', 'safest', 'e', '安全的'],
  ['big', 'bigger', 'biggest', 'dbl', '大的'],
  ['hot', 'hotter', 'hottest', 'dbl', '熱的'],
  ['thin', 'thinner', 'thinnest', 'dbl', '瘦的'],
  ['sad', 'sadder', 'saddest', 'dbl', '難過的'],
  ['easy', 'easier', 'easiest', 'y', '容易的'],
  ['happy', 'happier', 'happiest', 'y', '快樂的'],
  ['heavy', 'heavier', 'heaviest', 'y', '重的'],
  ['early', 'earlier', 'earliest', 'y', '早的；早地'],
  ['lazy', 'lazier', 'laziest', 'y', '懶惰的'],
  ['beautiful', 'more beautiful', 'most beautiful', 'more', '美麗的'],
  ['important', 'more important', 'most important', 'more', '重要的'],
  ['careful', 'more careful', 'most careful', 'more', '小心的'],
  ['carefully', 'more carefully', 'most carefully', 'more', '小心地'],
  ['slowly', 'more slowly', 'most slowly', 'more', '慢慢地'],
  ['good', 'better', 'best', 'irr', '好的'],
  ['well', 'better', 'best', 'irr', '好地；健康的'],
  ['bad', 'worse', 'worst', 'irr', '壞的；糟的'],
  ['many', 'more', 'most', 'irr', '許多（可數）'],
  ['much', 'more', 'most', 'irr', '許多（不可數）'],
  ['little', 'less', 'least', 'irr', '少的（不可數）'],
  ['far', 'farther', 'farthest', 'irr', '遠的']
];
function ajSay(r) { return r.slice(0, 3).join(', '); }
var M_NAME = { 1: '比較級', 2: '最高級' };

function drawForm(ctx, w, h, i, m, startAt, now) {
  var r = AJ[i], from = r[0], to = r[m], rule = r[3], col = C[RULES[rule].col];
  var k = textK(w, h), t = (now - startAt) / 1000;
  var pre = to.length > from.length && to.slice(-from.length - 1) === ' ' + from;
  var n = 0; while (n < from.length && n < to.length && from[n] === to[n]) n++;
  var flip = !pre && rule === 'irr' && n < from.length, two = pre && w < 560 && to.length > 10;
  var L = two ? from.length : Math.max(from.length, to.length), s = Math.min(w * 0.92 / (L * 1.1), h * (two ? 0.15 : 0.2), 72), step = s * 1.1, cy = h * 0.42, fz = s * 0.56;
  var x0 = w / 2 - (from.length - 1) * step / 2, x1 = w / 2 - (to.length - 1) * step / 2;
  var ttl = M_NAME[m] + '：' + from + ' → ' + to + '（' + r[4] + '）';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.09);
  var p, q;
  if (two) {
    var off2 = to.length - from.length - 1, xp = w / 2 - (off2 - 1) * step / 2, ry = cy - s * 0.65;
    for (p = 0; p < from.length; p++) drawTile(ctx, x0 + p * step, ry + s * 1.3, s, from[p], '#fff', C.border, C.text, 1, 1, fz);
    for (q = 0; q < off2; q++) {
      var f3 = clamp((t - 0.6 - q * 0.12) / 0.5, 0, 1);
      if (f3 > 0) drawTile(ctx, xp + q * step, ry - (1 - easeOutBack(f3)) * s * 1.2, s, to[q], hexA(col, 0.15), col, col, f3, 1, fz);
    }
  } else if (pre) {
    var off = to.length - from.length, sl = easeOut(clamp((t - 0.5) / 0.6, 0, 1));
    for (p = 0; p < from.length; p++) drawTile(ctx, lerp(x0 + p * step, x1 + (off + p) * step, sl), cy, s, from[p], '#fff', C.border, C.text, 1, 1, fz);
    for (q = 0; q < off; q++) {
      if (to[q] === ' ') continue;
      var fl = clamp((t - 1.1 - q * 0.12) / 0.5, 0, 1);
      if (fl > 0) drawTile(ctx, x1 + q * step, cy - (1 - easeOutBack(fl)) * s * 1.8, s, to[q], hexA(col, 0.15), col, col, fl, 1, fz);
    }
  } else if (flip) {
    var u = clamp((t - 0.5) / 0.5, 0, 1), v = clamp((t - 1.0) / 0.6, 0, 1);
    if (u < 1) for (p = 0; p < from.length; p++) drawTile(ctx, x0 + p * step, cy, s, from[p], '#fff', C.muted, C.text, 1, 1 - u, fz);
    else for (q = 0; q < to.length; q++) drawTile(ctx, x1 + q * step, cy, s, to[q], hexA(col, 0.15), col, col, 1, easeOutBack(v), fz);
  } else {
    var sl2 = easeOut(clamp((t - 0.9) / 0.6, 0, 1)), dr = clamp((t - 0.5) / 0.6, 0, 1);
    for (p = 0; p < n; p++) drawTile(ctx, lerp(x0, x1, sl2) + p * step, cy, s, from[p], '#fff', C.border, C.text, 1, 1, fz);
    for (q = n; q < from.length && dr < 1; q++) {
      var red = dr > 0;
      drawTile(ctx, x0 + q * step, cy + dr * dr * s * 1.6, s, from[q], red ? '#fbeeea' : '#fff', red ? C.primary : C.border, red ? C.primary : C.text, 1 - dr, 1, fz, dr * 0.5);
    }
    for (q = n; q < to.length; q++) {
      var f2 = clamp((t - 1.2 - (q - n) * 0.12) / 0.5, 0, 1);
      if (f2 > 0) drawTile(ctx, x1 + q * step, cy - (1 - easeOutBack(f2)) * s * 1.8, s, to[q], hexA(col, 0.15), col, col, f2, 1, fz);
    }
  }
  var w2 = clamp((t - 1.9) / 0.4, 0, 1);
  if (w2 > 0) {
    ctx.save(); ctx.globalAlpha = w2;
    var chain = r[0] + '  →  ' + r[1] + '  →  ' + r[2];
    fitFont(ctx, chain, 20 * k + 4, w * 0.92, true, true);
    ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(chain, w / 2, h * 0.68);
    pill(ctx, RULES[rule].long, w / 2, h * 0.85, col, 16 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 2. 形容詞還是副詞：o 兩個選項、a 答案、tg 被修飾的字、tl 它的身分、lb 答案的詞性 ===== */
var AP = [
  { s: 'The girl sang ___ at the party.', o: ['happy', 'happily'], a: 1, tg: 'sang', tl: '動詞', lb: '副詞', t: 'pos', zh: '女孩在派對上開心地唱歌。', why: '修飾動詞 sang（怎麼唱？）→ 副詞 happily' },
  { s: 'She looked very ___ at the party.', o: ['happy', 'happily'], a: 0, tg: 'She', tl: '主詞', lb: '形容詞', t: 'pos', zh: '她在派對上看起來很開心。', why: 'look（看起來）是連綴動詞，後面用形容詞說明主詞' },
  { s: 'They must stay ___ to save people.', o: ['strong', 'strongly'], a: 0, tg: 'They', tl: '主詞', lb: '形容詞', t: 'pos', zh: '他們必須保持堅強去救人。', why: 'stay（保持）是連綴動詞，後面用形容詞' },
  { s: 'The boat moved ___ in the calm water.', o: ['gentle', 'gently'], a: 1, tg: 'moved', tl: '動詞', lb: '副詞', t: 'pos', zh: '小船在平靜的水面上緩緩前進。', why: '修飾動詞 moved（怎麼移動？）→ 副詞 gently' },
  { s: 'Sabine walks so ___ that you can’t hear her.', o: ['light', 'lightly'], a: 1, tg: 'walks', tl: '動詞', lb: '副詞', t: 'pos', zh: 'Sabine 走路好輕，你都聽不到她。', why: 'so + 副詞 + that：修飾動詞 walks → lightly' },
  { s: '___, Jack knew many jokes.', o: ['Lucky', 'Luckily'], a: 1, tg: 'Jack', tl: '整句', lb: '副詞', t: 'pos', zh: '幸好，Jack 知道很多笑話。', why: '放在句首、用逗號隔開，修飾整個句子 → 副詞 Luckily' },
  { s: 'The soup tastes ___.', o: ['good', 'well'], a: 0, tg: 'soup', tl: '主詞', lb: '形容詞', t: 'pos', zh: '這湯很好喝。', why: 'taste（嚐起來）是連綴動詞，後面用形容詞 good' },
  { s: 'He plays the piano very ___.', o: ['good', 'well'], a: 1, tg: 'plays', tl: '動詞', lb: '副詞', t: 'pos', zh: '他鋼琴彈得很好。', why: '修飾動詞 plays → 副詞 well（good 是形容詞）' },
  { s: 'Everyone was more ___ after the fire.', o: ['careful', 'carefully'], a: 0, tg: 'Everyone', tl: '主詞', lb: '形容詞', t: 'pos', zh: '火災之後大家都更小心了。', why: 'be 動詞 was 後面用形容詞，說明主詞 Everyone' },
  { s: 'Please drive ___. The road is wet.', o: ['careful', 'carefully'], a: 1, tg: 'drive', tl: '動詞', lb: '副詞', t: 'pos', zh: '請小心開車，路面是濕的。', why: '修飾動詞 drive（怎麼開？）→ 副詞 carefully' },
  { s: 'Kenting has ___ beaches.', o: ['beautiful', 'beautifully'], a: 0, tg: 'beaches', tl: '名詞', lb: '形容詞', t: 'pos', zh: '墾丁有美麗的海灘。', why: '放在名詞 beaches 前面修飾名詞 → 形容詞' },
  { s: 'The movie is so ___.', o: ['interested', 'interesting'], a: 1, tg: 'movie', tl: '事物', lb: '-ing 形容詞', t: 'edIng', zh: '這部電影好有趣。', why: '事物「令人覺得有趣」→ -ing：interesting' },
  { s: 'The students are ___ in the movie.', o: ['interested', 'interesting'], a: 0, tg: 'students', tl: '人', lb: '-ed 形容詞', t: 'edIng', zh: '學生們對這部電影很感興趣。', why: '人「感到」有興趣 → -ed；be interested in' },
  { s: 'I was ___ when I heard the news.', o: ['excited', 'exciting'], a: 0, tg: 'I', tl: '人', lb: '-ed 形容詞', t: 'edIng', zh: '聽到這個消息，我好興奮。', why: '人「感到」興奮 → excited' },
  { s: 'The most ___ part is the end of the story.', o: ['excited', 'exciting'], a: 1, tg: 'part', tl: '事物', lb: '-ing 形容詞', t: 'edIng', zh: '最刺激的部分是故事的結尾。', why: '修飾事物 part，「令人興奮的」→ exciting' },
  { s: 'Ben felt ___ after the long trip.', o: ['tired', 'tiring'], a: 0, tg: 'Ben', tl: '人', lb: '-ed 形容詞', t: 'edIng', zh: '長途旅行之後，Ben 覺得好累。', why: '人「感到」累 → tired' },
  { s: 'He works very ___ every day.', o: ['hard', 'hardly'], a: 0, tg: 'works', tl: '動詞', lb: '副詞', t: 'pos', zh: '他每天都很努力工作。', why: 'hard 本身就能當副詞「努力地」；hardly 是「幾乎不」' },
  { s: 'I can ___ hear you. Please speak louder.', o: ['hard', 'hardly'], a: 1, tg: 'hear', tl: '動詞', lb: '副詞', t: 'pos', zh: '我幾乎聽不到你說話，請大聲一點。', why: '「幾乎聽不到」→ hardly（幾乎不）' }
];
function apFull(d) { return d.s.replace('___', d.o[d.a]); }
function apCol(d) { return /副詞/.test(d.lb) ? C.teal : /-ing/.test(d.lb) ? C.pink : C.warning; }
function drawAP(ctx, w, h, d, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, col = apCol(d), u = shown ? clamp((t - 0.2) / 0.7, 0, 1) : 0, tgDone = false;
  var ttl = shown ? '修飾「' + (d.tl === '整句' ? '整個句子' : d.tg) + '」→ 用' + d.lb : '空格用 ' + d.o[0] + ' 還是 ' + d.o[1] + '？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.09);
  var toks = splitWords(d.s).map(function (q, i) {
    if (q.punct) return { id: 'p' + i, t: q.punct, c: null };
    if (q === '___') return shown ? { id: 'b', t: d.o[d.a], c: col, f: u > 0.4, lb: d.lb } : { id: 'b', t: '?', c: C.muted, lb: '' };
    if (shown && !tgDone && q === d.tg) { tgDone = true; return { id: 'g', t: q, c: col, lb: d.tl }; }
    return { id: 'w' + i, t: q, c: C.border };
  });
  var f = cardFitBox(ctx, [toks], 30 * k + 6, w * 0.92, h * (w < 560 ? 0.6 : 0.5), 3.0, w < 560 ? 4 : 2), lh = f * 3.0, cy = h * 0.46;
  drawMorph(ctx, null, toks, 1, w / 2, cy, f, w * 0.92, lh);
  if (shown) {
    var P = cardLayout(ctx, toks, w / 2, cy, f, w * 0.92, lh);
    linkArrow(ctx, P.b, P.g, f, u, hexA(col, 0.85));
    var v = clamp((t - 1.0) / 0.4, 0, 1);
    if (v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, d.why, w / 2, h * 0.86, col, 16 * k + 4, 8, w - 8); ctx.restore(); }
  } else {
    var hint = '先問：空格在修飾誰？名詞、主詞 → 形容詞；動詞、整句 → 副詞';
    fitFont(ctx, hint, 15 * k + 4, w * 0.94, false);
    ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(hint, w / 2, h * 0.86);
  }
}

/* ===== 3. 頻率副詞 ===== */
var FQ = [['always', 100, '總是'], ['usually', 80, '通常'], ['often', 60, '常常'], ['sometimes', 40, '有時候'], ['seldom', 10, '很少'], ['never', 0, '從不']];
function fqSents(j) { return ['I ' + FQ[j][0] + ' take a walk after lunch.', 'He is ' + FQ[j][0] + ' late for school.']; }
function fqToks(j, with1, row) {
  var a = FQ[j][0];
  var base = row === 0 ? [['I'], ['take', C.teal, '一般動詞'], ['a'], ['walk'], ['after'], ['lunch']] : [['He'], ['is', C.warning, 'be 動詞'], ['late'], ['for'], ['school']];
  var out = [];
  base.forEach(function (b, i) {
    if (with1 && i === (row === 0 ? 1 : 2)) out.push({ id: 'adv', t: a, c: C.secondary, f: true, lb: FQ[j][2] });
    out.push({ id: 'w' + i, t: b[0], c: b[1] || C.border, lb: b[2] || '' });
  });
  out.push({ id: 'pd', t: '.', c: null });
  return out;
}
function drawFreq(ctx, w, h, j, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000;
  fitFont(ctx, '頻率副詞：多常做這件事？', 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('頻率副詞：多常做這件事？', w / 2, h * 0.08);
  var x0 = w * 0.08, x1 = w * 0.92, gy = h * 0.3, bh = 8 * k + 6, g = easeOut(clamp(t / 0.7, 0, 1));
  var xOf = function (p) { return x0 + (x1 - x0) * p / 100; };
  rr(ctx, x0, gy - bh / 2, x1 - x0, bh, bh / 2); ctx.fillStyle = hexA(C.secondary, 0.12); ctx.fill();
  var px = xOf(FQ[j][1] * g);
  if (px - x0 > 1) { rr(ctx, x0, gy - bh / 2, px - x0, bh, bh / 2); ctx.fillStyle = C.secondary; ctx.fill(); }
  FQ.forEach(function (q, i) {
    var x = xOf(q[1]), on = i === j, up = i % 2 === 0;
    ctx.beginPath(); ctx.arc(x, gy, bh * (on ? 0.95 : 0.6), 0, Math.PI * 2);
    ctx.fillStyle = on ? C.secondary : '#fff'; ctx.fill(); ctx.strokeStyle = on ? C.secondary : C.muted; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = font((on ? 17 : 14) * k + 4, on, true); ctx.fillStyle = on ? C.secondary : C.muted;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(q[0], clamp(x, w * 0.08, w * 0.92), gy - (up ? 1 : 2.15) * (16 * k + 8));
    ctx.font = font(12 * k + 3, false); ctx.fillText(q[1] + '%', x, gy + 14 * k + 8);
  });
  var a = clamp((t - 0.7) / 0.7, 0, 1);
  var L1 = [fqToks(j, false, 0), fqToks(j, true, 0)], L2 = [fqToks(j, false, 1), fqToks(j, true, 1)];
  var f = cardFitBox(ctx, [L1[1], L2[1]], 26 * k + 6, w * 0.92, h * 0.18, 3.0, 1), lh = f * 3.0;
  drawMorph(ctx, L1[0], L1[1], a, w / 2, h * 0.52, f, w * 0.92, lh);
  drawMorph(ctx, L2[0], L2[1], clamp(a - 0.15, 0, 1) / 0.85, w / 2, h * 0.72, f, w * 0.92, lh);
  var v = clamp((t - 1.6) / 0.4, 0, 1);
  if (v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, '位置：一般動詞前面；be 動詞、助動詞後面', w / 2, h * 0.9, C.secondary, 16 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 4. 比較句型：四個人比身高 ===== */
var KIDS = [{ n: 'Tom', v: 165, e: '👦' }, { n: 'Amy', v: 150, e: '👧' }, { n: 'Ken', v: 175, e: '🧑' }, { n: 'Lisa', v: 150, e: '👩' }];
function bdSentence(a, b, adj) {
  var A = KIDS[a], B = KIDS[b], d = A.v - B.v, tall = adj === 'tall', za = tall ? '高' : '矮', dd = tall ? d : -d;
  if (d === 0) return { s: A.n + ' is as ' + adj + ' as ' + B.n + '.', zh: A.n + ' 和 ' + B.n + ' 一樣' + za + '。', k: 'as + 原級 + as：一樣…' };
  if (dd > 0) {
    var much = Math.abs(d) >= 20, cw = tall ? 'taller' : 'shorter';
    return { s: A.n + ' is ' + (much ? 'much ' : '') + cw + ' than ' + B.n + '.', zh: A.n + ' 比 ' + B.n + ' ' + za + (much ? '得多' : '') + '。',
      k: much ? 'much + 比較級 + than：…得多' : '比較級 + than：比…更' };
  }
  return { s: A.n + ' is not as ' + adj + ' as ' + B.n + '.', zh: A.n + ' 沒有 ' + B.n + ' 那麼' + za + '。', k: 'not as + 原級 + as：沒有…那麼' };
}
function supSentence(adj) {
  return adj === 'tall' ? { s: 'Ken is the tallest of the four.', zh: 'Ken 是四個人裡面最高的。', k: 'the + 最高級 + of：…之中最', who: [2] }
    : { s: 'Amy and Lisa are the shortest of the four.', zh: 'Amy 和 Lisa 是四個人裡面最矮的。', k: 'the + 最高級 + of：…之中最', who: [1, 3] };
}
function drawHeights(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, sen = st.sup ? supSentence(st.adj) : bdSentence(st.a, st.b, st.adj);
  var ttl = st.sup ? '比一比：四個人裡面誰最' + (st.adj === 'tall' ? '高' : '矮') + '？' : '比一比：' + KIDS[st.a].n + ' 和 ' + KIDS[st.b].n;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.07);
  var gy = h * 0.6, slot = Math.min(w * 0.76 / 4, h * 0.3), bw = slot * 0.52, es = Math.min(slot * 0.42, h * 0.085);
  var top = h * 0.15 + es, g = easeOut(clamp(t / 0.6, 0, 1));
  var hOf = function (v) { return (v - 110) / 70 * (gy - top) * g; };
  var xOf = function (i) { return w / 2 + (i - 1.5) * slot; };
  ctx.strokeStyle = C.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(xOf(0) - slot * 0.5, gy); ctx.lineTo(xOf(3) + slot * 0.5, gy); ctx.stroke();
  KIDS.forEach(function (K, i) {
    var x = xOf(i), bh = hOf(K.v), col, on;
    if (st.sup) { on = sen.who.indexOf(i) >= 0; col = on ? C.purple : hexA(C.muted, 0.3); }
    else { on = i === st.a || i === st.b; col = i === st.a ? C.secondary : i === st.b ? C.warning : hexA(C.muted, 0.3); }
    rr(ctx, x - bw / 2, gy - bh, bw, bh, 8); ctx.fillStyle = col; ctx.fill();
    drawEmoji(ctx, K.e, x, gy - bh - es * 0.6, es, on ? 1 : 0.45);
    fitFont(ctx, K.v + ' cm', 13 * k + 4, bw * 0.9, true); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    if (bh > 30) ctx.fillText(K.v + ' cm', x, gy - bh + 6);
    ctx.font = font(15 * k + 4, on, true); ctx.fillStyle = on ? C.text : C.muted; ctx.textBaseline = 'top';
    ctx.fillText(K.n, x, gy + 6);
  });
  var v = clamp((t - 0.8) / 0.5, 0, 1);
  if (!st.sup && v > 0) {
    var A = KIDS[st.a], B = KIDS[st.b], xa = xOf(st.a), xb = xOf(st.b), ya = gy - hOf(A.v), yb = gy - hOf(B.v);
    ctx.save(); ctx.globalAlpha = v;
    ctx.setLineDash([6, 5]); ctx.strokeStyle = C.text; ctx.lineWidth = 1.5;
    var sg = xb > xa ? 1 : -1, ex = xb + sg * (bw / 2 + 5), d = A.v - B.v, lx = ex + sg * 6;
    ctx.beginPath(); ctx.moveTo(xa - sg * bw / 2, ya); ctx.lineTo(ex, ya); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = font(14 * k + 4, true); ctx.fillStyle = C.text; ctx.textBaseline = 'middle'; ctx.textAlign = xb > xa ? 'left' : 'right';
    if (d !== 0) {
      ctx.strokeStyle = C.primary; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex, ya); ctx.lineTo(ex, yb); ctx.stroke();
      fitFont(ctx, '差 ' + Math.abs(d) + ' cm', 14 * k + 4, sg > 0 ? w - 4 - lx : lx - 4, true);
      ctx.fillStyle = C.primary; ctx.fillText('差 ' + Math.abs(d) + ' cm', lx, (ya + yb) / 2);
    } else { fitFont(ctx, '一樣高', 14 * k + 4, sg > 0 ? w - 4 - lx : lx - 4, true); ctx.fillText('一樣高', lx, ya - 12 * k); }
    ctx.restore();
  }
  var u = clamp((t - (st.sup ? 0.8 : 1.3)) / 0.4, 0, 1);
  if (u > 0) {
    ctx.save(); ctx.globalAlpha = u;
    fitFont(ctx, sen.s, 24 * k + 4, w * 0.94, true, true);
    ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(sen.s, w / 2, h * 0.73);
    fitFont(ctx, sen.zh, 16 * k + 4, w * 0.94, false);
    ctx.fillStyle = C.muted; ctx.fillText(sen.zh, w / 2, h * 0.81);
    pill(ctx, sen.k, w / 2, h * 0.91, st.sup ? C.purple : C.secondary, 16 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 5. 題庫 ===== */
var TOPICS = {
  pos: { name: '形容詞或副詞' }, edIng: { name: '-ed／-ing 形容詞' }, freq: { name: '頻率副詞' }, form: { name: '比較級變化' }, irr: { name: '不規則變化' },
  asas: { name: 'as … as' }, than: { name: '比較級 + than' }, most: { name: '最高級' }, much: { name: '修飾比較級' }, enough: { name: 'too／enough' }
};
var TOPIC_KEYS = ['pos', 'edIng', 'freq', 'form', 'irr', 'asas', 'than', 'most', 'much', 'enough'];
var MC = [
  { src: '113 年會考', q: '“Bad traffic” is perhaps the ___ excuse for being late when your boss knows it only takes you five minutes to walk to work.', o: ['easiest', 'oldest', 'smartest', 'worst'], a: 3, t: 'irr', why: '老闆知道你走路上班只要五分鐘，還用「塞車」當遲到藉口，是最糟的藉口；bad 的最高級是不規則的 worst。' },
  { src: '112 年會考', q: 'Business at Jane’s shop has not been good these days. And the new supermarket across the street only makes things ___.', o: ['easier', 'worse', 'more boring', 'more convenient'], a: 1, t: 'irr', why: '生意本來就不好，對面新開的超市只會讓情況「更糟」；bad 的比較級是不規則的 worse，放在 make + 受詞 + 形容詞的位置。' },
  { src: '111 年會考', q: 'Bob is ___ of the boys in the family. He never does any housework. His brothers at least take out the garbage sometimes.', o: ['lazier', 'the lazy', 'the lazier', 'the laziest'], a: 3, t: 'most', why: 'Bob 是和家裡所有男孩（三個以上）比，用「the + 最高級 + of + 群體」；lazy 是子音＋y，改 i 加 est → the laziest。' },
  { src: '109 年會考', q: 'For Mike, the price is ___ important thing when he shops for jeans. He cares even more about the shape and the size of the pockets.', o: ['the more', 'the most', 'the less', 'the least'], a: 3, t: 'most', why: '後句說他「更在乎」形狀和口袋大小，可見價格是「最不重要」的，用 the least + 形容詞原級表示「最不…」。' },
  { src: '112 年會考', q: 'It’s not easy to see those islands clearly from here on sunny days, and it’s even less ___ to see them on cloudy days.', o: ['difficult', 'lucky', 'possible', 'special'], a: 2, t: 'much', why: '晴天都不容易看清楚，陰天「更不可能」看到；even 修飾比較級 less possible。選 difficult 會變成「更不困難」，意思相反。' },
  { src: '107 年會考', q: 'With the new bus line, it is much more ___ for Fanny to go to school. It saves her a lot of time now.', o: ['useful', 'possible', 'interesting', 'convenient'], a: 3, t: 'much', why: '新公車路線替她省下很多時間，上學「方便多了」；much 用來修飾比較級 more convenient。' },
  { src: '113 年會考', q: 'The knife doesn’t cut very well. It’s not as ___ as before.', o: ['bright', 'heavy', 'quick', 'sharp'], a: 3, t: 'asas', why: '刀子切不太動，表示它「不像以前那麼鋒利」；not as + 形容詞原級 + as 表示「沒有…那麼…」。' },
  { src: '105 年會考', q: 'The paint on the wall is not as ___ as it was ten years ago. It has changed from white to gray.', o: ['bright', 'heavy', 'sure', 'young'], a: 0, t: 'asas', why: '油漆從白色變成灰色，表示不像十年前那麼「明亮」；as … as 中間用形容詞原級。' },
  { src: '110 年會考補考', q: 'After the fire, everyone in the apartment was ___ when they cooked. They did not want any people to be hurt again.', o: ['more carefully', 'more careful', 'the most careful', 'the most carefully'], a: 1, t: 'pos', why: 'be 動詞 was 後面接形容詞（不能用副詞 carefully）；又是和火災之前相比「更小心」，用比較級 more careful。' },
  { src: '108 年會考', q: 'Diane had a bad cold last week. She is still too ___ to go mountain climbing with you.', o: ['busy', 'short', 'weak', 'young'], a: 2, t: 'enough', why: '她上週重感冒，身體還「太虛弱而不能」去爬山；too + 形容詞 + to V 表示「太…而不能…」。' },
  { src: '112 年會考（大陸考場）', q: 'We don’t have ___ snacks for the party tomorrow. Could you get some more at the bakery after work?', o: ['total', 'enough', 'few', 'most'], a: 1, t: 'enough', why: '後句請對方再多買一些，表示零食「不夠」；enough 當形容詞時放在名詞前面：enough snacks。' },
  { src: '106 年會考', q: 'Sabine walks so ___ in the apartment that sometimes you don’t even know she’s just passed by. You wonder if her feet ever touch the floor.', o: ['freely', 'lightly', 'shyly', 'slowly'], a: 1, t: 'pos', why: '她走路「輕」到你不知道她經過、好像腳沒碰到地；修飾動詞 walks 用副詞 lightly，搭配 so + 副詞 + that。' },
  { src: '自編', q: 'The film is so ___ that all the students are ___ in it.', o: ['interested; interesting', 'interesting; interested', 'interesting; interesting', 'interested; interested'], a: 1, t: 'edIng', why: '電影「令人感興趣」→ interesting；學生「感到興趣」→ interested（be interested in）。' },
  { src: '自編', q: 'Lucy is ___ girl in our class. Everyone likes her.', o: ['friendly', 'friendlier', 'more friendly', 'the friendliest'], a: 3, t: 'most', why: '和全班（三個以上）比，用 the + 最高級；friendly 是子音＋y → the friendliest。' },
  { src: '自編', q: 'This year our city is ___ than it was ten years ago.', o: ['very cleaner', 'more cleaner', 'much cleaner', 'the cleanest'], a: 2, t: 'much', why: '有 than 用比較級；修飾比較級用 much，不能用 very；cleaner 已經是比較級，不能再加 more。' },
  { src: '自編', q: 'The more you practice, the ___ you will speak English.', o: ['better', 'good', 'best', 'well'], a: 0, t: 'than', why: 'the + 比較級, the + 比較級：越…就越…；修飾動詞 speak 的 well，比較級是 better。' },
  { src: '自編', q: 'My sister is only five. She isn’t old ___ to go to school.', o: ['too', 'enough', 'very', 'so'], a: 1, t: 'enough', why: '形容詞 + enough + to V：夠…可以…；enough 放在形容詞 old 後面。' },
  { src: '自編', q: 'Tom is taller than ___ boy in his class.', o: ['any', 'any other', 'all', 'other'], a: 1, t: 'than', why: '同一個班裡比，要排除自己：比較級 + than any other + 單數名詞（意思等於最高級）。' },
  { src: '自編', q: 'Taipei 101 is one of the ___ buildings in the world.', o: ['tall', 'taller', 'tallest', 'most tall'], a: 2, t: 'most', why: 'one of the + 最高級 + 複數名詞：最…的之一 → the tallest buildings。' },
  { src: '自編', q: '—How ___ do you go swimming? —Twice a week.', o: ['long', 'often', 'soon', 'much'], a: 1, t: 'freq', why: '回答「一週兩次」是頻率，問頻率用 How often。' },
  { src: '自編', q: 'Ben is never late for school. He ___ gets up early.', o: ['always', 'seldom', 'never', 'sometimes'], a: 0, t: 'freq', why: '從不遲到，表示他「總是」早起 → always；頻率副詞放在一般動詞 gets 前面。' },
  { src: '自編', q: 'Our country is becoming ___.', o: ['better and better', 'good and good', 'best and best', 'more and better'], a: 0, t: 'than', why: '比較級 + and + 比較級：越來越…；good 的比較級是 better。' },
  { src: '自編', q: 'Of the three boys, Tom runs ___.', o: ['fast', 'faster', 'the fastest', 'more fast'], a: 2, t: 'most', why: 'of the three（三個之中）→ 最高級 the fastest。' },
  { src: '自編', q: 'It’s ___ hotter today than yesterday.', o: ['very', 'even', 'more', 'too'], a: 1, t: 'much', why: 'even 可以修飾比較級（甚至更）；very、too 不能修飾比較級。' },
  { src: '自編', q: 'This bag is as ___ as that one.', o: ['heavy', 'heavier', 'heaviest', 'more heavy'], a: 0, t: 'asas', why: 'as … as 中間用形容詞原級 heavy。' },
  { src: '自編', q: 'I was so ___ that I fell asleep in class.', o: ['tired', 'tiring', 'tire', 'tiredly'], a: 0, t: 'edIng', why: '人「感到」累 → tired；be 動詞後面用形容詞。' }
];
var FILL = [
  { src: '改編', q: 'It’s fun visiting my uncle at his workplace. In my heart, he has become ___ (great) than ever before.', a: ['greater'], t: 'form', why: '有 than，用比較級 greater。' },
  { src: '改編', q: 'With fewer people around, I have ___ (many) chances than other people to take amazing photos.', a: ['more'], t: 'irr', why: '有 than，many 的比較級是 more。' },
  { src: '改編', q: 'Today, we live a much ___ (peaceful) life than before.', a: ['more peaceful'], t: 'form', why: 'much 修飾比較級；peaceful 是多音節 → more peaceful。' },
  { src: '自編', q: 'The girl sang ___ (happy) at the party.', a: ['happily'], t: 'pos', why: '修飾動詞 sang → 副詞 happily（y 改 i 加 ly）。' },
  { src: '自編', q: 'She looked very ___ (happy) at the party.', a: ['happy'], t: 'pos', why: 'looked 是連綴動詞，後面用形容詞 happy。' },
  { src: '自編', q: 'Of the three boys, Tom runs ___ (fast).', a: ['fastest', 'the fastest'], t: 'most', why: '三個之中 → 最高級 (the) fastest。' },
  { src: '自編', q: 'This bag is as ___ (heavy) as that one.', a: ['heavy'], t: 'asas', why: 'as … as 中間用原級 heavy。' },
  { src: '自編', q: 'This bag is ___ (cheap) than that one.', a: ['cheaper'], t: 'than', why: '有 than，用比較級 cheaper。' },
  { src: '自編', q: 'Taipei 101 is one of the ___ (tall) buildings in the world.', a: ['tallest'], t: 'most', why: 'one of the + 最高級 + 複數名詞 → tallest。' },
  { src: '自編', q: 'Summer in Kaohsiung is ___ (hot) than summer in Taipei.', a: ['hotter'], t: 'form', why: 'hot 是短母音＋子音，重複 t 再加 er → hotter。' },
  { src: '自編', q: 'This is the ___ (bad) movie I have ever seen.', a: ['worst'], t: 'irr', why: 'the + 最高級；bad 的最高級是 worst。' },
  { src: '自編', q: 'Your English is getting better and ___ (good).', a: ['better'], t: 'than', why: '比較級 + and + 比較級：越來越好 → better and better。' },
  { src: '自編', q: 'I was so ___ (excite) when I heard the news.', a: ['excited'], t: 'edIng', why: '人「感到」興奮 → excited。' },
  { src: '自編', q: 'The story is very ___ (interest).', a: ['interesting'], t: 'edIng', why: '事物「令人感興趣」→ interesting。' },
  { src: '自編', q: 'Please speak ___ (slow). I can’t follow you.', a: ['slowly'], t: 'pos', why: '修飾動詞 speak → 副詞 slowly。' },
  { src: '自編', q: 'The math test was ___ (easy) than the English one.', a: ['easier'], t: 'form', why: '子音＋y 結尾，y 改 i 加 er → easier。' }
];
var CLOZE = {
  title: '短文填空：我的兩個表親',
  direction: '用括號內字的正確形式填空（原級、比較級、最高級、副詞或 -ed／-ing）。先讀完全文，再一空一空找線索。',
  parts: ['I have two cousins, Amy and Ben. Amy is fifteen, and Ben is twelve, so Amy is ', 0, ' than Ben. But Ben is already as ', 1,
    ' as Amy! Ben is a ', 2, ' boy, and he always speaks ', 3, '. Amy is good at sports. She can run ', 4,
    ' than all the other girls in her class. Last month, she won the ', 5, ' prize in a running race. We were all ', 6,
    ' about it. Ben doesn’t like sports, but he reads ', 7, ' books than Amy. He always says, “The ', 8, ' you read, the smarter you become.”'],
  blanks: [
    { v: 'old', a: ['older'], t: 'than', why: '有 than，用比較級 older。' },
    { v: 'tall', a: ['tall'], t: 'asas', why: 'as … as 中間用原級 tall。' },
    { v: 'quiet', a: ['quiet'], t: 'pos', why: '放在名詞 boy 前面 → 形容詞 quiet。' },
    { v: 'quiet', a: ['quietly'], t: 'pos', why: '修飾動詞 speaks → 副詞 quietly。' },
    { v: 'fast', a: ['faster'], t: 'than', why: '有 than，用比較級 faster。' },
    { v: 'good', a: ['best'], t: 'irr', why: 'the + 最高級；good 的最高級是 best（第一名 the best prize）。' },
    { v: 'excite', a: ['excited'], t: 'edIng', why: '人「感到」興奮 → excited。' },
    { v: 'many', a: ['more'], t: 'irr', why: '有 than，many 的比較級是 more。' },
    { v: 'much', a: ['more'], t: 'than', why: 'the + 比較級, the + 比較級：讀得越多 → The more you read。' }
  ],
  note: '先找線索字：than → 比較級；as … as → 原級；the … of／in → 最高級；修飾名詞、接在 be 後面 → 形容詞，修飾動詞 → 副詞。'
};

/* ===== 6. 講師場景 ===== */
var PANELS = {
  pos: { title: '形容詞放哪裡？副詞放哪裡？', cols: [
    { h: '形容詞：說明人、事、物', c: 'warning', rows: [['🏖', 'beautiful beaches', 'ok', '名詞前面'], ['😊', 'She looks happy.', 'ok', '連綴動詞後面'], ['📰', 'something interesting', 'ok', 'something 等後面']] },
    { h: '副詞：說明動作、程度', c: 'teal', rows: [['🎤', 'She sang happily.', 'ok', '修飾動詞'], ['📈', 'really easy', 'ok', '修飾形容詞'], ['🍀', 'Luckily, he came.', 'ok', '修飾整句'], ['', 'She looks happily.', 'ng', '→ happy']] }] },
  link: { title: '連綴動詞：後面接形容詞', cols: [
    { h: '連綴動詞', c: 'warning', rows: [['🟰', 'be 是', ''], ['👀', 'look 看起來', ''], ['🤲', 'feel 摸起來；覺得', ''], ['👅', 'taste 嚐起來', ''], ['👂', 'sound 聽起來', ''], ['🌱', 'get／become 變得', '']] },
    { h: '例句', c: 'success', rows: [['🍜', 'The soup tastes good.', 'ok'], ['🎵', 'That sounds great.', 'ok'], ['💪', 'They must stay strong.', 'ok'], ['', 'The soup tastes well.', 'ng', '→ good']] }] },
  edIng: { title: '-ed 還是 -ing？', cols: [
    { h: '-ed：人「感到」…', c: 'warning', rows: [['🙋', 'I am interested in it.', 'ok'], ['😆', 'We were excited.', 'ok'], ['😴', 'Ben felt tired.', 'ok']] },
    { h: '-ing：事物「令人」…', c: 'pink', rows: [['🎬', 'The movie is interesting.', 'ok'], ['⚽', 'an exciting game', 'ok'], ['🥱', 'a boring class', 'ok']] }] },
  hard: { title: '長得像、意思差很多', cols: [
    { h: 'hard：努力地；用力地', c: 'success', rows: [['💪', 'He works hard.', 'ok'], ['🌧', 'It is raining hard.', 'ok']] },
    { h: 'hardly：幾乎不', c: 'primary', rows: [['🙉', 'I can hardly hear you.', 'ok', '本身就有否定意思']] }] },
  much: { title: '修飾比較級：much、even、a little', cols: [
    { h: '可以修飾比較級', c: 'success', rows: [['⬆️', 'much taller', 'ok', '…得多'], ['➕', 'even less possible', 'ok', '甚至更'], ['🤏', 'a little bigger', 'ok', '一點點']] },
    { h: '不能這樣用', c: 'primary', rows: [['', 'very taller', 'ng', '→ much taller'], ['', 'more cleaner', 'ng', '比較級不重複'], ['', 'more good', 'ng', '→ better']] }] },
  special: { title: '三個特別的比較句型', stack: true, cols: [
    { h: '比較級 and 比較級：越來越…', c: 'secondary', rows: [['🌡', 'It is getting hotter and hotter.', 'ok'], ['📚', 'English is more and more important.', 'ok']] },
    { h: 'the 比較級, the 比較級：越…就越…', c: 'purple', rows: [['🎹', 'The more you practice, the better you play.', 'ok']] },
    { h: '比較級 than any other + 單數名詞', c: 'warning', rows: [['🧑', 'Ken is taller than any other boy in his class.', 'ok', '＝ 最高級']] }] },
  enough: { title: 'too … to 和 enough', cols: [
    { h: 'too + 形容詞 + to V：太…而不能', c: 'primary', rows: [['🤒', 'She is too weak to go.', 'ok'], ['👶', 'He is too young to drive.', 'ok']] },
    { h: 'enough 的位置', c: 'success', rows: [['🧒', 'old enough to go', 'ok', '形容詞 + enough'], ['🍪', 'enough snacks', 'ok', 'enough + 名詞'], ['', 'enough old', 'ng', '→ old enough']] }] },
  sum: { title: '總整理：形容詞與副詞', cols: [
    { h: '形容詞還是副詞', c: 'warning', rows: [['🏷', '名詞前、連綴動詞後 → 形容詞', ''], ['🏃', '修飾動詞 → 副詞', ''], ['😊', '人 -ed，事物 -ing', ''], ['⏰', '頻率副詞：be 後、一般動詞前', '']] },
    { h: '比較級變化', c: 'secondary', rows: [['➕', 'tall → taller → tallest', ''], ['🔁', 'big → bigger', ''], ['✂️', 'easy → easier', ''], ['🌸', 'more／most beautiful', ''], ['⭐', 'good → better → best', '']] },
    { h: '比較句型', c: 'purple', rows: [['🟰', 'as + 原級 + as', ''], ['⚖️', '比較級 + than', ''], ['🏆', 'the + 最高級 + of／in', ''], ['⬆️', 'much + 比較級', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'form') drawForm(ctx, w, h, s.i, s.m || 1, startAt, now);
  else if (s.type === 'ap') { var sh = now - startAt > 1800; drawAP(ctx, w, h, AP[s.i], sh ? startAt + 1800 : startAt, now, sh); }
  else if (s.type === 'freq') drawFreq(ctx, w, h, s.k, startAt, now);
  else if (s.type === 'cmp') drawHeights(ctx, w, h, s, startAt, now);
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 7. 分頁：比較級變身＋自測 ===== */
var fm = { i: 0, m: 1, changeAt: 0 };
function fmRender() {
  var el = $('fmSel');
  if (!el.options.length) el.innerHTML = AJ.map(function (r, i) { return '<option value="' + i + '">' + esc(r[0] + '（' + r[4] + '）｜' + RULES[r[3]].name) + '</option>'; }).join('');
  el.value = String(fm.i);
  buildChips('fmMode', [{ k: 1, label: '比較級（更…）' }, { k: 2, label: '最高級（最…）' }], fm.m, function (k) { fm.m = k; fm.changeAt = performance.now(); fmRender(); });
  var r = AJ[fm.i];
  $('fmNote').innerHTML = sayBtn(enKey(ajSay(r))) + '<b class="en">' + esc(ajSay(r)) + '</b>　' + esc(r[4]) + '<br><span style="color:' + C[RULES[r[3]].col] + '">' + esc(RULES[r[3]].long) + '</span>';
}
function fmPick(v) { fm.i = +v; fm.changeAt = performance.now(); fmRender(); }
function fmStep(n) { fm.i = (fm.i + n + AJ.length) % AJ.length; fm.changeAt = performance.now(); fmRender(); }
function fmReplay() { fm.changeAt = performance.now(); }
var FORM_ROWS = [
  ['er', '一般：加 er／est', 'tall, taller, tallest / cold, colder, coldest'],
  ['e', '字尾是 e：加 r／st', 'nice, nicer, nicest / large, larger, largest'],
  ['dbl', '短母音＋一個子音：重複字尾', 'big, bigger, biggest / hot, hotter, hottest'],
  ['y', '子音＋y：y 改 i 加 er／est', 'easy, easier, easiest / happy, happier, happiest'],
  ['more', '多音節、-ly 副詞：more／most', 'beautiful, more beautiful, most beautiful / carefully, more carefully, most carefully'],
  ['irr', '不規則', 'good, better, best / well, better, best / bad, worse, worst / many, more, most / much, more, most / little, less, least / far, farther, farthest']
];
function formTable() {
  $('formTable').innerHTML = '<tr><th>規則</th><th>例子（點 🔊 聽三級）</th></tr>' + FORM_ROWS.map(function (r) {
    return '<tr><td><b style="color:' + C[RULES[r[0]].col] + '">' + esc(r[1]) + '</b></td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>';
  }).join('');
}
var fq = { round: [], i: 0, score: 0, checked: false, rec: null, retry: false, done: false };
function fqStart(items) {
  fq.retry = !!items;
  if (items) fq.round = items.map(function (d) { return { i: d.i, m: d.m }; }).slice(0, 10);
  else {
    var all = [];
    AJ.forEach(function (r, i) { all.push({ i: i, m: 1 }, { i: i, m: 2 }); });
    fq.round = shuffle(all).slice(0, 10);
  }
  fq.i = 0; fq.score = 0; fq.done = false;
  fq.rec = newRec('form', fq.round.length, fq.retry);
  $('fqTitle').textContent = fq.retry ? '🔁 錯題重練：比較級與最高級（' + fq.round.length + ' 題）' : '✍️ 自測：寫出比較級或最高級（每輪 10 題）';
  fqLoad();
}
function fqLoad() {
  var it = fq.round[fq.i], r = AJ[it.i];
  $('fqQ').innerHTML = '寫出 <b class="en" style="color:' + C.secondary + '">' + esc(r[0]) + '</b>（' + esc(r[4]) + '）的<b>' + M_NAME[it.m] + '</b>';
  var inp = $('fqInput'); inp.value = ''; inp.className = 'fill'; inp.disabled = false;
  $('fqFb').innerHTML = ''; $('fqCheckBtn').disabled = false; $('fqNextBtn').disabled = true;
  $('fqNextBtn').textContent = fq.i === fq.round.length - 1 ? '完成這一輪 🏁' : '下一題 ➡';
  fq.checked = false;
  $('fqScore').textContent = '⭐ ' + fq.score + ' / ' + fq.i + '　第 ' + (fq.i + 1) + ' / ' + fq.round.length + ' 題';
}
function fqCheck() {
  if (fq.checked || fq.done) return;
  var it = fq.round[fq.i], r = AJ[it.i], inp = $('fqInput'), user = normAns(inp.value).replace(/^the /, '');
  if (!user) { $('fqFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  var ok = user === normAns(r[it.m]);
  fq.checked = true; if (ok) fq.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.disabled = true;
  logItem(fq.rec, { key: CUR.id + ':form:' + it.i + ':' + it.m, pool: 'form', data: { i: it.i, m: it.m }, cat: 'form:' + r[3], t: r[3] === 'irr' ? 'irr' : 'form',
    q: r[0] + ' 的' + M_NAME[it.m], user: inp.value.trim(), correct: r[it.m], ok: ok, tip: RULES[r[3]].long });
  $('fqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確答案是 <span class="en">' + esc(r[it.m]) + '</span>。</span> ') + esc(RULES[r[3]].long) + '（上方動畫示範給你看）';
  fm.i = it.i; fm.m = it.m; fm.changeAt = performance.now(); fmRender();
  $('fqCheckBtn').disabled = true; $('fqNextBtn').disabled = false;
  $('fqScore').textContent = '⭐ ' + fq.score + ' / ' + (fq.i + 1) + '　第 ' + (fq.i + 1) + ' / ' + fq.round.length + ' 題';
}
function fqNext() {
  if (!fq.checked) return;
  if (fq.i < fq.round.length - 1) { fq.i++; fqLoad(); $('fqInput').focus(); return; }
  fq.done = true;
  var pct = Math.round(fq.score / fq.round.length * 100);
  $('fqQ').innerHTML = '<div class="final">🏁 這一輪完成：' + fq.score + ' / ' + fq.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>';
  $('fqFb').innerHTML = '<div class="controls"><button class="btn green" onclick="G04.fqStart()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  $('fqInput').disabled = true; $('fqCheckBtn').disabled = true; $('fqNextBtn').disabled = true;
}

/* ===== 8. 分頁：形容詞還是副詞＋頻率副詞 ===== */
var pq = { round: [], i: 0, score: 0, ans: null, at: 0, rec: null, retry: false, over: false };
function pqStart(items) {
  pq.retry = !!items;
  pq.round = items ? items.map(function (d) { return d.i; }).slice(0, 10) : shuffle(AP.map(function (d, i) { return i; })).slice(0, 10);
  pq.i = 0; pq.score = 0; pq.over = false;
  pq.rec = newRec('pos', pq.round.length, pq.retry);
  $('pqTitle').textContent = pq.retry ? '🔁 錯題重練：形容詞還是副詞（' + pq.round.length + ' 題）' : '🎯 挑戰：形容詞還是副詞？（每輪 10 題）';
  pqLoad();
}
function pqLoad() {
  pq.ans = null; pq.at = performance.now();
  var d = AP[pq.round[pq.i]];
  $('pqQ').innerHTML = '<span class="en">' + esc(d.s).replace('___', '<b style="color:' + C.secondary + '">_____</b>') + '</span>';
  $('pqOpts').innerHTML = d.o.map(function (o, j) { return '<button class="opt en" onclick="G04.pqAnswer(' + j + ', this)">' + esc(o) + '</button>'; }).join('');
  $('pqFb').innerHTML = ''; $('pqNextBtn').disabled = true; $('pqNextBtn').style.display = '';
  $('pqNextBtn').textContent = pq.i === pq.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('pqScore').textContent = '⭐ ' + pq.score + ' / ' + pq.i + '　第 ' + (pq.i + 1) + ' / ' + pq.round.length + ' 題';
}
function pqAnswer(j, btn) {
  if (pq.ans != null || pq.over) return;
  var idx = pq.round[pq.i], d = AP[idx], ok = j === d.a;
  pq.ans = j; pq.at = performance.now(); if (ok) pq.score++;
  $('pqOpts').querySelectorAll('.opt').forEach(function (b, q) { b.disabled = true; if (q === d.a) b.classList.add('right'); });
  if (!ok && btn) btn.classList.add('wrong');
  logItem(pq.rec, { key: CUR.id + ':pos:' + idx, pool: 'pos', data: { i: idx }, t: d.t, q: d.s, user: d.o[j], correct: d.o[d.a], ok: ok, tip: d.why });
  $('pqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(d.o[d.a]) + '</span>。</span> ') + sayBtn(enKey(apFull(d))) + esc(d.why) + '。' + esc(d.zh);
  $('pqNextBtn').disabled = false;
  $('pqScore').textContent = '⭐ ' + pq.score + ' / ' + (pq.i + 1) + '　第 ' + (pq.i + 1) + ' / ' + pq.round.length + ' 題';
}
function pqNext() {
  if (pq.ans == null) return;
  if (pq.i < pq.round.length - 1) { pq.i++; pqLoad(); return; }
  pq.over = true;
  var pct = Math.round(pq.score / pq.round.length * 100);
  $('pqQ').innerHTML = ''; $('pqOpts').innerHTML = ''; $('pqNextBtn').style.display = 'none';
  $('pqFb').innerHTML = '<div class="final">🏁 完成：' + pq.score + ' / ' + pq.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G04.pqStart()">🔄 再來一輪</button></div>';
}
var fr = { k: 0, changeAt: 0 };
function frRender() {
  buildChips('frChips', FQ.map(function (q, i) { return { k: i, label: q[0] + ' ' + q[1] + '%' }; }), fr.k, function (k) { fr.k = k; fr.changeAt = performance.now(); frRender(); });
  var ss = fqSents(fr.k);
  $('frNote').innerHTML = ss.map(function (s) { return sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>'; }).join('<br>') + '<br>' + esc(FQ[fr.k][0] + '：' + FQ[fr.k][2] + '。問「多常」用 How often…?');
}
function frReplay() { fr.changeAt = performance.now(); }
var POS_ROWS = [
  ['形容詞＋名詞', '放在名詞前面', 'Kenting has beautiful beaches.'],
  ['連綴動詞＋形容詞', 'be、look、feel、taste、sound、get、become、stay', 'The soup tastes good. / They must stay strong.'],
  ['something＋形容詞', '形容詞放在 something、anything 等後面', 'There is something interesting in the newspaper.'],
  ['動詞＋副詞', '副詞修飾動詞，多放在動詞（＋受詞）後面', 'He plays the piano very well.'],
  ['副詞＋形容詞／副詞', '修飾程度，放在前面', 'The test was really easy. / She speaks very slowly.'],
  ['enough 的位置', '形容詞／副詞 + enough；enough + 名詞', 'She is old enough to go to school. / We don’t have enough snacks.'],
  ['too … to', 'too + 形容詞 + to V：太…而不能', 'She is too weak to go mountain climbing.']
];
function rowsHtml(R) {
  return R.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>'; }).join('');
}
function posTable() { $('posTable').innerHTML = '<tr><th>位置</th><th>規則</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(POS_ROWS); }

/* ===== 9. 分頁：比較句型產生器 ===== */
var bd = { a: 2, b: 0, adj: 'tall', sup: false, changeAt: 0 };
function bdRender() {
  var kids = KIDS.map(function (K, i) { return { k: i, label: K.e + ' ' + K.n + ' ' + K.v }; });
  buildChips('bdA', kids, bd.sup ? null : bd.a, function (k) { bd.a = k; if (bd.b === k) bd.b = (k + 1) % 4; bd.sup = false; bd.changeAt = performance.now(); bdRender(); });
  buildChips('bdB', kids.filter(function (q) { return q.k !== bd.a; }), bd.sup ? null : bd.b, function (k) { bd.b = k; bd.sup = false; bd.changeAt = performance.now(); bdRender(); });
  buildChips('bdAdj', [{ k: 'tall', label: 'tall 高' }, { k: 'short', label: 'short 矮' }], bd.adj, function (k) { bd.adj = k; bd.changeAt = performance.now(); bdRender(); });
  $('bdSupBtn').classList.toggle('green', bd.sup);
  var sen = bd.sup ? supSentence(bd.adj) : bdSentence(bd.a, bd.b, bd.adj);
  $('bdOut').innerHTML = sayBtn(enKey(sen.s)) + '<b class="en">' + esc(sen.s) + '</b><br>' + esc(sen.zh) + '　<span style="color:' + C.secondary + '">' + esc(sen.k) + '</span>';
}
function bdSup() { bd.sup = !bd.sup; bd.changeAt = performance.now(); bdRender(); }
function bdReplay() { bd.changeAt = performance.now(); }
var STRUCT_ROWS = [
  ['as + 原級 + as', '和…一樣', 'Amy is as tall as Lisa.'],
  ['not as + 原級 + as', '沒有…那麼', 'Tom is not as tall as Ken.'],
  ['比較級 + than', '比…更', 'Ken is taller than Tom.'],
  ['much／even／a little + 比較級', '…得多／甚至更／一點點', 'Ken is much taller than Amy.'],
  ['the + 最高級 + of／in', '…之中最', 'Ken is the tallest of the four.'],
  ['the least + 原級', '最不…', 'The price is the least important thing.'],
  ['one of the + 最高級 + 複數名詞', '最…的之一', 'Taipei 101 is one of the tallest buildings in the world.'],
  ['比較級 + than any other + 單數名詞', '比其他任何一個都…（＝最高級）', 'Ken is taller than any other boy in his class.'],
  ['比較級 + and + 比較級', '越來越…', 'It is getting hotter and hotter.'],
  ['the + 比較級, the + 比較級', '越…就越…', 'The more you practice, the better you play.']
];
function structTable() { $('structTable').innerHTML = '<tr><th>句型</th><th>意思</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(STRUCT_ROWS); }

/* ===== 10. 章節介面 ===== */
function allEn() {
  var out = [];
  AJ.forEach(function (r) { out.push(ajSay(r)); });
  FORM_ROWS.forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  AP.forEach(function (d) { out.push(apFull(d)); });
  FQ.forEach(function (q, j) { fqSents(j).forEach(function (s) { out.push(s); }); });
  for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) if (a !== b) ['tall', 'short'].forEach(function (adj) { out.push(bdSentence(a, b, adj).s); });
  out.push(supSentence('tall').s, supSentence('short').s);
  POS_ROWS.concat(STRUCT_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g04 = {
  tabs: [{ id: 'form', label: '📏 比較級變身' }, { id: 'pos', label: '🎯 形容詞還是副詞' }, { id: 'cmp', label: '🏆 比較句型' }],
  mindmap: {
    title: '形容詞、副詞與比較',
    root: { t: '修飾誰？比什麼？', kids: [
      { t: '🎯 形容詞還是副詞', kids: [{ t: '形容詞：名詞前、連綴動詞後', en: 'The soup tastes good.' }, { t: '副詞：修飾動詞', en: 'The girl sang happily at the party.' }, { t: '-ed 人感到；-ing 令人', en: 'The students are interested in the movie.' }, { t: 'hard 努力地；hardly 幾乎不' }, { t: '頻率副詞：be 後、一般動詞前', en: 'I always take a walk after lunch.' }] },
      { t: '📏 比較級變化', kids: [{ t: '一般：-er、-est' }, { t: '重複字尾：bigger、hotter' }, { t: 'y 改 i：easier' }, { t: '長字：more、most' }, { t: '不規則：good → better → best；bad → worse → worst' }] },
      { t: '🏆 比較句型', kids: [{ t: '比較級＋than', en: 'Ken is much taller than Amy.' }, { t: 'as＋原級＋as', en: 'Amy is as tall as Lisa.' }, { t: 'the＋最高級＋of／in', en: 'Ken is the tallest of the four.' }, { t: '越來越…', en: 'It is getting hotter and hotter.' }, { t: '越…就越…', en: 'The more you practice, the better you play.' }] },
      { t: '🧮 too 與 enough', kids: [{ t: 'too＋形容詞＋to V：太…而不能', en: 'She is still too weak to go mountain climbing.' }, { t: '形容詞＋enough；enough＋名詞' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'very taller ✗ → much taller' }, { t: 'more good ✗ → better' }, { t: 'as taller as ✗ → as tall as' }, { t: 'looked happily ✗ → looked happy' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '形容詞副詞填空', fillTitle: '填空：用括號內字的正確形式', fillHolder: '輸入答案' },
  stat2: {
    title: '✍️ 比較級自測：各種變化規則正確率',
    groups: RULE_KEYS.map(function (r) { return { label: RULES[r].name, cats: ['form:' + r], color: function () { return C[RULES[r].col]; } }; })
  },
  recTypes: { form: { label: '✍️ 比較級自測', c: '--success' }, pos: { label: '🎯 形容詞或副詞挑戰', c: '--warning' } },
  pools: [{ id: 'form', label: '比較級錯題', cls: 'blue' }, { id: 'pos', label: '形容詞副詞錯題', cls: 'purple' }],
  demoTitle: '🧭 先找比較的線索字，再決定形式：解題示範',
  demoHint: '💡 解題三步：① 找線索字：than → 比較級；as … as → 原級；the … of／in → 最高級；② 看前面有沒有 much、even（後面一定是比較級）；③ 形容詞還是副詞：修飾名詞或接在 be、look 後面用形容詞，修飾動詞用副詞。',
  prTips: '<b class="ttl">📌 會考形容詞副詞常見考法</b>' +
    '<div>① <span class="hl">看線索決定級：than → 比較級；the … of／in → 最高級；as … as → 原級；much、even 後面接比較級</span>。</div>' +
    '<div>② <span class="hlt">不規則要背：good／well → better → best，bad → worse → worst，many／much → more → most，little → less → least</span>。</div>' +
    '<div>③ <span class="hlg">be、look、feel、taste、stay 後面接形容詞；修飾動詞用副詞（so + 副詞 + that）</span>；too + 形容詞 + to V。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function (s) { return !s.type || s.type === 'panel' || s.type === 'ap' || s.type === 'freq' || s.type === 'cmp'; },
  setup: function () {
    var c = { pos: 'teal', edIng: 'pink', freq: 'secondary', form: 'success', irr: 'primary', asas: 'warning', than: 'secondary', most: 'purple', much: 'teal', enough: 'warning' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    fmRender(); formTable(); fqStart();
    onEnter($('fqInput'), function () { if (fq.checked) fqNext(); else fqCheck(); });
    pqStart(); frRender(); posTable();
    bdRender(); structTable();
  },
  onTab: function (id, now) {
    if (id === 'form') fm.changeAt = now;
    if (id === 'pos') { pq.at = now; fr.changeAt = now; }
    if (id === 'cmp') bd.changeAt = now;
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'form') { c = fitCanvas('cvForm'); if (c) drawForm(c.ctx, c.w, c.h, fm.i, fm.m, fm.changeAt, now); }
    else if (tab === 'pos') {
      c = fitCanvas('cvPos'); if (c && !pq.over) drawAP(c.ctx, c.w, c.h, AP[pq.round[pq.i]], pq.at, now, pq.ans != null);
      c = fitCanvas('cvFreq'); if (c) drawFreq(c.ctx, c.w, c.h, fr.k, fr.changeAt, now);
    }
    else if (tab === 'cmp') { c = fitCanvas('cvCmp'); if (c) drawHeights(c.ctx, c.w, c.h, bd, bd.changeAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'form') { goTab('form'); fqStart(items); scrollToId('fqCard'); }
    else { goTab('pos'); pqStart(items); scrollToId('pqCard'); }
  }
};
return {
  fmPick: fmPick, fmStep: fmStep, fmReplay: fmReplay, fqStart: fqStart, fqCheck: fqCheck, fqNext: fqNext,
  pqStart: pqStart, pqAnswer: pqAnswer, pqNext: pqNext, frReplay: frReplay, bdSup: bdSup, bdReplay: bdReplay,
  _: { AJ: AJ, RULES: RULES, AP: AP, FQ: FQ, KIDS: KIDS, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, fm: fm, fq: fq, pq: pq, fr: fr, bd: bd,
    apFull: apFull, fqSents: fqSents, bdSentence: bdSentence, supSentence: supSentence, bdRender: bdRender, frRender: frRender,
    drawForm: drawForm, drawAP: drawAP, drawFreq: drawFreq, drawHeights: drawHeights, allEn: allEn }
};
})();
