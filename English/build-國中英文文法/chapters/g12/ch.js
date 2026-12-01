var G12 = (function () {
/* ===== 1. 主詞動詞一致三原則：r = gram 文法一致、mean 意義一致、near 就近原則 ===== */
var RL = {
  gram: { lab: '文法一致：看形式', c: 'secondary' },
  mean: { lab: '意義一致：看意思', c: 'warning' },
  near: { lab: '就近原則：看最近的主詞', c: 'purple' }
};
var RL_KEYS = ['gram', 'mean', 'near'];
var AG = [
  { s: '[Playing|k] games on the cellphone', n: 'sg', r: 'gram', rest: 'popular with students.', zh: '玩手機遊戲很受學生歡迎。', why: '動名詞片語當主詞 → 單數' },
  { s: 'Tom [and|k] Amy', n: 'pl', r: 'gram', rest: 'good friends.', zh: 'Tom 和 Amy 是好朋友。', why: 'A and B → 複數' },
  { s: '[Each|k] student', n: 'sg', r: 'gram', v: ['has', 'have'], rest: 'a locker.', zh: '每個學生都有一個置物櫃。', why: 'each／every ＋ 單數名詞 → 單數' },
  { s: '[Everyone|k] in my class', n: 'sg', r: 'gram', v: ['likes', 'like'], rest: 'Mr. Lin.', zh: '我們班每個人都喜歡林老師。', why: 'everyone、nobody、nothing → 單數' },
  { s: '[Ten dollars|k]', n: 'sg', r: 'mean', rest: 'not enough for lunch.', zh: '十元不夠吃午餐。', why: '金錢、時間、距離看成一個整體 → 單數' },
  { s: '[The number|k] of students', n: 'sg', r: 'gram', rest: 'growing.', zh: '學生的人數在增加。', why: 'the number of（…的數目）→ 單數' },
  { s: '[A number of|k] students', n: 'pl', r: 'mean', rest: 'waiting outside.', zh: '很多學生在外面等。', why: 'a number of ＝ many → 複數' },
  { s: 'Either Tom or [his friends|k]', n: 'pl', r: 'near', rest: 'coming.', zh: '不是 Tom 就是他的朋友們要來。', why: '就近原則：看靠近動詞的 his friends → 複數' },
  { s: 'Neither his friends nor [Tom|k]', n: 'sg', r: 'near', rest: 'coming.', zh: '他的朋友們和 Tom 都不來。', why: '就近原則：看靠近動詞的 Tom → 單數' },
  { s: '[a book|k] and two pens', n: 'sg', r: 'near', rest: 'on the desk.', there: true, zh: '桌上有一本書和兩枝筆。', why: 'There be：看最靠近的 a book → is' },
  { s: '[The police|k]', n: 'pl', r: 'mean', rest: 'looking for the little girl.', zh: '警方正在找那個小女孩。', why: 'police 永遠當複數' },
  { s: '[One|k] of my friends', n: 'sg', r: 'gram', rest: 'from Japan.', zh: '我的一個朋友來自日本。', why: 'one of ＋ 複數名詞：主詞是 one → 單數' },
  { s: '[The housework|k] in the Wangs’ family', n: 'sg', r: 'gram', v: ['is shared', 'are shared'], rest: 'by everyone.', zh: '王家的家事由大家分擔。', why: 'housework 不可數 → 單數；介系詞片語不影響' }
];
function agVerb(d) { return (d.v || ['is', 'are'])[d.n === 'sg' ? 0 : 1]; }
function agFull(d) { var s = markPlain(d.s); return d.there ? 'There ' + agVerb(d) + ' ' + s + ' ' + d.rest : cap(s) + ' ' + agVerb(d) + ' ' + d.rest; }
function agToks(d, shown) {
  var col = C[RL[d.r].c], S = markToks(d.s, { k: { c: col, f: true, lb: '看這裡' } });
  S.forEach(function (q) { if (q.id.charAt(0) === 'w') q.c = C.teal; });
  var V = { id: 'v', t: shown ? agVerb(d) : '?', c: shown ? C.purple : C.muted, f: shown, lb: shown ? (d.n === 'sg' ? '單數動詞' : '複數動詞') : '' };
  var R = splitWords(d.rest).map(function (q, i) { return q.punct ? { id: 'rp' + i, t: q.punct, c: null } : { id: 'r' + i, t: q, c: C.border }; });
  return d.there ? [{ id: 'th', t: 'There', c: C.border }, V].concat(S, R) : S.concat([V], R);
}
function drawAgree(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, d = AG[st.i], col = C[RL[d.r].c], sg = d.n === 'sg', shown = t > 1.1;
  var ttl = shown ? RL[d.r].lab : '這個主詞是單數還是複數？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var px = w / 2, py = h * 0.3, L = Math.min(w * 0.34, 260), tilt = (sg ? -1 : 1) * 0.16 * easeOut(clamp((t - 0.5) / 0.7, 0, 1));
  var x1 = px - L * Math.cos(tilt), y1 = py - L * Math.sin(tilt), x2 = px + L * Math.cos(tilt), y2 = py + L * Math.sin(tilt);
  ctx.fillStyle = hexA(C.secondary, 0.25); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - 26 * k - 10, h * 0.5); ctx.lineTo(px + 26 * k + 10, h * 0.5); ctx.fill();
  ctx.strokeStyle = C.text; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fillStyle = C.text; ctx.fill();
  var vf = d.v || ['is', 'are'];
  [[x1, y1, '單數', vf[0], sg], [x2, y2, '複數', vf[1], !sg]].forEach(function (p) {
    var hang = 34 * k + 14, pw = Math.min(w * 0.26, 170), on = shown && p[4];
    ctx.strokeStyle = C.muted; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] - pw / 2, p[1] + hang); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[0] + pw / 2, p[1] + hang); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p[0] - pw / 2, p[1] + hang); ctx.quadraticCurveTo(p[0], p[1] + hang + 22 * k + 8, p[0] + pw / 2, p[1] + hang); ctx.closePath();
    ctx.fillStyle = on ? hexA(C.purple, 0.2) : '#fff'; ctx.fill(); ctx.strokeStyle = on ? C.purple : C.border; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = font(15 * k + 4, true); ctx.fillStyle = on ? C.purple : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(p[2] + '：' + p[3], p[0], p[1] + hang + 26 * k + 12);
  });
  var tx = sg ? x1 : x2, ty = (sg ? y1 : y2) + 34 * k + 6, drop = easeOut(clamp(t / 0.6, 0, 1)), sub = markPlain(d.s);
  ctx.font = font(16 * k + 4, true, true); var cw = Math.min(ctx.measureText(sub).width + 24, w * 0.3);
  var cy = lerp(h * 0.14, ty - 4, drop), cx = lerp(w / 2, tx, drop);
  rr(ctx, cx - cw / 2, cy - 30 * k - 6, cw, 28 * k + 8, 8); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.teal; ctx.lineWidth = 2; ctx.stroke();
  fitFont(ctx, sub, 16 * k + 4, cw - 12, true, true); ctx.fillStyle = C.teal; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(sub, cx, cy - 16 * k - 2);
  var toks = agToks(d, shown), f = cardFitBox(ctx, [toks], 26 * k + 6, w * 0.92, h * 0.22, 3.0, w < 560 ? 3 : 2), lh = f * 3.0;
  drawMorph(ctx, null, toks, 1, w / 2, h * 0.72, f, w * 0.92, lh);
  var v = clamp((t - 1.3) / 0.4, 0, 1);
  if (v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, d.why + '　' + d.zh, w / 2, h * 0.92, col, 15 * k + 4, 8, w - 8); ctx.restore(); }
}
var AQ = [
  { s: 'Reading comic books ___ my favorite hobby.', o: ['is', 'are', 'be', 'being'], a: 0, r: 'gram', t: 'ving', why: '動名詞片語當主詞 → 單數 is' },
  { s: 'Tom and his sister ___ in the same school.', o: ['are', 'is', 'be', 'am'], a: 0, r: 'gram', t: 'and', why: 'A and B → 複數 are' },
  { s: 'Every student ___ a computer at school.', o: ['has', 'have', 'having', 'to have'], a: 0, r: 'gram', t: 'pron', why: 'every ＋ 單數名詞 → has' },
  { s: 'Nobody ___ the answer.', o: ['knows', 'know', 'knowing', 'are knowing'], a: 0, r: 'gram', t: 'pron', why: 'nobody → 單數 knows' },
  { s: 'Three hours ___ a long time to wait.', o: ['is', 'are', 'were', 'be'], a: 0, r: 'mean', t: 'mean', why: '一段時間看成整體 → 單數 is' },
  { s: 'The number of cars in Taipei ___ getting larger.', o: ['is', 'are', 'be', 'have'], a: 0, r: 'gram', t: 'mean', why: 'the number of → 單數 is' },
  { s: 'A number of people ___ waiting for the bus.', o: ['are', 'is', 'has', 'was'], a: 0, r: 'mean', t: 'mean', why: 'a number of ＝ many → 複數 are' },
  { s: 'Either you or Tom ___ going to clean the room.', o: ['is', 'are', 'am', 'be'], a: 0, r: 'near', t: 'near', why: '就近原則：看 Tom → is' },
  { s: 'Neither Amy nor her brothers ___ at home.', o: ['are', 'is', 'am', 'has'], a: 0, r: 'near', t: 'near', why: '就近原則：看 her brothers → are' },
  { s: 'There ___ a book and two pens on the desk.', o: ['is', 'are', 'have', 'has'], a: 0, r: 'near', t: 'there', why: 'There be：看最靠近的 a book → is' },
  { s: 'The police ___ looking for the thief.', o: ['are', 'is', 'was', 'has'], a: 0, r: 'mean', t: 'mean', why: 'police 永遠當複數 → are' },
  { s: 'One of the boys ___ from Japan.', o: ['is', 'are', 'be', 'were'], a: 0, r: 'gram', t: 'long', why: '主詞是 one → is' },
  { s: 'To learn English well ___ not easy.', o: ['is', 'are', 'be', 'being'], a: 0, r: 'gram', t: 'ving', why: '不定詞片語當主詞 → 單數 is' },
  { s: 'Not only Amy but also her parents ___ coming.', o: ['are', 'is', 'am', 'be'], a: 0, r: 'near', t: 'near', why: '就近原則：看 her parents → are' }
];

