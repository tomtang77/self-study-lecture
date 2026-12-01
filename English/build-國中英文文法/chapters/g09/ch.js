var G09 = (function () {
/* ===== 1. 問句放進句子：f = 三個階段的標記句（m 主要子句、w 引導詞、x 助動詞／be、s 主詞、v 動詞、r 其他） ===== */
var IQ = [
  { f: ['[How|w] [do|x] [you|s] [manage|v] [your lunch breaks|r]?', '[Could you tell me|m] [how|w] [do|x] [you|s] [manage|v] [your lunch breaks|r]?', '[Could you tell me|m] [how|w] [you|s] [manage|v] [your lunch breaks|r]?'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 how', '② 去掉 do，主詞 you 在前、動詞在後'], zh: '可以告訴我你怎麼安排午休嗎？', note: '句尾的問號是跟著主要子句 Could you tell me …?' },
  { f: ['[Where|w] [is|x] [the station|s]?', '[Can you tell me|m] [where|w] [is|x] [the station|s]?', '[Can you tell me|m] [where|w] [the station|s] [is|x]?'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 where', '② be 動詞 is 搬到主詞 the station 後面'], zh: '可以告訴我車站在哪裡嗎？', note: '不寫 where is the station' },
  { f: ['[Can|x] [you|s] [come|v] [and sing the song|r]?', '[Grandma asked|m] [if|w] [can|x] [you|s] [come|v] [and sing the song|r]?', '[Grandma asked|m] [if|w] [I|s] [could|x] [come|v] [and sing the song|r].'],
    st: ['① Yes/No 問句 → 加 if（是否）', '② 主詞在前：you → I；asked 是過去式 → can 變 could'], zh: '奶奶問我能不能來唱這首歌。', note: '主要子句是直述句，句尾用句號' },
  { f: ['[Will|x] [he|s] [come|v] [tomorrow|r]?', '[I don’t know|m] [if|w] [will|x] [he|s] [come|v] [tomorrow|r]?', '[I don’t know|m] [if|w] [he|s] [will|x] [come|v] [tomorrow|r].'],
    st: ['① Yes/No 問句 → 加 if（是否）', '② 主詞 he 在前，will 在後'], zh: '我不知道他明天會不會來。', note: 'if 是「是否」：照實際時間用 will' },
  { f: ['[When|w] [will|x] [the summer camp|s] [start|v]?', '[Do you know|m] [when|w] [will|x] [the summer camp|s] [start|v]?', '[Do you know|m] [when|w] [the summer camp|s] [will|x] [start|v]?'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 when', '② 主詞 the summer camp 在前，will 在後'], zh: '你知道夏令營什麼時候開始嗎？', note: '問號跟著主要子句 Do you know …?' },
  { f: ['[Who|w] [called|v] [you|r]?', '[Do you know|m] [who|w] [called|v] [you|r]?', '[Do you know|m] [who|w] [called|v] [you|r]?'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 who', '② who 本身就是主詞，語序不用改'], zh: '你知道是誰打電話給你嗎？', note: '疑問詞當主詞：語序不變' },
  { f: ['[What|w] [does|x] [it|s] [mean|v]?', '[Brad didn’t know|m] [what|w] [does|x] [it|s] [mean|v]?', '[Brad didn’t know|m] [what|w] [it|s] [meant|v].'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 what', '② 去掉 does；didn’t know 是過去式 → mean 改成 meant'], zh: 'Brad 不知道那是什麼意思。', note: '去掉 do／does／did，動詞換回該有的形式' },
  { f: ['[Why|w] [was|x] [I|s] [kicked off the team|v]?', '[Jerry wanted to know|m] [why|w] [was|x] [I|s] [kicked off the team|v]?', '[Jerry wanted to know|m] [why|w] [he|s] [was|x] [kicked off the team|v].'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 why', '② was 搬到主詞後面；I → he'], zh: 'Jerry 想知道他為什麼被踢出球隊。', note: '112 年會考：wanted to know why …' },
  { f: ['[I|s] [will come|v].', '[He said|m] [(that)|w] [I|s] [will come|v].', '[He said|m] [(that)|w] [he|s] [would come|v].'],
    st: ['① 直述句 → 用 that（可以省略）', '② 人稱 I → he；said 是過去式 → will 變 would'], zh: '他說他會來。', note: '主要子句過去式，子句也用過去的時態' },
  { f: ['[How|w] [does|x] [my boss|s] [feel|v] [about me|r]?', '[Alan wants to know|m] [how|w] [does|x] [my boss|s] [feel|v] [about me|r]?', '[Alan wants to know|m] [how|w] [his boss|s] [feels|v] [about him|r].'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 how', '② 去掉 does，feel 加 s；my → his、me → him'], zh: 'Alan 想知道老闆對他的看法。', note: '115 年會考：wants to know how …' },
  { f: ['[Should|x] [I|s] [bring|v] [an umbrella|r]?', '[I don’t know|m] [whether|w] [should|x] [I|s] [bring|v] [an umbrella|r]?', '[I don’t know|m] [whether|w] [I|s] [should|x] [bring|v] [an umbrella|r].'],
    st: ['① Yes/No 問句 → 加 whether（是否）', '② 主詞 I 在前，should 在後'], zh: '我不知道該不該帶傘。', note: '109 年會考補考：I don’t know whether …' },
  { f: ['[Where|w] [did|x] [you|s] [get|v] [this card|r]?', '[Tell me|m] [where|w] [did|x] [you|s] [get|v] [this card|r]?', '[Tell me|m] [where|w] [you|s] [got|v] [this card|r].'],
    st: ['① 疑問詞問句 → 用原來的疑問詞 where', '② 去掉 did，get 改回過去式 got'], zh: '告訴我你在哪裡拿到這張卡片。', note: '去掉 did，動詞改成過去式' }
];
var IQ_ST = { m: 'secondary', w: 'purple', x: 'warning', s: 'teal', v: 'success', r: 'border' };
function iqToks(d, step) {
  var sty = {};
  Object.keys(IQ_ST).forEach(function (q) { sty[q] = { c: C[IQ_ST[q]] }; });
  if (step === 0) { sty.x.lb = '助動詞／be'; sty.s.lb = '主詞'; }
  if (step === 1) { sty.m.lb = '主要子句'; sty.w.lb = '引導詞'; sty.w.f = true; }
  if (step === 2) { sty.w.f = true; sty.s.lb = '主詞'; if (/\|x\]/.test(d.f[2])) sty.x.lb = '在主詞後'; else sty.v.lb = '動詞'; }
  return markToks(d.f[step], sty);
}
function iqPlain(d, step) { return markPlain(d.f[step == null ? 2 : step]); }
function drawOrder(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 800, 0, 1);
  var ttl = step === 0 ? '原本的問句：' + iqPlain(d, 0) : d.st[step - 1];
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var K = [iqToks(d, 0), iqToks(d, 1), iqToks(d, 2)];
  var f = cardFitBox(ctx, K, 28 * k + 6, w * 0.92, h * 0.42, 3.0, w < 560 ? 4 : 2), lh = f * 3.0, cy = h * 0.38;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  var dx = Math.min(w * 0.2, 150), dy = h * 0.67;
  [1, 2].forEach(function (n) {
    var x = w / 2 + (n - 1.5) * dx, on = step >= n;
    ctx.beginPath(); ctx.arc(x, dy, 11 * k + 5, 0, Math.PI * 2); ctx.fillStyle = on ? C.purple : '#fff'; ctx.fill();
    ctx.strokeStyle = on ? C.purple : C.border; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = font(13 * k + 4, true); ctx.fillStyle = on ? '#fff' : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), x, dy + 1);
    if (n < 2) { ctx.strokeStyle = step > n ? C.purple : C.border; ctx.beginPath(); ctx.moveTo(x + 13 * k + 6, dy); ctx.lineTo(x + dx - 13 * k - 6, dy); ctx.stroke(); }
  });
  if (step === 2 && a > 0.6) {
    ctx.save(); ctx.globalAlpha = clamp((a - 0.6) / 0.4, 0, 1);
    var fin = iqPlain(d, 2);
    fitFont(ctx, fin, 19 * k + 4, w * 0.94, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fin, w / 2, h * 0.78);
    ctx.font = font(15 * k + 4, false); ctx.fillStyle = C.muted; ctx.fillText(d.zh, w / 2, h * 0.86);
    pill(ctx, d.note, w / 2, h * 0.94, C.purple, 14 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var OR = [
  { s: 'Could you tell me ___?', o: ['how do you manage your lunch breaks', 'how you manage your lunch breaks', 'how did you manage your lunch breaks', 'you manage how your lunch breaks'], a: 1, why: '去掉 do，疑問詞 + 主詞 + 動詞；問的是平常的習慣，用現在式' },
  { s: 'Can you tell me ___?', o: ['where is the station', 'where the station is', 'the station is where', 'where does the station is'], a: 1, why: '直述句語序：where + 主詞 the station + is' },
  { s: 'My grandma asked me ___.', o: ['what am I doing', 'what I am doing', 'what was I doing', 'what I was doing'], a: 3, why: '直述句語序；asked 是過去式 → 子句用過去進行式 was doing' },
  { s: 'I don’t know ___.', o: ['when does the movie start', 'when the movie starts', 'when the movie start', 'when starts the movie'], a: 1, why: '去掉 does，動詞 start 跟著主詞加 s → when the movie starts' },
  { s: 'Do you know ___?', o: ['who is that girl', 'who that girl is', 'that girl is who', 'who does that girl is'], a: 1, why: 'who 在這裡不是主詞（that girl 才是），語序：who + that girl + is' },
  { s: 'I wonder ___ tomorrow.', o: ['if will he come', 'if he will come', 'will he come', 'if he comes'], a: 1, why: 'if（是否）+ 直述句；名詞子句照實際時間用 will come' },
  { s: 'Could you tell me ___?', o: ['how much does this bag cost', 'how much this bag costs', 'how much this bag cost', 'how much costs this bag'], a: 1, why: '去掉 does，cost 跟著主詞 this bag 加 s' },
  { s: 'Tom asked me ___.', o: ['where did I live', 'where I live', 'where I lived', 'where do I live'], a: 2, why: '直述句語序；asked 是過去式 → 子句用過去式 lived' },
  { s: 'Please tell me ___.', o: ['what is your name', 'what your name is', 'your name is what', 'what is it your name'], a: 1, why: '直述句語序：what + 主詞 your name + is' },
  { s: 'I want to know ___ English so well.', o: ['how did you learn', 'how you learned', 'how do you learn', 'how learned you'], a: 1, why: '去掉 did，動詞改回過去式 learned' },
  { s: 'Can you tell me ___?', o: ['which bus I should take', 'which bus should I take', 'I should take which bus', 'which bus do I should take'], a: 0, why: '疑問詞 which bus + 主詞 I + should take' },
  { s: 'Do you know ___ yesterday?', o: ['who called me', 'who did call me', 'who me called', 'did who call me'], a: 0, why: '疑問詞 who 當主詞，語序不變：who called me' }
];

/* ===== 2. 引導詞怎麼選：k = st 直述句、yn Yes/No 問句、wh 疑問詞問句 ===== */
var LK = {
  st: { lab: '直述句', to: 'that（可以省略）', c: 'teal' },
  yn: { lab: 'Yes/No 問句', to: 'if／whether（是否）', c: 'warning' },
  wh: { lab: '疑問詞問句', to: '原來的疑問詞', c: 'purple' }
};
var LK_KEYS = ['st', 'yn', 'wh'];
var LD = [
  { o: 'They saved a family’s pet.', s: 'Uncle Jason told me ___ they saved a family’s pet.', a: 'that', k: 'st', opts: ['that', 'if', 'what', 'how'] },
  { o: 'Can you come and sing the song?', s: 'Grandma asked ___ I could come and sing the song.', a: 'if', k: 'yn', opts: ['that', 'if', 'what', 'how'] },
  { o: 'Will he come tomorrow?', s: 'I don’t know ___ he will come tomorrow.', a: 'if', k: 'yn', opts: ['that', 'if', 'who', 'what'] },
  { o: 'Should I bring an umbrella?', s: 'I don’t know ___ I should bring an umbrella.', a: 'whether', k: 'yn', opts: ['that', 'whether', 'what', 'who'] },
  { o: 'Where is the museum?', s: 'I wonder ___ the museum is.', a: 'where', k: 'wh', opts: ['that', 'if', 'where', 'what'] },
  { o: 'When will the summer camp start?', s: '—Do you know ___ the summer camp will start? —Next Monday.', a: 'when', k: 'wh', opts: ['that', 'if', 'when', 'what'] },
  { o: 'Who called me?', s: 'Do you know ___ called me?', a: 'who', k: 'wh', opts: ['that', 'if', 'who', 'how'] },
  { o: 'What does the word mean?', s: 'Brad didn’t know ___ the word meant.', a: 'what', k: 'wh', opts: ['that', 'if', 'what', 'who'] },
  { o: 'Why did they decide to get married?', s: 'They often fight. No one knows ___ they decided to get married.', a: 'why', k: 'wh', opts: ['what', 'which', 'why', 'who'] },
  { o: 'Light travels faster than sound.', s: 'The teacher told us ___ light travels faster than sound.', a: 'that', k: 'st', opts: ['that', 'if', 'what', 'who'] },
  { o: 'Which club will you join?', s: 'Can you tell me ___ club you will join?', a: 'which', k: 'wh', opts: ['that', 'if', 'which', 'who'] },
  { o: 'Is the museum open on Monday?', s: 'Do you know ___ the museum is open on Monday?', a: 'if', k: 'yn', opts: ['that', 'if', 'what', 'who'] }
];
function ldAns(d) { return d.s.indexOf('___') === 0 ? cap(d.a) : d.a; }
function ldFull(d) { return d.s.replace('___', ldAns(d)); }
function drawLead(ctx, w, h, d, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, nar = w < 560, u = shown ? clamp((t - 0.2) / 0.7, 0, 1) : 0;
  var ttl = shown ? LK[d.k].lab + ' → ' + LK[d.k].to : '原本的句子是哪一種？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var q = '原句：「' + d.o + '」';
  fitFont(ctx, q, 18 * k + 4, w * 0.92, true, true); ctx.fillStyle = C.secondary; ctx.fillText(q, w / 2, h * 0.18);
  var bw = (w * 0.94 - w * 0.04) / 3, by = h * 0.36, bh = h * (nar ? 0.2 : 0.18), top = h * 0.24;
  LK_KEYS.forEach(function (q2, i) {
    var x = w * 0.03 + i * (bw + w * 0.02), on = shown && q2 === d.k, col = C[LK[q2].c];
    ctx.strokeStyle = on ? col : C.border; ctx.lineWidth = on ? 3 : 1.5;
    ctx.beginPath(); ctx.moveTo(w / 2, top); ctx.lineTo(x + bw / 2, by - 4); ctx.stroke();
    rr(ctx, x, by, bw, bh, 12); ctx.fillStyle = on ? hexA(col, 0.16) : '#fff'; ctx.fill(); ctx.strokeStyle = on ? col : hexA(col, 0.55); ctx.stroke();
    ctx.globalAlpha = shown && !on ? 0.5 : 1;
    fitFont(ctx, LK[q2].lab, 16 * k + 4, bw * 0.9, true); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(LK[q2].lab, x + bw / 2, by + bh * 0.32);
    fitFont(ctx, '→ ' + LK[q2].to, 14 * k + 4, bw * 0.92, false); ctx.fillStyle = C.text; ctx.fillText('→ ' + LK[q2].to, x + bw / 2, by + bh * 0.68);
    ctx.globalAlpha = 1;
  });
  var col = C[LK[d.k].c], toks = [];
  splitWords(d.s).forEach(function (q2, i) {
    if (q2.punct) { toks.push({ id: 'p' + i, t: q2.punct, c: null }); return; }
    if (q2 === '___') { toks.push(shown ? { id: 'b', t: ldAns(d), c: col, f: u > 0.4, lb: '引導詞' } : { id: 'b', t: '?', c: C.muted }); return; }
    toks.push({ id: 'w' + i, t: q2, c: C.border });
  });
  var f = cardFitBox(ctx, [toks], 24 * k + 6, w * 0.92, h * 0.28, 3.0, nar ? 4 : 2), lh = f * 3.0;
  drawMorph(ctx, null, toks, 1, w / 2, h * 0.73, f, w * 0.92, lh);
  if (!shown) { var hs = '原句是直述句、Yes/No 問句，還是疑問詞問句？'; fitFont(ctx, hs, 14 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(hs, w / 2, h * 0.95); }
}

/* ===== 3. 時態一致：主要子句現在式／過去式 ===== */
var TS = [
  { o: 'I am busy.', now: '[Tom says|m] [he|s] [is|v] busy.', past: '[Tom said|m] [he|s] [was|v] busy.', zh: 'Tom 說他很忙。', r: 'am／is → was' },
  { o: 'I will come.', now: '[He says|m] [he|s] [will come|v].', past: '[He said|m] [he|s] [would come|v].', zh: '他說他會來。', r: 'will → would' },
  { o: 'I can swim.', now: '[Amy says|m] [she|s] [can swim|v].', past: '[Amy said|m] [she|s] [could swim|v].', zh: 'Amy 說她會游泳。', r: 'can → could' },
  { o: 'I live in Taipei.', now: '[Ben says|m] [he|s] [lives|v] in Taipei.', past: '[Ben said|m] [he|s] [lived|v] in Taipei.', zh: 'Ben 說他住在台北。', r: '現在式 → 過去式' },
  { o: 'I am watching TV.', now: '[My brother says|m] [he|s] [is watching|v] TV.', past: '[My brother said|m] [he|s] [was watching|v] TV.', zh: '弟弟說他在看電視。', r: '現在進行式 → 過去進行式' },
  { o: 'Jerry will do well.', now: '[We are sure|m] [that|w] [Jerry|s] [will do|v] well.', past: '[We were sure|m] [that|w] [Jerry|s] [would do|v] well.', zh: '我們確信 Jerry 會做得很好。', r: 'will → would（109 年會考）' },
  { o: 'The earth goes around the sun.', now: '[The teacher says|m] [the earth|s] [goes|v] around the sun.', past: '[The teacher said|m] [the earth|s] [goes|v] around the sun.', zh: '老師說地球繞著太陽轉。', r: '不變的真理：還是用現在式', truth: true }
];
function tsToks(d, past) { return markToks(past ? d.past : d.now, { m: { c: past ? C.warning : C.secondary, f: true, lb: past ? '過去式' : '現在式' }, w: { c: C.purple }, s: { c: C.teal, lb: '主詞' }, v: { c: d.truth ? C.success : past ? C.warning : C.secondary, f: true, lb: d.truth ? '真理不變' : past ? '跟著改過去' : '照實際時間' } }); }
function tsPlain(d, past) { return markPlain(past ? d.past : d.now); }
function drawTense(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, d = TS[st.i];
  var ttl = st.past ? (d.truth ? '主要子句是過去式，但真理不變' : '主要子句是過去式 → 子句也改成過去') : '主要子句是現在式 → 子句照實際時間';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var q = '原本的話：「' + d.o + '」';
  fitFont(ctx, q, 18 * k + 4, w * 0.92, true, true); ctx.fillStyle = C.muted; ctx.fillText(q, w / 2, h * 0.2);
  var from = st.prev != null ? tsToks(d, st.prev) : null, to = tsToks(d, st.past);
  var f = cardFitBox(ctx, [to], 28 * k + 6, w * 0.92, h * 0.4, 3.0, w < 560 ? 3 : 1), lh = f * 3.0;
  drawMorph(ctx, from, to, from ? clamp(t / 0.8, 0, 1) : 1, w / 2, h * 0.46, f, w * 0.92, lh);
  var v = clamp((t - 0.8) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    ctx.font = font(16 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(d.zh, w / 2, h * 0.76);
    pill(ctx, st.past ? d.r : '主要子句現在式：子句不用改', w / 2, h * 0.88, st.past ? (d.truth ? C.success : C.warning) : C.secondary, 15 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 4. 題庫 ===== */
var TOPICS = {
  that: { name: 'that 子句' }, if: { name: 'if／whether（是否）' }, wh: { name: '疑問詞子句' },
  order: { name: '直述句語序' }, tense: { name: '時態一致' }, write: { name: '寫作句型' }
};
var TOPIC_KEYS = ['that', 'if', 'wh', 'order', 'tense', 'write'];
var MC = [
  { src: '106 年會考', q: 'We are surprised that Sally and Ray decided to get married. No one knows ___. They often fight with each other and are unhappy together.', o: ['why', 'where', 'when', 'how'], a: 0, t: 'wh', why: '他們常吵架又不快樂，沒人知道他們「為什麼」要結婚 → why；子句裡省略了 they decided to get married。' },
  { src: '107 年會考', q: 'Alice: Do you know ___ Grandma is going to visit us?\nWilly: It’s next week. She told me on the phone. And we’ll take her to the national park.', o: ['where', 'when', 'whether', 'why'], a: 1, t: 'wh', why: '回答是 next week（時間），問的是「什麼時候」→ when；子句用直述句語序 Grandma is going to。' },
  { src: '109 年會考', q: 'Jill: Have you decided ___ you will celebrate your 30th birthday?\nSue: Yeah, I’m going to have a big barbecue party.', o: ['how', 'where', 'what', 'when'], a: 0, t: 'wh', why: '回答「辦一個烤肉派對」說的是慶祝的「方式」→ how。' },
  { src: '112 年會考', q: 'Jerry wanted to know ___ he was kicked off the soccer team, but no one gave him a good reason.', o: ['where', 'when', 'whether', 'why'], a: 3, t: 'wh', why: '後面說沒人給他好的「理由」，他想知道的是「為什麼」→ why。' },
  { src: '115 年會考', q: 'Alan works hard in his new job, and he wants to know ___ his boss feels about him.', o: ['how', 'that', 'whether', 'why'], a: 0, t: 'wh', why: 'feel about 問「覺得怎麼樣」→ how；wants to know 後面不接 that。' },
  { src: '112 年會考（大陸考場）', q: 'Vincent’s little sister loves milk. That’s ___ you can see it at all her meals.', o: ['how', 'why', 'where', 'when'], a: 1, t: 'wh', why: '因為她愛喝牛奶，「這就是為什麼」每餐都看得到牛奶：That’s why + 結果。' },
  { src: '111 年會考', q: 'Don’t let the children swim in the river. We don’t know how ___ it is. It could be dangerous.', o: ['deep', 'far', 'long', 'thick'], a: 0, t: 'order', why: 'how + 形容詞 + 主詞 + 動詞：不知道河「有多深」，子句用直述句語序 how deep it is。' },
  { src: '109 年會考補考', q: 'The weather is always changing, so I don’t know ___ I should bring an umbrella when I go out.', o: ['how', 'what', 'where', 'whether'], a: 3, t: 'if', why: '原本是 Yes/No 問句「我該不該帶傘？」，放進句子裡用 whether（或 if）「是否」。' },
  { src: '112 年會考（大陸考場）', q: 'It broke Rex’s heart to find out ___ his dear son died in the earthquake.', o: ['that', 'what', 'which', 'who'], a: 0, t: 'that', why: '子句「他的兒子在地震中過世」是完整的直述句，find out 後面用 that 引導。' },
  { src: '109 年會考', q: 'We were so sure that Jerry ___ well on the difficult job. His past experience in other work showed he was the right guy for it. So when he failed, no one believed it.', o: ['had done', 'did', 'has done', 'would do'], a: 3, t: 'tense', why: '主要子句 were sure 是過去式，當時「認為他將會做得好」，過去的未來用 would do。' },
  { src: '113 年會考', q: 'I can’t tell you what I think of the movie because I ___ it. I’ll probably watch it this Saturday.', o: ['am not seeing', 'don’t see', 'haven’t seen', 'won’t see'], a: 2, t: 'tense', why: 'what I think of the movie 是名詞子句；到目前為止還沒看過 → 現在完成式 haven’t seen。' },
  { src: '112 年會考', q: 'Frank Kane is so good in the movie that many people ___ he will win the best actor prize.', o: ['expect', 'forget', 'notice', 'plan'], a: 0, t: 'that', why: 'expect + (that) 子句：大家「預期」他會得獎，that 省略。' },
  { src: '自編', q: 'Could you tell me ___?', o: ['how do you manage your lunch breaks', 'how did you manage your lunch breaks', 'how you manage your lunch breaks', 'you manage how your lunch breaks'], a: 2, t: 'order', why: '名詞子句用直述句語序；問的是平常的情況，用現在式。' },
  { src: '自編', q: '—Do you know ___ the summer camp will start? —Next Monday.', o: ['where', 'when', 'how', 'why'], a: 1, t: 'wh', why: '回答是時間 → when。' },
  { src: '自編', q: 'I don’t know if it ___ tomorrow. If it ___, we won’t go hiking.', o: ['will rain; rains', 'rains; rains', 'will rain; will rain', 'rains; will rain'], a: 0, t: 'if', why: '第一個 if 是「是否」（名詞子句），照實際時間用 will rain；第二個 if 是「如果」（條件），用現在式代替未來式 rains。' },
  { src: '自編', q: 'The teacher told us that light ___ much faster than sound.', o: ['travelled', 'will travel', 'travels', 'was travelling'], a: 2, t: 'tense', why: '不變的真理，不受主要子句過去式影響 → 現在式 travels。' },
  { src: '自編', q: 'My grandma asked me ___.', o: ['what am I doing', 'what I am doing', 'what was I doing', 'what I was doing'], a: 3, t: 'tense', why: '直述句語序；asked 是過去式 → 子句用過去進行式。' },
  { src: '自編', q: 'Can you tell me ___?', o: ['where is the post office', 'where the post office is', 'where was the post office', 'the post office is where'], a: 1, t: 'order', why: '直述句語序：where + 主詞 + is。' },
  { src: '自編', q: 'I wonder ___ Tom likes Japanese food.', o: ['that', 'if', 'what', 'which'], a: 1, t: 'if', why: '原句是 Yes/No 問句（Does Tom like…?）→ if（是否）。' },
  { src: '自編', q: 'Li Hui said that he ___ help me with my project.', o: ['will', 'would', 'can', 'is'], a: 1, t: 'tense', why: '主要子句 said 是過去式 → will 變 would。' },
  { src: '自編', q: 'Do you know ___ broke the window?', o: ['who', 'that', 'if', 'whether'], a: 0, t: 'wh', why: '問「誰」打破窗戶，who 在子句裡當主詞，語序不變。' },
  { src: '自編', q: 'I believe ___ we can make our school more beautiful.', o: ['that', 'if', 'what', 'how'], a: 0, t: 'write', why: 'I believe that …：表達看法，that 可以省略。' },
  { src: '自編', q: 'I hope ___ my advice is helpful to you.', o: ['that', 'if', 'what', 'whether'], a: 0, t: 'write', why: 'I hope that …：寫信結尾常用，that 可以省略。' },
  { src: '自編', q: 'Let me tell you ___ we spend our lunch break.', o: ['that', 'what', 'how', 'if'], a: 2, t: 'write', why: 'Let me tell you how …：告訴對方「怎麼」度過午休。' },
  { src: '自編', q: 'I’m not sure ___ he is at home or not.', o: ['that', 'whether', 'what', 'where'], a: 1, t: 'if', why: '和 or not 連用時要用 whether。' },
  { src: '自編', q: 'Mom asked me ___ I had finished my homework.', o: ['that', 'if', 'what', 'which'], a: 1, t: 'if', why: '原句「你寫完作業了嗎？」是 Yes/No 問句 → if（是否）。' }
];
var FILL = [
  { src: '自編', q: '“Where is the museum?” I wonder. → I wonder where the museum ___.', a: ['is'], t: 'order', why: '直述句語序：is 放在主詞後面。' },
  { src: '自編', q: '“Do you like Chinese food?” Eric asked me. → Eric asked me if I ___ Chinese food.', a: ['liked'], t: 'tense', why: 'asked 是過去式 → like 改成 liked。' },
  { src: '自編', q: '“I will help you.” Li Hui said. → Li Hui said that he ___ help me.', a: ['would'], t: 'tense', why: '主要子句 said 是過去式 → will 變 would。' },
  { src: '自編', q: '“How did you learn English?” I want to know. → I want to know how you ___ English.', a: ['learned', 'learnt'], t: 'order', why: '去掉 did，動詞改回過去式 learned。' },
  { src: '自編', q: '“Is Tom at home?” → I don’t know ___ Tom is at home.', a: ['if', 'whether'], t: 'if', why: 'Yes/No 問句 → if／whether。' },
  { src: '自編', q: '“When does the train leave?” → Can you tell me when the train ___?', a: ['leaves'], t: 'order', why: '去掉 does，leave 跟著主詞加 s。' },
  { src: '自編', q: '“They saved a pet.” → Uncle Jason told me ___ they saved a pet.', a: ['that'], t: 'that', why: '直述句 → that（也可以省略）。' },
  { src: '自編', q: '“Who is that man?” → Do you know who that man ___?', a: ['is'], t: 'order', why: 'who 不是主詞，is 放在 that man 後面。' },
  { src: '自編', q: '“What are you doing?” Mom asked. → Mom asked what I ___ doing.', a: ['was'], t: 'tense', why: '人稱 you → I；asked 過去式 → was doing。' },
  { src: '自編', q: '“I can swim.” Amy said. → Amy said she ___ swim.', a: ['could'], t: 'tense', why: 'said 是過去式 → can 變 could。' },
  { src: '自編', q: 'The teacher said the earth ___ (go) around the sun.', a: ['goes'], t: 'tense', why: '不變的真理 → 現在式 goes。' },
  { src: '自編', q: 'I don’t know if he ___ (come) tomorrow.', a: ['will come'], t: 'if', why: 'if 是「是否」，名詞子句照實際時間 → will come。' },
  { src: '自編', q: '“Which bus should I take?” → Can you tell me which bus I ___ take?', a: ['should'], t: 'order', why: 'should 放在主詞 I 後面。' },
  { src: '自編', q: 'I think ___ we should help each other.', a: ['that'], t: 'write', why: 'I think that …（that 可以省略）。' },
  { src: '自編', q: '“How much is the bag?” → Could you tell me how much the bag ___?', a: ['is'], t: 'order', why: 'is 放在主詞 the bag 後面。' },
  { src: '自編', q: 'We were sure that Jerry ___ (do) well on the job.', a: ['would do'], t: 'tense', why: '主要子句過去式，過去的未來 → would do。' }
];
var CLOZE = {
  title: '短文填空：寫給 Eric 的回信',
  direction: '每格填一個字。先看原本是直述句、Yes/No 問句還是疑問詞問句，選對引導詞；再注意語序和時態。',
  parts: ['Dear Eric, thanks for your letter. You asked me ', 0, ' I spend my lunch break at school. Let me tell you ', 1, ' we usually do. After lunch, we take a short nap. Our teacher says that a short nap ', 2,
    ' us feel better in the afternoon. You also asked ', 3, ' we can play sports at noon. Yes, we can! Last week my classmate Ben asked me ', 4, ' I wanted to join the basketball team, and I said I ', 5,
    ' think about it. I am not sure ', 6, ' I will join or not, because I am busy. I don’t know ', 7, ' you will visit Taiwan, but I hope ', 8, ' you can come soon! Best wishes, Lin'],
  blanks: [
    { v: '', a: ['how'], t: 'wh', why: '問的是「怎麼」度過午休 → how。' },
    { v: '', a: ['what'], t: 'wh', why: '告訴你我們「做什麼」，what 在子句裡當受詞。' },
    { v: 'help', a: ['helps'], t: 'tense', why: '主要子句 says 是現在式，照實際時間；a short nap 單數 → helps。' },
    { v: '', a: ['if', 'whether'], t: 'if', why: '原句「我們中午能運動嗎？」是 Yes/No 問句 → if／whether。' },
    { v: '', a: ['if', 'whether'], t: 'if', why: '「你想參加籃球隊嗎？」是 Yes/No 問句 → if／whether。' },
    { v: 'will', a: ['would'], t: 'tense', why: '主要子句 said 是過去式 → will 變 would。' },
    { v: '', a: ['whether'], t: 'if', why: '和 or not 連用要用 whether。' },
    { v: '', a: ['when'], t: 'wh', why: '不知道你「什麼時候」會來台灣 → when。' },
    { v: '', a: ['that'], t: 'write', why: 'I hope that …（that 可以省略，這裡要填 that）。' }
  ],
  note: '名詞子句一律用直述句語序（主詞在前、動詞在後）；主要子句過去式，子句也用過去的時態。'
};

/* ===== 5. 講師場景 ===== */
var PANELS = {
  what: { title: '名詞子句：一個句子當受詞', cols: [
    { h: '主要子句', c: 'secondary', rows: [['🗣', 'Uncle Jason told me', ''], ['❓', 'Do you know', ''], ['🤔', 'I don’t know', '']] },
    { h: '名詞子句（當受詞）', c: 'purple', rows: [['🐶', '(that) they saved a pet.', 'ok'], ['📞', 'who called you?', 'ok'], ['☂️', 'if I should bring an umbrella.', 'ok']] }] },
  lead: { title: '三種引導詞', cols: [
    { h: '直述句', c: 'teal', rows: [['💬', 'that（常省略）', ''], ['', 'I think (that) he is right.', 'ok']] },
    { h: 'Yes/No 問句', c: 'warning', rows: [['❔', 'if／whether（是否）', ''], ['', 'I don’t know if he will come.', 'ok']] },
    { h: '疑問詞問句', c: 'purple', rows: [['🔑', '原來的疑問詞', ''], ['', 'Do you know when it starts?', 'ok']] }] },
  order: { title: '語序：一律用直述句語序', cols: [
    { h: '問句語序 ✗', c: 'primary', rows: [['', 'Can you tell me where is the station?', 'ng'], ['', 'I don’t know when does it start.', 'ng']] },
    { h: '直述句語序 ✓', c: 'success', rows: [['📍', 'Can you tell me where the station is?', 'ok'], ['🕐', 'I don’t know when it starts.', 'ok']] }] },
  tense: { title: '時態一致', cols: [
    { h: '主要子句現在式', c: 'secondary', rows: [['📅', 'He says he will come.', 'ok', '照實際時間']] },
    { h: '主要子句過去式', c: 'warning', rows: [['⏪', 'He said he would come.', 'ok', 'will → would'], ['', 'He said he will come.', 'ng']] },
    { h: '例外：真理', c: 'success', rows: [['🌍', 'The teacher said the earth goes around the sun.', 'ok']] }] },
  ifdiff: { title: 'if 是「是否」還是「如果」？', stack: true, cols: [
    { h: 'if = 是否（名詞子句）：照實際時間', c: 'warning', rows: [['❔', 'I don’t know if he will come tomorrow.', 'ok']] },
    { h: 'if = 如果（條件子句）：現在式代替未來式', c: 'teal', rows: [['☀️', 'If he comes, I will tell him.', 'ok', '見 G10']] }] },
  write: { title: '寫作用得到的名詞子句', cols: [
    { h: '表達看法、希望', c: 'secondary', rows: [['💡', 'I believe that we can do it.', 'ok'], ['🙏', 'I hope that my advice is helpful.', 'ok'], ['😊', 'I’m glad that you like it.', 'ok']] },
    { h: '客氣地問、告訴', c: 'purple', rows: [['❓', 'Could you tell me when it starts?', 'ok'], ['📝', 'Let me tell you how we spend lunch.', 'ok']] }] },
  sum: { title: '總整理：名詞子句', cols: [
    { h: '引導詞', c: 'purple', rows: [['💬', '直述句 → that', ''], ['❔', 'Yes/No → if／whether', ''], ['🔑', '疑問詞 → 原疑問詞', '']] },
    { h: '語序', c: 'teal', rows: [['➡️', '主詞 + 動詞', ''], ['✂️', '去掉 do／does／did', ''], ['❓', '問號跟著主要子句', '']] },
    { h: '時態', c: 'warning', rows: [['📅', '主現：照實際時間', ''], ['⏪', '主過：子句也過去', ''], ['🌍', '真理：現在式', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'order') { var st = clamp(Math.floor((now - startAt - 800) / 1900) + 1, 0, 2); drawOrder(ctx, w, h, IQ[s.i], st, startAt + 800 + (st - 1) * 1900, now); }
  else if (s.type === 'lead') { var sh = now - startAt > 1800; drawLead(ctx, w, h, LD[s.i], sh ? startAt + 1800 : startAt, now, sh); }
  else if (s.type === 'tense') { var ps = now - startAt > 1600; drawTense(ctx, w, h, { i: s.i, past: ps, prev: ps ? false : null }, ps ? startAt + 1600 : startAt, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：問句放進句子 ===== */
var io = { i: 0, step: 0, stepAt: 0, auto: true };
function ioRender() {
  var el = $('ioSel');
  if (!el.options.length) el.innerHTML = IQ.map(function (d, i) { return '<option value="' + i + '">' + esc(iqPlain(d, 0) + ' → ' + iqPlain(d, 2)) + '</option>'; }).join('');
  el.value = String(io.i);
  var d = IQ[io.i];
  $('ioNote').innerHTML = '原句：' + sayBtn(enKey(iqPlain(d, 0))) + '<span class="en">' + esc(iqPlain(d, 0)) + '</span><br>放進句子：' + sayBtn(enKey(iqPlain(d, 2))) + '<b class="en">' + esc(iqPlain(d, 2)) + '</b>　' + esc(d.zh);
  $('ioStepBtn').disabled = io.step >= 2;
}
function ioPick(v) { io.i = +v; io.step = 0; io.stepAt = performance.now(); io.auto = true; ioRender(); }
function ioStep() { if (io.step < 2) { io.step++; io.stepAt = performance.now(); io.auto = false; ioRender(); } }
function ioReplay() { io.step = 0; io.stepAt = performance.now(); io.auto = true; ioRender(); }
function ioTick(now) { if (io.auto && io.step < 2 && now - io.stepAt > (io.step === 0 ? 1200 : 1900)) { io.step++; io.stepAt = now; ioRender(); } }
var oq = makeQuiz({
  p: 'orq', items: OR, n: 8, type: 'order', pool: 'order', name: '名詞子句語序', title: '🔄 挑戰：哪一個語序正確？（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function () { return 'order'; }, why: function (d) { return d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); }
});

/* ===== 7. 分頁：選引導詞 ===== */
var lq = makeQuiz({
  p: 'ldq', items: LD, n: 10, type: 'lead', pool: 'lead', name: '引導詞', title: '🔑 挑戰：原句是哪一種？選對引導詞（每輪 10 題）',
  opts: function (d) { return d.opts; }, ans: function (d) { return d.opts.indexOf(d.a); },
  qHtml: function (d) { return '<div class="en" style="color:' + C.secondary + '">原句：「' + esc(d.o) + '」</div>' + blankHtml(d.s); },
  qText: function (d) { return '「' + d.o + '」→ ' + d.s; },
  t: function (d) { return d.k === 'st' ? 'that' : d.k === 'yn' ? 'if' : 'wh'; }, cat: function (d) { return 'ld:' + d.k; },
  why: function (d) { return '原句是' + LK[d.k].lab + ' → ' + LK[d.k].to + (d.k === 'wh' ? '：' + d.a : ''); }, full: ldFull
});
var LD_ROWS = [
  ['直述句', 'that（不當句子成分，常省略）', 'Uncle Jason told me they saved a family’s pet. / I think that he is right.'],
  ['Yes/No 問句', 'if／whether（是否），不能省略', 'Grandma asked if I could come and sing the song. / I don’t know whether I should bring an umbrella.'],
  ['疑問詞問句', 'who、what、which：在子句裡當主詞或受詞', 'Do you know who called you? / Brad didn’t know what the word meant.'],
  ['疑問詞問句', 'when、where、why、how：表示時間地點原因方法', 'Could you tell me how you manage your lunch breaks? / Do you know when the summer camp will start?']
];
function ldTable() { $('ldTable').innerHTML = '<tr><th>原本的句子</th><th>引導詞</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(LD_ROWS); }

/* ===== 8. 分頁：時態一致 ===== */
var ts = { i: 1, past: true, prev: null, changeAt: 0 };
function tsRender() {
  buildChips('tsSel', TS.map(function (d, i) { return { k: i, label: d.o }; }), ts.i, function (q) { ts.i = q; ts.prev = null; ts.changeAt = performance.now(); tsRender(); });
  buildChips('tsMain', [{ k: 0, label: '主要子句：現在式' }, { k: 1, label: '主要子句：過去式' }], ts.past ? 1 : 0, function (q) { ts.prev = ts.past; ts.past = !!q; ts.changeAt = performance.now(); tsRender(); });
  var d = TS[ts.i], s = tsPlain(d, ts.past);
  $('tsOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>　' + esc(d.zh) + '<br><span style="color:' + C.warning + '">' + esc(ts.past ? d.r : '主要子句現在式：子句照實際時間，不用改') + '</span>';
}
var TS_ROWS = [
  ['現在式', '照實際時間', 'Uncle Jason says the hardest part for him is being away from his family. / I don’t know if he will come tomorrow.'],
  ['過去式', '子句也用過去的時態', 'He said he would come. / Grandma asked if I could come and sing the song.'],
  ['過去式（例外）', '不變的真理、自然現象仍用現在式', 'The teacher said the earth goes around the sun.']
];
var WR_ROWS = [
  ['表達看法', 'I think／believe (that) …', 'I believe that we can make our school more beautiful.'],
  ['表達希望', 'I hope (that) …', 'I hope that my advice is helpful to you.'],
  ['高興、確定', 'I’m glad／sure (that) …', 'I’m glad that you are interested in our school life.'],
  ['客氣地問', 'Could you tell me …?／I wonder if …', 'Could you tell me when the match will be held?'],
  ['告訴對方', 'Let me tell you how／what …', 'Let me tell you how we spend our lunch break.']
];
function tsTables() {
  $('tsTable').innerHTML = '<tr><th>主要子句</th><th>名詞子句的時態</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(TS_ROWS);
  $('wrTable').innerHTML = '<tr><th>用途</th><th>句型</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(WR_ROWS);
}

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  IQ.forEach(function (d) { out.push(iqPlain(d, 0), iqPlain(d, 2)); });
  OR.forEach(function (d) { out.push(d.s.replace('___', d.o[d.a])); });
  LD.forEach(function (d) { out.push(ldFull(d)); });
  TS.forEach(function (d) { out.push(tsPlain(d, false), tsPlain(d, true)); });
  LD_ROWS.concat(TS_ROWS, WR_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g09 = {
  tabs: [{ id: 'order', label: '🔄 問句放進句子' }, { id: 'lead', label: '🔑 選引導詞' }, { id: 'tense', label: '⏰ 時態一致' }],
  mindmap: {
    title: '名詞子句',
    root: { t: '把問句放進句子裡', kids: [
      { t: '🔑 選引導詞', kids: [{ t: '直述句 → that（可省略）', en: 'Uncle Jason told me that they saved a family’s pet.' }, { t: 'Yes/No 問句 → if／whether（是否）', en: 'I don’t know whether I should bring an umbrella.' }, { t: '疑問詞問句 → 原來的疑問詞', en: 'I wonder where the museum is.' }, { t: '看答句選：時間 when；地點 where；方法 how；理由 why' }] },
      { t: '🔄 語序', kids: [{ t: '改成「主詞＋動詞」' }, { t: 'be 動詞搬到主詞後面', en: 'Can you tell me where the station is?' }, { t: '去掉 do／does／did，動詞變回來', en: 'He wants to know how his boss feels about him.' }, { t: '疑問詞當主詞：語序不變', en: 'Do you know who called you?' }] },
      { t: '⏰ 時態一致', kids: [{ t: '主要子句過去 → 子句也過去', en: 'He said he would come.' }, { t: 'is → was；will → would；can → could' }, { t: '例外：不變的真理', en: 'The teacher said the earth goes around the sun.' }, { t: 'if 是否：照實際時間；if 如果：現在代替未來' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'where is the station ✗ → where the station is' }, { t: 'if will he come ✗ → if he will come' }, { t: 'how did you manage ✗ → how you managed' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '名詞子句填空', fillTitle: '填空：把句子合成一句，每格填一個字（或括號內動詞的正確形式）', fillHolder: '輸入答案' },
  stat2: {
    title: '🔑 選引導詞挑戰：各類正確率',
    groups: LK_KEYS.map(function (q) { return { label: LK[q].lab, cats: ['ld:' + q], color: function () { return C[LK[q].c]; } }; })
  },
  recTypes: { order: { label: '🔄 名詞子句語序', c: '--success' }, lead: { label: '🔑 引導詞挑戰', c: '--warning' } },
  pools: [{ id: 'order', label: '語序錯題', cls: 'blue' }, { id: 'lead', label: '引導詞錯題', cls: 'purple' }],
  demoTitle: '🧭 看原句、定引導詞、排語序：解題示範',
  demoHint: '💡 解題三步：① 想想空格後面的子句原本是什麼句子：直述句用 that、Yes/No 問句用 if／whether、疑問詞問句用原來的疑問詞（看答句或上下文選意思）；② 子句一律用直述句語序：主詞在前、動詞在後；③ 主要子句是過去式，子句也用過去的時態（真理例外）。',
  prTips: '<b class="ttl">📌 會考名詞子句常見考法</b>' +
    '<div>① <span class="hl">看上下文選疑問詞：理由 → why、時間 → when、方法 → how</span>（106、107、109、112 年會考）。</div>' +
    '<div>② <span class="hlt">子句用直述句語序：how deep it is、where the station is</span>。</div>' +
    '<div>③ <span class="hlg">主要子句過去式：were sure that he would do well</span>（109 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function (s) { return !s.type || s.type === 'panel' || s.type === 'order' || s.type === 'lead' || s.type === 'tense'; },
  setup: function () {
    var c = { that: 'teal', if: 'warning', wh: 'purple', order: 'success', tense: 'primary', write: 'secondary' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    ioRender(); oq.start();
    lq.start(); ldTable();
    tsRender(); tsTables();
  },
  onTab: function (id, now) {
    if (id === 'order') { io.step = 0; io.stepAt = now; io.auto = true; ioRender(); }
    if (id === 'lead') lq.at = now;
    if (id === 'tense') { ts.prev = null; ts.changeAt = now; }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'order') { ioTick(now); c = fitCanvas('cvOrder'); if (c) drawOrder(c.ctx, c.w, c.h, IQ[io.i], io.step, io.stepAt, now); }
    else if (tab === 'lead') { c = fitCanvas('cvLead'); if (c && !lq.over) drawLead(c.ctx, c.w, c.h, lq.cur(), lq.at, now, lq.ans != null); }
    else if (tab === 'tense') { c = fitCanvas('cvTense'); if (c) drawTense(c.ctx, c.w, c.h, ts, ts.changeAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'order') { goTab('order'); oq.start(items); scrollToId('orqCard'); }
    else { goTab('lead'); lq.start(items); }
  }
};
return {
  ioPick: ioPick, ioStep: ioStep, ioReplay: ioReplay,
  _: { IQ: IQ, OR: OR, LD: LD, LK: LK, TS: TS, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, io: io, oq: oq, lq: lq, ts: ts,
    iqPlain: iqPlain, iqToks: iqToks, ldFull: ldFull, tsPlain: tsPlain, ioRender: ioRender, tsRender: tsRender,
    drawOrder: drawOrder, drawLead: drawLead, drawTense: drawTense, allEn: allEn }
};
})();
