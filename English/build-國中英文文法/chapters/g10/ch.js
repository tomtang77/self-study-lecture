var G10 = (function () {
/* ===== 1. 主將從現：w = 常見錯誤、r = 正確（m 主要子句、c 連接詞、s 子句主詞、x 多餘的 will、v 子句動詞、o 子句其他） ===== */
var FT = [
  { w: '[I will call you|m] [when|c] [I|s] [will|x] [get|v] [home|o].', r: '[I will call you|m] [when|c] [I|s] [get|v] [home|o].', zh: '我到家的時候會打電話給你。',
    ev: [{ x: 0.45, t: '到家', e: '🏠' }, { x: 0.74, t: '打電話', e: '📞', m: 1 }] },
  { w: '[If|c] [it|s] [will|x] [rain|v] [tomorrow|o], [we will stay at home|m].', r: '[If|c] [it|s] [rains|v] [tomorrow|o], [we will stay at home|m].', zh: '如果明天下雨，我們會待在家。',
    ev: [{ x: 0.45, t: '下雨', e: '🌧️' }, { x: 0.74, t: '待在家', e: '🏠', m: 1 }] },
  { w: '[Before|c] [she|s] [will|x] [ask|v] [about it|o], [you should tell Daphne|m].', r: '[Before|c] [she|s] [asks|v] [about it|o], [you should tell Daphne|m].', zh: '在她問起之前，你應該先告訴 Daphne。', src: '114 年會考', ml: '主要子句：該先做的事',
    ev: [{ x: 0.42, t: '先告訴她', e: '🗣️', m: 1 }, { x: 0.74, t: '她問起', e: '❓' }] },
  { w: '[Tonight I’ll stay at the office|m] [until|c] [I|s] [will|x] [finish|v] [the work|o].', r: '[Tonight I’ll stay at the office|m] [until|c] [I|s] [finish|v] [the work|o].', zh: '今晚我會待在辦公室，直到做完工作。', src: '104 年會考',
    bar: [0.22, 0.72, '一直待在辦公室'], ev: [{ x: 0.72, t: '做完', e: '✅' }] },
  { w: '[I will text you|m] [as soon as|c] [I|s] [will|x] [arrive|v].', r: '[I will text you|m] [as soon as|c] [I|s] [arrive|v].', zh: '我一到就傳訊息給你。',
    ev: [{ x: 0.5, t: '抵達', e: '🚉' }, { x: 0.66, t: '馬上傳訊息', e: '📱', m: 1 }] },
  { w: '[After|c] [I|s] [will|x] [finish|v] [my homework|o], [I will watch TV|m].', r: '[After|c] [I|s] [finish|v] [my homework|o], [I will watch TV|m].', zh: '寫完功課之後，我會看電視。',
    ev: [{ x: 0.42, t: '寫完功課', e: '📚' }, { x: 0.74, t: '看電視', e: '📺', m: 1 }] },
  { w: '[John will stay with his sister|m] [until|c] [he|s] [will|x] [find|v] [an apartment|o].', r: '[John will stay with his sister|m] [until|c] [he|s] [finds|v] [an apartment|o].', zh: 'John 會住在姊姊家，直到找到公寓。', src: '113 年會考',
    bar: [0.22, 0.72, '一直住姊姊家'], ev: [{ x: 0.72, t: '找到公寓', e: '🏢' }] },
  { w: '[I will go to the party|m] [if|c] [Linda|s] [will|x] [invite|v] [me|o].', r: '[I will go to the party|m] [if|c] [Linda|s] [invites|v] [me|o].', zh: '如果 Linda 邀請我，我就會去派對。', src: '110 年會考補考',
    ev: [{ x: 0.42, t: '被邀請', e: '💌' }, { x: 0.74, t: '去派對', e: '🎉', m: 1 }] },
  { w: '[If|c] [we|s] [will|x] [play|v] [interesting games in class|o], [there will be more fun|m].', r: '[If|c] [we|s] [play|v] [interesting games in class|o], [there will be more fun|m].', zh: '如果上課玩有趣的遊戲，學英文會更有樂趣。', src: '112 年會考',
    ev: [{ x: 0.42, t: '玩遊戲', e: '🎲' }, { x: 0.74, t: '更有趣', e: '😄', m: 1 }] }
];
function ftToks(d, ok) {
  var T = markToks(ok ? d.r : d.w, {
    m: { c: C.secondary, lb: d.ml || '主要子句：未來' }, c: { c: C.purple, f: true, lb: '連接詞' }, s: { c: C.warning }, o: { c: C.warning },
    x: { c: C.primary, lb: '不用 will' }, v: { c: C.warning, f: ok, lb: ok ? '現在式' : '' }
  });
  T.forEach(function (q) { if (q.id === 'x') q.x = true; });
  return T;
}
function ftPlain(d, ok) { return markPlain(ok ? d.r : d.w); }
function drawFut(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, d = FT[st.i], nar = w < 560;
  var ttl = st.ok ? '主將從現：時間、條件子句用現在式' : '常見錯誤：子句裡也用 will';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = st.ok ? C.text : C.primary; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var y = h * (nar ? 0.27 : 0.29), x0 = w * 0.05, x1 = w * 0.95;
  function X(p) { return x0 + p * (x1 - x0); }
  rr(ctx, X(0.2), y - h * 0.11, x1 - X(0.2), h * 0.2, 10); ctx.fillStyle = hexA(C.purple, 0.06); ctx.fill();
  ctx.font = font(13 * k + 4, true); ctx.fillStyle = C.purple; ctx.textAlign = 'right'; ctx.textBaseline = 'top'; ctx.fillText('未來', x1 - 8, y - h * 0.11 + 4);
  ctx.strokeStyle = C.muted; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
  ctx.fillStyle = C.muted; ctx.beginPath(); ctx.moveTo(x1 + 2, y); ctx.lineTo(x1 - 10, y - 6); ctx.lineTo(x1 - 10, y + 6); ctx.fill();
  ctx.beginPath(); ctx.arc(X(0.08), y, 7 * k + 3, 0, Math.PI * 2); ctx.fillStyle = C.text; ctx.fill();
  ctx.font = font(14 * k + 4, true); ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText('現在', X(0.08), y + 12 * k + 6);
  if (d.bar) {
    var ba = clamp(t / 0.9, 0, 1), bx = X(d.bar[0]), be = X(d.bar[0] + (d.bar[1] - d.bar[0]) * ba);
    rr(ctx, bx, y - 6, Math.max(be - bx, 1), 12, 6); ctx.fillStyle = hexA(C.secondary, 0.75); ctx.fill();
    ctx.font = font(14 * k + 4, true); ctx.fillStyle = C.secondary; ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillText(d.bar[2], (X(d.bar[0]) + X(d.bar[1])) / 2, y + 12 * k + 6);
  }
  d.ev.forEach(function (e, j) {
    var a = clamp((t - 0.2 - j * 0.35) / 0.4, 0, 1), ex = X(e.x), col = e.m ? C.secondary : C.warning;
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.arc(ex, y, 6 * k + 3, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    drawEmoji(ctx, e.e, ex, y - 26 * k - 12, 26 * k + 8, a);
    ctx.font = font(14 * k + 4, true); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(e.t, ex, y + 12 * k + 6);
    ctx.restore();
  });
  var from = st.prev != null ? ftToks(d, st.prev) : null, to = ftToks(d, st.ok);
  var f = cardFitBox(ctx, [to], 28 * k + 6, w * 0.92, h * 0.34, 3.0, nar ? 4 : 2), lh = f * 3.0;
  drawMorph(ctx, from, to, from ? clamp(t / 0.8, 0, 1) : 1, w / 2, h * 0.6, f, w * 0.92, lh);
  var v = clamp((t - 0.8) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    ctx.font = font(16 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.zh, w / 2, h * 0.82);
    pill(ctx, st.ok ? '兩件事都還沒發生，但子句用現在式代替未來式' + (d.src ? '（' + d.src + '）' : '') : '✗ 時間、條件子句裡不用 will', w / 2, h * 0.92, st.ok ? C.success : C.primary, 15 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var FQ = [
  { s: 'I will call you when I ___ home.', o: ['get', 'will get', 'got', 'getting'], a: 0, why: '時間子句（when）用現在式代替未來式' },
  { s: 'If it ___ tomorrow, we will stay at home.', o: ['rains', 'will rain', 'rained', 'rain'], a: 0, why: '條件子句（if 如果）用現在式；it 單數 → rains' },
  { s: 'Please wait here until I ___ back.', o: ['come', 'will come', 'came', 'coming'], a: 0, why: '祈使句也是還沒發生的事，until 子句用現在式' },
  { s: 'As soon as he ___, I will tell him the news.', o: ['arrives', 'will arrive', 'arrived', 'arrive'], a: 0, why: 'as soon as 子句用現在式；he 單數 → arrives' },
  { s: 'I don’t know if it ___ tomorrow.', o: ['will rain', 'rains', 'rained', 'raining'], a: 0, why: '這裡的 if 是「是否」（名詞子句），照實際時間用 will' },
  { s: 'Do you know when he ___ back?', o: ['will come', 'comes', 'came', 'coming'], a: 0, why: 'when 子句當 know 的受詞（名詞子句），照實際時間用 will' },
  { s: 'After I ___ my homework, I will watch TV.', o: ['finish', 'will finish', 'finished', 'finishing'], a: 0, why: 'after 子句用現在式代替未來式' },
  { s: 'We will go on a picnic if it ___ sunny this Sunday.', o: ['is', 'will be', 'was', 'be'], a: 0, why: '條件子句用現在式 is' },
  { s: 'Mom was cooking when I ___ home yesterday.', o: ['got', 'get', 'will get', 'gets'], a: 0, why: '昨天的事：照用過去式 got（主將從現只管未來）' },
  { s: 'I’ll lend you the book after I ___ reading it.', o: ['finish', 'will finish', 'finished', 'finishes'], a: 0, why: 'after 子句用現在式；主詞 I → finish' },
  { s: 'Before you ___ the room, turn off the lights.', o: ['leave', 'will leave', 'left', 'leaving'], a: 0, why: '祈使句 + before 子句：用現在式 leave' },
  { s: 'I wonder whether she ___ to the party next week.', o: ['will come', 'comes', 'came', 'coming'], a: 0, why: 'whether 是「是否」（名詞子句），下週的事用 will come' }
];

/* ===== 2. 連接詞：兩件事是什麼關係 ===== */
var RK = {
  time: { lab: '時間', c: 'secondary', w: 'when／while／before／after／until／as soon as' },
  cond: { lab: '條件', c: 'teal', w: 'if／unless' },
  cause: { lab: '原因', c: 'warning', w: 'because／since' },
  though: { lab: '讓步', c: 'purple', w: 'although／though' },
  purp: { lab: '目的', c: 'success', w: 'so that' }
};
var RK_KEYS = ['time', 'cond', 'cause', 'though', 'purp'];
var RQ = [
  { s: 'He comes in the early morning and stays here writing ___ it is closed.', a: 'until', k: 'time', opts: ['after', 'because', 'until', 'when'], l: ['一直寫', '直到打烊'], why: '從一大早一直寫「直到」打烊 → until（110 年會考補考）' },
  { s: '___ you don’t have time for dinner tonight, perhaps we can just have a quick drink together.', a: 'If', k: 'cond', opts: ['Before', 'If', 'Until', 'When'], l: ['如果…', '那就…'], why: '「如果」你沒空吃晚餐 → If（111 年會考補考）' },
  { s: 'Jimmy would not get up for breakfast, ___ his dad had already tried to pull him from his bed several times.', a: 'although', k: 'though', opts: ['although', 'because', 'if', 'until'], l: ['還是不起床', '雖然…'], why: '爸爸試了好幾次，他還是不起床 → although（110 年會考）' },
  { s: 'I was reading a book ___ the phone rang.', a: 'when', k: 'time', opts: ['when', 'because', 'if', 'although'], l: ['正在看書', '那時候…'], why: '電話響「的時候」我正在看書 → when' },
  { s: 'You will miss the bus ___ you hurry.', a: 'unless', k: 'cond', opts: ['unless', 'if', 'because', 'after'], l: ['會錯過公車', '除非…'], why: '「除非」你快一點，否則會錯過公車 → unless（= if … not）' },
  { s: '___ it was raining, we still went hiking.', a: 'Although', k: 'though', opts: ['Although', 'Because', 'If', 'Until'], l: ['雖然…', '還是…'], why: '雖然下雨，還是去爬山 → Although，後面不加 but' },
  { s: 'We stayed at home ___ it was too cold.', a: 'because', k: 'cause', opts: ['because', 'although', 'until', 'unless'], l: ['結果', '原因'], why: '天氣太冷是原因 → because' },
  { s: 'Mom turned off the TV ___ the baby could sleep well.', a: 'so that', k: 'purp', opts: ['so that', 'because', 'although', 'until'], l: ['做這件事', '為了…'], why: '關電視是「為了」讓寶寶睡好 → so that' },
  { s: '___ you are free, why not come with us?', a: 'Since', k: 'cause', opts: ['Since', 'Although', 'Until', 'Unless'], l: ['既然…', '那就…'], why: '「既然」你有空 → Since（表示原因）' },
  { s: 'Wash your hands ___ you eat.', a: 'before', k: 'time', opts: ['before', 'after', 'because', 'although'], l: ['先洗手', '再吃飯'], why: '吃飯「之前」先洗手 → before' },
  { s: 'Speak louder ___ everyone can hear you.', a: 'so that', k: 'purp', opts: ['so that', 'because', 'if', 'until'], l: ['大聲一點', '為了…'], why: '大聲是「為了」讓大家聽到 → so that' },
  { s: 'Call me ___ you arrive at the station.', a: 'as soon as', k: 'time', opts: ['as soon as', 'although', 'because', 'unless'], l: ['打給我', '一…就'], why: '「一」到車站「就」打給我 → as soon as' },
  { s: '___ he is rich, he is not happy.', a: 'Though', k: 'though', opts: ['Though', 'Because', 'If', 'When'], l: ['雖然…', '還是…'], why: '有錢卻不快樂，前後相反 → Though' },
  { s: 'My father was cooking ___ I was doing my homework.', a: 'while', k: 'time', opts: ['while', 'unless', 'although', 'so that'], l: ['一邊…', '同時…'], why: '兩件事同時進行 → while' }
];
function rqFull(d) { return d.s.replace('___', d.a); }
function drawRel(ctx, w, h, d, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, R = RK[d.k], col = C[R.c], u = shown ? clamp((t - 0.2) / 0.6, 0, 1) : 0, nar = w < 560;
  var ttl = shown ? R.lab + '：' + R.w : '兩件事之間是什麼關係？';
  fitFont(ctx, ttl, 21 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var bw = (w * 0.94 - 4 * w * 0.015) / 5, by = h * 0.15, bh = h * 0.08;
  RK_KEYS.forEach(function (q, i) {
    var x = w * 0.03 + i * (bw + w * 0.015), on = shown && q === d.k, c2 = C[RK[q].c];
    rr(ctx, x, by, bw, bh, 10); ctx.fillStyle = on ? c2 : '#fff'; ctx.fill(); ctx.strokeStyle = on ? c2 : hexA(c2, 0.5); ctx.lineWidth = on ? 2.5 : 1.5; ctx.stroke();
    ctx.globalAlpha = shown && !on ? 0.45 : 1;
    fitFont(ctx, RK[q].lab, 16 * k + 4, bw * 0.9, true); ctx.fillStyle = on ? '#fff' : c2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(RK[q].lab, x + bw / 2, by + bh / 2 + 1);
    ctx.globalAlpha = 1;
  });
  var ws = splitWords(d.s), bi = ws.indexOf('___'), c1 = [], c2 = [], comma = -1;
  ws.forEach(function (q, i) { if (comma < 0 && i > bi && q.punct === ',') comma = i; });
  ws.forEach(function (q, i) { if (q.punct || q === '___') return; if (bi === 0 ? i < comma : i < bi) c1.push(i); else c2.push(i); });
  var toks = ws.map(function (q, i) {
    if (q.punct) return { id: 'p' + i, t: q.punct, c: null };
    if (q === '___') return shown ? { id: 'b', t: d.a, c: col, f: u > 0.4, lb: '連接詞' } : { id: 'b', t: '?', c: C.muted, lb: '' };
    var one = c1.indexOf(i) >= 0, lb = '';
    if (shown && i === (one ? c1[0] : c2[0])) lb = one ? d.l[0] : d.l[1];
    return { id: 'w' + i, t: q, c: one ? C.secondary : C.warning, lb: lb };
  });
  var f = cardFitBox(ctx, [toks], 28 * k + 6, w * 0.92, h * (nar ? 0.56 : 0.5), 3.0, nar ? 5 : 3), lh = f * 3.0;
  drawMorph(ctx, null, toks, 1, w / 2, h * 0.53, f, w * 0.92, lh);
  var v = clamp((t - 0.9) / 0.4, 0, 1);
  if (shown && v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, d.why, w / 2, h * 0.9, col, 16 * k + 4, 8, w - 8); ctx.restore(); }
  else if (!shown) { var hs = '藍框、橘框是兩件事：先想它們的關係，再選連接詞'; fitFont(ctx, hs, 15 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(hs, w / 2, h * 0.9); }
}

/* ===== 3. 句型轉換：a、b 兩種說法（s 主詞、b 動詞、k 句型字、k2 that、j 形容詞或名詞、r 其他） ===== */
var SO = [
  { lab: 'so…that 否定 ↔ too…to', na: 'so…that', nb: 'too…to', a: '[The box|s] [is|b] [so|k] [heavy|j] [that|k2] [I can’t carry it|r].', b: '[The box|s] [is|b] [too|k] [heavy|j] [for me to carry|r].',
    zh: '箱子太重了，我搬不動。', r: 'so + 形容詞 + that + 否定 = too + 形容詞 + (for 人) + to V；to carry 後面不再加 it' },
  { lab: 'so…that 肯定 ↔ enough to', na: 'so…that', nb: '…enough to', a: '[Tom|s] [is|b] [so|k] [tall|j] [that|k2] [he can touch the ceiling|r].', b: '[Tom|s] [is|b] [tall|j] [enough|k] [to touch the ceiling|r].',
    zh: 'Tom 高到摸得到天花板。', r: 'so + 形容詞 + that + 肯定 = 形容詞 + enough + to V（enough 放在形容詞後面）' },
  { lab: 'so…that ↔ such…that', na: 'so + 形容詞', nb: 'such + 名詞', a: '[The movie|s] [was|b] [so|k] [interesting|j] [that|k2] [we watched it twice|r].', b: '[It|s] [was|b] [such|k] [an interesting movie|j] [that|k2] [we watched it twice|r].',
    zh: '那部電影太有趣了，我們看了兩次。', r: 'so 後面接形容詞；such 後面接 (a/an) + 形容詞 + 名詞' },
  { lab: 'so that ↔ in order to', na: 'so that + 子句', nb: 'in order to + V', a: '[I|s] [got up early|b] [so that|k] [I could catch the first bus|r].', b: '[I|s] [got up early|b] [in order to|k] [catch the first bus|r].',
    zh: '我早起是為了趕上第一班公車。', r: 'so that + 主詞 + can／could + V = in order to + V（表示目的）' },
  { lab: 'not…until ↔ after', na: 'not…until', nb: 'after', a: '[He|s] [didn’t go to bed|b] [until|k] [he finished his homework|r].', b: '[He|s] [went to bed|b] [after|k] [he finished his homework|r].',
    zh: '他寫完功課才去睡覺。', r: 'not…until：直到…才；主要子句要用否定' },
  { lab: 'so + 形容詞 ↔ such + 複數名詞', na: 'so + 形容詞', nb: 'such + 複數名詞', a: '[They|s] [are|b] [so|k] [kind|j] [that|k2] [everyone likes them|r].', b: '[They|s] [are|b] [such|k] [kind people|j] [that|k2] [everyone likes them|r].',
    zh: '他們人很好，大家都喜歡他們。', r: 'such + 複數名詞或不可數名詞：不加 a／an' }
];
function soToks(d, f) {
  return markToks(f ? d.b : d.a, { s: { c: C.secondary }, b: { c: C.border }, k: { c: C.purple, f: true, lb: f ? d.nb : d.na }, k2: { c: C.purple, f: true }, j: { c: C.warning }, r: { c: C.teal } });
}
function soPlain(d, f) { return markPlain(f ? d.b : d.a); }
function drawSo(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, d = SO[st.i];
  fitFont(ctx, d.lab, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.lab, w / 2, h * 0.08);
  [d.na, d.nb].forEach(function (n, j) {
    var on = !!st.f === !!j, cx = w / 2 + (j ? 1 : -1) * w * 0.2, fs = 16 * k + 4;
    ctx.font = font(fs, true); var pw = Math.min(ctx.measureText(n).width + fs * 1.6, w * 0.38), ph = fs * 1.9;
    rr(ctx, cx - pw / 2, h * 0.2 - ph / 2, pw, ph, ph / 2); ctx.fillStyle = on ? C.purple : '#fff'; ctx.fill(); ctx.strokeStyle = on ? C.purple : C.border; ctx.lineWidth = 1.5; ctx.stroke();
    fitFont(ctx, n, fs, pw * 0.88, true); ctx.fillStyle = on ? '#fff' : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, cx, h * 0.2 + 1);
  });
  ctx.font = font(18 * k + 4, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('=', w / 2, h * 0.2);
  var from = st.prev != null ? soToks(d, st.prev) : null, to = soToks(d, st.f);
  var f = cardFitBox(ctx, [to], 28 * k + 6, w * 0.92, h * 0.4, 3.0, w < 560 ? 4 : 2), lh = f * 3.0;
  drawMorph(ctx, from, to, from ? clamp(t / 0.8, 0, 1) : 1, w / 2, h * 0.5, f, w * 0.92, lh);
  var v = clamp((t - 0.8) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    ctx.font = font(16 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.zh, w / 2, h * 0.77);
    pill(ctx, d.r, w / 2, h * 0.89, C.purple, 15 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var SQ = [
  { s: 'The box is ___ heavy that I can’t carry it.', o: ['so', 'such', 'too', 'very'], a: 0, why: 'so + 形容詞 + that：太…以致於' },
  { s: 'It was ___ an interesting movie that we watched it twice.', o: ['such', 'so', 'too', 'very'], a: 0, why: 'such + a/an + 形容詞 + 名詞 + that' },
  { s: 'The box is too heavy for me ___.', o: ['to carry', 'carrying', 'carry it', 'to carry it'], a: 0, why: 'too…to V：主詞 the box 就是搬的東西，to carry 後面不加 it' },
  { s: 'Tom is tall ___ to touch the ceiling.', o: ['enough', 'so', 'too', 'such'], a: 0, why: '形容詞 + enough + to V：夠…可以…' },
  { s: 'I got up early ___ I could catch the first bus.', o: ['so that', 'such that', 'too', 'because'], a: 0, why: 'so that + 子句：為了…（目的）' },
  { s: 'He didn’t go to bed ___ he finished his homework.', o: ['until', 'when', 'so', 'if'], a: 0, why: 'not…until：直到寫完功課才睡' },
  { s: 'It is so hot today ___ we stay indoors.', o: ['that', 'because', 'so', 'until'], a: 0, why: 'so + 形容詞 + that + 結果' },
  { s: 'They are ___ kind people that everyone likes them.', o: ['such', 'such a', 'so', 'too'], a: 0, why: 'such + 複數名詞：不加 a' },
  { s: 'The soup is too hot ___ drink.', o: ['to', 'for', 'so', 'that'], a: 0, why: 'too + 形容詞 + to V：太…而不能…' },
  { s: 'She was ___ tired that she fell asleep at once.', o: ['so', 'such', 'too', 'enough'], a: 0, why: 'so + 形容詞 + that' },
  { s: 'Speak louder so ___ everyone can hear you.', o: ['that', 'as', 'to', 'for'], a: 0, why: 'so that + 子句：為了讓…' },
  { s: 'I didn’t know the truth ___ he told me.', o: ['until', 'so', 'though', 'because'], a: 0, why: 'not…until：直到他告訴我，我才知道' }
];

/* ===== 4. 題庫 ===== */
var TOPICS = {
  fut: { name: '主將從現' }, time: { name: '時間連接詞' }, cond: { name: '條件 if／unless' }, cause: { name: '原因 because／since' },
  though: { name: '讓步 although／though' }, purp: { name: '目的 so that' }, so: { name: 'so／such…that、too…to' }
};
var TOPIC_KEYS = ['fut', 'time', 'cond', 'cause', 'though', 'purp', 'so'];
var MC = [
  { src: '104 年會考', q: 'Tonight I’ll stay at the office until I ___ the work.', o: ['finish', 'am finishing', 'finished', 'will finish'], a: 0, t: 'fut', why: '主要子句是未來（I’ll stay），until 子句用現在式代替未來式：until I finish。' },
  { src: '113 年會考', q: 'John will stay with his sister until he ___ an apartment.', o: ['will find', 'would find', 'finds', 'found'], a: 2, t: 'fut', why: '主要子句 will stay 是未來，until 子句用現在式 finds 代替未來式。' },
  { src: '114 年會考', q: 'Before she ___ about it, you should tell Daphne you broke her favorite cup.', o: ['asks', 'asked', 'was asking', 'will ask'], a: 0, t: 'fut', why: '「在她問起之前」是還沒發生的事，before 子句用現在式代替未來式：asks。' },
  { src: '110 年會考補考', q: 'John: Will you be at Linda’s party this Sunday? I’d like you to meet my girlfriend.\nTony: Sure, if Linda ___ me. But I haven’t got any call yet.', o: ['will invite', 'had invited', 'has invited', 'invites'], a: 3, t: 'fut', why: '如果 Linda 邀請我（還沒發生），if 條件子句用現在式代替未來式：invites。' },
  { src: '112 年會考', q: 'If we play some interesting games in class, there ___ more fun in learning English.', o: ['are', 'has', 'will be', 'will have'], a: 2, t: 'fut', why: 'if 子句用現在式 play，主要子句說將來的結果，用 there will be。' },
  { src: '111 年會考補考', q: '___ you don’t have time for dinner tonight, perhaps we can just have a quick drink together.', o: ['Before', 'If', 'Until', 'When'], a: 1, t: 'cond', why: '「如果」你今晚沒空吃晚餐，我們也許就喝杯飲料：條件用 If。' },
  { src: '110 年會考補考', q: 'The famous writer likes to write at this coffee shop. He comes in the early morning and stays here writing ___ it is closed.', o: ['after', 'because', 'until', 'when'], a: 2, t: 'time', why: '從一大早一直寫「直到」打烊，持續的動作 + until。' },
  { src: '110 年會考', q: 'Our teacher Ms. Wu seldom laughs, but when she ___, everyone in the same building can hear her.', o: ['can', 'does', 'has', 'will'], a: 1, t: 'time', why: 'when 子句裡用 does 代替前面的 laughs（一般的習慣，現在式），不用 will。' },
  { src: '104 年會考', q: 'No one thought James would appear at Katie’s party. So when he ___, everyone was surprised and could not believe their eyes.', o: ['would', 'was', 'had', 'did'], a: 3, t: 'time', why: 'when 子句用 did 代替前面的 appear（過去式），意思是「當他真的出現時」。' },
  { src: '107 年會考', q: 'The ___ is so strong today that my hair keeps blowing in the air.', o: ['rain', 'snow', 'sun', 'wind'], a: 3, t: 'so', why: 'so + 形容詞 + that：風「太強」，結果頭髮一直被吹起來；看結果選 wind。' },
  { src: '106 年會考', q: 'Sabine walks so ___ in the apartment that sometimes you don’t even know she’s just passed by. You wonder if her feet ever touch the floor.', o: ['freely', 'lightly', 'shyly', 'slowly'], a: 1, t: 'so', why: 'so + 副詞 + that：走路「很輕」，結果你根本不知道她剛走過。' },
  { src: '110 年會考', q: 'Jimmy would not get up for breakfast, ___ his dad had already tried to pull him from his bed several times.', o: ['although', 'because', 'if', 'until'], a: 0, t: 'though', why: '爸爸試了好幾次，他還是不起床，前後相反，用 although「雖然」。' },
  { src: '自編', q: 'I will call you as soon as I ___ at the airport.', o: ['arrive', 'will arrive', 'arrived', 'arriving'], a: 0, t: 'fut', why: 'as soon as 子句用現在式代替未來式。' },
  { src: '自編', q: 'If it ___ tomorrow, the sports day will be put off.', o: ['will rain', 'rains', 'rained', 'is raining'], a: 1, t: 'fut', why: 'if（如果）條件子句用現在式 rains。' },
  { src: '自編', q: 'Can you tell me when he ___ back? When he ___ back, I’ll give him the book.', o: ['comes; comes', 'will come; comes', 'will come; will come', 'comes; will come'], a: 1, t: 'fut', why: '第一個 when 是名詞子句（何時），照實際時間用 will come；第二個 when 是時間子句（當…時），用現在式 comes。' },
  { src: '自編', q: 'You will be late for school ___ you hurry up.', o: ['if', 'unless', 'because', 'although'], a: 1, t: 'cond', why: '「除非」你快一點，否則會遲到 → unless。' },
  { src: '自編', q: '___ she was very tired, she kept working.', o: ['Because', 'Although', 'If', 'Unless'], a: 1, t: 'though', why: '很累卻還繼續工作，前後相反 → Although。' },
  { src: '自編', q: 'We stayed at home ___ it was raining heavily.', o: ['because', 'although', 'unless', 'until'], a: 0, t: 'cause', why: '下大雨是待在家的原因 → because。' },
  { src: '自編', q: 'Mom spoke quietly ___ the baby could sleep.', o: ['so that', 'because', 'although', 'until'], a: 0, t: 'purp', why: '小聲說話是「為了」讓寶寶睡覺 → so that。' },
  { src: '自編', q: 'The question is ___ difficult that nobody can answer it.', o: ['so', 'such', 'too', 'very'], a: 0, t: 'so', why: 'so + 形容詞 + that。' },
  { src: '自編', q: 'It was ___ a hot day that we all went swimming.', o: ['so', 'such', 'too', 'very'], a: 1, t: 'so', why: 'such + a + 形容詞 + 名詞 + that。' },
  { src: '自編', q: 'The boy is too young ___ to school.', o: ['go', 'to go', 'going', 'goes'], a: 1, t: 'so', why: 'too + 形容詞 + to V：太小而不能上學。' },
  { src: '自編', q: 'He is old ___ to drive a car.', o: ['enough', 'so', 'too', 'such'], a: 0, t: 'so', why: '形容詞 + enough + to V：年紀夠大，可以開車。' },
  { src: '自編', q: 'I didn’t go to bed ___ my mom came home.', o: ['until', 'while', 'because', 'so'], a: 0, t: 'time', why: 'not…until：直到媽媽回家我才睡。' },
  { src: '自編', q: 'My father was cooking ___ I was doing my homework.', o: ['while', 'until', 'unless', 'although'], a: 0, t: 'time', why: '兩件事同時進行 → while。' },
  { src: '自編', q: '___ you have finished your work, you can go out and play.', o: ['Since', 'Although', 'Unless', 'Until'], a: 0, t: 'cause', why: '「既然」你做完了，就可以出去玩 → Since。' },
  { src: '自編', q: 'Kevin was ___ excited that he couldn’t sleep last night.', o: ['so', 'such', 'too', 'enough'], a: 0, t: 'so', why: 'so + 形容詞 + that。' },
  { src: '自編', q: 'Wash your hands ___ you have dinner.', o: ['before', 'unless', 'although', 'so that'], a: 0, t: 'time', why: '吃飯「之前」先洗手 → before。' }
];
var FILL = [
  { src: '自編', q: 'I will call you when I ___ (get) home.', a: ['get'], t: 'fut', why: '時間子句用現在式代替未來式。' },
  { src: '自編', q: 'If it ___ (be) sunny tomorrow, we will go hiking.', a: ['is'], t: 'fut', why: '條件子句用現在式 is。' },
  { src: '自編', q: 'Tom will tell us the news as soon as he ___ (arrive).', a: ['arrives'], t: 'fut', why: 'as soon as 子句用現在式；he 單數 → arrives。' },
  { src: '自編', q: 'Please wait here until I ___ (come) back.', a: ['come'], t: 'fut', why: 'until 子句用現在式。' },
  { src: '自編', q: 'After she ___ (finish) her homework, she will watch TV.', a: ['finishes'], t: 'fut', why: 'after 子句用現在式；she 單數 → finishes。' },
  { src: '自編', q: 'I don’t know if he ___ (come) tomorrow.（if = 是否）', a: ['will come'], t: 'fut', why: 'if 是「是否」，名詞子句照實際時間 → will come。' },
  { src: '自編', q: 'The box is ___ heavy that I can’t carry it.', a: ['so'], t: 'so', why: 'so + 形容詞 + that。' },
  { src: '自編', q: 'It was ___ a nice day that we went to the beach.', a: ['such'], t: 'so', why: 'such + a + 形容詞 + 名詞 + that。' },
  { src: '自編', q: 'The tea is too hot for me ___ drink.', a: ['to'], t: 'so', why: 'too + 形容詞 + for 人 + to V。' },
  { src: '自編', q: 'Ben is tall ___ to reach the top shelf.', a: ['enough'], t: 'so', why: '形容詞 + enough + to V。' },
  { src: '自編', q: 'He didn’t leave ___ the rain stopped.', a: ['until'], t: 'time', why: 'not…until：直到雨停才離開。' },
  { src: '自編', q: '___ it was late, he kept working.（雖然）', a: ['although', 'though'], t: 'though', why: '雖然 → Although／Though，後面不加 but。' },
  { src: '自編', q: 'You will fail the test ___ you study hard.（除非）', a: ['unless'], t: 'cond', why: '除非 → unless。' },
  { src: '自編', q: 'Speak louder so ___ everyone can hear you.', a: ['that'], t: 'purp', why: 'so that + 子句：為了讓…' },
  { src: '自編', q: 'We didn’t go out ___ it was raining.（因為）', a: ['because'], t: 'cause', why: '因為 → because。' },
  { src: '自編', q: 'Tell me as ___ as you get the result.', a: ['soon'], t: 'time', why: 'as soon as：一…就…' }
];
var CLOZE = {
  title: '短文填空：畢業旅行前的訊息',
  direction: '每格填一個字（括號內的動詞要改成正確形式）。先想兩件事的關係，再注意主將從現與 so…that、too…to 句型。',
  parts: ['Hi Amy, our class trip is next Friday, and I am ', 0, ' excited that I can’t sleep! Mr. Wang says the bus will leave ', 1, ' everyone arrives at school. If it ', 2,
    ' that day, we will visit the science museum instead. ', 3, ' the museum is far from our school, it is really fun. Please bring a jacket so ', 4, ' you won’t feel cold on the bus. We can’t buy snacks ', 5,
    ' the teacher says it’s OK. I will call you as soon as I ', 6, ' the trip schedule. The trip is ', 7, ' short for us to visit everything, so we will choose three places. Last year’s trip was ', 8, ' a fun trip that everyone wanted to go again!'],
  blanks: [
    { v: '', a: ['so'], t: 'so', why: 'so + 形容詞 + that：興奮到睡不著。' },
    { v: '', a: ['when', 'after', 'once'], t: 'time', why: '大家到校「的時候／之後」出發 → when／after。' },
    { v: 'rain', a: ['rains'], t: 'fut', why: '條件子句用現在式代替未來式；it 單數 → rains。' },
    { v: '', a: ['although', 'though'], t: 'though', why: '雖然遠、卻很好玩 → Although／Though。' },
    { v: '', a: ['that'], t: 'purp', why: 'so that：為了不在車上覺得冷。' },
    { v: '', a: ['unless'], t: 'cond', why: '「除非」老師說可以，否則不能買零食 → unless。' },
    { v: 'get', a: ['get'], t: 'fut', why: 'as soon as 子句用現在式代替未來式。' },
    { v: '', a: ['too'], t: 'so', why: 'too + 形容詞 + for 人 + to V：時間太短，沒辦法全部參觀。' },
    { v: '', a: ['such'], t: 'so', why: 'such + a + 形容詞 + 名詞 + that。' }
  ],
  note: '時間、條件子句用現在式代替未來式；so 接形容詞，such 接名詞；too…to 表示「太…而不能」。'
};

/* ===== 5. 講師場景 ===== */
var PANELS = {
  what: { title: '副詞子句：說明時間、條件、原因', cols: [
    { h: '時間', c: 'secondary', rows: [['🏠', 'I will call you when I get home.', 'ok']] },
    { h: '條件', c: 'teal', rows: [['🌧️', 'If it rains, we will stay at home.', 'ok']] },
    { h: '原因／讓步', c: 'warning', rows: [['🥶', 'We stayed home because it was cold.', 'ok'], ['☔', 'Although it rained, we went out.', 'ok']] }] },
  fut: { title: '主將從現：子句用現在式代替未來式', cols: [
    { h: '✗ 子句也用 will', c: 'primary', rows: [['', 'I will call you when I will get home.', 'ng'], ['', 'If it will rain, we will stay home.', 'ng']] },
    { h: '✓ 子句用現在式', c: 'success', rows: [['📞', 'I will call you when I get home.', 'ok'], ['🌧️', 'If it rains, we will stay home.', 'ok']] }] },
  ifdiff: { title: 'if、when 是名詞子句還是副詞子句？', stack: true, cols: [
    { h: '名詞子句（是否／何時，當受詞）：照實際時間', c: 'warning', rows: [['❔', 'I don’t know if he will come tomorrow.', 'ok'], ['🕐', 'Do you know when he will come back?', 'ok']] },
    { h: '副詞子句（如果／當…時）：現在式代替未來式', c: 'teal', rows: [['☀️', 'If he comes, I will tell him.', 'ok'], ['📖', 'When he comes back, I will give him the book.', 'ok']] }] },
  dodid: { title: 'when 子句裡的 does／did：代替前面的動詞', stack: true, cols: [
    { h: '現在的習慣 → does', c: 'secondary', rows: [['😂', 'Ms. Wu seldom laughs, but when she does, everyone can hear her.', 'ok', 'does = laughs']] },
    { h: '過去的事 → did', c: 'warning', rows: [['🎉', 'No one thought James would appear. So when he did, everyone was surprised.', 'ok', 'did = appeared']] }] },
  rel: { title: '副詞子句的連接詞', cols: [
    { h: '時間', c: 'secondary', rows: [['🕐', 'when／while', ''], ['⏮', 'before／after', ''], ['⏳', 'until', ''], ['⚡', 'as soon as', '']] },
    { h: '條件、原因', c: 'teal', rows: [['❔', 'if 如果', ''], ['🚫', 'unless 除非', ''], ['💡', 'because／since', '']] },
    { h: '讓步、目的', c: 'purple', rows: [['🔄', 'although／though', ''], ['🎯', 'so that 為了', '']] }] },
  so: { title: 'so／such…that：太…以致於', cols: [
    { h: 'so + 形容詞／副詞 + that', c: 'purple', rows: [['☀️', 'It is so hot today that we stay indoors.', 'ok'], ['🏃', 'He runs so fast that nobody can catch him.', 'ok']] },
    { h: 'such + (a/an) + 形容詞 + 名詞 + that', c: 'warning', rows: [['🎬', 'It was such an interesting movie that we watched it twice.', 'ok'], ['😊', 'They are such kind people that everyone likes them.', 'ok']] }] },
  sum: { title: '總整理：副詞子句', cols: [
    { h: '主將從現', c: 'success', rows: [['⏳', 'when／before／until／if', ''], ['✅', '子句用現在式', ''], ['❔', '名詞子句照實際時間', '']] },
    { h: '連接詞', c: 'secondary', rows: [['🕐', '時間、條件', ''], ['💡', '原因、讓步', ''], ['🎯', '目的 so that', '']] },
    { h: '句型', c: 'purple', rows: [['🔁', 'so…that = too…to', ''], ['📏', '…enough to', ''], ['🌙', 'not…until 直到…才', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var ps;
  if (s.type === 'fut') { ps = now - startAt > 1600; drawFut(ctx, w, h, { i: s.i, ok: ps, prev: ps ? false : null }, ps ? startAt + 1600 : startAt, now); }
  else if (s.type === 'rel') { var sh = now - startAt > 1800; drawRel(ctx, w, h, RQ[s.i], sh ? startAt + 1800 : startAt, now, sh); }
  else if (s.type === 'so') { ps = now - startAt > 1800; drawSo(ctx, w, h, { i: s.i, f: ps ? 1 : 0, prev: ps ? 0 : null }, ps ? startAt + 1800 : startAt, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}
function mixOpts(d) { return shuffle(d.o.slice()); }
function mixAns(d, o) { return o.indexOf(d.o[d.a]); }

/* ===== 6. 分頁：主將從現 ===== */
var ft = { i: 0, ok: false, prev: null, changeAt: 0, auto: true };
function ftRender() {
  buildChips('ftSel', FT.map(function (d, i) { return { k: i, label: markPlain(d.r) }; }), ft.i, function (q) { ftPick(q); });
  buildChips('ftForm', [{ k: 0, label: '❌ 常見錯誤' }, { k: 1, label: '✅ 正確寫法' }], ft.ok ? 1 : 0, function (q) { ft.prev = ft.ok; ft.ok = !!q; ft.auto = false; ft.changeAt = performance.now(); ftRender(); });
  var d = FT[ft.i], s = ftPlain(d, true);
  $('ftOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>　' + esc(d.zh) + (d.src ? '（' + esc(d.src) + '）' : '') +
    '<br><span style="color:' + C.primary + '">✗ <s class="en">' + esc(ftPlain(d, false)) + '</s></span>';
}
function ftPick(i) { ft.i = i; ft.ok = false; ft.prev = null; ft.auto = true; ft.changeAt = performance.now(); ftRender(); }
function ftTick(now) { if (ft.auto && !ft.ok && now - ft.changeAt > 1400) { ft.prev = false; ft.ok = true; ft.auto = false; ft.changeAt = now; ftRender(); } }
var fq = makeQuiz({
  p: 'fq', items: FQ, n: 8, type: 'fut', pool: 'fut', name: '主將從現', title: '⏳ 挑戰：空格用哪一個動詞形式？（每輪 8 題）',
  opts: mixOpts, ans: mixAns, qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function () { return 'fut'; }, why: function (d) { return d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); }
});
var FT_ROWS = [
  ['when／as soon as', '當…時／一…就…', 'I will call you when I get home. / I will text you as soon as I arrive.'],
  ['before／after', '在…之前／之後', 'Before she asks about it, you should tell Daphne. / After I finish my homework, I will watch TV.'],
  ['until', '直到…', 'Tonight I’ll stay at the office until I finish the work.'],
  ['if／unless', '如果／除非', 'If it rains tomorrow, we will stay at home. / You will miss the bus unless you hurry.'],
  ['對照：名詞子句', 'if 是否、when 何時：照實際時間用 will', 'I don’t know if it will rain tomorrow. / Do you know when he will come back?']
];
function ftTable() { $('ftTable').innerHTML = '<tr><th>連接詞</th><th>意思</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(FT_ROWS); }

/* ===== 7. 分頁：選連接詞 ===== */
var rq = makeQuiz({
  p: 'rlq', items: RQ, n: 10, type: 'rel', pool: 'rel', name: '副詞子句連接詞', title: '🔗 挑戰：兩件事是什麼關係？選對連接詞（每輪 10 題）',
  opts: function (d) { return shuffle(d.opts.slice()); }, ans: function (d, o) { return o.indexOf(d.a); },
  qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function (d) { return d.k; }, cat: function (d) { return 'rl:' + d.k; }, why: function (d) { return d.why; }, full: rqFull
});
var RL_ROWS = [
  ['時間', 'when、while、before、after、until、as soon as', 'I was reading a book when the phone rang. / Call me as soon as you arrive at the station.'],
  ['條件', 'if 如果、unless 除非（= if … not）', 'If you don’t have time for dinner tonight, perhaps we can just have a quick drink together. / You will miss the bus unless you hurry.'],
  ['原因', 'because 因為、since 既然', 'We stayed at home because it was too cold. / Since you are free, why not come with us?'],
  ['讓步', 'although／though 雖然（不和 but 連用）', 'Although it was raining, we still went hiking.'],
  ['目的', 'so that 為了（後面常接 can／could）', 'Mom turned off the TV so that the baby could sleep well.']
];
function rlTable() { $('rlTable').innerHTML = '<tr><th>關係</th><th>連接詞</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(RL_ROWS); }

/* ===== 8. 分頁：句型轉換 ===== */
var so = { i: 0, f: 0, prev: null, changeAt: 0 };
function soRender() {
  buildChips('soSel', SO.map(function (d, i) { return { k: i, label: d.lab }; }), so.i, function (q) { so.i = q; so.f = 0; so.prev = null; so.changeAt = performance.now(); soRender(); });
  var d = SO[so.i];
  buildChips('soForm', [{ k: 0, label: d.na }, { k: 1, label: d.nb }], so.f, function (q) { so.prev = so.f; so.f = q; so.changeAt = performance.now(); soRender(); });
  var a = soPlain(d, 0), b = soPlain(d, 1);
  $('soOut').innerHTML = sayBtn(enKey(a)) + '<span class="en"' + (so.f ? '' : ' style="font-weight:700"') + '>' + esc(a) + '</span><br>= ' + sayBtn(enKey(b)) + '<span class="en"' + (so.f ? ' style="font-weight:700"' : '') + '>' + esc(b) + '</span>　' + esc(d.zh) +
    '<br><span style="color:' + C.purple + '">' + esc(d.r) + '</span>';
}
var sq = makeQuiz({
  p: 'sq', items: SQ, n: 8, type: 'so', pool: 'so', name: '句型', title: '🔁 挑戰：so／such／too／enough／until（每輪 8 題）',
  opts: mixOpts, ans: mixAns, qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function () { return 'so'; }, why: function (d) { return d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); }
});
var SO_ROWS = [
  ['so…that', 'so + 形容詞／副詞 + that（太…以致於）', 'It is so hot today that we stay indoors. / He runs so fast that nobody can catch him.'],
  ['such…that', 'such + (a/an) + 形容詞 + 名詞 + that', 'It was such an interesting movie that we watched it twice.'],
  ['too…to', 'too + 形容詞 + (for 人) + to V（太…而不能）', 'The box is too heavy for me to carry.'],
  ['…enough to', '形容詞 + enough + to V（夠…可以）', 'Tom is tall enough to touch the ceiling.'],
  ['not…until', '直到…才', 'He didn’t go to bed until he finished his homework.']
];
function soTable() { $('soTable').innerHTML = '<tr><th>句型</th><th>結構</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(SO_ROWS); }

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  FT.forEach(function (d) { out.push(ftPlain(d, true)); });
  FQ.concat(SQ).forEach(function (d) { out.push(d.s.replace('___', d.o[d.a])); });
  RQ.forEach(function (d) { out.push(rqFull(d)); });
  SO.forEach(function (d) { out.push(soPlain(d, 0), soPlain(d, 1)); });
  FT_ROWS.concat(RL_ROWS, SO_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g10 = {
  tabs: [{ id: 'fut', label: '⏳ 主將從現' }, { id: 'rel', label: '🔗 選連接詞' }, { id: 'so', label: '🔁 句型轉換' }],
  mindmap: {
    title: '副詞子句',
    root: { t: '什麼時候？為什麼？結果如何？', kids: [
      { t: '⏳ 主將從現', kids: [{ t: '主要子句 will；時間、條件子句用現在式', en: 'I will call you when I get home.' }, { t: 'until、before、as soon as 也一樣' }, { t: 'if 條件子句', en: 'If it rains tomorrow, we will stay at home.' }, { t: '對照：名詞子句照實際時間', en: 'I don’t know if he will come tomorrow.' }] },
      { t: '🔗 選連接詞', kids: [{ t: '時間：when、while、before、after、until' }, { t: '條件：if；unless＝if … not', en: 'You will miss the bus unless you hurry.' }, { t: '原因：because、since' }, { t: '讓步：although（不加 but）', en: 'Although it was raining, we still went hiking.' }, { t: '目的：so that＋can／could', en: 'Mom turned off the TV so that the baby could sleep well.' }] },
      { t: '🔁 句型轉換', kids: [{ t: 'so＋形容詞＋that；such＋名詞＋that', en: 'It was such an interesting movie that we watched it twice.' }, { t: 'too … to＝so … that … can’t', en: 'The box is too heavy for me to carry.' }, { t: 'enough to' }, { t: 'not … until：直到…才' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'when I will get home ✗ → when I get home' }, { t: 'Although…, but… ✗' }, { t: 'unless you don’t ✗（重複否定）' }, { t: 'when she does：does 代替前面的動詞' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '副詞子句填空', fillTitle: '填空：每格填一個字（或括號內動詞的正確形式）', fillHolder: '輸入答案' },
  stat2: {
    title: '🔗 選連接詞挑戰：各關係正確率',
    groups: RK_KEYS.map(function (q) { return { label: RK[q].lab, cats: ['rl:' + q], color: function () { return C[RK[q].c]; } }; })
  },
  recTypes: { fut: { label: '⏳ 主將從現', c: '--success' }, rel: { label: '🔗 連接詞挑戰', c: '--warning' }, so: { label: '🔁 句型挑戰', c: '--purple' } },
  pools: [{ id: 'fut', label: '主將從現錯題', cls: 'blue' }, { id: 'rel', label: '連接詞錯題', cls: 'purple' }, { id: 'so', label: '句型錯題', cls: 'green' }],
  demoTitle: '🧭 先找兩件事的關係、再看時間：解題示範',
  demoHint: '💡 解題三步：① 先看兩件事是什麼關係：時間、條件、原因、讓步，還是目的，選對連接詞；② 主要子句是未來（will、祈使句、should），時間和條件子句就用現在式代替未來式（if／when 當「是否／何時」時例外）；③ so 接形容詞、such 接名詞，too…to 是「太…而不能」。',
  prTips: '<b class="ttl">📌 會考副詞子句常見考法</b>' +
    '<div>① <span class="hl">主將從現：until／before／if 子句用現在式</span>（104、110 補考、113、114 年會考）。</div>' +
    '<div>② <span class="hlt">看兩件事的關係選連接詞：until、if、although</span>（110、110 補考、111 補考）。</div>' +
    '<div>③ <span class="hlg">so…that 看結果選字：wind、lightly</span>（106、107 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { fut: 'success', time: 'secondary', cond: 'teal', cause: 'warning', though: 'purple', purp: 'primary', so: 'purple' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    ftRender(); fq.start(); ftTable();
    rq.start(); rlTable();
    soRender(); sq.start(); soTable();
  },
  onTab: function (id, now) {
    if (id === 'fut') { ft.ok = false; ft.prev = null; ft.auto = true; ft.changeAt = now; ftRender(); }
    if (id === 'rel') rq.at = now;
    if (id === 'so') { so.prev = null; so.changeAt = now; }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'fut') { ftTick(now); c = fitCanvas('cvFut'); if (c) drawFut(c.ctx, c.w, c.h, ft, ft.changeAt, now); }
    else if (tab === 'rel') { c = fitCanvas('cvRel'); if (c && !rq.over) drawRel(c.ctx, c.w, c.h, rq.cur(), rq.at, now, rq.ans != null); }
    else if (tab === 'so') { c = fitCanvas('cvSo'); if (c) drawSo(c.ctx, c.w, c.h, so, so.changeAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'fut') { goTab('fut'); fq.start(items); scrollToId('fqCard'); }
    else if (pool === 'so') { goTab('so'); sq.start(items); scrollToId('sqCard'); }
    else { goTab('rel'); rq.start(items); }
  }
};
return {
  _: { FT: FT, FQ: FQ, RQ: RQ, RK: RK, SO: SO, SQ: SQ, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, ft: ft, so: so, fq: fq, rq: rq, sq: sq,
    ftPlain: ftPlain, ftToks: ftToks, soPlain: soPlain, rqFull: rqFull, ftPick: ftPick, ftRender: ftRender, soRender: soRender,
    drawFut: drawFut, drawRel: drawRel, drawSo: drawSo, allEn: allEn }
};
})();
