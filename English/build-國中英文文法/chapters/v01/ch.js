/* ===== V1 主題單字 ===== */
var V01 = (function () {

function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}

/* ===== 1. 主題與單字：w 字、e 圖示、p 詞性、zh 中文、s 例句（取自會考原題）、y 年度 ===== */
var TH = {
  school: { name: '學校與學習', em: '🏫', c: 'teal' },
  people: { name: '人物與職業', em: '👥', c: 'secondary' },
  food: { name: '食物與廚房', em: '🍽️', c: 'warning' },
  town: { name: '交通與城市', em: '🏙️', c: 'primary' },
  body: { name: '身體與健康', em: '🩺', c: 'pink' },
  nature: { name: '天氣與自然', em: '🌦️', c: 'success' },
  feel: { name: '個性與心情', em: '😊', c: 'purple' },
  act: { name: '常考動作', em: '🏃', c: 'teal' }
};
var TH_KEYS = ['school', 'people', 'food', 'town', 'body', 'nature', 'feel', 'act'];
var POS = { n: '名詞', v: '動詞', adj: '形容詞' };
function W(w, e, p, zh, s, y) { return { w: w, e: e, p: p, zh: zh, s: s, y: y }; }
var WORDS = {
  school: [
    W('miss', '🚫', 'v', '錯過；缺（課）', 'Mark studies very hard and never misses classes.', 105),
    W('uniform', '👔', 'n', '制服', 'I’m glad that my school has students wear uniforms.', 106),
    W('grade', '💯', 'n', '成績', 'His grades are better than half of his classmates’ this school year.', 115),
    W('bottom', '⬇️', 'n', '底部；最後幾名', 'Joe is happy he is not at the bottom of the class now.', 115),
    W('easy', '✅', 'adj', '容易的', 'It was easy for us to answer the math question.', 111),
    W('homework', '📚', 'n', '功課', 'Ms. Liu usually gives us a lot of homework.', 108),
    W('club', '🎭', 'n', '社團', 'There are more than twenty clubs in our school.', 108),
    W('library', '📖', 'n', '圖書館', 'Today I finally borrowed the book from the library.', 107)],
  people: [
    W('stranger', '🕵️', 'n', '陌生人', 'The woman who lives next door to Ken is a stranger to him.', 107),
    W('neighbor', '🏘️', 'n', '鄰居', 'Tom’s voice rises when he talks about his neighbors.', 108),
    W('face', '🙂', 'n', '臉；（新）面孔', 'There are so many new faces in the office.', 114),
    W('teenager', '🧑', 'n', '青少年', 'When I was a teenager, I was very shy.', 114),
    W('cook', '🍳', 'n', '廚師', 'Steven wants to be a cook, because he loves to watch people enjoy the food he prepares.', 110),
    W('engineer', '💻', 'n', '工程師', 'Edward had worked as a computer engineer for ten years.', 110),
    W('waiter', '🤵', 'n', '服務生', 'The waiters are asked to be polite.', 104),
    W('headache', '🤕', 'n', '頭痛；令人頭痛的人或事', 'To them, she is really a headache.', 112)],
  food: [
    W('meal', '🍱', 'n', '一餐', 'That’s why she is often too full to eat anything at mealtimes.', 110),
    W('snack', '🍪', 'n', '點心、零食', 'Beverly eats lots of snacks between meals.', 110),
    W('ready', '⏲️', 'adj', '準備好的', 'Dad is busy cooking in the kitchen. Dinner will be ready in ten minutes.', 114),
    W('feed', '🐶', 'v', '餵', 'Rita feeds her dogs many times a day. That’s why they’re too fat.', 115),
    W('sharp', '🔪', 'adj', '鋒利的', 'The knife doesn’t cut very well. It’s not as sharp as before.', 113),
    W('candle', '🕯️', 'n', '蠟燭', 'The woman is putting candles on the cake.', 111),
    W('basket', '🧺', 'n', '籃子', 'The man is holding a basket of grapes in his hands.', 112),
    W('kitchen', '🍳', 'n', '廚房', 'Dad is busy cooking in the kitchen.', 114)],
  town: [
    W('traffic', '🚗', 'n', '交通', 'You may have a long drive because of the terrible traffic.', 114),
    W('full', '🚌', 'adj', '滿的', 'I didn’t take the bus today because it was full.', 112),
    W('spend', '💸', 'v', '花（時間、錢）', 'Charles spent a day in the department store looking for a hat for his wife.', 104),
    W('department store', '🏬', 'n', '百貨公司', 'Charles spent a day in the department store.', 104),
    W('convenient', '🚏', 'adj', '方便的', 'With the new bus line, it is much more convenient for Fanny to go to school.', 107),
    W('airport', '✈️', 'n', '機場', 'Buses to the airport only come once every hour.', 111),
    W('taxi', '🚕', 'n', '計程車', 'Why don’t we take a taxi?', 111),
    W('garbage', '🗑️', 'n', '垃圾', 'Now the street is dirty with lots of garbage.', 108)],
  body: [
    W('sore', '🦵', 'adj', '痠痛的', 'After four hours of mountain climbing, Rosa’s legs got sore.', 115),
    W('gloves', '🧤', 'n', '手套', 'My mom puts the gloves on to keep her hands away from water.', 109),
    W('voice', '🗣️', 'n', '聲音', 'Carol sounded happy; I could feel joy in her voice.', 105),
    W('neck', '🦒', 'n', '脖子', 'My neck hurts so much that I cannot even turn my head.', 113),
    W('weak', '🤒', 'adj', '虛弱的', 'She is still too weak to go mountain climbing with you.', 108),
    W('cold', '🤧', 'n', '感冒', 'Diane had a bad cold last week.', 108),
    W('tooth', '🦷', 'n', '牙齒', 'He pulled out a good tooth last time I went to him.', 113),
    W('glasses', '👓', 'n', '眼鏡', 'All of the students who are exercising are wearing glasses.', 115)],
  nature: [
    W('wind', '🌬️', 'n', '風', 'The wind is so strong today that my hair keeps blowing in the air.', 107),
    W('deep', '🌊', 'adj', '深的', 'Don’t let the children swim in the river. We don’t know how deep it is.', 111),
    W('grow', '🌱', 'v', '生長', 'It is hard for trees to grow along this beach because of the strong winds from the sea.', 114),
    W('weather', '🌦️', 'n', '天氣', 'It’s not a good idea to go mountain climbing in this bad weather.', 113),
    W('typhoon', '🌀', 'n', '颱風', 'We should wait until the typhoon goes away.', 113),
    W('cloud', '☁️', 'n', '雲', 'Look! There is not a cloud in the sky.', 115),
    W('river', '🏞️', 'n', '河', 'Don’t let the children swim in the river.', 111),
    W('island', '🏝️', 'n', '島', 'It’s not easy to see those islands clearly from here on sunny days.', 112)],
  feel: [
    W('popular', '🌟', 'adj', '受歡迎的', 'Mr. Jackson is a very popular writer; people of all ages enjoy his stories.', 105),
    W('kind', '💗', 'adj', '仁慈的；善待', 'The last five years have not been kind to Jennie.', 105),
    W('shy', '😳', 'adj', '害羞的', 'I was very shy. But now, it’s easier for me to talk to people.', 114),
    W('polite', '🙇', 'adj', '有禮貌的', 'The waiters are asked to be polite; they should always smile.', 104),
    W('lucky', '🍀', 'adj', '幸運的', 'He felt that he might also be lucky a second time.', 113),
    W('unhappy', '😞', 'adj', '不開心的', 'Jill is unhappy that the city park is closed for the music festival.', 110),
    W('wise', '🦉', 'adj', '明智的', 'You were wise not to lend Amy money.', 111),
    W('proud', '🏆', 'adj', '驕傲的；以…為榮', 'Dennis is proud of his beautiful voice.', 112)],
  act: [
    W('hide', '🙈', 'v', '隱藏', 'Joyce tells her brother everything. She never hides anything from him.', 108),
    W('raise', '🙋', 'v', '舉起；抬起', 'Can you raise your feet a little off the floor?', 109),
    W('pray', '🙏', 'v', '祈禱', 'Amy went to the temple to pray for him.', 106),
    W('leave', '🚪', 'v', '離開；離職', 'Nobody knows why he decided to leave.', 113),
    W('sail', '⛵', 'v', '航行；坐船', 'Lena doesn’t want to go sailing because she is afraid of water.', 114),
    W('sing', '🎤', 'v', '唱歌', 'Dennis enjoys singing in public.', 112),
    W('remember', '💭', 'v', '記得', 'He has asked me many times and still can’t remember it.', 106),
    W('pack', '🧳', 'v', '打包', 'The girl is packing the clothes.', 107)]
};
var ALL = [];
TH_KEYS.forEach(function (t) { WORDS[t].forEach(function (d, j) { d.th = t; d.j = j; d.i = ALL.length; ALL.push(d); }); });
function thLab(t) { return TH[t].em + ' ' + TH[t].name; }
function thCol(t) { return C[TH[t].c]; }

/* ===== 2. 主題字卡 ===== */
function cardGrid(w, h, top, bot) {
  var cols = w < 560 ? 4 : 4, rows = 2, gx = w * 0.02, gy = h * 0.025, cw = (w * 0.94 - gx * (cols - 1)) / cols, ch = (bot - top - gy * (rows - 1)) / rows;
  var out = [];
  for (var i = 0; i < 8; i++) out.push({ x: w * 0.03 + (i % cols) * (cw + gx), y: top + Math.floor(i / cols) * (ch + gy), w: cw, h: ch });
  return out;
}
function drawCards(ctx, w, h, th, focus, focusAt, now, boxes) {
  var k = textK(w, h), col = thCol(th), L = WORDS[th], a = clamp((now - focusAt) / 500, 0, 1);
  fitFont(ctx, thLab(th), 24 * k + 4, w * 0.9, true); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(thLab(th), w / 2, h * 0.07);
  var G = cardGrid(w, h, h * 0.14, h * 0.64);
  L.forEach(function (d, i) {
    var b = G[i], on = i === focus, u = clamp((now - focusAt + 900 - i * 70) / 380, 0, 1);
    if (boxes) boxes[i] = b;
    ctx.save(); ctx.globalAlpha = u;
    var sc = on ? 1 + 0.05 * easeOut(a) : 1, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    rr(ctx, b.x, b.y, b.w, b.h, 12 * k + 4); ctx.fillStyle = on ? hexA(col, 0.16) : '#fff'; ctx.fill();
    ctx.strokeStyle = on ? col : C.border; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
    drawEmoji(ctx, d.e, cx, b.y + b.h * 0.36, Math.min(b.h * 0.4, b.w * 0.42), 1);
    fitFont(ctx, d.w, 19 * k + 4, b.w * 0.9, true, true); ctx.fillStyle = on ? col : C.text; ctx.textAlign = 'center'; ctx.fillText(d.w, cx, b.y + b.h * 0.72);
    fitFont(ctx, POS[d.p], 12 * k + 3, b.w * 0.9, false); ctx.fillStyle = C.muted; ctx.fillText(POS[d.p], cx, b.y + b.h * 0.89);
    ctx.restore();
  });
  var d = L[focus];
  if (!d) return;
  ctx.save(); ctx.globalAlpha = a;
  var head = d.w + '　' + POS[d.p] + '　' + d.zh;
  fitFont(ctx, head, 24 * k + 4, w * 0.92, true); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(head, w / 2, h * 0.72);
  var R = hlRange(d), f = 18 * k + 4, mw = w * 0.9;
  ctx.font = font(f, false, true);
  for (var n = 0; n < 8 && richHeight(ctx, d.s, mw, f) > h * 0.17; n++) f *= 0.92;
  var tw = Math.min(mw, ctx.measureText(d.s).width), rh = richHeight(ctx, d.s, mw, f);
  drawRich(ctx, d.s, (w - tw) / 2, h * 0.8, mw, f, R ? [{ s: R.s, e: R.e, c: col }] : []);
  fitFont(ctx, '例句出自 ' + d.y + ' 年會考', 12 * k + 3, w * 0.9, false); ctx.fillStyle = C.muted; ctx.fillText('例句出自 ' + d.y + ' 年會考', w / 2, Math.min(h * 0.97, h * 0.8 + rh + f * 0.6));
  ctx.restore();
}
function hlRange(d) {
  var two = d.w.indexOf(' ') > 0, key = two ? d.w : d.w.slice(0, Math.min(4, d.w.length)), i = d.s.toLowerCase().search(new RegExp('\\b' + key));
  if (i < 0) return null;
  var m = d.s.slice(i).match(two ? new RegExp('^' + d.w) : /^[A-Za-z’]+/);
  return m ? { s: i, e: i + m[0].length } : null;
}

/* ===== 3. 找出不同類：th 是三個字的主題，odd 是另一個主題的字 ===== */
function O(th, w3, odd) { return { th: th, w: w3, odd: odd }; }
var ODD = [
  O('school', ['uniform', 'grade', 'homework'], 'typhoon'), O('school', ['club', 'library', 'grade'], 'neck'),
  O('people', ['stranger', 'neighbor', 'teenager'], 'candle'), O('people', ['cook', 'engineer', 'waiter'], 'island'),
  O('food', ['meal', 'snack', 'kitchen'], 'taxi'), O('food', ['basket', 'candle', 'sharp'], 'cloud'),
  O('town', ['traffic', 'taxi', 'airport'], 'tooth'), O('town', ['department store', 'garbage', 'convenient'], 'pray'),
  O('body', ['neck', 'tooth', 'voice'], 'club'), O('body', ['sore', 'weak', 'cold'], 'popular'),
  O('nature', ['wind', 'cloud', 'typhoon'], 'snack'), O('nature', ['river', 'island', 'grow'], 'stranger'),
  O('feel', ['shy', 'polite', 'proud'], 'garbage'), O('feel', ['lucky', 'unhappy', 'wise'], 'airport'),
  O('act', ['hide', 'raise', 'pack'], 'weather'), O('act', ['pray', 'sing', 'sail'], 'uniform')
];
function byW(w) { for (var i = 0; i < ALL.length; i++) if (ALL[i].w === w) return ALL[i]; return null; }
ODD.forEach(function (d, i) {
  d.o = d.w.slice(); d.o.splice((i * 3 + 1) % 4, 0, d.odd); d.a = d.o.indexOf(d.odd); d.oth = byW(d.odd).th;
  d.src = '自編'; d.label = d.o.join(' / ');
});
function drawOdd(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 900, 0, 1)), col = thCol(d.th), oc = thCol(d.oth);
  var ttl = step === 0 ? '哪一個不是同一類？' : step === 1 ? '三個都是「' + TH[d.th].name + '」' : '「' + d.odd + '」屬於「' + TH[d.oth].name + '」';
  fitFont(ctx, ttl, 23 * k + 4, w * 0.92, true); ctx.fillStyle = step ? (step === 1 ? col : oc) : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var bw = w * 0.42, bh = h * 0.34, by = h * 0.58, b1 = { x: w * 0.05, y: by, w: bw, h: bh }, b2 = { x: w * 0.53, y: by, w: bw, h: bh };
  [[b1, d.th, step >= 1], [b2, d.oth, step >= 2]].forEach(function (q) {
    var B = q[0], c = thCol(q[1]);
    ctx.save(); ctx.globalAlpha = q[2] ? 1 : 0.35;
    rr(ctx, B.x, B.y, B.w, B.h, 16); ctx.fillStyle = q[2] ? hexA(c, 0.1) : '#fff'; ctx.fill();
    ctx.setLineDash(q[2] ? [] : [6, 5]); ctx.strokeStyle = q[2] ? c : C.border; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    if (q[2]) { fitFont(ctx, thLab(q[1]), 17 * k + 4, B.w * 0.9, true); ctx.fillStyle = c; ctx.textAlign = 'center'; ctx.fillText(thLab(q[1]), B.x + B.w / 2, B.y + B.h * 0.16); }
    ctx.restore();
  });
  var cw = w * 0.21, chh = h * 0.2, gx = (w * 0.92 - cw * 4) / 3, inB = 0;
  d.o.forEach(function (o, i) {
    var x0 = w * 0.04 + i * (cw + gx), y0 = h * 0.17, isOdd = i === d.a, tx = x0, ty = y0, u = 0;
    if (!isOdd && step >= 1) { var j = inB++; tx = b1.x + 8 + j * ((b1.w - 16) / 3); ty = b1.y + b1.h * 0.32; u = step === 1 ? a : 1; }
    if (isOdd && step >= 2) { tx = b2.x + (b2.w - cw) / 2; ty = b2.y + b2.h * 0.32; u = step === 2 ? a : 1; }
    var tw = isOdd ? cw : (b1.w - 16) / 3 - 6, sw = lerp(cw, u > 0 ? tw : cw, u), x = lerp(x0, tx, u), y = lerp(y0, ty, u), sh = lerp(chh, Math.min(chh, b1.h * 0.6), u);
    var D = byW(o), c = (!isOdd && step >= 1) ? col : (isOdd && step >= 1) ? oc : C.border;
    rr(ctx, x, y, sw, sh, 12); ctx.fillStyle = (isOdd && step >= 1) ? hexA(oc, 0.12) : '#fff'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = isOdd && step >= 1 ? 3 : 2; ctx.stroke();
    drawEmoji(ctx, D.e, x + sw / 2, y + sh * 0.38, Math.min(sh * 0.42, sw * 0.4), 1);
    fitFont(ctx, o, 18 * k + 4, sw * 0.88, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(o, x + sw / 2, y + sh * 0.78);
  });
}