/* ===== 2. 找真正的主詞：S 主詞核心、V 主要動詞、m／m2 修飾語 ===== */
var FS = [
  { s: '[The housework|S] [in Mr. and Mrs. Wang’s family|m] [is shared|V] between them and their kids.', zh: '王家的家事由夫妻和孩子一起分擔。', note: 'housework 不可數 → is shared（113 年會考）' },
  { s: '[All the excuses|S] [Nick made|m] [say|V] a lot about him.', zh: 'Nick 找的那些藉口說明了很多事。', note: 'excuses 複數 → say（106 年會考）' },
  { s: '[Anyone|S] [who knows the answer|m] [can say|V] it out loud.', zh: '知道答案的人都可以大聲說出來。', note: 'can 後面接原形 say（109 年會考補考）' },
  { s: '[The girl|S] [who answered the phone|m] [was|V] Candy.', zh: '接電話的女孩是 Candy。', note: '主要動詞是 was，不是 answered' },
  { s: '[Playing games|S] [on the cellphone|m] [is|V] popular with students.', zh: '玩手機遊戲很受學生歡迎。', note: '動名詞片語 → 單數 is' },
  { s: '[The boys|S] [in the classroom|m] [are|V] my classmates.', zh: '教室裡的男生是我的同學。', note: 'boys 複數 → are' },
  { s: '[One|S] [of my friends|m] [lives|V] in Japan.', zh: '我的一個朋友住在日本。', note: '主詞是 one → lives' },
  { s: '[The cellphones|S] [that are made in that country|m] [are|V] expensive.', zh: '那個國家製造的手機很貴。', note: 'cellphones 複數 → are' },
  { s: '[The woman|S] [who lives next door to Ken|m] [is|V] a stranger to him.', zh: '住在 Ken 隔壁的女士對他來說是陌生人。', note: '主要動詞是 is（107 年會考的句子）' },
  { s: '[The book|S] [on the desk|m] [with a red cover|m2] [is|V] mine.', zh: '書桌上那本紅色封面的書是我的。', note: '兩個介系詞片語都只是修飾' },
  { s: '[The price|S] [of these shoes|m] [is|V] too high.', zh: '這雙鞋的價格太高了。', note: '主詞是 price，不是 shoes' },
  { s: '[Students|S] [who want to go on the school trip|m] [should ask|V] their parents first.', zh: '想參加校外教學的學生要先問爸媽。', note: '主要動詞是 should ask（113 年會考）' }
];
var FS_ST = ['① 括出修飾語：介系詞片語、關係子句', '② 留下真正的主詞，找到主要動詞'];
function fsToks(d, step) {
  var sty = { S: { c: C.border }, V: { c: C.border }, m: { c: C.border }, m2: { c: C.border } };
  if (step >= 1) { sty.m = { c: C.muted, lb: '修飾語' }; sty.m2 = { c: C.muted, lb: '修飾語' }; }
  if (step >= 2) { sty.S = { c: C.teal, f: true, lb: '真正的主詞' }; sty.V = { c: C.purple, f: true, lb: '主要動詞' }; }
  return markToks(d.s, sty);
}
function drawSubj(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 800, 0, 1), plain = markPlain(d.s);
  var ttl = step === 0 ? '主詞到底是哪一個字？' : FS_ST[step - 1];
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var K = [fsToks(d, 0), fsToks(d, 1), fsToks(d, 2)];
  var f = cardFitBox(ctx, K, 26 * k + 6, w * 0.92, h * 0.42, 3.2, w < 560 ? 4 : 2), lh = f * 3.2, cy = h * 0.38;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  if (step === 2) { var P = cardLayout(ctx, K[2], w / 2, cy, f, w * 0.92, lh); linkArrow(ctx, P.S, P.V, f, clamp((a - 0.3) / 0.6, 0, 1), hexA(C.purple, 0.85)); }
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
    var core = markPlain(d.s.match(/\[[^\]]+\|S\]/)[0]) + ' … ' + markPlain(d.s.match(/\[[^\]]+\|V\]/)[0]);
    fitFont(ctx, '主幹：' + core, 19 * k + 4, w * 0.94, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('主幹：' + core, w / 2, h * 0.78);
    ctx.font = font(15 * k + 4, false); ctx.fillStyle = C.muted; ctx.fillText(d.zh, w / 2, h * 0.86);
    pill(ctx, d.note, w / 2, h * 0.94, C.purple, 14 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var SQ = [
  { s: 'The price of these shoes ___ too high.', o: ['is', 'are', 'be', 'being'], a: 0, why: '主詞是 price（單數），of these shoes 只是修飾' },
  { s: 'The boys in the classroom ___ my classmates.', o: ['are', 'is', 'am', 'be'], a: 0, why: '主詞 boys 複數' },
  { s: 'The book with many pictures ___ very popular.', o: ['is', 'are', 'be', 'were'], a: 0, why: '主詞 book 單數，with many pictures 是修飾' },
  { s: 'The students who live near the school ___ to school.', o: ['walk', 'walks', 'walking', 'to walk'], a: 0, why: '主詞 students 複數；who live… 是修飾' },
  { s: 'One of my friends ___ in Japan.', o: ['lives', 'live', 'living', 'are living'], a: 0, why: '主詞是 one → lives' },
  { s: 'The girl with two dogs ___ my neighbor.', o: ['is', 'are', 'were', 'be'], a: 0, why: '主詞 girl 單數' },
  { s: 'The cookies that Mom made ___ delicious.', o: ['are', 'is', 'was', 'be'], a: 0, why: '主詞 cookies 複數；that Mom made 是修飾' },
  { s: 'The noise from the cars ___ me crazy.', o: ['drives', 'drive', 'driving', 'are driving'], a: 0, why: '主詞 noise 單數' },
  { s: 'The man standing at the door ___ my uncle.', o: ['is', 'are', 'be', 'being'], a: 0, why: '主詞 man；standing at the door 是修飾' },
  { s: 'All the books on the shelf ___ to my brother.', o: ['belong', 'belongs', 'belonging', 'is belonged'], a: 0, why: '主詞 books 複數 → belong' },
  { s: 'Each of the students ___ a dictionary.', o: ['has', 'have', 'having', 'are having'], a: 0, why: '主詞是 each → has' },
  { s: 'The flowers in the garden ___ beautiful.', o: ['look', 'looks', 'looking', 'is looking'], a: 0, why: '主詞 flowers 複數 → look' }
];

/* ===== 3. 四步拆長句：S 主詞、V 主要動詞、O 受詞補語、c 連接詞、cs／cv／co 子句、m 修飾語 ===== */
var LS = [
  { s: '[Students|S] [who want to go on the school trip|m] [should ask|V] [their parents|O] [first|m2].', zh: '想參加校外教學的學生，應該先問爸媽。', core: 'Students should ask their parents.' },
  { s: '[The famous writer|S] [comes|V] [in the early morning|m] [and|c] [stays|V2] [here|m2] [until|c2] [it|cs] [is closed|cv].', zh: '這位名作家一大早就來，一直待到店打烊。', core: 'The writer comes and stays.' },
  { s: '[Jimmy|S] [would not get up|V] [for breakfast|m], [although|c] [his dad|cs] [had tried|cv] [to pull him from his bed|co] [several times|m2].', zh: '雖然爸爸試了好幾次要把他拉下床，Jimmy 還是不起來吃早餐。', core: 'Jimmy would not get up.' },
  { s: '[The cellphones|S] [that are made in that country|m] [are|V] [good but expensive|O].', zh: '那個國家製造的手機很好，但很貴。', core: 'The cellphones are good but expensive.' },
  { s: '[Doraemon|S], [a blue Japanese robot cat|m], [has hated|V] [mice|O] [since|c] [his ears|cs] [were bitten|cv] [by a mouse|co].', zh: '藍色的日本機器貓哆啦 A 夢，自從耳朵被老鼠咬了之後，就一直討厭老鼠。', core: 'Doraemon has hated mice.' },
  { s: '[All the excuses|S] [Nick made|m] [say|V] [a lot|O] [about how much he hates to do the job|m2].', zh: 'Nick 找的那些藉口，說明了他有多討厭做這份工作。', core: 'All the excuses say a lot.' },
  { s: '[Having three cups of coffee|S] [a day|m] [can’t be|V] [bad|O] [for our health|m2].', zh: '一天喝三杯咖啡，對健康不可能不好吧。', core: 'Having coffee can’t be bad.' },
  { s: '[The boy|S] [sitting next to Amy|m] [looks|V] [very tired|O] [because|c] [he|cs] [stayed up|cv] [late|co] [last night|m2].', zh: '坐在 Amy 旁邊的男孩看起來很累，因為他昨晚熬夜。', core: 'The boy looks very tired.' }
];
var LS_ST = ['① 找動詞：主要動詞、子句裡的動詞', '② 找連接詞：把子句分開', '③ 括出修飾語：介系詞片語、關係子句、同位語', '④ 留下主幹：主詞 ＋ 動詞 ＋ 受詞'];
function lsToks(d, step) {
  var sty = {}, re = /\[[^\]|]+\|(\w+)\]/g, m;
  while ((m = re.exec(d.s))) {
    var q = m[1], S = { c: C.border };
    if (/^V/.test(q) && step >= 1) S = { c: C.purple, f: true, lb: '主要動詞' };
    else if (q === 'cv' && step >= 1) S = { c: C.secondary, f: step < 2, lb: '子句動詞' };
    else if (/^c\d*$/.test(q) && step >= 2) S = { c: C.warning, f: true, lb: '連接詞' };
    else if (/^c[so]/.test(q) && step >= 2) S = { c: C.secondary };
    else if (/^m/.test(q) && step >= 3) S = { c: C.muted, lb: '修飾' };
    else if (/^S/.test(q) && step >= 4) S = { c: C.teal, f: true, lb: '主詞' };
    else if (/^O/.test(q) && step >= 4) S = { c: C.success, lb: '受詞／補語' };
    if (q === 'cv' && step >= 2) S = { c: C.secondary, lb: '子句' };
    sty[q] = S;
  }
  return markToks(d.s, sty);
}
function drawSplit(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 800, 0, 1);
  var ttl = step === 0 ? '長句不用怕：四個步驟拆開它' : LS_ST[step - 1];
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var K = [0, 1, 2, 3, 4].map(function (n) { return lsToks(d, n); });
  var f = cardFitBox(ctx, K, 24 * k + 6, w * 0.92, h * 0.46, 3.2, w < 560 ? 5 : 3), lh = f * 3.2, cy = h * 0.38;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  var dx = Math.min(w * 0.14, 110), dy = h * 0.7;
  [1, 2, 3, 4].forEach(function (n) {
    var x = w / 2 + (n - 2.5) * dx, on = step >= n;
    ctx.beginPath(); ctx.arc(x, dy, 11 * k + 5, 0, Math.PI * 2); ctx.fillStyle = on ? C.purple : '#fff'; ctx.fill();
    ctx.strokeStyle = on ? C.purple : C.border; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = font(13 * k + 4, true); ctx.fillStyle = on ? '#fff' : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), x, dy + 1);
    if (n < 4) { ctx.strokeStyle = step > n ? C.purple : C.border; ctx.beginPath(); ctx.moveTo(x + 13 * k + 6, dy); ctx.lineTo(x + dx - 13 * k - 6, dy); ctx.stroke(); }
  });
  if (step === 4 && a > 0.6) {
    ctx.save(); ctx.globalAlpha = clamp((a - 0.6) / 0.4, 0, 1);
    fitFont(ctx, d.zh, 16 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.zh, w / 2, h * 0.82);
    pill(ctx, '主幹：' + d.core, w / 2, h * 0.92, C.teal, 16 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var LQ = [
  { s: 'The girl who answered the phone was Candy.', o: ['was', 'answered', 'phone', 'girl'], a: 0, why: 'who answered the phone 是修飾 girl 的子句；主要動詞是 was' },
  { s: 'Students who want to go on the school trip should ask their parents first.', o: ['should ask', 'want', 'to go', 'first'], a: 0, why: 'who want… 是子句；主要動詞是 should ask' },
  { s: 'The housework in Mr. and Mrs. Wang’s family is shared between them and their kids.', o: ['is shared', 'family', 'between', 'their kids'], a: 0, why: 'in … family 是修飾；主要動詞是 is shared' },
  { s: 'All the excuses Nick made say a lot about him.', o: ['say', 'made', 'excuses', 'about'], a: 0, why: 'Nick made 是省略關係代名詞的子句；主要動詞是 say' },
  { s: 'Anyone who knows the answer can say it out loud.', o: ['can say', 'knows', 'answer', 'out'], a: 0, why: 'who knows the answer 是子句；主要動詞是 can say' },
  { s: 'The man standing at the door is my uncle.', o: ['is', 'standing', 'door', 'uncle'], a: 0, why: 'standing at the door 是修飾；主要動詞是 is' },
  { s: 'The cookies that Mom made yesterday are delicious.', o: ['are', 'made', 'yesterday', 'cookies'], a: 0, why: 'that Mom made yesterday 是子句；主要動詞是 are' },
  { s: 'Doraemon, a blue Japanese robot cat, has hated mice since his ears were bitten by a mouse.', o: ['has hated', 'were bitten', 'robot', 'since'], a: 0, why: '同位語 a blue Japanese robot cat 是修飾；since 後面是子句；主要動詞是 has hated' },
  { s: 'The noise from the cars outside drives me crazy.', o: ['drives', 'cars', 'outside', 'crazy'], a: 0, why: 'from the cars outside 是修飾；主要動詞是 drives' },
  { s: 'The boy sitting next to Amy looks very tired.', o: ['looks', 'sitting', 'next', 'tired'], a: 0, why: 'sitting next to Amy 是修飾；主要動詞是 looks' },
  { s: 'Many people who visit Taipei love the night markets.', o: ['love', 'visit', 'night', 'people'], a: 0, why: 'who visit Taipei 是子句；主要動詞是 love' },
  { s: 'The book that I borrowed from the library last week was really interesting.', o: ['was', 'borrowed', 'library', 'week'], a: 0, why: 'that I borrowed… 是子句；主要動詞是 was' }
];

/* ===== 4. 題庫 ===== */
var TOPICS = {
  ving: { name: '動名詞／不定詞當主詞' }, and: { name: 'A and B' }, pron: { name: 'each、every、不定代名詞' }, mean: { name: '意義一致' },
  near: { name: '就近原則' }, there: { name: 'There be' }, long: { name: '找真正的主詞' }, parallel: { name: '平行結構' }, split: { name: '長句拆解' }
};
var TOPIC_KEYS = ['ving', 'and', 'pron', 'mean', 'near', 'there', 'long', 'parallel', 'split'];
var MC = [
  { src: '105 年會考', q: 'Playing sports at least three times a week ___ good for your health.', o: ['is', 'are', 'has', 'have'], a: 0, t: 'ving', why: '動名詞片語 Playing sports… 當主詞，視為單數 → is；不要被 sports、times 騙了。' },
  { src: '108 年會考', q: 'Playing games on the cellphone ___ popular with high school students.', o: ['is', 'are', 'being', 'to be'], a: 0, t: 'ving', why: '動名詞片語當主詞，視為單數 → is；games 只是 playing 的受詞。' },
  { src: '109 年會考補考', q: 'Writing stories ___ what my father liked to do best in his younger days.', o: ['were', 'was', 'have been', 'has been'], a: 1, t: 'ving', why: '動名詞片語 Writing stories 當主詞 → 單數；說的是父親年輕時（過去）→ was。' },
  { src: '104 年會考', q: 'Getting up early on a cold morning is not easy, ___?', o: ['are you', 'do you', 'does it', 'is it'], a: 3, t: 'ving', why: '主詞是動名詞片語 Getting up early…（單數，用 it 代替），前面是 is not → 附加問句 is it。' },
  { src: '115 年會考', q: 'Having three cups of coffee a day can’t be bad for our health, ___?', o: ['can it', 'can they', 'is it', 'are they'], a: 0, t: 'ving', why: '主詞是動名詞片語 Having three cups of coffee…（單數 → it），助動詞是 can’t → 附加問句 can it。' },
  { src: '108 年會考', q: 'There ___ more than twenty clubs in our school. Which one would you like to join?', o: ['has', 'have', 'is', 'are'], a: 3, t: 'there', why: 'There be 句型：be 動詞看後面的名詞 more than twenty clubs（複數）→ are；不用 has／have。' },
  { src: '113 年會考', q: 'The housework in Mr. and Mrs. Wang’s family ___ between them and their kids. Everyone’s got their own job to do.', o: ['is shared', 'are shared', 'shares', 'share'], a: 0, t: 'long', why: '真正的主詞是 The housework（不可數 → 單數），in Mr. and Mrs. Wang’s family 只是修飾；家事是「被」分擔 → is shared。' },
  { src: '106 年會考', q: 'All the excuses Nick made ___ a lot about how much he hates to do the job.', o: ['say', 'saying', 'which say', 'to say'], a: 0, t: 'long', why: '拆句：主詞 All the excuses，Nick made 是修飾它的子句，空格是主要動詞；excuses 複數 → say。' },
  { src: '109 年會考補考', q: 'Can anyone who knows the answer ___ it out loud?', o: ['say', 'says', 'saying', 'to say'], a: 0, t: 'long', why: '拆句：Can + 主詞 anyone (who knows the answer) + 原形動詞；助動詞 can 後面用原形 say。' },
  { src: '111 年會考補考', q: 'Nothing ___ in the fridge! Where have all the food and drinks gone?', o: ['is left', 'is leaving', 'has left', 'to leave'], a: 0, t: 'pron', why: 'Nothing 視為單數；食物是「被」留下 → is left（沒有東西剩下）。' },
  { src: '109 年會考', q: 'Josh has planned to make a trip to New York and ___ some of his friends there.', o: ['visit', 'visits', 'visiting', 'visited'], a: 0, t: 'parallel', why: 'and 連接兩個不定詞：to make a trip… and (to) visit…，第二個 to 省略 → 原形 visit。' },
  { src: '自編', q: 'Tom and his sister ___ in the same school.', o: ['is', 'are', 'am', 'be'], a: 1, t: 'and', why: 'A and B → 複數 are。' },
  { src: '自編', q: 'Every student in my class ___ a smartphone.', o: ['have', 'has', 'having', 'are having'], a: 1, t: 'pron', why: 'every ＋ 單數名詞 → has；in my class 只是修飾。' },
  { src: '自編', q: 'Ten dollars ___ not enough for a lunch box.', o: ['is', 'are', 'were', 'have'], a: 0, t: 'mean', why: '金錢看成一個整體 → 單數 is。' },
  { src: '自編', q: 'A number of students ___ waiting outside the classroom.', o: ['is', 'are', 'was', 'has'], a: 1, t: 'mean', why: 'a number of ＝ many → 複數 are。' },
  { src: '自編', q: 'The number of students in our school ___ getting smaller.', o: ['is', 'are', 'were', 'have'], a: 0, t: 'mean', why: 'the number of（…的數目）→ 單數 is。' },
  { src: '自編', q: 'Either you or your brother ___ to clean the room.', o: ['has', 'have', 'having', 'are'], a: 0, t: 'near', why: '就近原則：看 your brother → has。' },
  { src: '自編', q: 'Neither Amy nor her parents ___ at home now.', o: ['is', 'are', 'was', 'has'], a: 1, t: 'near', why: '就近原則：看 her parents → are。' },
  { src: '自編', q: 'There ___ a book and two pens on the desk.', o: ['is', 'are', 'have', 'has'], a: 0, t: 'there', why: 'There be：看最靠近的 a book → is。' },
  { src: '自編', q: 'The police ___ looking for the missing girl.', o: ['is', 'are', 'was', 'has'], a: 1, t: 'mean', why: 'police 永遠當複數 → are。' },
  { src: '自編', q: 'One of my best friends ___ in Canada.', o: ['live', 'lives', 'living', 'are living'], a: 1, t: 'long', why: '主詞是 one → lives；of my best friends 只是修飾。' },
  { src: '自編', q: 'The boys in the classroom ___ my classmates.', o: ['is', 'are', 'be', 'was'], a: 1, t: 'long', why: '主詞 boys 複數 → are。' },
  { src: '自編', q: 'The cookies that Mom made yesterday ___ delicious.', o: ['was', 'were', 'is', 'be'], a: 1, t: 'long', why: '主詞 cookies 複數；that Mom made yesterday 是修飾 → were。' },
  { src: '自編', q: 'Everyone in my family ___ watching TV.', o: ['like', 'likes', 'liking', 'are liking'], a: 1, t: 'pron', why: 'everyone → 單數 likes。' },
  { src: '自編', q: 'To learn a new language ___ a lot of time.', o: ['take', 'takes', 'taking', 'are taking'], a: 1, t: 'ving', why: '不定詞片語當主詞 → 單數 takes。' },
  { src: '自編', q: 'I like to sing, dance, and ___ the piano.', o: ['play', 'plays', 'playing', 'played'], a: 0, t: 'parallel', why: '平行結構：to sing, (to) dance, and (to) play → 原形 play。' },
  { src: '自編', q: 'She is smart, kind, and ___.', o: ['funny', 'fun to', 'has fun', 'funnily'], a: 0, t: 'parallel', why: 'and 連接三個形容詞 → funny。' },
  { src: '自編', q: 'There ___ some milk in the bottle.', o: ['is', 'are', 'have', 'has'], a: 0, t: 'there', why: 'milk 不可數 → is。' }
];
var FILL = [
  { src: '自編', q: 'Playing basketball ___ (be) fun.', a: ['is'], t: 'ving', why: '動名詞片語當主詞 → is。' },
  { src: '自編', q: 'Tom and Jerry ___ (be) good friends.', a: ['are'], t: 'and', why: 'A and B → are。' },
  { src: '自編', q: 'Each of the students ___ (have) a locker.', a: ['has'], t: 'pron', why: '主詞是 each → has。' },
  { src: '自編', q: 'Nobody ___ (know) his name.', a: ['knows'], t: 'pron', why: 'nobody → 單數 knows。' },
  { src: '自編', q: 'Ten minutes ___ (be) enough for me.', a: ['is'], t: 'mean', why: '一段時間看成整體 → is。' },
  { src: '自編', q: 'The number of cars ___ (be) growing.', a: ['is'], t: 'mean', why: 'the number of → is。' },
  { src: '自編', q: 'A number of people ___ (be) in the park.', a: ['are'], t: 'mean', why: 'a number of ＝ many → are。' },
  { src: '自編', q: 'Either Ben or his sisters ___ (be) going to help.', a: ['are'], t: 'near', why: '就近原則：看 his sisters → are。' },
  { src: '自編', q: 'Neither the students nor the teacher ___ (be) here.', a: ['is'], t: 'near', why: '就近原則：看 the teacher → is。' },
  { src: '自編', q: 'There ___ (be) two cats under the table.', a: ['are'], t: 'there', why: 'two cats 複數 → are。' },
  { src: '自編', q: 'The girl with long hair ___ (be) my sister.', a: ['is'], t: 'long', why: '主詞 girl → is。' },
  { src: '自編', q: 'The students who live near the school ___ (walk) to school.', a: ['walk'], t: 'long', why: '主詞 students 複數 → walk。' },
  { src: '自編', q: 'One of my friends ___ (come) from Japan.', a: ['comes'], t: 'long', why: '主詞是 one → comes。' },
  { src: '自編', q: 'The police ___ (be) on the way.', a: ['are'], t: 'mean', why: 'police 當複數 → are。' },
  { src: '自編', q: 'He likes reading, swimming, and ___ (dance).', a: ['dancing'], t: 'parallel', why: '平行結構：reading, swimming, and dancing。' },
  { src: '自編', q: 'To get up early ___ (be) not easy for me.', a: ['is'], t: 'ving', why: '不定詞片語當主詞 → is。' }
];
var CLOZE = {
  title: '短文填空：我們班的運動會',
  direction: '把括號內的動詞改成正確形式。先找出真正的主詞，再決定單數還是複數。',
  parts: ['Our school sports day ', 0, ' next Friday. Everyone in my class ', 1, ' excited. The boys in our class ', 2, ' to win the relay race. Running every morning ', 3,
    ' what they do now. There ', 4, ' also some girls who ', 5, ' with them after school. Neither my best friend nor I ', 6, ' good at running, so we will cheer for them. Each of us ', 7,
    ' a job to do. One of my classmates ', 8, ' a big poster for our team right now.'],
  blanks: [
    { v: 'be', a: ['is'], t: 'long', why: '主詞 sports day 單數 → is。' },
    { v: 'be', a: ['is'], t: 'pron', why: 'everyone → 單數 is；in my class 只是修飾。' },
    { v: 'want', a: ['want'], t: 'long', why: '主詞 boys 複數 → want。' },
    { v: 'be', a: ['is'], t: 'ving', why: '動名詞片語 Running every morning 當主詞 → is。' },
    { v: 'be', a: ['are'], t: 'there', why: 'There be：some girls 複數 → are。' },
    { v: 'practice', a: ['practice'], t: 'long', why: '先行詞 girls 複數 → practice。' },
    { v: 'be', a: ['am'], t: 'near', why: '就近原則：看 I → am。' },
    { v: 'have', a: ['has'], t: 'pron', why: '主詞是 each → has。' },
    { v: 'make', a: ['is making'], t: 'long', why: '主詞是 one；right now 正在做 → is making。' }
  ],
  note: '先找出真正的主詞：介系詞片語、關係子句都只是修飾；就近原則看最靠近動詞的那個主詞。'
};

/* ===== 5. 講師場景 ===== */
var PANELS = {
  rules: { title: '主詞動詞一致三原則', cols: [
    { h: '文法一致：看形式', c: 'secondary', rows: [['👫', 'Tom and Amy are…', 'ok'], ['🎮', 'Playing games is…', 'ok']] },
    { h: '意義一致：看意思', c: 'warning', rows: [['💵', 'Ten dollars is…', 'ok'], ['👮', 'The police are…', 'ok']] },
    { h: '就近原則：看最近的', c: 'purple', rows: [['🔍', 'Either Tom or his friends are…', 'ok'], ['📚', 'There is a book and two pens.', 'ok']] }] },
  tag: { title: '動名詞當主詞：附加問句用 it', stack: true, cols: [
    { h: '主詞 ＝ 一件事 → 單數 → it', c: 'secondary', rows: [['🌅', 'Getting up early on a cold morning is not easy, is it?', 'ok', '104 年會考']] },
    { h: '附加問句的助動詞跟著前面', c: 'purple', rows: [['☕', 'Drinking coffee is good, isn’t it?', 'ok', 'is → isn’t'], ['', 'Drinking coffee is good, aren’t they?', 'ng']] }] },
  long: { title: '找真正的主詞：修飾語都括起來', stack: true, cols: [
    { h: '介系詞片語', c: 'secondary', rows: [['📖', 'The book (on the desk) is mine.', 'ok']] },
    { h: '關係子句、分詞片語', c: 'purple', rows: [['📞', 'The girl (who answered the phone) was Candy.', 'ok'], ['🚪', 'The man (standing at the door) is my uncle.', 'ok']] }] },
  steps: { title: '四步拆長句', cols: [
    { h: '① 找動詞', c: 'purple', rows: [['🔎', '主要動詞／子句動詞', '']] },
    { h: '② 找連接詞', c: 'warning', rows: [['🔗', 'because、when、who…', '']] },
    { h: '③ 括修飾語', c: 'muted', rows: [['🧺', '介系詞片語、同位語', '']] },
    { h: '④ 留主幹', c: 'teal', rows: [['🌳', '主詞 ＋ 動詞 ＋ 受詞', '']] }] },
  parallel: { title: '平行結構：and 前後形式一樣', cols: [
    { h: '✗ 形式不一樣', c: 'primary', rows: [['', 'I like to sing and dancing.', 'ng'], ['', 'She is smart and has kindness.', 'ng']] },
    { h: '✓ 形式一樣', c: 'success', rows: [['🎤', 'I like to sing and (to) dance.', 'ok'], ['😊', 'She is smart and kind.', 'ok']] }] },
  sum: { title: '總整理：主詞動詞一致與長句', cols: [
    { h: '三原則', c: 'secondary', rows: [['📐', '文法一致：看形式', ''], ['💭', '意義一致：看意思', ''], ['🔍', '就近原則', '']] },
    { h: '找主詞', c: 'teal', rows: [['🧺', '修飾語括起來', ''], ['🎯', '主詞 → 主要動詞', '']] },
    { h: '拆長句', c: 'purple', rows: [['1️⃣', '動詞 → 連接詞', ''], ['2️⃣', '修飾語 → 主幹', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st;
  if (s.type === 'agr') drawAgree(ctx, w, h, { i: s.i }, startAt + 300, now);
  else if (s.type === 'subj') { st = clamp(Math.floor((now - startAt - 800) / 1900) + 1, 0, 2); drawSubj(ctx, w, h, FS[s.i], st, startAt + 800 + (st - 1) * 1900, now); }
  else if (s.type === 'split') { st = clamp(Math.floor((now - startAt - 800) / 1900) + 1, 0, 4); drawSplit(ctx, w, h, LS[s.i], st, startAt + 800 + (st - 1) * 1900, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}
function mixOpts(d) { return shuffle(d.o.slice()); }
function mixAns(d, o) { return o.indexOf(d.o[d.a]); }

/* ===== 6. 分頁：主詞動詞一致 ===== */
var ag = { i: 0, changeAt: 0 };
function agRender() {
  buildChips('agSel', AG.map(function (d, i) { return { k: i, label: (d.there ? 'There ___ ' : '') + markPlain(d.s) }; }), ag.i, function (q) { ag.i = q; ag.changeAt = performance.now(); agRender(); });
  var d = AG[ag.i], s = agFull(d);
  $('agOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>　' + esc(d.zh) + '<br><span style="color:' + C[RL[d.r].c] + '">' + esc(d.why.indexOf(RL[d.r].lab.split('：')[0]) === 0 ? d.why : RL[d.r].lab + '｜' + d.why) + '</span>';
}
var aq = makeQuiz({
  p: 'agq', items: AQ, n: 10, type: 'agree', pool: 'agree', name: '主詞動詞一致', title: '⚖️ 挑戰：單數還是複數？（每輪 10 題）',
  opts: mixOpts, ans: mixAns, qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function (d) { return d.t; }, cat: function (d) { return 'ag:' + d.r; },
  why: function (d) { return RL[d.r].lab + '｜' + d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); }
});
var AG_ROWS = [
  ['文法一致', 'A and B → 複數；each、every、everyone、nothing → 單數；動名詞、不定詞當主詞 → 單數', 'Tom and his sister are in the same school. / Playing games on the cellphone is popular with students.'],
  ['意義一致', '金錢、時間當整體 → 單數；a number of → 複數；the number of → 單數；police → 複數', 'Ten dollars is not enough for lunch. / A number of students are waiting outside.'],
  ['就近原則', 'either…or、neither…nor、not only…but also、There be：看最靠近動詞的主詞', 'Neither Amy nor her brothers are at home. / There is a book and two pens on the desk.']
];
function agTable() { $('agTable').innerHTML = '<tr><th>原則</th><th>規則</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(AG_ROWS); }

/* ===== 7. 分頁：找真正的主詞 ===== */
var fs = { i: 0, step: 0, stepAt: 0, auto: true };
function fsRender() {
  var el = $('fsSel');
  if (!el.options.length) el.innerHTML = FS.map(function (d, i) { return '<option value="' + i + '">' + esc(markPlain(d.s)) + '</option>'; }).join('');
  el.value = String(fs.i);
  var d = FS[fs.i], s = markPlain(d.s);
  $('fsNote').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>　' + esc(d.zh) + '<br><span style="color:' + C.purple + '">' + esc(d.note) + '</span>';
  $('fsStepBtn').disabled = fs.step >= 2;
}
function fsPick(v) { fs.i = +v; fs.step = 0; fs.stepAt = performance.now(); fs.auto = true; fsRender(); }
function fsStep() { if (fs.step < 2) { fs.step++; fs.stepAt = performance.now(); fs.auto = false; fsRender(); } }
function fsReplay() { fs.step = 0; fs.stepAt = performance.now(); fs.auto = true; fsRender(); }
function fsTick(now) { if (fs.auto && fs.step < 2 && now - fs.stepAt > (fs.step === 0 ? 1200 : 1900)) { fs.step++; fs.stepAt = now; fsRender(); } }
var sq = makeQuiz({
  p: 'fsq', items: SQ, n: 8, type: 'subj', pool: 'subj', name: '找真正的主詞', title: '🔍 挑戰：找到真正的主詞，選對動詞（每輪 8 題）',
  opts: mixOpts, ans: mixAns, qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function () { return 'long'; }, why: function (d) { return d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); }
});

/* ===== 8. 分頁：四步拆長句 ===== */
var ls = { i: 0, step: 0, stepAt: 0, auto: true };
function lsRender() {
  var el = $('lsSel');
  if (!el.options.length) el.innerHTML = LS.map(function (d, i) { return '<option value="' + i + '">' + esc(markPlain(d.s)) + '</option>'; }).join('');
  el.value = String(ls.i);
  var d = LS[ls.i], s = markPlain(d.s);
  $('lsNote').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br>' + esc(d.zh) + '<br><span style="color:' + C.teal + '">主幹：<span class="en">' + esc(d.core) + '</span></span>';
  $('lsStepBtn').disabled = ls.step >= 4;
}
function lsPick(v) { ls.i = +v; ls.step = 0; ls.stepAt = performance.now(); ls.auto = true; lsRender(); }
function lsStep() { if (ls.step < 4) { ls.step++; ls.stepAt = performance.now(); ls.auto = false; lsRender(); } }
function lsReplay() { ls.step = 0; ls.stepAt = performance.now(); ls.auto = true; lsRender(); }
function lsTick(now) { if (ls.auto && ls.step < 4 && now - ls.stepAt > (ls.step === 0 ? 1200 : 1900)) { ls.step++; ls.stepAt = now; lsRender(); } }
var lq = makeQuiz({
  p: 'lsq', items: LQ, n: 8, type: 'split', pool: 'split', name: '找主要動詞', title: '✂️ 挑戰：這句的主要動詞是哪一個？（每輪 8 題）',
  opts: mixOpts, ans: mixAns, qHtml: function (d) { return '<span class="en">' + esc(d.s) + '</span>'; }, qText: function (d) { return d.s + '（主要動詞？）'; },
  t: function () { return 'split'; }, why: function (d) { return d.why; }, full: function (d) { return d.s; }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  AG.forEach(function (d) { out.push(agFull(d)); });
  AQ.concat(SQ).forEach(function (d) { out.push(d.s.replace('___', d.o[d.a])); });
  FS.concat(LS).forEach(function (d) { out.push(markPlain(d.s)); });
  LQ.forEach(function (d) { out.push(d.s); });
  AG_ROWS.forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g12 = {
  tabs: [{ id: 'agree', label: '⚖️ 主詞動詞一致' }, { id: 'subj', label: '🔍 找真正的主詞' }, { id: 'split', label: '✂️ 四步拆長句' }],
  mindmap: {
    title: '主詞動詞一致與長句',
    root: { t: '先括修飾語，再找主幹', kids: [
      { t: '⚖️ 一致三原則', kids: [{ t: '文法一致：each、every、everyone → 單數', en: 'Each student has a locker.' }, { t: '動名詞當主詞 → 單數', en: 'Playing games on the cellphone is popular.' }, { t: '意義一致：錢、時間、距離 → 單數', en: 'Ten dollars is not enough for lunch.' }, { t: '就近原則：either／neither／There be', en: 'Either Tom or his friends are coming.' }, { t: 'a number of 複數；the number of 單數' }] },
      { t: '🔍 找真正的主詞', kids: [{ t: '括掉介系詞片語', en: 'The price of these shoes is too high.' }, { t: '括掉關係子句', en: 'Students who want to go on the school trip should ask their parents first.' }, { t: '括掉同位語：, a blue robot cat,' }, { t: '附加問句：一件事 → it', en: 'Getting up early is not easy, is it?' }] },
      { t: '✂️ 四步拆長句', kids: [{ t: '① 括修飾語' }, { t: '② 找主詞' }, { t: '③ 找主要動詞' }, { t: '④ 檢查一致' }, { t: '平行結構：and 前後同形式', en: 'I like to sing and dance.' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'There have ✗ → There are' }, { t: 'The price of these shoes are ✗ → is' }, { t: 'Everyone have ✗ → has' }, { t: 'to sing and dancing ✗ → dance' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '主詞動詞一致填空', fillTitle: '填空：括號內的動詞改成正確形式', fillHolder: '輸入答案' },
  stat2: {
    title: '⚖️ 單數複數挑戰：三原則正確率',
    groups: RL_KEYS.map(function (q) { return { label: RL[q].lab.split('：')[0], cats: ['ag:' + q], color: function () { return C[RL[q].c]; } }; })
  },
  recTypes: { agree: { label: '⚖️ 單數複數挑戰', c: '--warning' }, subj: { label: '🔍 找主詞挑戰', c: '--success' }, split: { label: '✂️ 主要動詞挑戰', c: '--purple' } },
  pools: [{ id: 'agree', label: '單數複數錯題', cls: 'purple' }, { id: 'subj', label: '找主詞錯題', cls: 'blue' }, { id: 'split', label: '主要動詞錯題', cls: 'green' }],
  demoTitle: '🧭 先找真正的主詞、再定單複數：解題示範',
  demoHint: '💡 解題三步：① 把介系詞片語、關係子句、分詞片語、同位語括起來；② 留下真正的主詞（動名詞片語、不定詞片語當主詞算單數）；③ 依三原則決定單複數：看形式、看意思，either／neither／There be 看最靠近的主詞。',
  prTips: '<b class="ttl">📌 會考主詞動詞一致常見考法</b>' +
    '<div>① <span class="hl">動名詞片語當主詞 → 單數：Playing sports … is</span>（105、108 年會考、109 年會考補考）。</div>' +
    '<div>② <span class="hlt">長主詞找主要動詞：All the excuses Nick made say…、The housework in … is shared</span>（106、113 年會考）。</div>' +
    '<div>③ <span class="hlg">附加問句也要找主詞：Getting up early … is not easy, is it?</span>（104、115 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { ving: 'secondary', and: 'teal', pron: 'warning', mean: 'warning', near: 'purple', there: 'success', long: 'teal', parallel: 'primary', split: 'purple' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    agRender(); aq.start(); agTable();
    fsRender(); sq.start();
    lsRender(); lq.start();
  },
  onTab: function (id, now) {
    if (id === 'agree') ag.changeAt = now;
    if (id === 'subj') { fs.step = 0; fs.stepAt = now; fs.auto = true; fsRender(); }
    if (id === 'split') { ls.step = 0; ls.stepAt = now; ls.auto = true; lsRender(); }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'agree') { c = fitCanvas('cvAgree'); if (c) drawAgree(c.ctx, c.w, c.h, ag, ag.changeAt, now); }
    else if (tab === 'subj') { fsTick(now); c = fitCanvas('cvSubj'); if (c) drawSubj(c.ctx, c.w, c.h, FS[fs.i], fs.step, fs.stepAt, now); }
    else if (tab === 'split') { lsTick(now); c = fitCanvas('cvSplit'); if (c) drawSplit(c.ctx, c.w, c.h, LS[ls.i], ls.step, ls.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'subj') { goTab('subj'); sq.start(items); scrollToId('fsqCard'); }
    else if (pool === 'split') { goTab('split'); lq.start(items); scrollToId('lsqCard'); }
    else { goTab('agree'); aq.start(items); scrollToId('agqCard'); }
  }
};
return {
  fsPick: fsPick, fsStep: fsStep, fsReplay: fsReplay, lsPick: lsPick, lsStep: lsStep, lsReplay: lsReplay,
  _: { AG: AG, AQ: AQ, RL: RL, FS: FS, SQ: SQ, LS: LS, LQ: LQ, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, ag: ag, fs: fs, ls: ls, aq: aq, sq: sq, lq: lq,
    agFull: agFull, agToks: agToks, fsToks: fsToks, lsToks: lsToks, agRender: agRender, fsRender: fsRender, lsRender: lsRender,
    drawAgree: drawAgree, drawSubj: drawSubj, drawSplit: drawSplit, allEn: allEn }
};
})();
