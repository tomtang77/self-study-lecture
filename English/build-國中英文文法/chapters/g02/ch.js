var G02 = (function () {
/* ===== 1. 名詞複數與序數詞 ===== */
var PL = [
  ['book', 'books', 's', '書'], ['month', 'months', 's', '月'], ['hour', 'hours', 's', '小時'], ['festival', 'festivals', 's', '節日'], ['side', 'sides', 's', '邊、方'],
  ['bus', 'buses', 'es', '公車'], ['class', 'classes', 'es', '班級'], ['box', 'boxes', 'es', '盒子'], ['watch', 'watches', 'es', '手錶'], ['dish', 'dishes', 'es', '盤子'],
  ['city', 'cities', 'ies', '城市'], ['family', 'families', 'ies', '家庭'], ['story', 'stories', 'ies', '故事'], ['day', 'days', 'ys', '天'], ['boy', 'boys', 'ys', '男孩'], ['toy', 'toys', 'ys', '玩具'],
  ['leaf', 'leaves', 'ves', '葉子'], ['knife', 'knives', 'ves', '刀子'], ['wife', 'wives', 'ves', '妻子'], ['life', 'lives', 'ves', '生命'], ['roof', 'roofs', 'fs', '屋頂'],
  ['tomato', 'tomatoes', 'oes', '番茄'], ['potato', 'potatoes', 'oes', '馬鈴薯'], ['hero', 'heroes', 'oes', '英雄'], ['photo', 'photos', 'os', '照片'], ['piano', 'pianos', 'os', '鋼琴'], ['radio', 'radios', 'os', '收音機'],
  ['man', 'men', 'irr', '男人'], ['woman', 'women', 'irr', '女人'], ['child', 'children', 'irr', '小孩'], ['foot', 'feet', 'irr', '腳'], ['tooth', 'teeth', 'irr', '牙齒'], ['mouse', 'mice', 'irr', '老鼠'],
  ['policeman', 'policemen', 'irr', '警察'], ['sheep', 'sheep', 'same', '綿羊'], ['deer', 'deer', 'same', '鹿'], ['fish', 'fish', 'same', '魚（條數）'], ['Japanese', 'Japanese', 'same', '日本人'], ['German', 'Germans', 's', '德國人']
];
var ORD = [
  ['one', 'first', 'irr', 1], ['two', 'second', 'irr', 2], ['three', 'third', 'irr', 3], ['four', 'fourth', 'th', 4], ['five', 'fifth', 'vef', 5], ['six', 'sixth', 'th', 6],
  ['eight', 'eighth', 't', 8], ['nine', 'ninth', 'e', 9], ['eleven', 'eleventh', 'th', 11], ['twelve', 'twelfth', 'vef', 12], ['twenty', 'twentieth', 'tie', 20],
  ['forty', 'fortieth', 'tie', 40], ['ninety', 'ninetieth', 'tie', 90], ['twenty-one', 'twenty-first', 'irr', 21], ['hundred', 'hundredth', 'th', 100]
];
var CAT = {
  'pl:s': '一般名詞 → 直接加 s', 'pl:es': '字尾是 s、x、ch、sh → 加 es', 'pl:ies': '子音 + y 結尾 → 去 y 加 ies', 'pl:ys': '母音 + y 結尾 → 直接加 s',
  'pl:ves': '字尾是 f、fe → 改成 v 再加 es', 'pl:fs': '例外：roof 直接加 s', 'pl:oes': 'o 結尾、有生命的（番茄、馬鈴薯、英雄）→ 加 es', 'pl:os': 'o 結尾的其他名詞 → 加 s',
  'pl:irr': '不規則變化，要背起來', 'pl:same': '單複數同形', 'ord:irr': 'first、second、third 要單獨記（幾十一、二、三也一樣）', 'ord:th': '一般基數詞 → 加 th',
  'ord:vef': 've 結尾 → 改成 f 再加 th', 'ord:e': 'nine 去 e 加 th', 'ord:t': 'eight 字尾是 t → 只加 h', 'ord:tie': 'ty 結尾 → 改成 tie 再加 th'
};
function itemOf(mode, i) {
  var r = mode === 'pl' ? PL[i] : ORD[i];
  return { b: r[0], f: r[1], cat: mode + ':' + r[2], zh: mode === 'pl' ? r[3] : '第 ' + r[3] };
}
/* 字母方塊變身：保留共同字首，其餘掉落、新字尾飛入；不規則整個翻牌 */
function tileMorph(ctx, w, h, it, startAt, now, col) {
  var k = textK(w, h), t = (now - startAt) / 1000, from = it.b, to = it.f;
  var irr = /:irr$/.test(it.cat), same = from === to;
  var n = 0; while (n < from.length && n < to.length && from[n] === to[n]) n++;
  var L = Math.max(from.length, to.length), s = Math.min(w * 0.9 / (L * 1.12), h * 0.27, 78), step = s * 1.12, cy = h * 0.5;
  var x0 = w / 2 - (from.length - 1) * step / 2, x1 = w / 2 - (to.length - 1) * step / 2, fz = s * 0.56;
  fitFont(ctx, from + '  →  ' + to + '　（' + it.zh + '）', 20 * k + 6, w * 0.92, true, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(from + '  →  ' + to + '　（' + it.zh + '）', w / 2, h * 0.11);
  if (same) {
    var b = Math.abs(Math.sin(clamp(t - 0.5, 0, 1.2) * Math.PI * 2)) * s * 0.18;
    for (var i = 0; i < from.length; i++) drawTile(ctx, x0 + i * step, cy - b, s, from[i], '#fff', col, C.text, 1, 1, fz);
  } else if (irr) {
    var u = clamp((t - 0.5) / 0.5, 0, 1), v = clamp((t - 1.0) / 0.6, 0, 1);
    if (u < 1) for (var a = 0; a < from.length; a++) drawTile(ctx, x0 + a * step, cy, s, from[a], '#fff', C.muted, C.text, 1, 1 - u, fz);
    else for (var c = 0; c < to.length; c++) drawTile(ctx, x1 + c * step, cy, s, to[c], hexA(col, 0.15), col, col, 1, easeOutBack(v), fz);
  } else {
    var sl = easeOut(clamp((t - 0.9) / 0.6, 0, 1));
    for (var p = 0; p < n; p++) drawTile(ctx, lerp(x0, x1, sl) + p * step, cy, s, from[p], '#fff', C.border, C.text, 1, 1, fz);
    var dr = clamp((t - 0.5) / 0.6, 0, 1);
    for (var q = n; q < from.length; q++) {
      if (dr >= 1) break;
      var red = dr > 0;
      drawTile(ctx, x0 + q * step, cy + dr * dr * s * 1.6, s, from[q], red ? '#fbeeea' : '#fff', red ? C.primary : C.border, red ? C.primary : C.text, 1 - dr, 1, fz, dr * 0.5);
    }
    for (var r = n; r < to.length; r++) {
      var fl = clamp((t - 1.2 - (r - n) * 0.12) / 0.5, 0, 1);
      if (fl <= 0) continue;
      drawTile(ctx, x1 + r * step, cy - (1 - easeOutBack(fl)) * s * 1.8, s, to[r], hexA(col, 0.15), col, col, fl, 1, fz);
    }
  }
  var w2 = clamp((t - (irr ? 1.6 : 1.9)) / 0.4, 0, 1);
  if (w2 > 0) { ctx.save(); ctx.globalAlpha = w2; pill(ctx, CAT[it.cat], w / 2, h * 0.86, col, 16 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 2. 可數與不可數 ===== */
var NOUNS = [
  ['apple', 'c', '🍎', '蘋果', 'apples'], ['egg', 'c', '🥚', '蛋', 'eggs'], ['chair', 'c', '🪑', '椅子', 'chairs'], ['friend', 'c', '🧑‍🤝‍🧑', '朋友', 'friends'],
  ['coin', 'c', '🪙', '硬幣', 'coins'], ['song', 'c', '🎤', '歌曲', 'songs'], ['job', 'c', '💼', '工作（一份）', 'jobs'], ['idea', 'c', '💡', '點子', 'ideas'],
  ['dollar', 'c', '💵', '元', 'dollars'], ['bag', 'c', '👜', '袋子', 'bags'], ['tree', 'c', '🌳', '樹', 'trees'], ['grape', 'c', '🍇', '葡萄', 'grapes'],
  ['water', 'u', '💧', '水', 'a bottle of water'], ['milk', 'u', '🥛', '牛奶', 'a glass of milk'], ['bread', 'u', '🍞', '麵包', 'a piece of bread'], ['rice', 'u', '🍚', '米飯', 'a bowl of rice'],
  ['advice', 'u', '🗣', '建議', 'a piece of advice'], ['information', 'u', 'ℹ️', '資訊', 'a piece of information'], ['news', 'u', '📰', '消息', 'a piece of news'],
  ['homework', 'u', '📚', '作業', 'a lot of homework'], ['money', 'u', '💰', '錢', 'a lot of money'], ['furniture', 'u', '🛋', '家具', 'a piece of furniture'],
  ['weather', 'u', '⛅', '天氣', 'fine weather'], ['music', 'u', '🎵', '音樂', 'a piece of music'], ['knowledge', 'u', '🧠', '知識', 'a lot of knowledge'],
  ['work', 'u', '🛠', '工作（泛指）', 'a lot of work'], ['luggage', 'u', '🧳', '行李', 'a piece of luggage'], ['tea', 'u', '🍵', '茶', 'a cup of tea'], ['housework', 'u', '🧹', '家事', 'a lot of housework']
];
function nounOf(i) { var r = NOUNS[i]; return { w: r[0], u: r[1] === 'u', e: r[2], zh: r[3], x: r[4] }; }
var QUANT = [
  { k: 'many', c: true, u: false }, { k: 'a few', c: true, u: false }, { k: 'few', c: true, u: false }, { k: 'a number of', c: true, u: false },
  { k: 'much', c: false, u: true }, { k: 'a little', c: false, u: true }, { k: 'little', c: false, u: true },
  { k: 'a lot of', c: true, u: true }, { k: 'some', c: true, u: true }, { k: '量詞 a … of', c: false, u: true, unit: true }
];
function quantResult(qi, ni) {
  var Q = QUANT[qi], N = nounOf(ni), pl = N.u ? N.w : NOUNS[ni][4];
  if (Q.unit) {
    if (!N.u) return { ok: true, en: 'two ' + pl, t: N.w + ' 可數，直接用數字：two ' + pl + '（不用量詞）' };
    var m = /^a (\w+) of /.exec(N.x);
    if (!m) return { ok: true, en: N.x, t: N.w + ' 常說 ' + N.x + '；要數的時候可以用 a piece of、a cup of 這類量詞' };
    var unitPl = m[1] === 'glass' ? 'glasses' : m[1] === 'piece' ? 'pieces' : m[1] + 's';
    return { ok: true, en: N.x, t: '不可數名詞用量詞來數：' + N.x + '；兩個以上，量詞變複數：two ' + unitPl + ' of ' + N.w + '（' + N.w + ' 不加 s）' };
  }
  if (N.u && !Q.u) return { ok: false, en: Q.k + ' ' + N.w, t: N.w + '（' + N.zh + '）不可數 → 要用 ' + (Q.k === 'many' || Q.k === 'a number of' ? 'much ' + N.w + ' 或 a lot of ' + N.w : Q.k === 'a few' ? 'a little ' + N.w : 'little ' + N.w) };
  if (!N.u && !Q.c) return { ok: false, en: Q.k + ' ' + N.w, t: N.w + '（' + N.zh + '）可數 → 要用 ' + (Q.k === 'much' ? 'many ' + pl : Q.k === 'a little' ? 'a few ' + pl : 'few ' + pl) };
  return { ok: true, en: Q.k + ' ' + pl, t: (N.u ? N.w + ' 不可數，不加 s' : N.w + ' 可數，後面用複數 ' + pl) + (Q.c && Q.u ? '；' + Q.k + ' 可數、不可數都能用' : '') };
}

/* ===== 3. 冠詞 a／an ===== */
var ART = [
  { w: 'apple', a: 'an', sil: 0, hi: 1, snd: '[æ]', note: 'a 讀 [æ]，第一個音是母音 → an' },
  { w: 'egg', a: 'an', sil: 0, hi: 1, snd: '[ɛ]', note: 'e 讀 [ɛ]，母音 → an' },
  { w: 'old couple', a: 'an', sil: 0, hi: 1, snd: '[o]', note: 'o 讀 [o]，母音 → an' },
  { w: 'umbrella', a: 'an', sil: 0, hi: 1, snd: '[ʌ]', note: 'u 讀 [ʌ]，母音 → an' },
  { w: 'interesting story', a: 'an', sil: 0, hi: 1, snd: '[ɪ]', note: 'i 讀 [ɪ]，母音 → an' },
  { w: 'English teacher', a: 'an', sil: 0, hi: 1, snd: '[ɪ]', note: 'E 讀 [ɪ]，母音 → an' },
  { w: 'hour', a: 'an', sil: 1, hi: 2, snd: '[aʊ]', note: 'h 不發音，第一個音是母音 [aʊ] → an' },
  { w: 'honest boy', a: 'an', sil: 1, hi: 1, snd: '[ɑ]', note: 'h 不發音，第一個音是母音 [ɑ] → an' },
  { w: '8-year-old boy', a: 'an', sil: 0, hi: 1, snd: '[e]', note: '8 讀 eight [et]，母音開頭 → an' },
  { w: 'MRT station', a: 'an', sil: 0, hi: 1, snd: '[ɛ]', note: '字母 M 讀 [ɛm]，母音開頭 → an' },
  { w: 'university', a: 'a', sil: 0, hi: 1, snd: '[j]', note: 'u 讀 [ju]，第一個音是子音 [j] → a' },
  { w: 'useful book', a: 'a', sil: 0, hi: 1, snd: '[j]', note: 'u 讀 [ju]，子音 [j] → a' },
  { w: 'uniform', a: 'a', sil: 0, hi: 1, snd: '[j]', note: 'u 讀 [ju]，子音 [j] → a' },
  { w: 'European country', a: 'a', sil: 0, hi: 2, snd: '[j]', note: 'Eu 讀 [ju]，子音 [j] → a' },
  { w: 'one-way ticket', a: 'a', sil: 0, hi: 1, snd: '[w]', note: 'one 讀 [wʌn]，第一個音是子音 [w] → a' },
  { w: 'UFO', a: 'a', sil: 0, hi: 1, snd: '[j]', note: '字母 U 讀 [ju]，子音 [j] → a' },
  { w: 'horse', a: 'a', sil: 0, hi: 1, snd: '[h]', note: 'h 有發音，子音 → a' },
  { w: 'year', a: 'a', sil: 0, hi: 1, snd: '[j]', note: 'y 讀 [j]，子音 → a' },
  { w: 'big apple', a: 'a', sil: 0, hi: 1, snd: '[b]', note: '看緊跟在後面的字：big 是子音開頭 → a big apple' }
];
function drawArt(ctx, w, h, A, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, vowel = A.a === 'an', col = vowel ? C.success : C.secondary;
  var fs = fitFont(ctx, 'an ' + A.w, 64 * k + 10, w * 0.78, true, true), cy = h * 0.46;
  ctx.font = font(fs, true, true);
  var slotW = ctx.measureText('an').width + fs * 0.5, ww = ctx.measureText(A.w).width, gap = fs * 0.4, x = w / 2 - (slotW + gap + ww) / 2;
  var drop = shown ? 1 : clamp((t - 1.8) / 0.5, 0, 1);
  rr(ctx, x, cy - fs * 0.75, slotW, fs * 1.5, fs * 0.25);
  ctx.fillStyle = drop >= 1 ? hexA(col, 0.14) : '#fff'; ctx.fill();
  ctx.setLineDash(drop >= 1 ? [] : [8, 6]); ctx.strokeStyle = drop >= 1 ? col : C.border; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (drop > 0) { ctx.fillStyle = col; ctx.globalAlpha = drop; ctx.fillText(A.a, x + slotW / 2, cy - (1 - easeOutBack(drop)) * fs * 1.5); ctx.globalAlpha = 1; }
  else { ctx.fillStyle = C.muted; ctx.fillText('?', x + slotW / 2, cy); }
  var wx = x + slotW + gap, hl = clamp((t - 0.5) / 0.4, 0, 1);
  ctx.textAlign = 'left';
  for (var i = 0, cx = wx; i < A.w.length; i++) {
    var ch = A.w[i], cw = ctx.measureText(ch).width, isSil = i < A.sil, isHi = i >= A.sil && i < A.sil + A.hi;
    ctx.fillStyle = isSil && hl > 0 ? C.muted : isHi && hl > 0 ? col : C.text;
    ctx.fillText(ch, cx, cy);
    if (isSil && hl > 0) { ctx.strokeStyle = C.primary; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - 2, cy + fs * 0.1); ctx.lineTo(cx + cw * hl + 2, cy - fs * 0.25); ctx.stroke(); }
    if (isHi && i === A.sil) var bx = cx + cw / 2;
    cx += cw;
  }
  var b = clamp((t - 1.0) / 0.5, 0, 1);
  if (b > 0) {
    ctx.save(); ctx.globalAlpha = b;
    pill(ctx, '第一個音 ' + A.snd + (vowel ? ' 母音' : ' 子音'), bx, cy - fs * 1.35, col, 17 * k + 4, 8, w - 8);
    ctx.restore();
  }
  if (drop >= 1) {
    var u = clamp((t - 2.3) / 0.4, 0, 1);
    if (shown) u = 1;
    ctx.save(); ctx.globalAlpha = u; pill(ctx, A.note, w / 2, h * 0.84, col, 16 * k + 4, 8, w - 8); ctx.restore();
  }
}

/* ===== 4. 題庫 ===== */
var TOPICS = {
  plural: { name: '名詞複數' }, count: { name: '可數／不可數' }, quant: { name: '數量詞 many／much' }, poss: { name: '所有格' },
  aan: { name: 'a／an' }, the: { name: 'the 與不用冠詞' }, num: { name: '基數與序數' }, hyph: { name: '數字的陷阱' }
};
var TOPIC_KEYS = ['plural', 'count', 'quant', 'poss', 'aan', 'the', 'num', 'hyph'];
var MC = [
  { src: '105 年會考', q: 'Susan bought ___ bread in the supermarket, but she did not buy anything to drink.', o: ['many', 'some', 'any', 'one'], a: 1, t: 'quant', why: 'bread 是不可數名詞，不能用 many、one；肯定句表示「一些」用 some。' },
  { src: '108 年會考', q: '___ other waiters in the restaurant have worked here longer than Clark; only Lois and Lana started working here before him.', o: ['All', 'Most', 'Some', 'Few'], a: 3, t: 'quant', why: '只有 Lois 和 Lana 比他早來 → 比他資深的「很少」→ few + 可數複數名詞。' },
  { src: '113 年會考', q: 'The housework in Mr. and Mrs. Wang’s family ___ between them and their kids. Everyone’s got their own job to do.', o: ['is shared', 'are shared', 'shares', 'share'], a: 0, t: 'count', why: 'housework 是不可數名詞，動詞用單數；家事是「被分擔」→ is shared。' },
  { src: '115 年會考', q: 'You can ask Sophia anything about butterflies and bees. She has great ___ of insects.', o: ['chances', 'knowledge', 'news', 'power'], a: 1, t: 'count', why: '她對昆蟲有豐富的「知識」；knowledge 不可數，不加 a、不加 s，可以用 great 修飾。' },
  { src: '自編', q: 'My uncle is ___ engineer, and he works at ___ university in Taichung.', o: ['a; a', 'an; an', 'an; a', 'a; an'], a: 2, t: 'aan', why: 'engineer 第一個音 [ɛ] 是母音 → an；university 第一個音 [j] 是子音 → a。' },
  { src: '自編', q: 'Could you give me some ___ on how to learn English well?', o: ['advices', 'advice', 'piece of advices', 'an advice'], a: 1, t: 'count', why: 'advice 不可數，不加 s、不加 an → some advice。' },
  { src: '自編', q: 'It’s about ___ walk from my home to school.', o: ['ten minutes', 'ten-minutes', 'a ten-minutes', 'a ten-minute'], a: 3, t: 'hyph', why: '數字 + 名詞用連字號連起來當形容詞，名詞用單數，前面加 a → a ten-minute walk。' },
  { src: '自編', q: '___ of students visited the science museum last week.', o: ['Hundreds', 'Hundred', 'Two hundreds', 'Two hundred'], a: 0, t: 'hyph', why: '後面有 of，表示「好幾百」→ hundreds of。前面有數字時才用 two hundred（不加 s、不加 of）。' },
  { src: '自編', q: 'After ___ dinner, Tom often plays ___ piano for half an hour.', o: ['the; /', '/; the', 'a; the', '/; /'], a: 1, t: 'the', why: '三餐前不用冠詞；樂器前用 the → play the piano。' },
  { src: '自編', q: 'There are ___ students in the gym. It’s too crowded.', o: ['a little', 'much', 'a lot of', 'a few of'], a: 2, t: 'quant', why: 'students 可數複數，不能用 much、a little；太擠了 → 很多 → a lot of。' },
  { src: '自編', q: 'Hurry up! We have only ___ time left.', o: ['a few', 'a little', 'many', 'few'], a: 1, t: 'quant', why: 'time（時間）不可數 → a little；only a little「只剩一點點」。' },
  { src: '自編', q: 'Ten ___ were working on the farm, and they were all wearing hats.', o: ['woman', 'womans', 'women', 'womens'], a: 2, t: 'plural', why: 'woman 的複數是不規則變化 women。' },
  { src: '自編', q: 'We need some ___ to make the salad.', o: ['tomato', 'tomatos', 'tomatoes', 'tomatoeses'], a: 2, t: 'plural', why: 'tomato 是有生命的植物果實，o 結尾加 es → tomatoes。' },
  { src: '自編', q: 'Mother’s Day is on the ___ Sunday of May.', o: ['two', 'second', 'twice', 'twelfth'], a: 1, t: 'num', why: '「第二個」星期日 → 序數詞 second。' },
  { src: '自編', q: 'My birthday is on September ___.', o: ['nine', 'nineth', 'ninth', 'the nine'], a: 2, t: 'num', why: '日期用序數詞；nine 去 e 加 th → ninth（沒有 nineth）。' },
  { src: '自編', q: 'This is ___ bike. They share it.', o: ['Tom and Mary', 'Tom’s and Mary’s', 'Tom and Mary’s', 'Tom’s and Mary'], a: 2, t: 'poss', why: '兩人共有同一台 → 只在最後一個名字加 ’s：Tom and Mary’s bike。' },
  { src: '自編', q: 'September 28 is ___ Day in Taiwan.', o: ['Teacher', 'Teachers', 'Teacher’s', 'Teachers’'], a: 3, t: 'poss', why: '教師節是所有老師的節日；s 結尾的複數名詞所有格只加 ’ → Teachers’ Day。' },
  { src: '自編', q: 'The ___ of the room is broken. Please fix it.', o: ['room’s door', 'door of the room', 'door’s room', 'room door’s'], a: 1, t: 'poss', why: '無生命的東西多用 of 表示所有：the door of the room。（題目已寫 The ___，要選能接在 The 後面的。）' },
  { src: '自編', q: 'The number of students in our class ___ 30.', o: ['is', 'are', 'have', 'has'], a: 0, t: 'hyph', why: 'the number of「…的數量」，主詞是 number（單數）→ is。' },
  { src: '自編', q: 'A number of students ___ playing basketball on the playground.', o: ['is', 'are', 'was', 'has'], a: 1, t: 'hyph', why: 'a number of「許多」+ 複數名詞 → 動詞用複數 are。' },
  { src: '自編', q: '___ moon goes around ___ earth.', o: ['A; an', 'The; the', 'A; the', '/; /'], a: 1, t: 'the', why: '世界上獨一無二的東西（sun、moon、earth、sky）前用 the。' },
  { src: '自編', q: 'My brother usually goes to school ___.', o: ['by a bus', 'by the bus', 'by bus', 'on bus'], a: 2, t: 'the', why: 'by + 交通工具，中間不用冠詞 → by bus。' }
];
var FILL = [
  { src: '自編', q: 'Each shift lasts twenty-four ___ (hour).', a: ['hours'], t: 'plural', why: '前面有數字 twenty-four → 複數 hours。' },
  { src: '自編', q: 'I saw a big group of elephants eight ___ (month) ago.', a: ['months'], t: 'plural', why: '前面有 eight → 複數 months。' },
  { src: '自編', q: 'The farmer has three ___ (child).', a: ['children'], t: 'plural', why: 'child 的複數是不規則變化 children。' },
  { src: '自編', q: 'The dentist checked all my ___ (tooth).', a: ['teeth'], t: 'plural', why: 'tooth → teeth（不規則）。' },
  { src: '自編', q: 'The autumn ___ (leaf) are red and yellow.', a: ['leaves'], t: 'plural', why: 'f 結尾 → 改 v 加 es → leaves。' },
  { src: '自編', q: 'There are many big ___ (city) in Asia.', a: ['cities'], t: 'plural', why: '子音 + y → 去 y 加 ies。' },
  { src: '自編', q: 'Both ___ (side) agreed to stop fighting.', a: ['sides'], t: 'plural', why: 'both 後面接複數名詞 → sides。' },
  { src: '自編', q: 'Our classroom is on the ___ (five) floor.', a: ['fifth'], t: 'num', why: '「第幾層」用序數詞；ve 改 f 加 th → fifth。' },
  { src: '自編', q: 'The library is on the ___ (twelve) floor.', a: ['twelfth'], t: 'num', why: 'twelve → twelfth（ve 改 f 加 th）。' },
  { src: '自編', q: 'Today is Grandpa’s ___ (eighty) birthday.', a: ['eightieth'], t: 'num', why: 'ty 結尾 → 改 tie 加 th → eightieth。' },
  { src: '自編', q: 'September 28 is ___ (teacher) Day.', a: ['teachers’', "teachers'"], t: 'poss', why: '複數 teachers 以 s 結尾，所有格只加 ’ → Teachers’。' },
  { src: '自編', q: 'June 1 is ___ (child) Day in many countries.', a: ['children’s', "children's"], t: 'poss', why: 'children 不是 s 結尾，所有格加 ’s → Children’s Day。' },
  { src: '自編', q: 'I waited for ___ hour, but he didn’t come.（填 a 或 an）', a: ['an'], t: 'aan', why: 'hour 的 h 不發音，第一個音是母音 → an hour。' },
  { src: '自編', q: 'She is ___ university student.（填 a 或 an）', a: ['a'], t: 'aan', why: 'university 第一個音是子音 [j] → a。' },
  { src: '自編', q: 'I can see ___ sky change from black to deep blue.（填一個冠詞）', a: ['the'], t: 'the', why: '天空是獨一無二的 → the sky。' },
  { src: '自編', q: 'There ___ (be) a piece of bread and two eggs on the plate.', a: ['is'], t: 'count', why: '最近的名詞 a piece of bread 是單數 → is。' }
];
var CLOZE = {
  title: '短文填空：班上的生日派對',
  direction: '用括號內提示的正確形式填空；沒有括號的空格，填一個冠詞（a、an、the）。先讀完全文，再一空一空找線索。',
  parts: ['Last Friday was Amy’s ', 0, ' birthday. Our class held a party for her in the classroom. Ben brought two big ', 1, ' of pizza, and Lisa made ', 2,
    ' apple pie. We didn’t have much time, so we only played ', 3, ' games. Then our teacher, Ms. Wang, played ', 4, ' guitar and we all sang together. We also gave Amy ',
    5, ' useful present: a dictionary with lots of ', 6, ' about English words. Before we left, we cleaned all the ', 7, ' and chairs. It was ', 8, ' two-hour party, but we will never forget it.'],
  blanks: [
    { v: 'fourteen', a: ['fourteenth'], t: 'num', why: '「第十四個」生日 → 序數詞 fourteenth。' },
    { v: 'box', a: ['boxes'], t: 'plural', why: 'two 後面用複數；x 結尾加 es → boxes。' },
    { v: '', a: ['an'], t: 'aan', why: 'apple 第一個音是母音 → an apple pie。' },
    { v: 'a few / a little', a: ['a few'], t: 'quant', why: 'games 可數複數 → a few。' },
    { v: '', a: ['the'], t: 'the', why: '樂器前面用 the → play the guitar。' },
    { v: '', a: ['a'], t: 'aan', why: 'useful 第一個音是子音 [j] → a useful present。' },
    { v: 'information', a: ['information'], t: 'count', why: 'information 不可數，不加 s。' },
    { v: 'desk', a: ['desks'], t: 'plural', why: 'all the + 可數名詞要用複數 → desks。' },
    { v: '', a: ['a'], t: 'hyph', why: 'a two-hour party：數字 + 名詞當形容詞，名詞用單數（hour），前面用 a（two 是子音開頭）。' }
  ],
  note: '名詞的空先看前面：有數字、many、a few、all the 就用複數；不可數名詞不加 s。冠詞的空看後面那個字的第一個音，獨一無二和樂器用 the。'
};

/* ===== 5. 講師場景 ===== */
var PANELS = {
  qty: { title: '數量詞：先分可數、不可數', cols: [
    { h: '可數名詞（複數）', c: 'secondary', rows: [['📚', 'many books', 'ok', '很多'], ['🍎', 'a few apples', 'ok', '一些'], ['😢', 'few friends', 'ok', '很少（幾乎沒有）'], ['👫', 'a number of students', 'ok', '許多']] },
    { h: '不可數名詞（不加 s）', c: 'success', rows: [['💧', 'much water', 'ok', '很多'], ['🍵', 'a little tea', 'ok', '一點'], ['⏳', 'little time', 'ok', '很少（幾乎沒有）'], ['🍞', 'a piece of bread', 'ok', '用量詞來數']] }] },
  qty2: { title: '兩邊都能用，和常見錯誤', cols: [
    { h: '可數、不可數都能用', c: 'teal', rows: [['👍', 'a lot of books', 'ok'], ['👍', 'a lot of water', 'ok'], ['👍', 'some apples', 'ok'], ['👍', 'some bread', 'ok']] },
    { h: '常見錯誤', c: 'primary', rows: [['', 'many homeworks', 'ng', '→ much homework'], ['', 'an advice', 'ng', '→ a piece of advice'], ['', 'The news are…', 'ng', '→ The news is…'], ['', 'two breads', 'ng', '→ two pieces of bread']] }] },
  poss: { title: '所有格：「…的」', cols: [
    { h: '人、動物 → ’s', c: 'secondary', rows: [['👦', 'Tom’s bike', 'ok', '單數 + ’s'], ['👨‍🏫', 'the students’ desks', 'ok', 's 結尾複數 + ’'], ['🧒', 'Children’s Day', 'ok', '非 s 結尾複數 + ’s'], ['👭', 'Lucy and Lily’s room', 'ok', '共有：最後加']] },
    { h: '東西 → of', c: 'warning', rows: [['🚪', 'the door of the room', 'ok'], ['🌊', 'the surface of the water', 'ok'], ['⏱', 'ten minutes’ walk', 'ok', '時間、距離也可用 ’s'], ['🚲', 'Lucy’s and Lily’s bikes', 'ok', '各自擁有：每個都加']] }] },
  the: { title: '什麼時候用 the，什麼時候不用？', cols: [
    { h: '用 the', c: 'success', rows: [['👆', 'the book I bought', 'ok', '上文提過／雙方都知道'], ['🌞', 'the sun, the moon', 'ok', '獨一無二'], ['🥇', 'the first, the best', 'ok', '序數、最高級'], ['🎹', 'play the piano', 'ok', '樂器'], ['👨‍👩‍👧', 'the Wangs', 'ok', '姓氏複數＝一家人']] },
    { h: '不用冠詞', c: 'secondary', rows: [['🍳', 'have breakfast', 'ok', '三餐'], ['🏀', 'play basketball', 'ok', '球類'], ['📐', 'study math', 'ok', '學科'], ['🚌', 'by bus, by MRT', 'ok', 'by + 交通工具'], ['🗓', 'on Monday, in summer', 'ok', '星期、季節']] }] },
  num: { title: '數字的三個陷阱', cols: [
    { h: '寫對', c: 'success', rows: [['', 'two hundred students', 'ok', '前有數字不加 s'], ['', 'hundreds of students', 'ok', '好幾百'], ['', 'a ten-minute walk', 'ok', '名詞用單數'], ['', 'a 14-year-old boy', 'ok']] },
    { h: '寫錯', c: 'primary', rows: [['', 'two hundreds students', 'ng'], ['', 'hundred of students', 'ng'], ['', 'a ten-minutes walk', 'ng'], ['', 'a 14-years-old boy', 'ng']] }] },
  number: { title: 'a number of 和 the number of', cols: [
    { h: 'a number of「許多」', c: 'secondary', rows: [['👥', 'A number of students are…', 'ok', '動詞用複數'], ['🚒', 'There are a number of fire trucks.', 'ok']] },
    { h: 'the number of「…的數量」', c: 'purple', rows: [['🔢', 'The number of students is 30.', 'ok', '動詞用單數'], ['📈', 'The number of cars is growing.', 'ok']] }] },
  sum: { title: '總整理：名詞、冠詞、數詞', cols: [
    { h: '名詞', c: 'secondary', rows: [['🔤', '複數：s／es／ies／ves', ''], ['📦', '不規則：men, children, feet', ''], ['💧', '不可數：不加 s、不加 a', ''], ['👦', '所有格：人 ’s，東西 of', '']] },
    { h: '冠詞', c: 'success', rows: [['👂', 'a／an 聽第一個音', ''], ['🌞', 'the：特定、唯一、樂器', ''], ['🍳', '三餐、球類、by bus 不用', '']] },
    { h: '數詞', c: 'purple', rows: [['🥇', 'first, second, third', ''], ['✋', 'fifth, ninth, twelfth', ''], ['💯', 'two hundred／hundreds of', ''], ['⏱', 'a ten-minute walk', '']] }] }
};
function drawBaskets(ctx, w, h, items, cur, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000;
  var bw = w * 0.42, bh = h * 0.42, by = h * 0.52, lx = w * 0.05, rx = w * 0.53;
  [[lx, '可數名詞：可以加 s、加 a', C.secondary], [rx, '不可數名詞：不加 s、不加 a', C.success]].forEach(function (b) {
    rr(ctx, b[0], by, bw, bh, 18 * k + 4); ctx.fillStyle = hexA(b[2], 0.08); ctx.fill(); ctx.strokeStyle = b[2]; ctx.lineWidth = 2; ctx.stroke();
    fitFont(ctx, b[1], 16 * k + 4, bw * 0.9, true); ctx.fillStyle = b[2]; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(b[1], b[0] + bw / 2, by + 18 * k + 6);
  });
  var cnt = { c: 0, u: 0 };
  items.forEach(function (it) {
    var N = nounOf(it.i), side = N.u ? 'u' : 'c', j = cnt[side]++, col = w < 560 ? 2 : 4, cwid = bw / col;
    var x = (N.u ? rx : lx) + cwid * (j % col) + cwid / 2, y = by + 44 * k + 16 + Math.floor(j / col) * (26 * k + 12);
    if (y > by + bh - 10) return;
    var fs = Math.min(15 * k + 4, cwid * 0.17);
    ctx.font = font(fs, true, true); ctx.fillStyle = it.ok === false ? C.primary : C.text; ctx.textAlign = 'center';
    ctx.fillText(N.e + ' ' + N.w, x, y);
  });
  if (cur) {
    var N = nounOf(cur.i), fly = cur.ans == null ? 0 : easeOut(clamp((now - cur.at) / 700, 0, 1));
    var tx = N.u ? rx + bw / 2 : lx + bw / 2, x0 = w / 2, y0 = h * 0.27;
    var x = lerp(x0, tx, fly), y = lerp(y0, by + bh * 0.55, fly), sc = 1 - fly * 0.5;
    drawEmoji(ctx, N.e, x, y - 26 * k * sc, (54 * k + 14) * sc, 1 - fly * 0.6);
    ctx.font = font((30 * k + 6) * sc, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = 1 - fly * 0.6; ctx.fillText(N.w, x, y + 30 * k * sc); ctx.globalAlpha = 1;
    if (cur.ans != null && fly >= 1) pill(ctx, (cur.ans === N.u ? '✓ ' : '✗ ') + N.w + '（' + N.zh + '）' + (N.u ? '不可數' : '可數'), w / 2, h * 0.12, cur.ans === N.u ? C.success : C.primary, 17 * k + 4, 8, w - 8);
  } else {
    fitFont(ctx, '這個名詞可數還是不可數？', 22 * k + 4, w * 0.9, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText('這個名詞可數還是不可數？', w / 2, h * 0.2);
  }
}
var DEMO_NOUNS = [0, 12, 4, 16, 2, 19, 13, 20, 8, 24];
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'tile') tileMorph(ctx, w, h, itemOf(s.m || 'pl', s.i), startAt, now, s.m === 'ord' ? C.purple : C.secondary);
  else if (s.type === 'art') drawArt(ctx, w, h, ART[s.i], startAt, now, false);
  else if (s.type === 'basket') {
    var n = clamp(Math.floor((now - startAt) / 650), 0, DEMO_NOUNS.length);
    drawBaskets(ctx, w, h, DEMO_NOUNS.slice(0, n).map(function (i) { return { i: i }; }), null, startAt, now);
  } else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：字尾變身（複數、序數）＋自測 ===== */
var tm = { mode: 'pl', i: 4, changeAt: 0, playing: false };
function tmList() { return tm.mode === 'pl' ? PL : ORD; }
function tmRender() {
  buildChips('tmMode', [{ k: 'pl', label: '📦 名詞複數' }, { k: 'ord', label: '🥇 序數詞' }], tm.mode, function (m) { tm.mode = m; tm.i = 0; tm.changeAt = performance.now(); tmRender(); });
  var el = $('tmSel'), L = tmList();
  el.innerHTML = L.map(function (r, i) { var it = itemOf(tm.mode, i); return '<option value="' + i + '">' + esc(it.b + ' → ' + it.f + '（' + it.zh + '）') + '</option>'; }).join('');
  el.value = String(tm.i);
  var it = itemOf(tm.mode, tm.i);
  $('tmRule').innerHTML = '📐 ' + esc(CAT[it.cat]) + '　' + sayBtn(enKey(it.f)) + '<span class="en">' + esc(it.f) + '</span>';
  $('tmPlayBtn').textContent = tm.playing ? '⏸ 暫停' : '▶ 依序示範';
}
function tmPick(v) { tm.i = +v; tm.playing = false; tm.changeAt = performance.now(); tmRender(); }
function tmPlay() { tm.playing = !tm.playing; tm.changeAt = performance.now(); tmRender(); }
function tmReplay() { tm.changeAt = performance.now(); }
function tmRandom() { tm.i = Math.floor(Math.random() * tmList().length); tm.playing = false; tm.changeAt = performance.now(); tmRender(); }
function possTable() {
  $('possTable').innerHTML = '<tr><th>形式</th><th>規則</th><th>例子（點 🔊 聽）</th></tr>' + POSS_ROWS.map(function (r) {
    return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>';
  }).join('');
}
var POSS_ROWS = [
  ['’s', '單數名詞、不是 s 結尾的複數名詞', 'Molly’s legs were shaking. / Children’s Day is coming.'],
  ['’', 's 結尾的複數名詞只加 ’', 'These are the students’ desks. / Teachers’ Day is in September.'],
  ['共有與各自', '共有：最後一個加 ’s；各自擁有：每個都加', 'Lucy and Lily’s room is big. / Lucy’s and Lily’s bikes are new.'],
  ['of', '無生命的東西多用 of', 'The door of the room is open.'],
  ['時間、距離', '也可以加 ’s', 'It’s ten minutes’ walk from here.']
];
var pq = { round: [], i: 0, score: 0, checked: false, rec: null, retry: false, done: false };
function pqStart(items) {
  pq.retry = !!items;
  if (items) pq.round = items.slice(0, 12);
  else {
    var a = shuffle(PL.map(function (r, i) { return { m: 'pl', i: i }; })).slice(0, 8), b = shuffle(ORD.map(function (r, i) { return { m: 'ord', i: i }; })).slice(0, 4);
    pq.round = shuffle(a.concat(b));
  }
  pq.i = 0; pq.score = 0; pq.done = false;
  pq.rec = newRec('pl', pq.round.length, pq.retry);
  $('pqTitle').textContent = pq.retry ? '🔁 錯題重練：複數與序數（' + pq.round.length + ' 題）' : '✍️ 自測：寫出複數或序數（每輪 12 題）';
  pqLoad();
}
function pqLoad() {
  var d = pq.round[pq.i], it = itemOf(d.m, d.i);
  $('pqQ').innerHTML = '寫出 <span class="big en">' + esc(it.b) + '</span>（' + esc(d.m === 'pl' ? it.zh : '數字 ' + ORD[d.i][3]) + '）的<b style="color:' + (d.m === 'pl' ? C.secondary : C.purple) + '">' + (d.m === 'pl' ? '複數' : '序數詞') + '</b>';
  var inp = $('pqInput'); inp.value = ''; inp.className = 'fill'; inp.disabled = false;
  $('pqFb').innerHTML = ''; $('pqCheckBtn').disabled = false; $('pqNextBtn').disabled = true;
  $('pqNextBtn').textContent = pq.i === pq.round.length - 1 ? '完成這一輪 🏁' : '下一題 ➡';
  pq.checked = false;
  $('pqScore').textContent = '⭐ ' + pq.score + ' / ' + pq.i + '　第 ' + (pq.i + 1) + ' / ' + pq.round.length + ' 題';
}
function pqCheck() {
  if (pq.checked || pq.done) return;
  var d = pq.round[pq.i], it = itemOf(d.m, d.i), inp = $('pqInput'), user = normAns(inp.value);
  if (!user) { $('pqFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  var ok = user === normAns(it.f);
  pq.checked = true; if (ok) pq.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.disabled = true;
  logItem(pq.rec, { key: CUR.id + ':pl:' + d.m + ':' + d.i, pool: 'pl', data: { m: d.m, i: d.i }, cat: it.cat, t: d.m === 'pl' ? 'plural' : 'num',
    q: it.b + ' → ' + (d.m === 'pl' ? '複數' : '序數'), user: inp.value.trim(), correct: it.f, ok: ok, tip: CAT[it.cat] });
  $('pqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確答案是 <span class="en">' + esc(it.f) + '</span>。</span> ') + esc(CAT[it.cat]) + '（上方動畫示範給你看）';
  tm.mode = d.m; tm.i = d.i; tm.playing = false; tm.changeAt = performance.now(); tmRender();
  $('pqCheckBtn').disabled = true; $('pqNextBtn').disabled = false;
  $('pqScore').textContent = '⭐ ' + pq.score + ' / ' + (pq.i + 1) + '　第 ' + (pq.i + 1) + ' / ' + pq.round.length + ' 題';
}
function pqNext() {
  if (!pq.checked) return;
  if (pq.i < pq.round.length - 1) { pq.i++; pqLoad(); $('pqInput').focus(); return; }
  pq.done = true;
  var pct = Math.round(pq.score / pq.round.length * 100);
  $('pqQ').innerHTML = '<div class="final">🏁 這一輪完成：' + pq.score + ' / ' + pq.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>';
  $('pqFb').innerHTML = '<div class="controls"><button class="btn green" onclick="G02.pqStart()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  $('pqInput').disabled = true; $('pqCheckBtn').disabled = true; $('pqNextBtn').disabled = true;
}

/* ===== 7. 分頁：可數／不可數 ===== */
var cg = { round: [], i: 0, score: 0, done: [], cur: null, rec: null, retry: false, over: false };
function cgStart(items) {
  cg.retry = !!items;
  cg.round = items ? items.map(function (d) { return d.i; }).slice(0, 12) : shuffle(NOUNS.map(function (r, i) { return i; })).slice(0, 12);
  cg.i = 0; cg.score = 0; cg.done = []; cg.over = false;
  cg.rec = newRec('cnt', cg.round.length, cg.retry);
  cg.cur = { i: cg.round[0], ans: null, at: 0 };
  $('cgTitle').textContent = cg.retry ? '🔁 錯題重練：可數還是不可數？（' + cg.round.length + ' 題）' : '🧺 分類遊戲：可數還是不可數？（每輪 12 題）';
  cgRender();
}
function cgRender() {
  var N = cg.cur && nounOf(cg.cur.i), answered = cg.cur && cg.cur.ans != null;
  $('cgScore').textContent = cg.over ? '' : '⭐ ' + cg.score + ' / ' + (cg.i + (answered ? 1 : 0)) + '　第 ' + (cg.i + 1) + ' / ' + cg.round.length + ' 題';
  $('cgBtns').style.display = cg.over ? 'none' : '';
  $('cgC').disabled = $('cgU').disabled = answered;
  $('cgNextBtn').disabled = !answered;
  $('cgNextBtn').textContent = cg.i === cg.round.length - 1 ? '看成績 🏁' : '下一個 ➡';
  if (cg.over) {
    var pct = Math.round(cg.score / cg.round.length * 100);
    $('cgFb').innerHTML = '<div class="final">🏁 完成：' + cg.score + ' / ' + cg.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G02.cgStart()">🔄 再來一輪</button></div>';
  } else if (answered) {
    var ok = cg.cur.ans === N.u;
    $('cgFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span>' : '<span class="ng">❌ ' + esc(N.w) + ' 是' + (N.u ? '不可數' : '可數') + '名詞。</span>') + '　' +
      sayBtn(enKey(N.u ? N.x : 'many ' + NOUNS[cg.cur.i][4])) + '<span class="en">' + esc(N.u ? N.x : 'many ' + NOUNS[cg.cur.i][4]) + '</span>　' +
      esc(N.u ? '不可數：不加 s、不加 a；要數的時候用量詞，例如 ' + N.x + '。' : '可數：一個用 a／an，兩個以上加 s。');
  } else $('cgFb').innerHTML = '';
}
function cgAnswer(u) {
  if (!cg.cur || cg.cur.ans != null || cg.over) return;
  var N = nounOf(cg.cur.i), ok = u === N.u;
  cg.cur.ans = u; cg.cur.at = performance.now();
  if (ok) cg.score++;
  logItem(cg.rec, { key: CUR.id + ':cnt:' + cg.cur.i, pool: 'cnt', data: { i: cg.cur.i }, t: 'count', q: N.w + '（' + N.zh + '）可數還是不可數？',
    user: u ? '不可數' : '可數', correct: N.u ? '不可數' : '可數', ok: ok, tip: N.u ? N.x : 'many ' + NOUNS[cg.cur.i][4] });
  cgRender();
}
function cgNext() {
  if (!cg.cur || cg.cur.ans == null) return;
  cg.done.push({ i: cg.cur.i, ok: cg.cur.ans === nounOf(cg.cur.i).u });
  if (cg.i >= cg.round.length - 1) { cg.over = true; cg.cur = null; cgRender(); return; }
  cg.i++; cg.cur = { i: cg.round[cg.i], ans: null, at: 0 };
  cgRender();
}
function qtRender() {
  var qs = $('qtQ'), ns = $('qtN');
  if (!qs.options.length) {
    qs.innerHTML = QUANT.map(function (q, i) { return '<option value="' + i + '">' + esc(q.k) + '</option>'; }).join('');
    ns.innerHTML = NOUNS.map(function (n, i) { return '<option value="' + i + '">' + esc(n[2] + ' ' + n[0] + '（' + n[3] + '）') + '</option>'; }).join('');
    ns.value = '12';
  }
  var r = quantResult(+qs.value, +ns.value);
  $('qtOut').innerHTML = (r.ok ? '<span class="ok">✓</span> ' : '<span class="ng">✗</span> ') + (r.ok ? sayBtn(enKey(r.en)) : '') +
    '<b class="en"' + (r.ok ? '' : ' style="text-decoration:line-through;color:var(--text-muted)"') + '>' + esc(r.en) + '</b>　' + esc(r.t);
}

/* ===== 8. 分頁：冠詞 ===== */
var ar = { i: 6, changeAt: 0, shown: false };
var ag = { round: [], i: 0, score: 0, ans: null, rec: null, retry: false, over: false };
function arRender() {
  var el = $('arSel');
  if (!el.options.length) el.innerHTML = ART.map(function (A, i) { return '<option value="' + i + '">' + esc(A.a + ' ' + A.w) + '</option>'; }).join('');
  el.value = String(ar.i);
  var A = ART[ar.i];
  $('arNote').innerHTML = sayBtn(enKey(A.a + ' ' + A.w)) + '<b class="en">' + esc(A.a + ' ' + A.w) + '</b>　' + esc(A.note);
}
function arPick(v) { ar.i = +v; ar.shown = false; ar.hold = false; ar.changeAt = performance.now(); arRender(); }
function arReplay() { ar.shown = false; ar.changeAt = performance.now(); }
function agStart(items) {
  ag.retry = !!items;
  ag.round = items ? items.map(function (d) { return d.i; }).slice(0, 10) : shuffle(ART.map(function (A, i) { return i; })).slice(0, 10);
  ag.i = 0; ag.score = 0; ag.ans = null; ag.over = false;
  ag.rec = newRec('art', ag.round.length, ag.retry);
  $('agTitle').textContent = ag.retry ? '🔁 錯題重練：a 還是 an？（' + ag.round.length + ' 題）' : '👂 快問快答：a 還是 an？（每輪 10 題）';
  agLoad();
}
function agLoad() {
  ag.ans = null;
  var A = ART[ag.round[ag.i]];
  ar.i = ag.round[ag.i]; ar.shown = false; ar.changeAt = -1e9; ar.hold = true; arRender();
  $('arNote').innerHTML = '先想一想：<b class="en">' + esc(A.w) + '</b> 的第一個「音」是母音還是子音？';
  $('agBtns').style.display = '';
  $('agA').disabled = $('agAn').disabled = false; $('agNextBtn').disabled = true;
  $('agNextBtn').textContent = ag.i === ag.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('agFb').innerHTML = '';
  $('agScore').textContent = '⭐ ' + ag.score + ' / ' + ag.i + '　第 ' + (ag.i + 1) + ' / ' + ag.round.length + ' 題';
}
function agAnswer(a) {
  if (ag.ans || ag.over) return;
  var idx = ag.round[ag.i], A = ART[idx], ok = a === A.a;
  ag.ans = a; if (ok) ag.score++;
  logItem(ag.rec, { key: CUR.id + ':art:' + idx, pool: 'art', data: { i: idx }, t: 'aan', q: '___ ' + A.w, user: a + ' ' + A.w, correct: A.a + ' ' + A.w, ok: ok, tip: A.note });
  ar.hold = false; ar.changeAt = performance.now(); arRender();
  $('agFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(A.a + ' ' + A.w) + '</span>。</span> ') + esc(A.note);
  $('agA').disabled = $('agAn').disabled = true; $('agNextBtn').disabled = false;
  $('agScore').textContent = '⭐ ' + ag.score + ' / ' + (ag.i + 1) + '　第 ' + (ag.i + 1) + ' / ' + ag.round.length + ' 題';
}
function agNext() {
  if (!ag.ans) return;
  if (ag.i < ag.round.length - 1) { ag.i++; agLoad(); return; }
  ag.over = true; ar.hold = false;
  var pct = Math.round(ag.score / ag.round.length * 100);
  $('agBtns').style.display = 'none';
  $('agFb').innerHTML = '<div class="final">🏁 完成：' + ag.score + ' / ' + ag.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G02.agStart()">🔄 再來一輪</button></div>';
  $('agNextBtn').disabled = true;
}
var THE_ROWS = [
  ['上文提過、雙方都知道是哪一個', 'I bought a book. The book is about cats.'],
  ['世界上獨一無二的東西', 'The sun rises in the east.'],
  ['序數詞、最高級前面', 'He was the first student to arrive.'],
  ['樂器前面', 'My sister plays the piano.'],
  ['姓氏複數＝一家人', 'The Wangs are having dinner.'],
  ['固定說法', 'We go to school in the morning.']
];
var ZERO_ROWS = [
  ['三餐、球類、學科', 'We have breakfast at seven. / They play basketball after school.'],
  ['by + 交通工具', 'I go to school by bus.'],
  ['星期、月份、季節、節日', 'We have no classes on Sunday.'],
  ['泛指的複數、不可數名詞', 'Kids are curious about everything.'],
  ['固定片語', 'He goes to bed at ten.']
];
function theTables() {
  function rows(R) { return R.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="en">' + r[1].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>'; }).join(''); }
  $('theTable').innerHTML = '<tr><th>用 the 的情況</th><th>例句（點 🔊 聽）</th></tr>' + rows(THE_ROWS);
  $('zeroTable').innerHTML = '<tr><th>不用冠詞的情況</th><th>例句（點 🔊 聽）</th></tr>' + rows(ZERO_ROWS);
}

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  PL.forEach(function (r) { out.push(r[1]); });
  ORD.forEach(function (r) { out.push(r[1]); });
  NOUNS.forEach(function (n, i) { if (n[1] === 'u') out.push(n[4]); else out.push('many ' + n[4]); });
  QUANT.forEach(function (q, qi) { NOUNS.forEach(function (n, ni) { var r = quantResult(qi, ni); if (r.ok) out.push(r.en); }); });
  ART.forEach(function (A) { out.push(A.a + ' ' + A.w); });
  POSS_ROWS.concat(THE_ROWS, ZERO_ROWS).forEach(function (r) { r[r.length - 1].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
var KC = { pl: 'secondary', ord: 'purple' };
CH.g02 = {
  tabs: [{ id: 'pl', label: '🔤 複數與序數變身' }, { id: 'cnt', label: '🧺 可數／不可數' }, { id: 'art', label: '👂 冠詞 a／an／the' }],
  mindmap: {
    title: '名詞、冠詞與數詞',
    root: { t: '名詞・冠詞・數詞', kids: [
      { t: '🔤 複數變化', kids: [{ t: '加 s；s、x、ch、sh 結尾加 es', en: 'There are three boxes on the desk.' }, { t: '子音＋y → ies；母音＋y → s' }, { t: 'f／fe → ves', en: 'The autumn leaves are red and yellow.' }, { t: '不規則：men、children、feet、teeth', en: 'The farmer has three children and ten sheep.' }, { t: '單複數同形：sheep、deer、fish' }] },
      { t: '🧺 可數／不可數', kids: [{ t: '不可數：不加 a、不加 s' }, { t: 'advice、news、homework、money、furniture' }, { t: '用量詞數：a piece of', en: 'Could you give me a piece of advice?' }, { t: '可數：many、a few；不可數：much、a little' }, { t: 'a few 有一些；few 很少' }] },
      { t: '👂 冠詞', kids: [{ t: 'a／an 聽第一個「音」：an hour、a university' }, { t: 'the：特定的、唯一的', en: 'The sun rises in the east.' }, { t: '樂器加 the；球類、交通不加', en: 'After dinner, Tom often plays the piano.' }] },
      { t: '🔢 所有格與數詞', kids: [{ t: '人、動物用 ’s；東西用 of' }, { t: '序數：fifth、ninth、twelfth', en: 'Our classroom is on the fifth floor.' }, { t: 'two hundred（不加 s）／hundreds of' }, { t: 'a ten-minute walk（不加 s）', en: 'It’s a ten-minute walk from my home to school.' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'The news are ✗ → is' }, { t: 'nineth ✗ → ninth' }, { t: 'a number of 複數；the number of 單數' }, { t: 'two breads ✗ → two pieces of bread' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '名詞冠詞填空', fillTitle: '填空：用括號內提示的正確形式，或填一個冠詞', fillHolder: '輸入答案' },
  stat2: {
    title: '✍️ 複數與序數自測：各規則正確率',
    groups: [
      { label: '直接加 s', cats: ['pl:s', 'pl:ys', 'pl:os', 'pl:fs'], color: function () { return C.secondary; } },
      { label: '加 es', cats: ['pl:es', 'pl:oes'], color: function () { return C.teal; } },
      { label: 'y → ies', cats: ['pl:ies'], color: function () { return C.success; } },
      { label: 'f → ves', cats: ['pl:ves'], color: function () { return C.warning; } },
      { label: '不規則／同形', cats: ['pl:irr', 'pl:same'], color: function () { return C.primary; } },
      { label: '序數詞', cats: ['ord:irr', 'ord:th', 'ord:vef', 'ord:e', 'ord:t', 'ord:tie'], color: function () { return C.purple; } }
    ]
  },
  recTypes: { pl: { label: '✍️ 複數與序數自測', c: '--success' }, cnt: { label: '🧺 可數分類遊戲', c: '--secondary' }, art: { label: '👂 a／an 快問快答', c: '--teal' } },
  pools: [{ id: 'pl', label: '複數序數錯題', cls: 'purple' }, { id: 'cnt', label: '可數分類錯題', cls: 'blue' }, { id: 'art', label: 'a／an 錯題', cls: 'purple' }],
  demoTitle: '🧭 先看前後文，再決定形式：解題示範',
  demoHint: '💡 解題三步：① 空格是名詞嗎？前面有數字、many、a few、all the → 複數；② 是可數還是不可數？不可數不加 s、不用 many；③ 冠詞看後面那個字的第一個「音」，特定、唯一、樂器用 the。',
  prTips: '<b class="ttl">📌 會考名詞、冠詞常見考法</b>' +
    '<div>① <span class="hl">不可數名詞（bread、advice、information、housework、knowledge）不加 s、不用 many，當主詞時動詞用單數</span>。</div>' +
    '<div>② <span class="hlt">few、a few + 可數複數；little、a little + 不可數</span>；有 a 是「有一些」，沒有 a 是「很少、幾乎沒有」。</div>' +
    '<div>③ <span class="hlg">a／an 聽第一個音（an hour、a university）</span>；序數詞 fifth、ninth、twelfth、twentieth 拼字要小心。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function (s) { return !s.type || s.type === 'panel'; },
  setup: function () {
    var c = { plural: 'secondary', count: 'success', quant: 'teal', poss: 'warning', aan: 'purple', the: 'pink', num: 'primary', hyph: 'secondary' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    tm.playing = false; tmRender(); possTable(); pqStart();
    onEnter($('pqInput'), function () { if (pq.checked) pqNext(); else pqCheck(); });
    cgStart(); qtRender();
    arRender(); agStart(); theTables();
  },
  onTab: function (id, now) {
    if (id === 'pl') tm.changeAt = now;
    if (id === 'art' && !ar.hold) ar.changeAt = now;
  },
  leave: function () { tm.playing = false; },
  frame: function (tab, now) {
    var c;
    if (tab === 'pl') {
      if (tm.playing && now - tm.changeAt > 3200) { tm.i = (tm.i + 1) % tmList().length; tm.changeAt = now; tmRender(); }
      c = fitCanvas('cvTm'); if (c) tileMorph(c.ctx, c.w, c.h, itemOf(tm.mode, tm.i), tm.changeAt, now, C[KC[tm.mode]]);
    } else if (tab === 'cnt') {
      c = fitCanvas('cvCnt'); if (c) drawBaskets(c.ctx, c.w, c.h, cg.done, cg.cur, 0, now);
    } else if (tab === 'art') {
      c = fitCanvas('cvArt');
      if (c) {
        if (ar.hold) drawArt(c.ctx, c.w, c.h, ART[ar.i], now - 300, now, false);
        else drawArt(c.ctx, c.w, c.h, ART[ar.i], ar.changeAt, now, false);
      }
    }
  },
  retry: function (pool, items) {
    if (pool === 'pl') { goTab('pl'); pqStart(items); scrollToId('pqCard'); }
    else if (pool === 'cnt') { goTab('cnt'); cgStart(items); }
    else { goTab('art'); agStart(items); scrollToId('agCard'); }
  }
};
return {
  tmPick: tmPick, tmPlay: tmPlay, tmReplay: tmReplay, tmRandom: tmRandom, pqStart: pqStart, pqCheck: pqCheck, pqNext: pqNext,
  cgStart: cgStart, cgAnswer: cgAnswer, cgNext: cgNext, qtRender: qtRender, arPick: arPick, arReplay: arReplay, agStart: agStart, agAnswer: agAnswer, agNext: agNext,
  _: { PL: PL, ORD: ORD, NOUNS: NOUNS, QUANT: QUANT, ART: ART, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, CAT: CAT, tm: tm, pq: pq, cg: cg, ar: ar, ag: ag,
       itemOf: itemOf, quantResult: quantResult, tileMorph: tileMorph, drawArt: drawArt, drawBaskets: drawBaskets, allEn: allEn }
};
})();