/* ===== 4. 看情境猜字：[線索|k]、[___|b]；線索字和答案屬於同一個主題 ===== */
var CX = [
  { src: '113 年會考', s: 'It’s not a good idea to go [mountain climbing|k] in this bad [___|b]. We should wait until the [typhoon|k2] goes away.', ans: 'weather', th: 'nature', zh: '爬山、颱風 → 天氣不好' },
  { src: '108 年會考', s: 'Diane had a [bad cold|k] last week. She is still too [___|b] to go mountain climbing with you.', ans: 'weak', th: 'body', zh: '重感冒 → 身體還很虛弱' },
  { src: '113 年會考', s: 'My [___|b] [hurts|k] so much that I cannot even [turn my head|k2].', ans: 'neck', th: 'body', zh: '轉頭會痛 → 脖子' },
  { src: '110 年會考', s: 'Steven wants to be a [___|b], because he loves to watch people [enjoy the food he prepares|k].', ans: 'cook', th: 'people', zh: '喜歡看別人吃他做的菜 → 廚師' },
  { src: '112 年會考', s: 'The [___|b] of this [shop|k] was so bad; I [never got any answer|k2] after I emailed them my questions.', ans: 'service', th: 'town', zh: '店家、寄信沒人回 → 服務很差' },
  { src: '115 年會考', s: 'Look! There is [not a cloud in the sky|k]. I think the chances of getting some [rain|k2] today are really [___|b].', ans: 'small', th: 'nature', zh: '天空沒有雲 → 下雨的機會很小' },
  { src: '108 年會考', s: 'Last night a [garbage truck|k] hit a tree and turned over. Now the [street|k2] is [___|b] with lots of garbage.', ans: 'dirty', th: 'town', zh: '垃圾車翻了 → 街道很髒' },
  { src: '114 年會考', s: 'When I was a [teenager|k], I was very [___|b]. But now, it’s [easier for me to talk to people|k2].', ans: 'shy', th: 'feel', zh: '現在比較敢跟人說話 → 以前很害羞' },
  { src: '115 年會考', s: 'You can ask Sophia anything about [butterflies and bees|k]. She has great [___|b] of [insects|k2].', ans: 'knowledge', th: 'school', zh: '蝴蝶、蜜蜂什麼都懂 → 很有昆蟲的知識' },
  { src: '115 年會考', s: 'Tara enjoys being with [all kinds of animals|k]; she even [___|b] a snake [as a pet|k2].', ans: 'keeps', th: 'act', zh: '把蛇當寵物 → 養 keep' },
  { src: '113 年會考', s: 'After [winning money in the card game|k], Jay decided to try again. He felt that he might also be [___|b] a [second time|k2].', ans: 'lucky', th: 'feel', zh: '贏了錢、想再試一次 → 覺得自己會再「幸運」一次' },
  { src: '109 年會考', s: 'It’s great that we can [buy train tickets over the phone|k] without going out. It [___|b] us [a lot of time|k2].', ans: 'saves', th: 'town', zh: '不用出門買票 → 省時間' }
];
CX.forEach(function (d) { d.label = markPlain(d.s); });
function cxToks(d, step) {
  var col = thCol(d.th), sty = { b: { c: C.secondary, f: false } };
  if (step >= 1) ['k', 'k2', 'k3'].forEach(function (q) { sty[q] = { c: col, f: true, lb: q === 'k' ? '線索' : '' }; });
  var s = d.s;
  if (step >= 2) { s = s.replace('[___|b]', '[' + d.ans + '|b]'); sty.b = { c: cxAnsCol(d), f: true, lb: '答案' }; }
  return markToks(s, sty);
}
function cxAnsCol(d) { return d.th === 'people' ? C.purple : C.secondary; }
function cxPlain(d, filled) { return markPlain(d.s).replace('___', filled ? d.ans : '___'); }
function drawCtx(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 800, 0, 1), col = thCol(d.th);
  var ttl = step === 0 ? '先圈出線索字：它們都和什麼主題有關？' : step === 1 ? '線索都和「' + TH[d.th].name + '」有關' : '在這個主題裡找答案';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = step ? col : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var K = [cxToks(d, 0), cxToks(d, 1), cxToks(d, 2)];
  var f = cardFitBox(ctx, K, 24 * k + 6, w * 0.92, h * 0.5, 3.2, w < 560 ? 6 : 4), lh = f * 3.2, cy = h * 0.42;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  if (step >= 1) {
    ctx.save(); ctx.globalAlpha = step === 1 ? a : 1;
    pill(ctx, thLab(d.th), w / 2, h * 0.82, col, 19 * k + 4, 8, w - 8);
    ctx.restore();
  }
  if (step === 2 && a > 0.5) { ctx.save(); ctx.globalAlpha = clamp((a - 0.5) / 0.5, 0, 1); pill(ctx, d.zh, w / 2, h * 0.93, cxAnsCol(d), 16 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 5. 題庫：會考字彙單題，t 是主題 ===== */
var TOPICS = {};
TH_KEYS.forEach(function (t) { TOPICS[t] = { name: thLab(t) }; });
var MC = [
  { src: '105 年會考', q: 'Mark studies very hard and never ___ classes. He goes to school even when he is sick.', o: ['loses', 'misses', 'changes', 'forgets'], a: 1, t: 'school', why: '線索 studies very hard、生病也去上學 → 從不缺課 miss classes。' },
  { src: '106 年會考', q: 'I’m glad that my school has students wear ___. I don’t have to worry about what clothes to wear to school.', o: ['belts', 'caps', 'gloves', 'uniforms'], a: 3, t: 'school', why: '線索 don’t have to worry about what clothes to wear → 學校規定穿制服 uniforms。' },
  { src: '115 年會考', q: 'Joe is happy he is not at the ___ of the class now. His grades are better than half of his classmates’ this school year.', o: ['side', 'front', 'center', 'bottom'], a: 3, t: 'school', why: '成績贏過一半的同學 → 不再是全班「最後面」at the bottom of the class。' },
  { src: '111 年會考', q: 'It was ___ for us to answer the math question because we’ve done the same kind of questions many times.', o: ['common', 'easy', 'safe', 'special'], a: 1, t: 'school', why: '同類題做過很多次 → 很容易 easy。' },
  { src: '107 年會考', q: 'The woman who lives next door to Ken is a ___ to him. They have never met and he doesn’t even know her name.', o: ['daughter', 'friend', 'stranger', 'teacher'], a: 2, t: 'people', why: '線索 never met、不知道名字 → 陌生人 stranger。' },
  { src: '114 年會考', q: 'There are so many new ___ in the office. It’ll take me some time to remember who is who.', o: ['faces', 'ideas', 'rules', 'tools'], a: 0, t: 'people', why: '線索 remember who is who（記住誰是誰）→ 新面孔 new faces。' },
  { src: '112 年會考', q: 'Jenny is already forty, doesn’t have a job and often makes trouble for her parents. To them, she is really a(n) ___.', o: ['daughter', 'example', 'gift', 'headache'], a: 3, t: 'people', why: '沒工作、常惹麻煩 → 讓父母頭痛的人 a headache。' },
  { src: '114 年會考', q: 'I feel like a ___. I was looking for my keys for hours but they have been in my pocket the whole time.', o: ['fool', 'ghost', 'king', 'stranger'], a: 0, t: 'feel', why: '鑰匙一直在口袋裡卻找了好幾個小時 → 覺得自己像傻瓜 a fool。' },
  { src: '114 年會考', q: 'Dad is busy cooking in the kitchen. Dinner will be ___ in ten minutes.', o: ['free', 'full', 'medium', 'ready'], a: 3, t: 'food', why: '爸爸正在煮 → 晚餐十分鐘後就「好了」ready。' },
  { src: '115 年會考', q: 'Rita ___ her dogs many times a day. That’s why they’re too fat.', o: ['feeds', 'kisses', 'walks', 'washes'], a: 0, t: 'food', why: '狗太胖 → 一天餵很多次 feeds。' },
  { src: '113 年會考', q: 'The knife doesn’t cut very well. It’s not as ___ as before.', o: ['bright', 'heavy', 'quick', 'sharp'], a: 3, t: 'food', why: '刀子切不好 → 不像以前那麼鋒利 sharp。' },
  { src: '114 年會考', q: 'You may have a long drive because of the terrible ___. There are usually a lot of cars and buses during this time.', o: ['experience', 'machine', 'service', 'traffic'], a: 3, t: 'town', why: '線索 a lot of cars and buses → 交通很糟 terrible traffic。' },
  { src: '112 年會考', q: 'I didn’t take the bus today because it was ___. All the seats were taken and a lot of students were standing.', o: ['dirty', 'fast', 'full', 'wrong'], a: 2, t: 'town', why: '位子都被坐走、很多人站著 → 公車很滿 full。' },
  { src: '104 年會考', q: 'Charles ___ a day in the department store looking for a hat for his wife.', o: ['cost', 'spent', 'saw', 'made'], a: 1, t: 'town', why: '人 ＋ spend ＋ 時間 ＋ V-ing：花了一天找帽子 → spent。' },
  { src: '115 年會考', q: 'After four hours of mountain climbing, Rosa’s legs got ___, so she took a rest on the top of the mountain.', o: ['dirty', 'sick', 'sore', 'strong'], a: 2, t: 'body', why: '爬了四小時的山 → 腿痠 sore，所以休息。' },
  { src: '109 年會考', q: 'My mom puts the ___ on to keep her hands away from water when she washes the dishes.', o: ['gloves', 'jacket', 'ring', 'socks'], a: 0, t: 'body', why: '洗碗時讓手不碰到水 → 戴手套 gloves。' },
  { src: '105 年會考', q: 'Carol sounded happy when we talked on the phone; I could feel joy in her ___.', o: ['eyes', 'mail', 'smile', 'voice'], a: 3, t: 'body', why: '講電話只聽得到聲音 → in her voice。' },
  { src: '107 年會考', q: 'The ___ is so strong today that my hair keeps blowing in the air.', o: ['rain', 'snow', 'sun', 'wind'], a: 3, t: 'nature', why: '頭髮一直被吹起來 → 風很大 wind。' },
  { src: '111 年會考', q: 'Don’t let the children swim in the river. We don’t know how ___ it is. It could be dangerous.', o: ['deep', 'far', 'long', 'thick'], a: 0, t: 'nature', why: '在河裡游泳可能危險 → 不知道多深 how deep。' },
  { src: '114 年會考', q: 'It is hard for trees to ___ along this beach because of the strong winds from the sea.', o: ['blow', 'build', 'follow', 'grow'], a: 3, t: 'nature', why: '海風太強 → 樹很難生長 grow。' },
  { src: '105 年會考', q: 'Mr. Jackson is a very ___ writer; people of all ages enjoy his stories.', o: ['polite', 'popular', 'handsome', 'honest'], a: 1, t: 'feel', why: '各年齡的人都喜歡他的故事 → 很受歡迎 popular。' },
  { src: '111 年會考', q: 'Pam is a ___ baseball player; she has more fans than any other player on her team.', o: ['boring', 'heavy', 'popular', 'rich'], a: 2, t: 'feel', why: '粉絲比隊上其他人都多 → 受歡迎 popular。' },
  { src: '105 年會考', q: 'The last five years have not been ___ to Jennie. Her face is covered with lines and she looks much older than she is.', o: ['kind', 'special', 'real', 'enough'], a: 0, t: 'feel', why: '滿臉皺紋、看起來老很多 → 這五年對她不仁慈 not kind to。' },
  { src: '108 年會考', q: 'Joyce tells her brother everything. She never ___ anything from him.', o: ['covers', 'believes', 'hides', 'takes'], a: 2, t: 'act', why: '什麼都告訴哥哥 → 從不隱瞞 hide anything from。' },
  { src: '109 年會考', q: 'Can you ___ your feet a little off the floor? I want to see if my keys are under the sofa.', o: ['check', 'kick', 'raise', 'show'], a: 2, t: 'act', why: '要看沙發底下 → 把腳抬起來 raise your feet。' },
  { src: '106 年會考', q: 'Amy’s father is very sick. The doctors can do nothing for him, so Amy went to the temple to ___ for him.', o: ['care', 'count', 'look', 'pray'], a: 3, t: 'act', why: '醫生沒辦法、去廟裡 → 為他祈禱 pray for。' },
  { src: '113 年會考', q: 'Tomorrow is Sam’s last day in the office. Nobody knows why he decided to ___.', o: ['hide', 'leave', 'pack', 'walk'], a: 1, t: 'act', why: '明天是最後一天上班 → 決定離職 leave。' },
  { src: '114 年會考', q: 'Lena doesn’t want to go ___ with John because she is afraid of water.', o: ['dancing', 'hiking', 'sailing', 'shopping'], a: 2, t: 'act', why: '怕水 → 不想去坐船 go sailing。' },
  { src: '112 年會考', q: 'Dennis enjoys ___ in public. He is proud of his beautiful voice.', o: ['dancing', 'drawing', 'shopping', 'singing'], a: 3, t: 'act', why: '以好聽的聲音為傲 → 喜歡在大家面前唱歌 singing。' },
  { src: '106 年會考', q: 'Jim always forgets my birthday. He has asked me many times and still can’t ___ it.', o: ['answer', 'celebrate', 'remember', 'understand'], a: 2, t: 'act', why: '總是忘記、問了很多次 → 還是記不住 remember。' }
];

/* ===== 6. 講師場景 ===== */
var PANELS = {
  map: { title: '單字要分主題記', cols: [
    { h: '🏫 學校', c: 'teal', rows: [['👔', 'uniform', '', '制服'], ['💯', 'grade', '', '成績']] },
    { h: '🍽️ 食物', c: 'warning', rows: [['🍱', 'meal', '', '一餐'], ['🔪', 'sharp', '', '鋒利的']] },
    { h: '🌦️ 天氣', c: 'success', rows: [['🌬️', 'wind', '', '風'], ['🌀', 'typhoon', '', '颱風']] }] },
  how: { title: '背單字三步驟', cols: [
    { h: '① 看圖聽音', c: 'purple', rows: [['🖼️', '圖像和發音一起記', ''], ['🔊', '跟著唸三次', '']] },
    { h: '② 放進句子', c: 'teal', rows: [['📝', '用會考例句記', ''], ['🔗', '連搭配一起記', '']] },
    { h: '③ 分類複習', c: 'warning', rows: [['🧺', '同主題放一起', ''], ['🔁', '隔天再考自己', '']] }] },
  sum: { title: '總整理：主題單字', cols: [
    { h: '記的方法', c: 'teal', rows: [['🖼️', '圖＋音＋句子', ''], ['🧺', '同主題一起記', '']] },
    { h: '考試時', c: 'warning', rows: [['🔎', '先圈線索字', ''], ['🧭', '線索指向哪個主題', '']] },
    { h: '最後', c: 'success', rows: [['✅', '在主題裡找答案', ''], ['📖', '代回去讀一遍', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st, t = now - startAt;
  if (s.type === 'cards') { var L = s.f || [0]; var n = clamp(Math.floor((t - 600) / 2600), 0, L.length - 1); drawCards(ctx, w, h, s.th, L[n], startAt + 600 + n * 2600 - (n ? 0 : 600), now); }
  else if (s.type === 'odd') { st = clamp(Math.floor((t - 1400) / 2000) + 1, 0, 2); drawOdd(ctx, w, h, ODD[s.i], st, startAt + 1400 + (st - 1) * 2000, now); }
  else if (s.type === 'ctx') { st = clamp(Math.floor((t - 1200) / 2200) + 1, 0, 2); drawCtx(ctx, w, h, CX[s.i], st, startAt + 1200 + (st - 1) * 2200, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 7. 分頁：主題字卡 ===== */
var cd = { th: 'school', i: 0, at: 0, auto: true, boxes: [] };
function cdRender() {
  buildChips('cdTh', TH_KEYS.map(function (t) { return { k: t, label: thLab(t) }; }), cd.th, function (t) { cd.th = t; cd.i = 0; cd.at = performance.now(); cd.auto = true; cdRender(); }, thCol);
  buildChips('cdWd', WORDS[cd.th].map(function (d, j) { return { k: j, label: esc(d.w) }; }), cd.i, function (j) { cdPick(j, true); }, function () { return thCol(cd.th); });
  var d = WORDS[cd.th][cd.i];
  $('cdNote').innerHTML = sayBtn(enKey(d.w)) + '<b class="en" style="color:' + thCol(cd.th) + '">' + esc(d.w) + '</b>　' + POS[d.p] + '　' + esc(d.zh) + '<br>' +
    sayBtn(enKey(d.s)) + '<span class="en">' + esc(d.s) + '</span>　<span style="color:' + C.muted + '">（' + d.y + ' 年會考）</span>';
}
function cdPick(j, say) {
  cd.i = +j; cd.at = performance.now(); cd.auto = false; cdRender();
  if (say) { var b = $('cdNote').querySelector('.say'); if (b) b.click(); }
}
function cdStep(dir) { cdPick((cd.i + dir + 8) % 8, false); }
function cdTick(now) { if (cd.auto && now - cd.at > 3200) { cd.i = (cd.i + 1) % 8; cd.at = now; cdRender(); } }
function cdClick(e) {
  var r = $('cvCard').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  cd.boxes.forEach(function (b, j) { if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) cdPick(j, true); });
}
var cq = makeQuiz({
  p: 'cdq', items: ALL, n: 10, type: 'card', pool: 'card', name: '看圖選字', title: '🖼️ 挑戰：看圖和中文，選出英文單字（每輪 10 題）',
  opts: function (d) { var o = shuffle(WORDS[d.th].filter(function (x) { return x !== d; })).slice(0, 3).map(function (x) { return x.w; }); o.push(d.w); return shuffle(o); },
  ans: function (d, o) { return o.indexOf(d.w); },
  qHtml: function (d) { return '<div style="font-size:54px;line-height:1.2">' + d.e + '</div><b>' + esc(d.zh) + '</b>（' + POS[d.p] + '）　<span style="color:' + thCol(d.th) + '">' + thLab(d.th) + '</span>'; },
  qText: function (d) { return d.e + ' ' + d.zh + '（英文？）'; },
  t: function (d) { return d.th; }, cat: function (d) { return 'cd:' + d.th; }, why: function (d) { return d.w + '＝' + d.zh + '。例句：' + d.s; }, full: function (d) { return d.s; }
});

/* ===== 8. 分頁：找出不同類 ===== */
var od = stepper(function () { return 2; }, function (s) { return s === 0 ? 1800 : 2000; });
od.render = function () {
  var el = $('odSel');
  if (!el.options.length) el.innerHTML = ODD.map(function (d, i) { return '<option value="' + i + '">' + esc(d.label) + '</option>'; }).join('');
  el.value = String(od.i);
  var d = ODD[od.i];
  $('odNote').innerHTML = d.w.map(function (w) { var D = byW(w); return sayBtn(enKey(w)) + '<span class="en">' + esc(w) + '</span> ' + esc(D.zh); }).join('　') +
    '<br>' + sayBtn(enKey(d.odd)) + '<b class="en" style="color:' + thCol(d.oth) + '">' + esc(d.odd) + '</b> ' + esc(byW(d.odd).zh) + '　→ ' + thLab(d.oth);
  $('odStepBtn').disabled = od.step >= 2;
};
var oq = makeQuiz({
  p: 'odq', items: ODD, n: 8, type: 'odd', pool: 'odd', name: '找出不同類', title: '🧺 挑戰：哪一個字和其他三個不同類？（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { return '<b>四個字裡，哪一個不屬於同一個主題？</b>'; },
  qText: function (d) { return d.label + '（不同類？）'; },
  t: function (d) { return d.th; }, cat: function (d) { return 'od:' + d.th; },
  why: function (d) { return d.w.join('、') + ' 都是「' + TH[d.th].name + '」；' + d.odd + '（' + byW(d.odd).zh + '）屬於「' + TH[d.oth].name + '」。'; }
});

/* ===== 9. 分頁：看情境猜字 ===== */
var cx = stepper(function () { return 2; }, function (s) { return s === 0 ? 1600 : 2200; });
cx.render = function () {
  var el = $('cxSel');
  if (!el.options.length) el.innerHTML = CX.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + cxPlain(d, false)) + '</option>'; }).join('');
  el.value = String(cx.i);
  var d = CX[cx.i], s = cxPlain(d, true);
  $('cxNote').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br><span style="color:' + thCol(d.th) + '">' + thLab(d.th) + '：' + esc(d.zh) + '</span>';
  $('cxStepBtn').disabled = cx.step >= 2;
};
var xq = makeQuiz({
  p: 'cxq', items: CX, n: 8, type: 'ctx', pool: 'ctx', name: '看情境猜主題', title: '🔎 挑戰：圈起來的線索字，指向哪個主題？（每輪 8 題）',
  opts: function (d) { var o = shuffle(TH_KEYS.filter(function (t) { return t !== d.th; })).slice(0, 3); o.push(d.th); return shuffle(o).map(thLab); },
  ans: function (d, o) { return o.indexOf(thLab(d.th)); },
  qHtml: function (d) { var col = thCol(d.th); return srcTag(d.src) + '<span class="en">' + esc(d.s).replace(/\[([^\]|]+)\|(k\d?)\]/g, '<b style="color:' + C.warning + ';text-decoration:underline">$1</b>').replace('[___|b]', '<b style="color:' + C.secondary + '">_____</b>') + '</span>'; },
  qText: function (d) { return cxPlain(d, false) + '（主題？）'; },
  t: function (d) { return d.th; }, cat: function (d) { return 'cx:' + d.th; }, why: function (d) { return '線索 → ' + d.zh + '，答案是 ' + d.ans + '。'; }, full: function (d) { return cxPlain(d, true); }
});

/* ===== 10. 章節介面 ===== */
function allEn() {
  var out = [];
  ALL.forEach(function (d) { out.push(d.w, d.s); });
  CX.forEach(function (d) { out.push(cxPlain(d, true)); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.v01 = {
  tabs: [{ id: 'card', label: '🗂️ 主題字卡' }, { id: 'odd', label: '🧺 找出不同類' }, { id: 'ctx', label: '🔎 看情境猜字' }],
  mindmap: {
    title: '主題單字',
    root: { t: '單字分主題記', kids: TH_KEYS.map(function (t) {
      var L = WORDS[t];
      return { t: thLab(t), c: TH[t].c, kids: [0, 1, 2, 3].map(function (j) { return { t: L[j].e + ' ' + L[j].w + '：' + L[j].zh, en: L[j].s }; }) };
    }).concat([{ t: '🧭 背單字的方法', kids: [{ t: '圖像＋發音＋會考例句一起記' }, { t: '同主題放在一起' }, { t: '考試時：線索字指向哪個主題' }, { t: '隔天再考自己一次' }] }]) }
  },
  topicTitle: '各主題正確率',
  topics: TOPICS,
  topicKeys: TH_KEYS,
  bank: { mc: MC, fill: [], clozes: [] },
  stat2: {
    title: '🖼️ 看圖選字：各主題正確率',
    groups: TH_KEYS.map(function (t) { return { label: TH[t].em + ' ' + TH[t].name.slice(0, 2), cats: ['cd:' + t], color: function () { return thCol(t); } }; })
  },
  recTypes: { card: { label: '🖼️ 看圖選字', c: '--teal' }, odd: { label: '🧺 找出不同類', c: '--warning' }, ctx: { label: '🔎 看情境猜主題', c: '--purple' } },
  pools: [{ id: 'card', label: '看圖選字錯題', cls: 'green' }, { id: 'odd', label: '不同類錯題', cls: 'purple' }, { id: 'ctx', label: '情境錯題', cls: 'blue' }],
  demoTitle: '🧭 解題示範：圈線索 → 想主題 → 選字',
  demoHint: '💡 會考字彙題的線索字，常常和答案屬於同一個主題：看到 cars and buses 想到「交通」，看到 temple、sick 想到「祈禱」。先圈線索，再在那個主題裡找答案。',
  prTips: '<b class="ttl">📌 會考字彙題常考的主題</b>' +
    '<div>① <span class="hl">身體與健康：neck、sore、weak、gloves</span>（108、109、113、115 年會考）。</div>' +
    '<div>② <span class="hlt">交通與城市：traffic、full（公車滿了）、convenient</span>（107、112、114 年會考）。</div>' +
    '<div>③ <span class="hlg">個性與心情：popular、shy、kind、fool</span>（105、111、114 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () { TH_KEYS.forEach(function (t) { TOPICS[t].color = thCol(t); }); },
  mount: function () {
    var cv = $('cvCard');
    if (!cv.__v1) { cv.__v1 = true; cv.addEventListener('click', cdClick); }
    cd.at = performance.now(); cdRender(); cq.start();
    od.render(); oq.start();
    cx.render(); xq.start();
  },
  onTab: function (id, now) {
    if (id === 'card') { cd.at = now; cd.auto = true; cdRender(); }
    if (id === 'odd') od.reset(now);
    if (id === 'ctx') cx.reset(now);
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'card') { cdTick(now); c = fitCanvas('cvCard'); if (c) drawCards(c.ctx, c.w, c.h, cd.th, cd.i, cd.at, now, cd.boxes); }
    else if (tab === 'odd') { od.tick(now); c = fitCanvas('cvOdd'); if (c) drawOdd(c.ctx, c.w, c.h, ODD[od.i], od.step, od.stepAt, now); }
    else if (tab === 'ctx') { cx.tick(now); c = fitCanvas('cvCtx'); if (c) drawCtx(c.ctx, c.w, c.h, CX[cx.i], cx.step, cx.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'odd') { goTab('odd'); oq.start(items); scrollToId('odqCard'); }
    else if (pool === 'ctx') { goTab('ctx'); xq.start(items); scrollToId('cxqCard'); }
    else { goTab('card'); cq.start(items); scrollToId('cdqCard'); }
  }
};
return {
  cdStep: cdStep, cdPick: cdPick, odPick: od.pick, odStep: od.next, odReplay: od.replay, cxPick: cx.pick, cxStep: cx.next, cxReplay: cx.replay,
  _: { TH: TH, TH_KEYS: TH_KEYS, WORDS: WORDS, ALL: ALL, ODD: ODD, CX: CX, MC: MC, PANELS: PANELS, cd: cd, od: od, cx: cx, cq: cq, oq: oq, xq: xq,
    byW: byW, cxPlain: cxPlain, drawCards: drawCards, drawOdd: drawOdd, drawCtx: drawCtx, allEn: allEn }
};
})();
