var G08 = (function () {
/* ===== 1. 接 to V 還是 V-ing：k = tov 只接 to V、ving 只接 V-ing、both 都可以、diff 意思不同 ===== */
var VB_K = {
  tov: { lab: '只接 to V', c: 'secondary', e: '➡️' },
  ving: { lab: '只接 V-ing', c: 'warning', e: '🔁' },
  both: { lab: '都可以・意思一樣', c: 'teal', e: '🤝' },
  diff: { lab: '都可以・意思不同', c: 'purple', e: '⚖️' }
};
var VB_KEYS = ['tov', 'ving', 'both', 'diff'];
var VB = [
  { v: 'want', k: 'tov', zh: '想要', s: 'I want ___ (go) home now.', a: 'to go' },
  { v: 'hope', k: 'tov', zh: '希望', s: 'We hope ___ (see) you again soon.', a: 'to see' },
  { v: 'decide', k: 'tov', zh: '決定', s: 'Wang Xin decided ___ (write) a song at once.', a: 'to write' },
  { v: 'plan', k: 'tov', zh: '計畫', s: 'Josh has planned ___ (make) a trip to New York.', a: 'to make' },
  { v: 'agree', k: 'tov', zh: '同意', s: 'Dad agreed ___ (buy) me a new bike.', a: 'to buy' },
  { v: 'learn', k: 'tov', zh: '學習', s: 'My little sister is learning ___ (swim).', a: 'to swim' },
  { v: 'would like', k: 'tov', zh: '想要（客氣）', s: 'Would you like ___ (join) us for dinner?', a: 'to join' },
  { v: 'enjoy', k: 'ving', zh: '喜歡、享受', s: 'Dennis enjoys ___ (sing) in public.', a: 'singing' },
  { v: 'finish', k: 'ving', zh: '完成', s: 'Have you finished ___ (do) your homework?', a: 'doing' },
  { v: 'mind', k: 'ving', zh: '介意', s: 'Would you mind ___ (open) the window?', a: 'opening' },
  { v: 'practice', k: 'ving', zh: '練習', s: 'I practice ___ (play) the piano every day.', a: 'playing' },
  { v: 'keep', k: 'ving', zh: '一直、持續', s: 'Tom kept ___ (talk) in class.', a: 'talking' },
  { v: 'avoid', k: 'ving', zh: '避免', s: 'You should avoid ___ (eat) too much sugar.', a: 'eating' },
  { v: 'give up', k: 'ving', zh: '放棄', s: 'He gave up ___ (smoke) last year.', a: 'smoking' },
  { v: 'like', k: 'both', zh: '喜歡', s: 'I like ___ (read) comic books.', a: 'reading', a2: 'to read' },
  { v: 'start', k: 'both', zh: '開始', s: 'It started ___ (rain) at noon.', a: 'raining', a2: 'to rain' },
  { v: 'stop', k: 'diff', zh: '停止', df: 'stop' },
  { v: 'remember', k: 'diff', zh: '記得', df: 'remember' },
  { v: 'forget', k: 'diff', zh: '忘記', df: 'forget' },
  { v: 'try', k: 'diff', zh: '嘗試', df: 'try' }
];
/* 意思不同：時間軸上的事件 ev [起, 迄, 文字, emoji, 虛線(還沒做)]、標記 mk [位置, 文字]、箭頭 ar [從, 到] */
var DF = {
  stop: {
    to: { s: 'Tom stopped to drink some water.', a: 'to drink', zh: '停下手邊的事，去喝水。', r: 'stop to V：停下來，去做另一件事', ev: [[0.04, 0.42, 'reading', '📖'], [0.56, 0.94, 'drink water', '🥤']], mk: [[0.49, 'stopped']] },
    ing: { s: 'Tom stopped drinking cola.', a: 'drinking', zh: '不再喝可樂了。', r: 'stop V-ing：停止做這件事', ev: [[0.04, 0.46, 'drinking cola', '🥤']], mk: [[0.52, 'stopped']], x: 0.74 }
  },
  remember: {
    to: { s: 'Remember to turn off the lights.', a: 'to turn', zh: '記得要去關燈（還沒做）。', r: 'remember to V：記得要去做（還沒做）', ev: [[0.5, 0.94, 'turn off the lights', '💡', true]], mk: [[0.3, '現在 remember']], ar: [0.3, 0.5] },
    ing: { s: 'I remember turning off the lights.', a: 'turning', zh: '我記得關過燈了（已經做了）。', r: 'remember V-ing：記得做過（已經做了）', ev: [[0.04, 0.46, 'turned off the lights', '💡']], mk: [[0.7, '現在 remember']], ar: [0.7, 0.46] }
  },
  forget: {
    to: { s: 'Don’t forget to bring your umbrella.', a: 'to bring', zh: '別忘了要帶傘（還沒做）。', r: 'forget to V：忘了要去做（沒做到）', ev: [[0.5, 0.94, 'bring an umbrella', '☂️', true]], mk: [[0.3, '現在 forget']], ar: [0.3, 0.5] },
    ing: { s: 'I will never forget meeting you.', a: 'meeting', zh: '我永遠忘不了遇見你（已經發生）。', r: 'forget V-ing：忘了做過（已經做了）', ev: [[0.04, 0.46, 'met you', '🤝']], mk: [[0.7, '現在 forget']], ar: [0.7, 0.46] }
  },
  try: {
    to: { s: 'Try to right the boat.', a: 'to right', zh: '努力把船扶正（想辦法做到）。', r: 'try to V：努力去做到', ev: [[0.04, 0.7, 'trying hard', '💪'], [0.78, 0.96, 'right the boat', '⛵', true]], mk: [] },
    ing: { s: 'Try drinking some warm milk.', a: 'drinking', zh: '試試看喝點熱牛奶（用這個方法看看）。', r: 'try V-ing：試試看用這個方法', ev: [[0.1, 0.52, 'drink warm milk', '🥛']], mk: [], q: 0.76 }
  }
};
var DF_KEYS = ['stop', 'remember', 'forget', 'try'];
function vbFull(d) {
  if (d.df) return [DF[d.df].to.s, DF[d.df].ing.s];
  var s = d.s.replace(/___ \([^)]+\)/, d.a);
  return d.a2 ? [s, d.s.replace(/___ \([^)]+\)/, d.a2)] : [s];
}
function bigCard(ctx, text, cx, cy, fs, col, filled, maxW) {
  fs = fitFont(ctx, text, fs, maxW - fs, true, true);
  var w = ctx.measureText(text).width + fs, h = fs * 1.7;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, fs * 0.4); ctx.fillStyle = filled ? col : '#fff'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = filled ? '#fff' : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + 1);
}
function sortBins(w, h) {
  var nar = w < 560, cols = nar ? 2 : 4, bw = (w * 0.94 - (cols - 1) * w * 0.02) / cols, bh = nar ? h * 0.14 : h * 0.2, y0 = nar ? h * 0.42 : h * 0.44;
  return VB_KEYS.map(function (q, i) { var c = i % cols, r = Math.floor(i / cols); return { x: w * 0.03 + c * (bw + w * 0.02), y: y0 + r * (bh + h * 0.02), w: bw, h: bh }; });
}
function drawSort(ctx, w, h, d, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, K = VB_K[d.k], col = C[K.c], B = sortBins(w, h), nar = w < 560;
  var ttl = shown ? d.v + '：' + K.lab : '這個動詞後面接 to V 還是 V-ing？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  VB_KEYS.forEach(function (q, i) {
    var b = B[i], on = shown && q === d.k, c2 = C[VB_K[q].c];
    rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fillStyle = on ? hexA(c2, 0.18) : '#fff'; ctx.fill();
    ctx.setLineDash(on ? [] : [6, 5]); ctx.strokeStyle = on ? c2 : hexA(c2, 0.6); ctx.lineWidth = on ? 3 : 1.5; ctx.stroke(); ctx.setLineDash([]);
    var lab = VB_K[q].e + ' ' + VB_K[q].lab;
    fitFont(ctx, lab, 15 * k + 4, b.w * 0.92, true); ctx.fillStyle = c2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(lab, b.x + b.w / 2, b.y + b.h * (nar ? 0.3 : 0.24));
  });
  var u = shown ? easeOut(clamp((t - 0.15) / 0.7, 0, 1)) : 0, bi = VB_KEYS.indexOf(d.k), tb = B[bi];
  var cx = lerp(w / 2, tb.x + tb.w / 2, u), cy = lerp(h * 0.24, tb.y + tb.h * (nar ? 0.68 : 0.64), u), fs = lerp(34 * k + 8, 20 * k + 6, u);
  if (!shown) { ctx.font = font(15 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(d.zh, w / 2, h * 0.34); }
  bigCard(ctx, d.v, cx, cy, fs, shown ? col : C.secondary, shown && u > 0.9, shown ? tb.w * 0.95 : w * 0.7);
  if (!shown) {
    var hs = '想一想：後面接的動作，要用 to V 還是 V-ing？';
    fitFont(ctx, hs, 15 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(hs, w / 2, h * 0.9); return;
  }
  var v = clamp((t - 0.9) / 0.4, 0, 1);
  if (v <= 0) return;
  ctx.save(); ctx.globalAlpha = v;
  var S = vbFull(d), y0 = h * 0.8;
  S.forEach(function (s, i) {
    fitFont(ctx, s, 18 * k + 4, w * 0.94, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(s, w / 2, y0 + i * (22 * k + 10) - (S.length - 1) * (11 * k + 5));
  });
  if (d.df) { fitFont(ctx, DF[d.df].to.r + '；' + DF[d.df].ing.r.replace(/^.*?：/, 'V-ing：'), 14 * k + 3, w * 0.94, false); ctx.fillStyle = col; ctx.fillText(DF[d.df].to.r + '；' + DF[d.df].ing.r.replace(/^.*?：/, 'V-ing：'), w / 2, h * 0.95); }
  else if (d.a2) { ctx.font = font(14 * k + 3, false); ctx.fillStyle = col; ctx.fillText('兩種說法意思一樣', w / 2, h * 0.95); }
  ctx.restore();
}
function drawDiff(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, D = DF[st.k][st.f], col = st.f === 'to' ? C.secondary : C.warning;
  fitFont(ctx, D.r, 21 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(D.r, w / 2, h * 0.08);
  var x0 = w * 0.05, x1 = w * 0.95, ay = h * 0.4, g = clamp(t / 1.6, 0, 1), X = function (p) { return lerp(x0, x1, p); };
  ctx.strokeStyle = C.border; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, ay); ctx.lineTo(x1, ay); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x1 + 8, ay); ctx.lineTo(x1 - 4, ay - 7); ctx.lineTo(x1 - 4, ay + 7); ctx.closePath(); ctx.fillStyle = C.border; ctx.fill();
  ctx.font = font(12 * k + 3, false); ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.fillText('時間 →', x1, ay + 20 * k + 10);
  var bh = 26 * k + 12;
  D.ev.forEach(function (e, i) {
    var a = clamp((g - e[0]) / Math.max(0.05, e[1] - e[0]), 0, 1); if (a <= 0) return;
    var ex = X(e[0]), ew = (X(e[1]) - ex) * a, main = st.f === 'ing' ? i === 0 : i === D.ev.length - 1, c2 = main ? col : C.muted;
    ctx.save(); rr(ctx, ex, ay - bh - 10, ew, bh, 10); ctx.fillStyle = e[4] ? '#fff' : hexA(c2, 0.2); ctx.fill();
    if (e[4]) ctx.setLineDash([7, 5]); ctx.strokeStyle = c2; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]);
    if (a > 0.6) {
      ctx.globalAlpha = (a - 0.6) / 0.4; var lab = e[3] + ' ' + e[2];
      fitFont(ctx, lab, 15 * k + 4, X(e[1]) - ex - 8, true, true); ctx.fillStyle = main ? C.text : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(lab, ex + (X(e[1]) - ex) / 2, ay - bh / 2 - 10);
      if (e[4]) { ctx.font = font(12 * k + 3, true); ctx.fillStyle = col; ctx.fillText('還沒做', ex + (X(e[1]) - ex) / 2, ay - bh - 22 * k - 4); }
    }
    ctx.restore();
  });
  D.mk.forEach(function (m) {
    if (g < m[0]) return;
    var mx = X(m[0]); ctx.strokeStyle = C.primary; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(mx, ay - bh - 20 * k - 8); ctx.lineTo(mx, ay + 10); ctx.stroke();
    pill(ctx, m[1], mx, ay - bh - 34 * k - 10, C.primary, 14 * k + 4, 6, w - 6);
  });
  if (D.ar && g > Math.max(D.ar[0], D.ar[1])) drawArc(ctx, X(D.ar[0]), X(D.ar[1]), ay + 8, ay + 70 * k + 30, clamp((g - 0.85) / 0.15, 0, 1), C.primary, true, 2.5);
  if (D.x && g > D.x) drawEmoji(ctx, '🚫', X(D.x), ay - bh / 2 - 10, 26 * k + 10, 1);
  if (D.q && g > D.q) { ctx.font = font(15 * k + 4, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText('有沒有用？試試看 ❓', X(D.q + 0.1), ay - bh / 2 - 10); }
  var v = clamp((t - 1.6) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    var i = D.s.indexOf(D.a), parts = [[D.s.slice(0, i), C.text], [D.a, col], [D.s.slice(i + D.a.length), C.text]];
    drawParts(ctx, parts, w / 2, h * 0.76, 22 * k + 5, w * 0.94, true, true);
    ctx.font = font(16 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(D.zh, w / 2, h * 0.88);
    ctx.restore();
  }
}

/* ===== 2. 受詞後面接什麼：g = base 原形、help、sense 感官、tov ===== */
var OB_G = {
  base: { lab: '原形', c: 'teal', rule: 'make／let／have + 人 + 原形（不加 to）' },
  help: { lab: '原形／to V', c: 'success', rule: 'help + 人 + 原形或 to V（to 可以省略）' },
  sense: { lab: '原形／V-ing', c: 'warning', rule: '感官動詞 + 人 + 原形（看到全程）／V-ing（看到正在進行）' },
  tov: { lab: 'to V', c: 'secondary', rule: 'ask／tell／want／encourage + 人 + to V' }
};
var OB = [
  { v: 'make', g: 'base', s: 'The funny story [made|v] [us|o] [___|x].', act: 'laugh', zh: '這個好笑的故事讓我們笑了。' },
  { v: 'let', g: 'base', s: 'Don’t [let|v] [kids|o] [___|x] bicycles on this street.', act: 'ride', zh: '別讓孩子在這條街上騎腳踏車。' },
  { v: 'have', g: 'base', s: 'Nancy always [has|v] [her brother|o] [___|x] it for her.', act: 'do', zh: 'Nancy 總是叫弟弟幫她做。' },
  { v: 'help', g: 'help', s: 'It can [help|v] [us|o] [___|x] better.', act: 'sleep', zh: '這能幫助我們睡得更好。' },
  { v: 'see', g: 'sense', s: 'I [saw|v] [a woman|o] [___|x] his car.', act: 'get in', ing: 'getting in', zh: '我看到一個女人上了他的車。' },
  { v: 'hear', g: 'sense', s: 'I can [hear|v] [someone|o] [___|x] in the next room.', act: 'sing', ing: 'singing', zh: '我聽到有人在隔壁房間唱歌。' },
  { v: 'watch', g: 'sense', s: 'People [watched|v] [Ms. Smith|o] [___|x] at the party.', act: 'dance', ing: 'dancing', zh: '大家看著 Smith 女士在派對上跳舞。' },
  { v: 'ask', g: 'tov', s: 'Please [ask|v] [Sarah|o] [___|x] a jacket.', act: 'put on', zh: '請叫 Sarah 穿上外套。' },
  { v: 'tell', g: 'tov', s: 'My mom often [tells|v] [me|o] [___|x] to bed early.', act: 'go', zh: '媽媽常叫我早點睡。' },
  { v: 'want', g: 'tov', s: 'Dad [wants|v] [me|o] [___|x] the dishes.', act: 'wash', zh: '爸爸要我洗碗。' },
  { v: 'encourage', g: 'tov', s: 'My parents [encourage|v] [me|o] [___|x] more books.', act: 'read', zh: '爸媽鼓勵我多讀書。' }
];
function obForm(d, ing) { return d.g === 'tov' ? 'to ' + d.act : d.g === 'sense' && ing ? d.ing : d.act; }
function obSrc(d, ing) { return d.s.replace('___', obForm(d, ing)); }
function obFull(d, ing) { return markPlain(obSrc(d, ing)); }
function obToks(d, ing) {
  var G = OB_G[d.g];
  return markToks(obSrc(d, ing), { v: { c: C[G.c], f: true, lb: d.v }, o: { c: C.secondary, lb: '人（受詞）' }, x: { c: C[G.c], f: true, lb: d.g === 'sense' ? (ing ? 'V-ing：正在進行' : '原形：看到全程') : G.lab } });
}
function drawObj(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, d = OB[st.i], G = OB_G[d.g], col = C[G.c];
  var ttl = d.v + ' + 人 + ' + (d.g === 'sense' ? (st.ing ? 'V-ing' : '原形') : G.lab);
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var toks = obToks(d, st.ing), prev = st.prev != null ? obToks(OB[st.prev], st.prevIng) : null;
  if (prev && st.prev !== st.i) prev = null;
  var f = cardFitBox(ctx, [toks], 28 * k + 6, w * 0.92, h * (w < 560 ? 0.46 : 0.4), 3.2, w < 560 ? 4 : 2), lh = f * 3.2, cy = h * 0.46;
  drawMorph(ctx, prev, toks, prev ? clamp(t / 0.8, 0, 1) : 1, w / 2, cy, f, w * 0.92, lh);
  var P = cardLayout(ctx, toks, w / 2, cy, f, w * 0.92, lh);
  linkArrow(ctx, P.v, P.x, f, clamp((t - 0.6) / 0.6, 0, 1), col);
  var v = clamp((t - 1.2) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    ctx.font = font(16 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(d.zh, w / 2, h * 0.8);
    pill(ctx, G.rule, w / 2, h * 0.91, col, 15 * k + 4, 8, w - 8); ctx.restore();
  }
}
var OQ = [
  { s: 'The funny story made all of us ___.', o: ['laugh', 'to laugh', 'laughed', 'laughs'], a: 0, g: 'base', why: 'make + 人 + 原形：讓我們笑 → laugh' },
  { s: 'Don’t let him ___ out alone at night.', o: ['go', 'to go', 'going', 'goes'], a: 0, g: 'base', why: 'let + 人 + 原形 → go，不加 to' },
  { s: 'Mom had me ___ my room before dinner.', o: ['clean', 'to clean', 'cleaned', 'cleans'], a: 0, g: 'base', why: 'have + 人 + 原形：叫某人去做' },
  { s: 'The doctor made him ___ in bed for a week.', o: ['stay', 'to stay', 'staying', 'stayed'], a: 0, g: 'base', why: 'make + 人 + 原形：讓他躺在床上' },
  { s: 'The teacher asked us ___ the text aloud.', o: ['read', 'to read', 'reading', 'reads'], a: 1, g: 'tov', why: 'ask + 人 + to V：要求某人去做' },
  { s: 'My mum often tells me ___ to bed early.', o: ['go', 'to go', 'going', 'goes'], a: 1, g: 'tov', why: 'tell + 人 + to V：叫某人去做' },
  { s: 'My parents encourage me ___ more books.', o: ['read', 'to read', 'reading', 'reads'], a: 1, g: 'tov', why: 'encourage + 人 + to V：鼓勵某人去做' },
  { s: 'I want you ___ me the truth.', o: ['tell', 'to tell', 'telling', 'told'], a: 1, g: 'tov', why: 'want + 人 + to V：要某人去做' },
  { s: 'Listen! I can hear someone ___ in the next room.', o: ['to sing', 'singing', 'sang', 'sings'], a: 1, g: 'sense', why: 'Listen! 表示正在進行 → hear + 人 + V-ing' },
  { s: 'I saw a large herd of elephants ___ a river.', o: ['to cross', 'crossing', 'crossed', 'crosses'], a: 1, g: 'sense', why: '看到大象「正在」過河 → see + 受詞 + V-ing（不接 to V）' },
  { s: 'I watched the sky ___ from black to deep blue.', o: ['change', 'to change', 'changed', 'changes'], a: 0, g: 'sense', why: '看到天空變色的全過程 → watch + 受詞 + 原形' },
  { s: 'Can you help me ___ this heavy box?', o: ['carry', 'carrying', 'carried', 'carries'], a: 0, g: 'help', why: 'help + 人 + (to) 原形 → carry' }
];

/* ===== 3. 助動詞：sc = duty 義務（左禁止 → 右必須）、guess 推測（左不可能 → 右一定是）、other ===== */
var MD = [
  { k: 'must', sc: 'duty', p: 100, lab: 'must', zh: '必須（自己覺得一定要）', s: 'I [must|m] [finish|v] my homework tonight.', szh: '我今晚一定要寫完作業。' },
  { k: 'haveto', sc: 'duty', p: 92, lab: 'have to', zh: '不得不（規定、情況所逼）', s: 'I did not do my homework, so I [had to|m] [stay|v] after school.', szh: '我沒寫作業，所以不得不留下來。' },
  { k: 'better', sc: 'duty', p: 80, lab: 'had better', zh: '最好（不然會有麻煩）', s: 'You [had better not|m] [go|v] out tonight.', szh: '你今晚最好不要出門。' },
  { k: 'should', sc: 'duty', p: 66, lab: 'should', zh: '應該（給建議）', s: 'You [should|m] [drink|v] more water.', szh: '你應該多喝水。' },
  { k: 'needn', sc: 'duty', p: 36, lab: 'needn’t', zh: '不必（做不做都可以）', s: 'You [needn’t|m] [come|v] tomorrow.', szh: '你明天不必來。' },
  { k: 'mustn', sc: 'duty', p: 0, lab: 'mustn’t', zh: '禁止、絕對不可以', s: 'You [mustn’t|m] [smoke|v] here.', szh: '你不可以在這裡抽菸。' },
  { k: 'mustbe', sc: 'guess', p: 100, lab: 'must be', zh: '一定是（很有把握）', s: 'It [must|m] [be|v] Lily’s bag. Her name is on it.', szh: '那一定是 Lily 的包包，上面有她的名字。' },
  { k: 'maybe', sc: 'guess', p: 50, lab: 'may／might be', zh: '可能是（沒把握）', s: 'He [may|m] [be|v] at the library.', szh: '他可能在圖書館。' },
  { k: 'cantbe', sc: 'guess', p: 0, lab: 'can’t be', zh: '不可能是', s: 'It [can’t|m] [be|v] Tom. He is in Japan now.', szh: '那不可能是 Tom，他現在在日本。' },
  { k: 'can', sc: 'other', lab: 'can／could', zh: '能力、許可；could 比較客氣', s: '[Could|m] you [tell|v] me the way to the station?', szh: '可以告訴我去車站的路嗎？' },
  { k: 'used', sc: 'other', lab: 'used to', zh: '以前常常（現在不是了）', s: 'In my school days, I [used to|m] [listen|v] to English radio programs.', szh: '我求學時，以前常常聽英語廣播節目。' }
];
var MD_SC = { duty: { t: '義務：一定不能做 ← → 一定要做', l: ['禁止', '必須'], c: 'primary' }, guess: { t: '推測：有多確定？', l: ['不可能', '一定是'], c: 'purple' } };
function mdPlain(d) { return markPlain(d.s); }
function drawModal(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, d = MD.filter(function (q) { return q.k === st.k; })[0], S = MD_SC[d.sc];
  var ttl = d.lab + '：' + d.zh;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var col = S ? C[S.c] : C.teal, cy = h * 0.6;
  if (S) {
    var x0 = w * 0.1, x1 = w * 0.9, gy = h * 0.3, bh = 8 * k + 6, g = easeOut(clamp(t / 0.7, 0, 1)), X = function (p) { return x0 + (x1 - x0) * p / 100; };
    rr(ctx, x0, gy - bh / 2, x1 - x0, bh, bh / 2); ctx.fillStyle = hexA(col, 0.12); ctx.fill();
    var px = X(d.p * g); if (px - x0 > 1) { rr(ctx, x0, gy - bh / 2, px - x0, bh, bh / 2); ctx.fillStyle = col; ctx.fill(); }
    ctx.font = font(13 * k + 3, true); ctx.fillStyle = C.muted; ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillText(S.l[0], x0 - 4, gy + 22 * k + 10); ctx.textAlign = 'right'; ctx.fillText(S.l[1], x1 + 4, gy + 22 * k + 10);
    MD.filter(function (q) { return q.sc === d.sc; }).forEach(function (q, i) {
      var x = X(q.p), on = q.k === d.k, up = i % 2 === 0;
      ctx.beginPath(); ctx.arc(x, gy, bh * (on ? 0.95 : 0.6), 0, Math.PI * 2); ctx.fillStyle = on ? col : '#fff'; ctx.fill(); ctx.strokeStyle = on ? col : C.muted; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = font((on ? 16 : 13) * k + 4, on, true); ctx.fillStyle = on ? col : C.muted; ctx.textAlign = 'center';
      ctx.fillText(q.lab, clamp(x, w * 0.1, w * 0.9), gy - (up ? 1 : 2.1) * (15 * k + 8));
    });
  } else cy = h * 0.42;
  var toks = markToks(d.s, { m: { c: col, f: true, lb: '助動詞' }, v: { c: C.teal, lb: '原形' } });
  var f = cardFitBox(ctx, [toks], 26 * k + 6, w * 0.92, h * 0.34, 3.0, w < 560 ? 4 : 2), lh = f * 3.0;
  drawMorph(ctx, null, toks, clamp((t - 0.4) / 0.6, 0, 1), w / 2, cy, f, w * 0.92, lh);
  var v = clamp((t - 1.1) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    ctx.font = font(15 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(d.szh, w / 2, h * (S ? 0.82 : 0.66));
    pill(ctx, '助動詞後面一律接原形：不加 to、不加 -s、不用 V-ing', w / 2, h * (S ? 0.92 : 0.8), col, 14 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var MQ = [
  { s: '—Must I clean the room now, Mum? —No, you ___. You can do it after lunch.', o: ['mustn’t', 'can’t', 'shouldn’t', 'needn’t'], a: 3, k: 'needn', why: 'Must I …? 的否定回答用 needn’t（不必）；mustn’t 是「禁止」' },
  { s: '—Must I finish it today? —Yes, you ___.', o: ['must', 'need', 'can', 'may'], a: 0, k: 'must', why: 'Must I …? 的肯定回答是 Yes, you must.' },
  { s: 'You ___ smoke here. It’s a hospital.', o: ['mustn’t', 'needn’t', 'don’t have to', 'may'], a: 0, k: 'mustn', why: '醫院裡「禁止」抽菸 → mustn’t' },
  { s: 'You ___ bring your lunch. We will have a party at noon.', o: ['mustn’t', 'don’t have to', 'can’t', 'must'], a: 1, k: 'needn', why: '中午有派對，「不必」帶午餐 → don’t have to' },
  { s: '—Whose bag is this? —It ___ be Lily’s. Her name is on it.', o: ['can’t', 'must', 'needn’t', 'mustn’t'], a: 1, k: 'mustbe', why: '有名字為證，很有把握的推測 → must be' },
  { s: 'That ___ be Tom. He is in Japan now.', o: ['must', 'can’t', 'may', 'should'], a: 1, k: 'cantbe', why: 'Tom 在日本，「不可能」是他 → can’t be；否定的推測不用 mustn’t' },
  { s: 'Take an umbrella. It ___ rain this afternoon.', o: ['may', 'must', 'can’t', 'needn’t'], a: 0, k: 'maybe', why: '沒把握的推測「可能」→ may' },
  { s: 'He can ___ very fast.', o: ['swim', 'swims', 'to swim', 'swimming'], a: 0, k: 'can', why: '助動詞後面接原形 → can swim' },
  { s: 'You had better ___ out tonight. It’s raining hard.', o: ['not go', 'don’t go', 'not to go', 'not going'], a: 0, k: 'better', why: 'had better not + 原形 → had better not go' },
  { s: 'I ___ live in Tainan, but now I live in Taipei.', o: ['used to', 'use to', 'am used to', 'was used to'], a: 0, k: 'used', why: 'used to + 原形：以前常常（現在不是了）' },
  { s: 'You look tired. You ___ go to bed early.', o: ['should', 'mustn’t', 'needn’t', 'can’t'], a: 0, k: 'should', why: '給對方建議 → should' },
  { s: '—Could I use your pen? —Sure, you ___.', o: ['can', 'could', 'must', 'need'], a: 0, k: 'can', why: 'Could I …? 是客氣的問法，回答用 can' }
];

/* ===== 4. 題庫 ===== */
var TOPICS = {
  verb: { name: '一句只有一個主要動詞' }, tov: { name: '動詞 + to V' }, ving: { name: '動詞 + V-ing' }, diff: { name: 'stop／remember／try' },
  prep: { name: '介系詞 + V-ing' }, struct: { name: 'to V 常見句型' }, ask: { name: 'ask／tell + 人 + to V' },
  make: { name: 'make／let／have + 原形' }, sense: { name: '感官動詞' }, modal: { name: '助動詞' }
};
var TOPIC_KEYS = ['verb', 'tov', 'ving', 'diff', 'prep', 'struct', 'ask', 'make', 'sense', 'modal'];
var MC = [
  { src: '111 年會考', q: 'Although it took me lots of time ___ a big meal for ten people, I was happy that everyone enjoyed it.', o: ['prepare', 'to prepare', 'preparing', 'prepared'], a: 1, t: 'struct', why: 'It takes + 人 + 時間 + to V：花某人多少時間「去做」某事，用不定詞 to prepare。' },
  { src: '107 年會考', q: 'It took the police lots of time ___ who entered Liu’s house and killed her one year ago.', o: ['and found out', 'find out', 'finding out', 'to find out'], a: 3, t: 'struct', why: 'It took + 人 + 時間 + to V：花了警方很多時間「去查出」凶手，用 to find out。' },
  { src: '109 年會考', q: 'Josh has planned to make a trip to New York and ___ some of his friends there.', o: ['visit', 'visits', 'visiting', 'visited'], a: 0, t: 'tov', why: 'plan to V；and 連接兩個不定詞 to make … and (to) visit，第二個 to 省略，用原形 visit。' },
  { src: '114 年會考', q: 'Cindy enjoys ___ her dad read stories to her before bed.', o: ['to listen to', 'listening to', 'listen to', 'listens to'], a: 1, t: 'ving', why: 'enjoy 後面接 V-ing → listening to；listen to + 人 + 原形（read）是感官動詞的用法。' },
  { src: '110 年會考補考', q: 'When Cindy ___ cleaning her room, she looked around and felt proud of herself.', o: ['finished', 'liked', 'minded', 'missed'], a: 0, t: 'ving', why: 'finish + V-ing：打掃「完」房間後環顧四周、覺得驕傲；這題四個動詞都能接 V-ing，要看意思選 finished。' },
  { src: '105 年會考', q: 'My cat got excited when it saw the boy ___ the birds.', o: ['catches', 'catching', 'to catch', 'caught'], a: 1, t: 'sense', why: 'see + 受詞 + V-ing：看到男孩「正在」抓鳥；感官動詞後面不接 to V。' },
  { src: '112 年會考', q: 'People got very excited when they watched Ms. Smith ___ at the party.', o: ['danced', 'dancing', 'has danced', 'to dance'], a: 1, t: 'sense', why: 'watch + 受詞 + V-ing（或原形）：看著 Smith 女士「正在」跳舞；選項裡只有 dancing 可以。' },
  { src: '111 年會考', q: 'David looked out of the balcony window and saw a woman get in his car ___ away.', o: ['drive', 'drove', 'and drive', 'and drove'], a: 2, t: 'sense', why: 'see + 受詞 + 原形：看到她 get in（上車）and drive away（開走），兩個原形用 and 連接。' },
  { src: '109 年會考補考', q: 'Nancy does not like to spend time taking out the garbage. She always has her brother ___ it for her.', o: ['do', 'does', 'did', 'done'], a: 0, t: 'make', why: 'have + 人 + 原形：叫某人去做 → do。' },
  { src: '111 年會考補考', q: 'Don’t let kids ___ bicycles on this busy street; it’s very dangerous.', o: ['ride', 'to ride', 'riding', 'are riding'], a: 0, t: 'make', why: 'let + 人 + 原形：讓孩子騎腳踏車 → ride，不加 to。' },
  { src: '110 年會考補考', q: 'The little boy often asks his father ___ candies and cookies for him.', o: ['buy', 'buys', 'buying', 'to buy'], a: 3, t: 'ask', why: 'ask + 人 + to V：要求某人去做 → to buy。' },
  { src: '112 年會考（大陸考場）', q: 'It is very cold outside. Please ask Sarah ___ a jacket before she goes out.', o: ['put on', 'putting on', 'puts on', 'to put on'], a: 3, t: 'ask', why: 'ask + 人 + to V：請 Sarah 穿上外套 → to put on。' },
  { src: '106 年會考', q: 'All the excuses Nick made ___ a lot about how much he hates to do the job.', o: ['say', 'saying', 'which say', 'to say'], a: 0, t: 'verb', why: '主詞是 All the excuses（Nick made 是修飾它的子句），句子還缺主要動詞 → say；saying、to say 都不能當主要動詞。' },
  { src: '112 年會考', q: 'The new medicine that just came out on the market ___ thousands of lives.', o: ['and saved', 'has saved', 'saving', 'to save'], a: 1, t: 'verb', why: 'that just came out … 是修飾主詞的子句，句子缺主要動詞 → has saved；to save、saving 不能當主要動詞。' },
  { src: '108 年會考', q: 'Playing games on the cellphone ___ popular with high school students.', o: ['is', 'are', 'being', 'to be'], a: 0, t: 'verb', why: '動名詞片語 Playing games … 當主詞，視為一件事 → 單數 is。' },
  { src: '109 年會考補考', q: 'Can anyone who knows the answer ___ it out loud?', o: ['say', 'says', 'saying', 'to say'], a: 0, t: 'modal', why: '助動詞 Can 後面接原形 → say（who knows the answer 是修飾 anyone 的子句）。' },
  { src: '111 年會考', q: 'I did not do my homework, so my teacher said I ___ stay after school to finish it.', o: ['failed to', 'had to', 'hoped to', 'used to'], a: 1, t: 'modal', why: '沒寫作業，所以「必須」留下來寫完 → have to 的過去式 had to。' },
  { src: '108 年會考', q: 'In my school days, I ___ to English radio programs every day. That was how I learned English at that time.', o: ['listen', 'have listened', 'used to listen', 'was listening'], a: 2, t: 'modal', why: 'used to + 原形：過去常常做（現在不做了）；In my school days 是過去的習慣。' },
  { src: '自編', q: 'On my way home, I stopped ___ some bread for breakfast.', o: ['buy', 'to buy', 'buying', 'bought'], a: 1, t: 'diff', why: '停下（走路），「去買」麵包 → stop to V。' },
  { src: '自編', q: 'The doctor told him to stop ___ cola. It’s bad for his teeth.', o: ['drink', 'to drink', 'drinking', 'drank'], a: 2, t: 'diff', why: '停止喝可樂這件事 → stop V-ing。' },
  { src: '自編', q: 'Remember ___ off the lights when you leave the room.', o: ['turn', 'to turn', 'turning', 'turned'], a: 1, t: 'diff', why: '記得「要去」關燈（還沒做）→ remember to V。' },
  { src: '自編', q: 'I remember ___ the door, but now it is open!', o: ['lock', 'to lock', 'locking', 'locked'], a: 2, t: 'diff', why: '記得「鎖過」門（已經做了）→ remember V-ing。' },
  { src: '自編', q: 'Thank you for ___ me with my English.', o: ['help', 'to help', 'helping', 'helped'], a: 2, t: 'prep', why: '介系詞 for 後面接 V-ing → helping。' },
  { src: '自編', q: 'He left the party without ___ goodbye.', o: ['say', 'to say', 'saying', 'said'], a: 2, t: 'prep', why: '介系詞 without 後面接 V-ing → saying。' },
  { src: '自編', q: 'I don’t know how ___ this machine. Can you show me?', o: ['use', 'to use', 'using', 'used'], a: 1, t: 'struct', why: '疑問詞 + to V：how to use 怎麼使用。' },
  { src: '自編', q: 'He is too young ___ to school.', o: ['go', 'to go', 'going', 'not to go'], a: 1, t: 'struct', why: 'too + 形容詞 + to V：太…而不能…；too … to 本身就是否定，不再加 not。' },
  { src: '自編', q: 'It is important for us ___ English every day.', o: ['practice', 'to practice', 'practicing', 'practiced'], a: 1, t: 'struct', why: 'It is + 形容詞 + for 人 + to V：做某事（對某人來說）很…。' },
  { src: '自編', q: '—Must I hand in the report today? —No, you ___. Tomorrow is fine.', o: ['mustn’t', 'needn’t', 'can’t', 'shouldn’t'], a: 1, t: 'modal', why: 'Must I …? 的否定回答用 needn’t（不必）。' },
  { src: '自編', q: 'The light in Ben’s room is on. He ___ be at home.', o: ['must', 'can’t', 'needn’t', 'mustn’t'], a: 0, t: 'modal', why: '燈亮著，很有把握的推測 → must be。' },
  { src: '自編', q: 'My parents often encourage me ___ more books in my free time.', o: ['read', 'to read', 'reading', 'reads'], a: 1, t: 'ask', why: 'encourage + 人 + to V。' }
];
var FILL = [
  { src: '自編', q: 'The firemen must stay strong ___ (save) people.', a: ['to save'], t: 'struct', why: '句子已經有主要動詞 must stay，「為了」救人 → to save（不定詞表示目的）。' },
  { src: '自編', q: 'Sometimes I have to wait for a long time ___ (get) a perfect photo.', a: ['to get'], t: 'struct', why: '已經有主要動詞 have to wait，「為了」拍到好照片 → to get。' },
  { src: '自編', q: 'Dennis enjoys ___ (sing) in public.', a: ['singing'], t: 'ving', why: 'enjoy + V-ing。' },
  { src: '自編', q: 'Would you mind ___ (open) the window?', a: ['opening'], t: 'ving', why: 'mind + V-ing。' },
  { src: '自編', q: 'We hope ___ (see) you again soon.', a: ['to see'], t: 'tov', why: 'hope + to V。' },
  { src: '自編', q: 'Wang Xin decided ___ (write) a song at once.', a: ['to write'], t: 'tov', why: 'decide + to V。' },
  { src: '自編', q: 'I don’t know how ___ (use) this machine.', a: ['to use'], t: 'struct', why: '疑問詞 + to V。' },
  { src: '自編', q: 'Thank you for ___ (help) me with my English.', a: ['helping'], t: 'prep', why: '介系詞 for 後面接 V-ing。' },
  { src: '自編', q: 'On my way home, I stopped ___ (buy) some bread.', a: ['to buy'], t: 'diff', why: '停下來「去買」→ stop to V。' },
  { src: '自編', q: 'Listen! I can hear someone ___ (sing) in the next room.', a: ['singing'], t: 'sense', why: 'Listen! 表示正在進行 → hear + 人 + V-ing。' },
  { src: '自編', q: 'The funny story made us ___ (laugh).', a: ['laugh'], t: 'make', why: 'make + 人 + 原形。' },
  { src: '自編', q: 'My mom often tells me ___ (go) to bed early.', a: ['to go'], t: 'ask', why: 'tell + 人 + to V。' },
  { src: '自編', q: 'It took me two hours ___ (finish) the report.', a: ['to finish'], t: 'struct', why: 'It takes + 人 + 時間 + to V。' },
  { src: '自編', q: '___ (walk) barefoot on the grass can be fun.', a: ['walking'], t: 'verb', why: '動名詞片語當主詞 → Walking。' },
  { src: '自編', q: 'He can ___ (swim) very fast.', a: ['swim'], t: 'modal', why: '助動詞 can 後面接原形。' },
  { src: '自編', q: 'I used to ___ (live) in Tainan, but now I live in Taipei.', a: ['live'], t: 'modal', why: 'used to + 原形：以前常常…。' }
];
var CLOZE = {
  title: '短文填空：園遊會的珍奶攤',
  direction: '用括號內動詞的正確形式填空。先找句子的主要動詞，再看前面的動詞或介系詞決定接原形、to V 還是 V-ing。',
  parts: ['Last month our class decided ', 0, ' a bubble tea stand at the school fair. Our teacher asked us ', 1, ' some ideas first. Then we practiced ', 2,
    ' bubble tea every day after school. ', 3, ' good bubble tea was not easy! At first, Ben kept ', 4, ' the cups, and the teacher made him ', 5,
    ' the table again and again. On the day of the fair, I saw many students ', 6, ' in a long line. We were too busy ', 7, ' a break. Next year, we must ', 8, ' it again!'],
  blanks: [
    { v: 'hold', a: ['to hold'], t: 'tov', why: 'decide + to V → to hold。' },
    { v: 'bring', a: ['to bring'], t: 'ask', why: 'ask + 人 + to V → to bring。' },
    { v: 'make', a: ['making'], t: 'ving', why: 'practice + V-ing → making。' },
    { v: 'make', a: ['making'], t: 'verb', why: '句子的主要動詞是 was，空格是主詞 → 動名詞 Making。' },
    { v: 'drop', a: ['dropping'], t: 'ving', why: 'keep + V-ing：一直…→ dropping（字尾子音重複）。' },
    { v: 'wipe', a: ['wipe'], t: 'make', why: 'make + 人 + 原形 → wipe。' },
    { v: 'wait', a: ['waiting', 'wait'], t: 'sense', why: 'see + 人 + V-ing：看到大家「正在」排隊 → waiting（用原形 wait 也對）。' },
    { v: 'take', a: ['to take'], t: 'struct', why: 'too + 形容詞 + to V：太忙而不能休息 → to take。' },
    { v: 'do', a: ['do'], t: 'modal', why: '助動詞 must 後面接原形 → do。' }
  ],
  note: '一個句子只有一個主要動詞；其他的動作要變成 to V、V-ing 或原形，看前面是什麼字決定。'
};

/* ===== 5. 講師場景 ===== */
var PANELS = {
  one: { title: '一個句子只有一個主要動詞', cols: [
    { h: '已經有主要動詞', c: 'teal', rows: [['🚒', 'They must stay strong to save people.', 'ok', '為了救人 → to V'], ['🙋', 'Wang Xin decided to write a song.', 'ok', 'decide 後面 → to V']] },
    { h: '還缺主要動詞', c: 'warning', rows: [['💊', 'The new medicine … has saved lives.', 'ok', '112 年會考'], ['📝', 'All the excuses Nick made say a lot.', 'ok', '106 年會考']] }] },
  prep: { title: 'V-ing 的兩個固定位置', cols: [
    { h: '介系詞後面', c: 'warning', rows: [['🙏', 'Thank you for helping me.', 'ok'], ['🚪', 'He left without saying goodbye.', 'ok'], ['', 'Thank you for help me.', 'ng']] },
    { h: '當主詞（視為單數）', c: 'secondary', rows: [['📱', 'Playing games is popular.', 'ok', '108 年會考'], ['🦶', 'Walking barefoot can be fun.', 'ok']] }] },
  struct: { title: 'to V 的常見句型', cols: [
    { h: '句型', c: 'secondary', rows: [['⏱', 'It takes + 人 + 時間 + to V', ''], ['❓', '疑問詞 + to V', ''], ['🚫', 'too + 形容詞 + to V', ''], ['✅', '形容詞 + enough + to V', '']] },
    { h: '例句', c: 'success', rows: [['🍲', 'It took me hours to prepare the meal.', 'ok', '111 年會考'], ['🛠', 'I don’t know how to use it.', 'ok'], ['👶', 'He is too young to go to school.', 'ok'], ['💪', 'She is old enough to ride a bike.', 'ok']] }] },
  mustI: { title: 'Must I …? 怎麼回答', stack: true, cols: [
    { h: '肯定：一定要', c: 'primary', rows: [['✅', 'Yes, you must.', 'ok']] },
    { h: '否定：不必（不用 mustn’t）', c: 'teal', rows: [['🙆', 'No, you needn’t. / No, you don’t have to.', 'ok'], ['', 'No, you mustn’t.', 'ng', 'mustn’t 是禁止']] }] },
  sum: { title: '總整理：to V、V-ing 和原形', cols: [
    { h: 'to V', c: 'secondary', rows: [['➡️', 'want／hope／decide to V', ''], ['🗣', 'ask／tell 人 to V', ''], ['🎯', '為了…（目的）', '']] },
    { h: 'V-ing', c: 'warning', rows: [['🔁', 'enjoy／finish／mind V-ing', ''], ['📍', '介系詞 + V-ing', ''], ['👀', 'see 人 V-ing（正在）', '']] },
    { h: '原形', c: 'teal', rows: [['🫵', 'make／let／have 人 + 原形', ''], ['👀', 'see 人 + 原形（全程）', ''], ['🔧', '助動詞 + 原形', '']] }] }
};
function vbIdx(v) { for (var i = 0; i < VB.length; i++) if (VB[i].v === v) return i; return 0; }
function obIdx(v) { for (var i = 0; i < OB.length; i++) if (OB[i].v === v) return i; return 0; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'sort') { var sh = now - startAt > 1800; drawSort(ctx, w, h, VB[vbIdx(s.v)], sh ? startAt + 1800 : startAt, now, sh); }
  else if (s.type === 'diff') drawDiff(ctx, w, h, { k: s.k, f: s.f }, startAt, now);
  else if (s.type === 'obj') drawObj(ctx, w, h, { i: obIdx(s.v), ing: !!s.ing }, startAt, now);
  else if (s.type === 'modal') drawModal(ctx, w, h, { k: s.k }, startAt, now);
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：to V 還是 V-ing ===== */
var vq = makeQuiz({
  p: 'vq', items: VB, n: 10, type: 'verb', pool: 'verb', name: 'to V 還是 V-ing', title: '🔀 分類挑戰：這個動詞後面接什麼？（每輪 10 題）',
  opts: function () { return VB_KEYS.map(function (q) { return VB_K[q].lab; }); },
  ans: function (d) { return VB_KEYS.indexOf(d.k); },
  qHtml: function (d) { return '<span class="en" style="font-size:1.3em"><b>' + esc(d.v) + '</b></span>　' + esc(d.zh); },
  qText: function (d) { return d.v + '（' + d.zh + '）'; },
  t: function (d) { return d.k === 'both' ? 'tov' : d.k; }, cat: function (d) { return 'vb:' + d.k; },
  why: function (d) { return d.v + '：' + VB_K[d.k].lab + (d.df ? '（' + DF[d.df].to.r + '；' + DF[d.df].ing.r + '）' : ''); },
  full: function (d) { return vbFull(d)[0]; }
});
var df = { k: 'stop', f: 'to', changeAt: 0 };
function dfRender() {
  buildChips('dfVerb', DF_KEYS.map(function (q) { return { k: q, label: q }; }), df.k, function (q) { df.k = q; df.changeAt = performance.now(); dfRender(); });
  buildChips('dfForm', [{ k: 'to', label: q2('to V') }, { k: 'ing', label: q2('V-ing') }], df.f, function (q) { df.f = q; df.changeAt = performance.now(); dfRender(); });
  var D = DF[df.k][df.f];
  $('dfOut').innerHTML = sayBtn(enKey(D.s)) + '<b class="en">' + esc(D.s) + '</b>　' + esc(D.zh) + '<br><span style="color:' + C.purple + '">' + esc(D.r) + '</span>';
}
function q2(s) { return df.k + ' + ' + s; }
var VB_ROWS = [
  ['只接 to V', 'want、hope、decide、plan、agree、learn、would like', 'I want to go home now. / Wang Xin decided to write a song at once.'],
  ['只接 V-ing', 'enjoy、finish、mind、practice、keep、avoid、give up', 'Dennis enjoys singing in public. / Would you mind opening the window?'],
  ['都可以・意思一樣', 'like、love、start、begin', 'I like reading comic books. / It started to rain at noon.'],
  ['都可以・意思不同', 'stop、remember、forget、try', 'Tom stopped to drink some water. / Tom stopped drinking cola.'],
  ['介系詞 + V-ing', 'for、without、about、by、after', 'Thank you for helping me. / He left without saying goodbye.']
];
function vbTable() { $('vbTable').innerHTML = '<tr><th>類別</th><th>動詞</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(VB_ROWS); }

/* ===== 7. 分頁：受詞後面接什麼 ===== */
var ob = { i: 0, ing: false, prev: null, prevIng: false, changeAt: 0 };
function obRender() {
  buildChips('obVerb', OB.map(function (d, i) { return { k: i, label: d.v }; }), ob.i, function (q) { ob.prev = null; ob.i = q; ob.ing = false; ob.changeAt = performance.now(); obRender(); });
  var d = OB[ob.i];
  $('obIngRow').style.display = d.g === 'sense' ? '' : 'none';
  if (d.g === 'sense') buildChips('obIng', [{ k: 0, label: '原形（看到全程）' }, { k: 1, label: 'V-ing（看到正在進行）' }], ob.ing ? 1 : 0, function (q) { ob.prev = ob.i; ob.prevIng = ob.ing; ob.ing = !!q; ob.changeAt = performance.now(); obRender(); });
  var s = obFull(d, ob.ing);
  $('obOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>　' + esc(d.zh) + '<br><span style="color:' + C[OB_G[d.g].c] + '">' + esc(OB_G[d.g].rule) + '</span>';
}
var oq = makeQuiz({
  p: 'oq', items: OQ, n: 8, type: 'obj', pool: 'obj', name: '受詞後面接什麼', title: '👀 挑戰：受詞後面接原形、to V 還是 V-ing？（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function (d) { return d.g === 'tov' ? 'ask' : d.g === 'sense' ? 'sense' : 'make'; }, cat: function (d) { return 'ob:' + d.g; },
  why: function (d) { return d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); }
});
var OB_ROWS = [
  ['make／let／have', '+ 人 + 原形', 'The funny story made us laugh. / Don’t let kids ride bicycles on this street.'],
  ['help', '+ 人 + (to) 原形', 'It can help us sleep better.'],
  ['see／hear／watch', '+ 人 + 原形（全程）／V-ing（正在進行）', 'I saw a woman get in his car. / I can hear someone singing in the next room.'],
  ['ask／tell／want／encourage', '+ 人 + to V', 'Please ask Sarah to put on a jacket. / My mom often tells me to go to bed early.']
];
function obTable() { $('obTable').innerHTML = '<tr><th>動詞</th><th>受詞後面接</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(OB_ROWS); }

/* ===== 8. 分頁：助動詞 ===== */
var md = { k: 'must', changeAt: 0 };
function mdRender() {
  buildChips('mdSel', MD.map(function (d) { return { k: d.k, label: d.lab }; }), md.k, function (q) { md.k = q; md.changeAt = performance.now(); mdRender(); });
  var d = MD.filter(function (q) { return q.k === md.k; })[0], s = mdPlain(d);
  $('mdOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>　' + esc(d.szh) + '<br><span style="color:' + C.purple + '">' + esc(d.lab + '：' + d.zh) + '</span>';
}
var mq = makeQuiz({
  p: 'mq', items: MQ, n: 8, type: 'modal', pool: 'modal', name: '助動詞', title: '🔧 挑戰：選對助動詞（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function () { return 'modal'; }, cat: function (d) { var q = MD.filter(function (m) { return m.k === d.k; })[0]; return 'md:' + q.sc; },
  why: function (d) { return d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); },
  onAnswer: function (d) { md.k = d.k; md.changeAt = performance.now(); mdRender(); }
});
var MD_ROWS = [
  ['Must I …?', 'Yes, you must.／No, you needn’t.／No, you don’t have to.', '—Must I clean the room now? —No, you needn’t.'],
  ['Can／Could I …?', 'Yes, you can.／Sure.／No, you can’t.', '—Could I use your pen? —Sure, you can.'],
  ['May I …?', 'Yes, you may.／No, you mustn’t.／No, you can’t.', '—May I come in? —Yes, you may.'],
  ['推測', 'must be 一定是／may be 可能是／can’t be 不可能是', 'It must be Lily’s bag. / It can’t be Tom. He is in Japan now.']
];
function mdTable() { $('mdTable').innerHTML = '<tr><th>問句／用法</th><th>回答</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(MD_ROWS); }

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  VB.forEach(function (d) { vbFull(d).forEach(function (s) { out.push(s); }); });
  OB.forEach(function (d) { out.push(obFull(d, false)); if (d.g === 'sense') out.push(obFull(d, true)); });
  OQ.concat(MQ).forEach(function (d) { out.push(d.s.replace('___', d.o[d.a])); });
  MD.forEach(function (d) { out.push(mdPlain(d)); });
  VB_ROWS.concat(OB_ROWS, MD_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g08 = {
  tabs: [{ id: 'verb', label: '🔀 to V 還是 V-ing' }, { id: 'obj', label: '👀 受詞後面接什麼' }, { id: 'modal', label: '🔧 助動詞' }],
  mindmap: {
    title: '不定詞、動名詞與助動詞',
    root: { t: '一句只有一個主要動詞', kids: [
      { t: '🔀 to V 還是 V-ing', kids: [{ t: 'want、hope、decide、plan＋to V', en: 'Wang Xin decided to write a song at once.' }, { t: 'enjoy、finish、mind、keep＋V-ing', en: 'Dennis enjoys singing in public.' }, { t: 'stop to V 停下來去做；stop V-ing 停止做' }, { t: 'remember to V 還沒做；remember V-ing 做過了', en: 'Remember to turn off the lights.' }, { t: '介系詞後面接 V-ing' }] },
      { t: '👀 受詞後面接什麼', kids: [{ t: 'ask、tell、want＋人＋to V', en: 'Please ask Sarah to put on a jacket.' }, { t: 'make、let、have＋人＋原形', en: 'The funny story made us laugh.' }, { t: 'see、hear、watch＋人＋原形／V-ing' }, { t: 'It takes＋人＋時間＋to V' }] },
      { t: '🔧 助動詞', kids: [{ t: '助動詞＋原形：不加 to、不加 -s' }, { t: 'must 必須；mustn’t 禁止' }, { t: 'don’t have to 不必' }, { t: 'must be 一定是；can’t be 不可能是', en: 'It must be Lily’s bag.' }, { t: 'used to＋原形：以前常常' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'Let him to go ✗ → Let him go' }, { t: 'for help me ✗ → for helping me' }, { t: 'enjoy to sing ✗ → enjoy singing' }, { t: 'can swims ✗ → can swim' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '不定詞動名詞填空', fillTitle: '填空：用括號內動詞的正確形式（原形、to V 或 V-ing）', fillHolder: '輸入答案' },
  stat2: {
    title: '🔀 to V 還是 V-ing 分類：各類正確率',
    groups: VB_KEYS.map(function (q) { return { label: VB_K[q].lab, cats: ['vb:' + q], color: function () { return C[VB_K[q].c]; } }; })
  },
  recTypes: { verb: { label: '🔀 to V 還是 V-ing', c: '--success' }, obj: { label: '👀 受詞後面接什麼', c: '--warning' }, modal: { label: '🔧 助動詞挑戰', c: '--teal' } },
  pools: [{ id: 'verb', label: 'to V／V-ing 錯題', cls: 'blue' }, { id: 'obj', label: '受詞後面錯題', cls: 'purple' }, { id: 'modal', label: '助動詞錯題', cls: 'blue' }],
  demoTitle: '🧭 先找主要動詞，再看前面的字：解題示範',
  demoHint: '💡 解題三步：① 先找句子的主要動詞：還缺主要動詞，空格就要填會變化的動詞；已經有了，空格就是 to V、V-ing 或原形；② 看空格前面的字：want／decide 接 to V、enjoy／finish 接 V-ing、介系詞接 V-ing、make／let／have 和助動詞接原形；③ 看意思：stop、remember、try 接 to V 和 V-ing 意思不同。',
  prTips: '<b class="ttl">📌 會考不定詞動名詞常見考法</b>' +
    '<div>① <span class="hl">It takes + 人 + 時間 + to V；ask／tell + 人 + to V</span>。</div>' +
    '<div>② <span class="hlt">make／let／have + 人 + 原形；see／watch + 人 + 原形或 V-ing</span>。</div>' +
    '<div>③ <span class="hlg">句子還缺主要動詞時，不能填 to V 或 V-ing</span>（106、112 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function (s) { return !s.type || s.type === 'panel' || s.type === 'sort' || s.type === 'obj' || s.type === 'modal'; },
  setup: function () {
    var c = { verb: 'primary', tov: 'secondary', ving: 'warning', diff: 'purple', prep: 'pink', struct: 'teal', ask: 'secondary', make: 'success', sense: 'warning', modal: 'teal' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    vq.start(); dfRender(); vbTable();
    obRender(); oq.start(); obTable();
    mdRender(); mq.start(); mdTable();
  },
  onTab: function (id, now) {
    if (id === 'verb') { vq.at = now; df.changeAt = now; }
    if (id === 'obj') { ob.prev = null; ob.changeAt = now; }
    if (id === 'modal') md.changeAt = now;
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'verb') {
      c = fitCanvas('cvSort'); if (c && !vq.over) drawSort(c.ctx, c.w, c.h, vq.cur(), vq.at, now, vq.ans != null);
      c = fitCanvas('cvDiff'); if (c) drawDiff(c.ctx, c.w, c.h, df, df.changeAt, now);
    } else if (tab === 'obj') { c = fitCanvas('cvObj'); if (c) drawObj(c.ctx, c.w, c.h, ob, ob.changeAt, now); }
    else if (tab === 'modal') { c = fitCanvas('cvModal'); if (c) drawModal(c.ctx, c.w, c.h, md, md.changeAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'verb') { goTab('verb'); vq.start(items); }
    else if (pool === 'obj') { goTab('obj'); oq.start(items); scrollToId('oqCard'); }
    else { goTab('modal'); mq.start(items); scrollToId('mqCard'); }
  }
};
return {
  _: { VB: VB, VB_K: VB_K, DF: DF, OB: OB, OQ: OQ, MD: MD, MQ: MQ, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, vq: vq, oq: oq, mq: mq, df: df, ob: ob, md: md,
    vbFull: vbFull, obFull: obFull, obForm: obForm, mdPlain: mdPlain, obRender: obRender, dfRender: dfRender, mdRender: mdRender,
    drawSort: drawSort, drawDiff: drawDiff, drawObj: drawObj, drawModal: drawModal, allEn: allEn }
};
})();
