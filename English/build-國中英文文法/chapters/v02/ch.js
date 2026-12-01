/* ===== V2 詞性變化與字首字尾 ===== */
var V02 = (function () {

function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}

/* ===== 1. 詞性與字尾規則 ===== */
var POS = { n: { lab: '名詞', c: 'secondary' }, v: { lab: '動詞', c: 'teal' }, adj: { lab: '形容詞', c: 'warning' }, adv: { lab: '副詞', c: 'purple' } };
var POS_KEYS = ['n', 'v', 'adj', 'adv'];
function pc(p) { return C[POS[p].c]; }
var AF = {
  tion: '-tion／-sion → 名詞', sion: '-tion／-sion → 名詞', ion: '-ion → 名詞', ment: '-ment → 名詞', ness: '-ness → 名詞（形容詞＋ness）', ence: '-ence → 名詞',
  ce: '-ce → 名詞（choose → choice）', ledge: '-ledge → 名詞（know → knowledge）', ility: '-ility → 名詞（possible → possibility）', ship: '-ship → 名詞（關係、狀態）',
  er: '-er → 名詞（做這件事的人）', tist: '-ist → 名詞（做這行的人）',
  ful: '-ful → 形容詞（充滿…的）', less: '-less → 形容詞（沒有…的）', ous: '-ous → 形容詞', y: '-y → 形容詞（名詞＋y）', ive: '-ive → 形容詞',
  tific: '-ic → 形容詞', ed: '-ed → 形容詞（人「感到」）', ing: '-ing → 形容詞（事物「令人」）',
  ly: '-ly → 副詞（形容詞＋ly）', en: 'en- → 動詞（使…）', un: 'un- 不改變詞性，只把意思變相反', in: 'in- 不改變詞性，只把意思變相反', im: 'im- 不改變詞性，只把意思變相反'
};
/* f：'success[ful][ly]' 方括號是字首或字尾 */
function F(r, zh, f, s, src) { return { r: r, zh: zh, f: f.map(function (x) { return { m: x[0], w: x[0].replace(/[\[\]]/g, ''), p: x[1], zh: x[2] }; }), s: s, src: src }; }
var FAM = [
  F('success', '成功', [['succeed', 'v', '成功'], ['success', 'n', '成功'], ['success[ful]', 'adj', '成功的'], ['success[ful][ly]', 'adv', '成功地']], 'You need not only good luck but also hard work to become a successful baseball player.', '107 年會考'),
  F('danger', '危險', [['danger', 'n', '危險'], ['danger[ous]', 'adj', '危險的'], ['danger[ous][ly]', 'adv', '危險地'], ['[en]danger', 'v', '使陷入危險']], 'The beach near our town is a very dangerous place.', '109 年會考'),
  F('act', '行動', [['act', 'v', '行動；表演'], ['act[ion]', 'n', '行動'], ['act[ive]', 'adj', '活躍的；主動的'], ['act[ive][ly]', 'adv', '積極地']], 'Now action must be taken to stop this.', '107 年會考'),
  F('decide', '決定', [['decide', 'v', '決定'], ['deci[sion]', 'n', '決定']], 'Nobody knows why he decided to leave.', '113 年會考'),
  F('choose', '選擇', [['choose', 'v', '選擇'], ['choi[ce]', 'n', '選擇']], 'That is a hard choice to make because he likes them both.', '111 年會考'),
  F('know', '知道', [['know', 'v', '知道'], ['know[ledge]', 'n', '知識']], 'She has great knowledge of insects.', '115 年會考'),
  F('happy', '快樂', [['happy', 'adj', '快樂的'], ['happi[ness]', 'n', '快樂'], ['happi[ly]', 'adv', '快樂地'], ['[un]happy', 'adj', '不快樂的']], 'Jill is unhappy that the city park is closed.', '110 年會考'),
  F('kind', '仁慈', [['kind', 'adj', '仁慈的'], ['kind[ness]', 'n', '仁慈；好意'], ['kind[ly]', 'adv', '親切地'], ['[un]kind', 'adj', '不仁慈的']], 'The last five years have not been kind to Jennie.', '105 年會考'),
  F('care', '小心', [['care', 'n', '小心；照顧'], ['care[ful]', 'adj', '小心的'], ['care[less]', 'adj', '粗心的'], ['care[ful][ly]', 'adv', '小心地']], 'Please drive carefully. The road is wet.', '自編'),
  F('help', '幫助', [['help', 'v', '幫助'], ['help[er]', 'n', '幫手'], ['help[ful]', 'adj', '有幫助的'], ['help[less]', 'adj', '無助的']], 'I hope that my advice is helpful to you.', '自編'),
  F('luck', '運氣', [['luck', 'n', '運氣'], ['luck[y]', 'adj', '幸運的'], ['lucki[ly]', 'adv', '幸運地'], ['[un]lucky', 'adj', '不幸的']], 'He felt that he might also be lucky a second time.', '113 年會考'),
  F('excite', '興奮', [['excite', 'v', '使興奮'], ['excit[ed]', 'adj', '（人）感到興奮的'], ['excit[ing]', 'adj', '令人興奮的'], ['excite[ment]', 'n', '興奮']], 'People got very excited when they watched Ms. Smith dancing at the party.', '112 年會考'),
  F('sing', '唱歌', [['sing', 'v', '唱歌'], ['sing[er]', 'n', '歌手'], ['song', 'n', '歌曲']], 'Dennis enjoys singing in public.', '112 年會考'),
  F('science', '科學', [['science', 'n', '科學'], ['scien[tist]', 'n', '科學家'], ['scien[tific]', 'adj', '科學的']], 'My uncle is a scientist. He works in a lab.', '自編'),
  F('terrible', '糟糕', [['terrible', 'adj', '糟糕的'], ['terrib[ly]', 'adv', '很糟地；非常']], 'Adam slept terribly last night because he kept waking up from bad dreams.', '115 年會考'),
  F('light', '輕', [['light', 'adj', '輕的'], ['light[ly]', 'adv', '輕輕地']], 'Sabine walks so lightly in the apartment that sometimes you don’t even know she’s just passed by.', '106 年會考'),
  F('final', '最後', [['final', 'adj', '最後的'], ['final[ly]', 'adv', '終於；最後']], 'I finally found it in a small shop.', '改寫自 112 年會考'),
  F('possible', '可能', [['possible', 'adj', '可能的'], ['possib[ly]', 'adv', '可能地'], ['possib[ility]', 'n', '可能性'], ['[im]possible', 'adj', '不可能的']], 'It’s even less possible to see those islands on cloudy days.', '112 年會考'),
  F('convenient', '方便', [['convenient', 'adj', '方便的'], ['conveni[ence]', 'n', '方便'], ['[in]convenient', 'adj', '不方便的']], 'With the new bus line, it is much more convenient for Fanny to go to school.', '107 年會考'),
  F('friend', '朋友', [['friend', 'n', '朋友'], ['friend[ly]', 'adj', '友善的'], ['friend[ship]', 'n', '友誼'], ['[un]friendly', 'adj', '不友善的']], 'Our new neighbors are very friendly. They always say hello to us.', '自編')
];
FAM.forEach(function (d) { d.label = d.f.map(function (x) { return x.w; }).join(' → '); });
function affixes(m) { var out = [], re = /\[(\w+)\]/g, x; while ((x = re.exec(m))) out.push(x[1]); return out; }
function lastSuffix(m) { var a = affixes(m).filter(function (q) { return m.indexOf('[' + q + ']') > 0; }); return a.length ? a[a.length - 1] : null; }
function formWhy(x) {
  if (x.w === 'friendly' || x.w === 'unfriendly') return '小心陷阱：-ly 通常是副詞，但 friendly 是「名詞 friend ＋ ly」→ 形容詞（lovely、lonely 也一樣）';
  var s = lastSuffix(x.m), pre = affixes(x.m).filter(function (q) { return x.m.indexOf('[' + q + ']') === 0; })[0];
  if (pre === 'en') return AF.en + '：danger（名詞）→ endanger（動詞）';
  if (pre && !s) return AF[pre] + '：' + x.w.slice(pre.length) + ' 是' + POS[x.p].lab + ' → ' + x.w + ' 也是' + POS[x.p].lab;
  return s ? AF[s] : '這是原本的字，要直接記';
}
var FQ = [];
FAM.forEach(function (d, i) { d.f.forEach(function (x) { if (affixes(x.m).length) FQ.push({ fi: i, x: x }); }); });

/* ===== 2. 分頁：字族變身 ===== */
function drawWordMark(ctx, m, cx, cy, f, col, alpha) {
  var parts = m.split(/(\[\w+\])/).filter(Boolean), ws = [], tot = 0;
  ctx.font = font(f, true, true);
  parts.forEach(function (p) { var t = p.replace(/[\[\]]/g, ''), w = ctx.measureText(t).width; ws.push([t, w, p[0] === '[']); tot += w; });
  var x = cx - tot / 2;
  ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ws.forEach(function (q) {
    if (q[2]) { rr(ctx, x - 2, cy - f * 0.62, q[1] + 4, f * 1.24, 5); ctx.fillStyle = hexA(col, 0.2); ctx.fill(); ctx.fillStyle = col; } else ctx.fillStyle = C.text;
    ctx.fillText(q[0], x, cy); x += q[1];
  });
  ctx.restore();
  return tot;
}
function famSteps(d) { return d.f.length + 1; }
function drawFam(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 700, 0, 1)), n = d.f.length;
  var ttl = '字族：' + d.r + '（' + d.zh + '）';
  fitFont(ctx, ttl, 23 * k + 4, w * 0.9, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var cols = n <= 2 ? n : 2, rows = Math.ceil(n / cols), gx = w * 0.04, cw = Math.min(w * 0.42, (w * 0.9 - gx * (cols - 1)) / cols), chh = Math.min(h * 0.2, (h * 0.56) / rows - h * 0.03);
  var x0 = (w - (cw * cols + gx * (cols - 1))) / 2, y0 = h * 0.15;
  d.f.forEach(function (x, i) {
    if (step < i + 1) return;
    var u = step === i + 1 ? a : 1, r = Math.floor(i / cols), c = i % cols, bx = x0 + c * (cw + gx), by = y0 + r * (chh + h * 0.03) + (1 - u) * 16, col = pc(x.p);
    ctx.save(); ctx.globalAlpha = u;
    rr(ctx, bx, by, cw, chh, 14); ctx.fillStyle = hexA(col, 0.08); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    var f = Math.min(28 * k + 6, chh * 0.34);
    ctx.font = font(f, true, true); while (ctx.measureText(x.w).width > cw * 0.62 && f > 10) { f *= 0.92; ctx.font = font(f, true, true); }
    drawWordMark(ctx, x.m, bx + cw * 0.36, by + chh * 0.4, f, col, 1);
    pill(ctx, POS[x.p].lab, bx + cw * 0.82, by + chh * 0.4, col, 15 * k + 4, bx + cw * 0.66, bx + cw - 4);
    fitFont(ctx, x.zh, 15 * k + 4, cw * 0.9, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(x.zh, bx + cw / 2, by + chh * 0.78);
    ctx.restore();
  });
  if (step >= n + 1) {
    ctx.save(); ctx.globalAlpha = step === n + 1 ? a : 1;
    var hit = null, sl = d.s.toLowerCase();
    d.f.slice().sort(function (p, q) { return q.w.length - p.w.length; }).some(function (x) { var i = sl.search(new RegExp('\\b' + x.w.toLowerCase() + '\\b')); if (i >= 0) { hit = { s: i, e: i + x.w.length, c: pc(x.p) }; return true; } return false; });
    var f2 = 18 * k + 4, mw = w * 0.9; ctx.font = font(f2, false, true);
    for (var t = 0; t < 8 && richHeight(ctx, d.s, mw, f2) > h * 0.16; t++) f2 *= 0.92;
    var tw = Math.min(mw, ctx.measureText(d.s).width), top = h * 0.79;
    drawRich(ctx, d.s, (w - tw) / 2, top, mw, f2, hit ? [hit] : []);
    fitFont(ctx, d.src === '自編' ? '自編例句' : '例句：' + d.src, 12 * k + 3, w * 0.9, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(d.src === '自編' ? '自編例句' : '例句：' + d.src, w / 2, h * 0.75);
    ctx.restore();
  }
}

/* ===== 3. 看位置選詞性：o 是 [字, 詞性] ===== */
function S(src, s, o, ans, p, zh) { return { src: src, s: s, o: o, ans: ans, p: p, zh: zh }; }
var SL = [
  S('改寫自 109 年會考', 'The beach near our town is a [very|k] [___|b] [place|k2].', [['danger', 'n'], ['dangerous', 'adj'], ['dangerously', 'adv'], ['endanger', 'v']], 'dangerous', 'adj', 'very ＋ ___ ＋ 名詞 place → 形容詞'),
  S('改寫自 107 年會考', 'You need not only good luck but also hard work to become [a|k] [___|b] [baseball player|k2].', [['success', 'n'], ['succeed', 'v'], ['successful', 'adj'], ['successfully', 'adv']], 'successful', 'adj', 'a ＋ ___ ＋ 名詞 baseball player → 形容詞'),
  S('改寫自 115 年會考', 'Adam [slept|k] [___|b] last night because he kept waking up from bad dreams.', [['terrible', 'adj'], ['terribly', 'adv'], ['terror', 'n']], 'terribly', 'adv', '修飾動詞 slept → 副詞'),
  S('改寫自 106 年會考', 'Sabine [walks|k] so [___|b] in the apartment that sometimes you don’t even know she’s just passed by.', [['light', 'adj'], ['lightly', 'adv'], ['lightness', 'n']], 'lightly', 'adv', '修飾動詞 walks → 副詞'),
  S('改寫自 111 年會考', 'Kevin has only enough money for the bag or the shoes. That is [a hard|k] [___|b] to make.', [['choose', 'v'], ['choice', 'n'], ['chose', 'v']], 'choice', 'n', 'a ＋ 形容詞 hard ＋ ___ → 名詞'),
  S('改寫自 115 年會考', 'You can ask Sophia anything about butterflies and bees. She has [great|k] [___|b] of insects.', [['know', 'v'], ['knowledge', 'n'], ['known', 'adj']], 'knowledge', 'n', '形容詞 great 後面 → 名詞'),
  S('改寫自 107 年會考', 'The factory has been throwing trash into the river for years. Now [___|b] [must be taken|k] to stop this.', [['act', 'v'], ['action', 'n'], ['active', 'adj'], ['actively', 'adv']], 'action', 'n', '放在動詞 must be taken 前面當主詞 → 名詞'),
  S('改寫自 110 年會考', 'Jill [is|k] [___|b] that the city park is closed because now she [can’t jog there|k2].', [['happy', 'adj'], ['happiness', 'n'], ['happily', 'adv'], ['unhappy', 'adj']], 'unhappy', 'adj', 'is 後面 → 形容詞；不能去跑步 → 不開心，加 un-'),
  S('改寫自 112 年會考', '[The|k] [___|b] [of this shop|k2] was so bad; I never got any answer after I emailed them my questions.', [['serve', 'v'], ['service', 'n'], ['server', 'n']], 'service', 'n', 'The ＋ ___ ＋ of → 名詞；店家的「服務」'),
  S('改寫自 113 年會考', 'After winning money in the card game, Jay felt that he might also [be|k] [___|b] a second time.', [['luck', 'n'], ['lucky', 'adj'], ['luckily', 'adv'], ['unlucky', 'adj']], 'lucky', 'adj', 'be 後面 → 形容詞；贏了錢 → 幸運的'),
  S('改寫自 112 年會考', 'Do you remember the CD I was looking for for months? I [___|b] [found|k] it in a small shop.', [['final', 'adj'], ['finally', 'adv'], ['finish', 'v']], 'finally', 'adv', '放在動詞 found 前面修飾它 → 副詞'),
  S('改寫自 107 年會考', 'With the new bus line, it is [much more|k] [___|b] for Fanny to go to school.', [['convenient', 'adj'], ['convenience', 'n'], ['conveniently', 'adv'], ['inconvenient', 'adj']], 'convenient', 'adj', 'is much more ＋ ___ → 形容詞；省時間 → 方便'),
  S('改寫自 112 年會考', 'People [got very|k] [___|b] when they watched Ms. Smith dancing at the party.', [['excite', 'v'], ['excited', 'adj'], ['exciting', 'adj'], ['excitement', 'n']], 'excited', 'adj', 'got very ＋ ___；主詞是人 → -ed（感到興奮）')
];
SL.forEach(function (d) { d.a = d.o.map(function (x) { return x[0]; }).indexOf(d.ans); d.label = markPlain(d.s); });
function slToks(d, step) {
  var col = pc(d.p), sty = { b: { c: C.secondary, f: false } };
  if (step >= 1) ['k', 'k2'].forEach(function (q) { sty[q] = { c: C.muted, f: true, lb: q === 'k' ? '看位置' : '' }; });
  var s = d.s;
  if (step >= 2) { s = s.replace('[___|b]', '[' + d.ans + '|b]'); sty.b = { c: col, f: true, lb: POS[d.p].lab }; }
  return markToks(s, sty);
}
function slPlain(d, filled) { return markPlain(d.s).replace('___', filled ? d.ans : '___'); }
function drawSlot(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 800, 0, 1), col = pc(d.p);
  var ttl = step === 0 ? '空格要放哪一種詞性？' : step === 1 ? '看空格前後 → ' + POS[d.p].lab : '選出' + POS[d.p].lab + '的那個字';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = step ? col : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var K = [slToks(d, 0), slToks(d, 1), slToks(d, 2)];
  var f = cardFitBox(ctx, K, 22 * k + 6, w * 0.92, h * 0.42, 3.2, w < 560 ? 6 : 4), lh = f * 3.2, cy = h * 0.36;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  if (step >= 1) { ctx.save(); ctx.globalAlpha = step === 1 ? a : 1; pill(ctx, d.zh, w / 2, h * 0.66, col, 16 * k + 4, 8, w - 8); ctx.restore(); }
  var n = d.o.length, gx = w * 0.02, cw = Math.min(w * 0.22, (w * 0.92 - gx * (n - 1)) / n), ch = Math.min(h * 0.15, 66 * k + 14), x0 = (w - (cw * n + gx * (n - 1))) / 2, y = h * 0.76;
  d.o.forEach(function (o, i) {
    var ok = i === d.a, pcol = pc(o[1]), dim = step >= 2 && !ok;
    ctx.save(); if (dim) ctx.globalAlpha = 1 - 0.55 * a;
    var bx = x0 + i * (cw + gx);
    rr(ctx, bx, y, cw, ch, 12); ctx.fillStyle = step >= 2 && ok ? hexA(col, 0.16) : '#fff'; ctx.fill();
    ctx.strokeStyle = step >= 2 && ok ? col : step >= 1 ? pcol : C.border; ctx.lineWidth = step >= 2 && ok ? 3 : 2; ctx.stroke();
    fitFont(ctx, o[0], 19 * k + 4, cw * 0.88, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(o[0], bx + cw / 2, y + ch * 0.38);
    if (step >= 1) { fitFont(ctx, POS[o[1]].lab, 13 * k + 3, cw * 0.88, true); ctx.fillStyle = pcol; ctx.fillText(POS[o[1]].lab, bx + cw / 2, y + ch * 0.75); }
    ctx.restore();
  });
}

/* ===== 4. 字首與反義 ===== */
function P(pre, b, zh0, zh1, s) { return { pre: pre, b: b, w: pre + b, zh0: zh0, zh1: zh1, s: s }; }
var PF = [
  P('un', 'happy', '快樂的', '不快樂的', 'Jill is unhappy that the city park is closed.'),
  P('un', 'lucky', '幸運的', '不幸的', 'It was an unlucky day for me. I lost my wallet.'),
  P('un', 'kind', '仁慈的', '不仁慈的', 'Don’t be unkind to animals.'),
  P('un', 'friendly', '友善的', '不友善的', 'The new waiter was unfriendly to us.'),
  P('un', 'able', '能夠的', '不能夠的', 'I was unable to sleep last night.'),
  P('dis', 'like', '喜歡', '不喜歡', 'Many children dislike vegetables.'),
  P('dis', 'agree', '同意', '不同意', 'I disagree with you about this.'),
  P('dis', 'appear', '出現', '消失', 'The sun disappeared behind the clouds.'),
  P('dis', 'honest', '誠實的', '不誠實的', 'It is dishonest to lie to your parents.'),
  P('im', 'possible', '可能的', '不可能的', 'It’s impossible to finish all this work in one hour.'),
  P('im', 'polite', '有禮貌的', '沒禮貌的', 'It’s impolite to talk with your mouth full.'),
  P('in', 'correct', '正確的', '不正確的', 'Two of your answers are incorrect.'),
  P('in', 'convenient', '方便的', '不方便的', 'Living far from school is inconvenient.'),
  P('re', 'use', '使用', '再使用', 'We can reuse these bottles.'),
  P('re', 'write', '寫', '重寫', 'Please rewrite this sentence.')
];
var PRE = {
  un: { lab: 'un-', how: '不（最常見，常加在形容詞前）', c: 'primary' }, dis: { lab: 'dis-', how: '不、相反（常加在動詞前）', c: 'purple' },
  im: { lab: 'im-', how: '不（加在 p、m、b 開頭的字前）', c: 'pink' }, in: { lab: 'in-', how: '不', c: 'secondary' }, re: { lab: 're-', how: '再一次（不是相反）', c: 'teal' }
};
var PRE_KEYS = ['un', 'dis', 'im', 'in', 're'];
PF.forEach(function (d) { d.label = d.b + ' → ' + d.w; d.src = '自編'; });
function drawPre(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 800, 0, 1)), P0 = PRE[d.pre], col = C[P0.c];
  var ttl = step === 0 ? '加上字首，意思會怎麼變？' : P0.lab + '：' + P0.how;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = step ? col : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var f = 46 * k + 8, cy = h * 0.34;
  ctx.font = font(f, true, true);
  var bw = ctx.measureText(d.b).width, pw = ctx.measureText(d.pre).width, u = step >= 1 ? (step === 1 ? a : 1) : 0, tot = bw + pw * u;
  var bx = w / 2 - tot / 2 + pw * u, px = lerp(w * 0.08, w / 2 - tot / 2, u);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  if (step >= 1) { rr(ctx, px - 4, cy - f * 0.66, pw + 8, f * 1.32, 8); ctx.fillStyle = hexA(col, 0.2); ctx.fill(); ctx.fillStyle = col; ctx.fillText(d.pre, px, cy); }
  else { ctx.save(); ctx.globalAlpha = 0.5; rr(ctx, w * 0.08 - 4, cy - f * 0.66, pw + 8, f * 1.32, 8); ctx.setLineDash([5, 4]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = col; ctx.fillText(d.pre, w * 0.08, cy); ctx.restore(); }
  ctx.fillStyle = C.text; ctx.fillText(d.b, bx, cy);
  var zy = h * 0.52;
  fitFont(ctx, d.zh0, 22 * k + 4, w * 0.4, true);
  if (step === 0) { ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(d.zh0, w / 2, zy); }
  else {
    ctx.save(); ctx.textAlign = 'center';
    ctx.globalAlpha = 1 - (step === 1 ? a : 1) * 0.6; ctx.fillStyle = C.muted; ctx.fillText(d.zh0, w * 0.32, zy);
    ctx.strokeStyle = C.muted; ctx.lineWidth = 2; var zw = ctx.measureText(d.zh0).width; ctx.beginPath(); ctx.moveTo(w * 0.32 - zw / 2, zy); ctx.lineTo(w * 0.32 + zw / 2, zy); ctx.stroke();
    ctx.globalAlpha = step === 1 ? a : 1; ctx.fillStyle = C.text; ctx.fillText('→', w / 2, zy);
    pill(ctx, d.zh1, w * 0.68, zy, col, 22 * k + 4, w * 0.52, w - 8);
    ctx.restore();
  }
  if (step >= 2) {
    ctx.save(); ctx.globalAlpha = step === 2 ? a : 1;
    var i = d.s.toLowerCase().indexOf(d.w), f2 = 20 * k + 4, mw = w * 0.88; ctx.font = font(f2, false, true);
    var tw = Math.min(mw, ctx.measureText(d.s).width);
    drawRich(ctx, d.s, (w - tw) / 2, h * 0.7, mw, f2, i >= 0 ? [{ s: i, e: i + d.w.length + (/^\w/.test(d.s.slice(i + d.w.length)) ? d.s.slice(i + d.w.length).match(/^\w+/)[0].length : 0), c: col }] : []);
    ctx.restore();
  }
}

/* ===== 5. 題庫 ===== */
var TOPICS = {
  n: { name: '名詞字尾：-tion、-ment、-ness、-er' }, adj: { name: '形容詞字尾：-ful、-ous、-y、-ed／-ing' },
  adv: { name: '副詞：形容詞＋ly' }, v: { name: '動詞' }, pre: { name: '字首：un-、dis-、im-、in-、re-' }
};
var TOPIC_KEYS = ['n', 'adj', 'adv', 'v', 'pre'];
var MC = [
  { src: '107 年會考', q: 'You need not only good luck but also hard work to become a ___ baseball player.', o: ['young', 'successful', 'happy', 'friendly'], a: 1, t: 'adj', why: 'a ＋ ___ ＋ 名詞 → 形容詞；要好運也要努力，才能成為「成功的」球員：success ＋ ful。' },
  { src: '107 年會考', q: 'With the new bus line, it is much more ___ for Fanny to go to school. It saves her a lot of time now.', o: ['useful', 'possible', 'interesting', 'convenient'], a: 3, t: 'adj', why: '省下很多時間 → 方便 convenient（名詞是 convenience）。' },
  { src: '110 年會考', q: 'Jill is ___ that the city park is closed for the music festival because now she can’t jog there.', o: ['excited', 'proud', 'scared', 'unhappy'], a: 3, t: 'pre', why: '不能去公園跑步 → 不開心：un ＋ happy。' },
  { src: '110 年會考', q: 'Edward had worked as a computer engineer for ten years. This ___ helped him a lot when he started his own computer shop.', o: ['chance', 'experience', 'hobby', 'knowledge'], a: 1, t: 'n', why: 'This ＋ ___ ＋ 動詞 helped → 名詞；當了十年工程師 → 經驗 experience。' },
  { src: '111 年會考', q: 'Kevin has only enough money for the bag or the shoes. That is a hard ___ to make because he likes them both.', o: ['choice', 'gift', 'rule', 'trick'], a: 0, t: 'n', why: 'a hard ＋ ___ → 名詞；兩個都喜歡卻只能買一個 → 選擇 choice（動詞 choose）。' },
  { src: '107 年會考', q: 'The factory has been throwing trash into the river for years. Now ___ must be taken to stop this.', o: ['action', 'chances', 'exercise', 'notes'], a: 0, t: 'n', why: '當主詞 → 名詞；要阻止工廠丟垃圾 → 採取行動 take action（act ＋ ion）。' },
  { src: '106 年會考', q: 'Sabine walks so ___ in the apartment that sometimes you don’t even know she’s just passed by. You wonder if her feet ever touch the floor.', o: ['freely', 'lightly', 'shyly', 'slowly'], a: 1, t: 'adv', why: '四個都是 -ly 副詞，修飾 walks；腳好像沒碰到地 → 輕輕地 lightly。' },
  { src: '115 年會考', q: 'Adam slept ___ last night because he kept waking up from bad dreams.', o: ['deeply', 'early', 'terribly', 'quickly'], a: 2, t: 'adv', why: '修飾動詞 slept → 副詞；一直被惡夢吵醒 → 睡得很糟 terribly（terrible ＋ ly）。' },
  { src: '112 年會考', q: 'Do you remember the CD I was looking for for months? I ___ found it in a small shop. Look, here it is!', o: ['almost', 'even', 'finally', 'still'], a: 2, t: 'adv', why: '找了好幾個月 → 終於找到 finally（final ＋ ly）。' },
  { src: '113 年會考', q: 'After winning money in the card game, Jay decided to try again. He felt that he might also be ___ a second time.', o: ['famous', 'interested', 'lucky', 'ready'], a: 2, t: 'adj', why: 'be 後面 → 形容詞；贏了錢想再試 → 覺得會再幸運一次 lucky（luck ＋ y）。' },
  { src: '109 年會考', q: 'The beach near our town is a very ___ place. Every summer at least one kid dies there in the water.', o: ['dangerous', 'exciting', 'lonely', 'popular'], a: 0, t: 'adj', why: 'very ＋ ___ ＋ 名詞 → 形容詞；每年都有小孩溺死 → 危險的 dangerous（danger ＋ ous）。' },
  { src: '112 年會考', q: 'It’s not easy to see those islands clearly from here on sunny days, and it’s even less ___ to see them on cloudy days.', o: ['difficult', 'lucky', 'possible', 'special'], a: 2, t: 'adj', why: '晴天都不容易看到，陰天「更不可能」→ less possible（反義字是 impossible）。' },
  { src: '115 年會考', q: 'You can ask Sophia anything about butterflies and bees. She has great ___ of insects.', o: ['chances', 'knowledge', 'news', 'power'], a: 1, t: 'n', why: 'great ＋ ___ → 名詞；什麼都懂 → 知識 knowledge（know ＋ ledge）。' },
  { src: '112 年會考', q: 'The ___ of this shop was so bad; I never got any answer after I emailed them my questions.', o: ['item', 'business', 'price', 'service'], a: 3, t: 'n', why: 'The ＋ ___ ＋ of → 名詞；寄信都沒人回 → 服務很差 service（動詞 serve）。' }
];
var FILL = [
  { src: '改寫自 112 年會考', q: 'Dennis enjoys singing in public. He is proud of his ___ (beauty) voice.', a: ['beautiful'], t: 'adj', why: '名詞 voice 前面 → 形容詞：beauty → beautiful（y 改 i 加 ful）。' },
  { src: '改寫自 111 年會考', q: 'Don’t let the children swim in the river. It could be ___ (danger).', a: ['dangerous'], t: 'adj', why: 'be 後面 → 形容詞：danger ＋ ous。' },
  { src: '改寫自 113 年會考', q: 'Tomorrow is Sam’s last day in the office. Nobody knows the reason for his ___ (decide).', a: ['decision'], t: 'n', why: '所有格 his 後面 → 名詞：decide → decision。' },
  { src: '改寫自 114 年會考', q: 'When I was a teenager, I was very shy. But now, I can talk to people ___ (easy).', a: ['easily'], t: 'adv', why: '修飾動詞 talk → 副詞：easy → easily（y 改 i 加 ly）。' },
  { src: '改寫自 113 年會考', q: 'After winning money in the card game, Jay felt very ___ (luck).', a: ['lucky'], t: 'adj', why: 'felt very ＋ ___ → 形容詞：luck ＋ y。' },
  { src: '改寫自 108 年會考', q: 'Ben always uses his birthday as an excuse. ___ (lucky) for him, Dad never says no.', a: ['luckily'], t: 'adv', why: '放在句首修飾整句 → 副詞：lucky → luckily。' },
  { src: '改寫自 110 年會考', q: 'Jill is ___ (happy) that the city park is closed because now she can’t jog there.', a: ['unhappy'], t: 'pre', why: '不能去跑步 → 不開心：加字首 un- → unhappy。' },
  { src: '自編', q: 'Please drive ___ (care). The road is wet.', a: ['carefully'], t: 'adv', why: '修飾動詞 drive → 副詞：care → careful → carefully。' },
  { src: '自編', q: 'Don’t be so ___ (care). You made the same mistake again!', a: ['careless'], t: 'adj', why: 'be 後面 → 形容詞；又犯同樣的錯 → 粗心的 careless。' },
  { src: '改寫自 112 年會考', q: 'Dennis is proud of his beautiful voice. He wants to be a ___ (sing).', a: ['singer'], t: 'n', why: 'a ＋ ___ → 名詞，做這件事的人：sing ＋ er。' },
  { src: '自編', q: 'My uncle is a ___ (science). He works in a lab.', a: ['scientist'], t: 'n', why: 'a ＋ ___ → 名詞，做這行的人：science → scientist。' },
  { src: '改寫自 111 年會考', q: 'Kevin can only buy the bag or the shoes. It is hard for him to ___ (choice).', a: ['choose'], t: 'v', why: 'to 後面 → 原形動詞：choice → choose。' },
  { src: '自編', q: 'Thank you for your ___ (kind).', a: ['kindness'], t: 'n', why: '所有格 your 後面 → 名詞：kind ＋ ness。' },
  { src: '自編', q: 'Our new neighbors are very ___ (friend). They always say hello to us.', a: ['friendly'], t: 'adj', why: 'are very ＋ ___ → 形容詞：friend ＋ ly（這個 -ly 是形容詞）。' },
  { src: '自編', q: 'It’s ___ (possible) to finish all this work in one hour. It’s too much!', a: ['impossible'], t: 'pre', why: '工作太多 → 不可能：p 開頭加 im- → impossible。' },
  { src: '改寫自 107 年會考', q: 'The factory must take ___ (act) to stop throwing trash into the river.', a: ['action'], t: 'n', why: 'take ＋ ___ → 名詞：act ＋ ion，take action 採取行動。' }
];

/* ===== 6. 講師場景 ===== */
var PANELS = {
  map: { title: '一個字，四種身分', cols: [
    { h: '動詞', c: 'teal', rows: [['🏆', 'succeed', '', '成功'], ['⚠️', 'endanger', '', '使危險'], ['🤲', 'care', '', '在乎']] },
    { h: '名詞', c: 'secondary', rows: [['🎉', 'success', '', '成功'], ['⚠️', 'danger', '', '危險'], ['🤲', 'care', '', '照顧']] },
    { h: '形容詞', c: 'warning', rows: [['⭐', 'successful', '', '成功的'], ['⚠️', 'dangerous', '', '危險的'], ['🤲', 'careful', '', '小心的']] },
    { h: '副詞', c: 'purple', rows: [['✅', 'successfully', '', '成功地'], ['⚠️', 'dangerously', '', '危險地'], ['🤲', 'carefully', '', '小心地']] }] },
  suf: { title: '看字尾，猜詞性', cols: [
    { h: '名詞', c: 'secondary', rows: [['📦', '-tion、-ment', ''], ['💗', '-ness', ''], ['👤', '-er、-ist（人）', '']] },
    { h: '形容詞', c: 'warning', rows: [['🧺', '-ful、-less', ''], ['⚠️', '-ous、-y', ''], ['😃', '-ed、-ing', '']] },
    { h: '副詞', c: 'purple', rows: [['🏃', '形容詞 ＋ ly', ''], ['⚠️', 'friendly 是形容詞', '']] }] },
  pos: { title: '看位置，判斷詞性', cols: [
    { h: '名詞', c: 'secondary', rows: [['🅰️', 'a／the／所有格 後面', ''], ['👑', '當主詞、受詞', '']] },
    { h: '形容詞', c: 'warning', rows: [['🟰', 'be、feel、look 後面', ''], ['➡️', '名詞前面', '']] },
    { h: '副詞', c: 'purple', rows: [['🏃', '修飾動詞', ''], ['🔝', '句首修飾整句', '']] },
    { h: '動詞', c: 'teal', rows: [['👤', '主詞後面', ''], ['🔧', 'to、助動詞後：原形', '']] }] },
  sum: { title: '總整理：詞性變化', cols: [
    { h: '① 看位置', c: 'secondary', rows: [['📍', '決定要哪種詞性', '']] },
    { h: '② 看字尾', c: 'warning', rows: [['🧱', '-tion 名詞、-ful 形容詞', '']] },
    { h: '③ 看字首', c: 'primary', rows: [['➕', 'un-、dis-、im- → 相反', '']] },
    { h: '④ 看意思', c: 'success', rows: [['✅', '代回去讀一遍', '']] }] }
};
function famIdx(r) { for (var i = 0; i < FAM.length; i++) if (FAM[i].r === r) return i; return 0; }
function preIdx(w) { for (var i = 0; i < PF.length; i++) if (PF[i].w === w) return i; return 0; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st, t = now - startAt;
  if (s.type === 'fam') { var d = FAM[famIdx(s.r)], n = famSteps(d); st = clamp(Math.floor((t - 600) / 1300) + 1, 0, n); drawFam(ctx, w, h, d, st, startAt + 600 + (st - 1) * 1300, now); }
  else if (s.type === 'slot') { st = clamp(Math.floor((t - 1400) / 2200) + 1, 0, 2); drawSlot(ctx, w, h, SL[s.i], st, startAt + 1400 + (st - 1) * 2200, now); }
  else if (s.type === 'pre') { st = clamp(Math.floor((t - 1200) / 2000) + 1, 0, 2); drawPre(ctx, w, h, PF[preIdx(s.w)], st, startAt + 1200 + (st - 1) * 2000, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 7. 分頁：字族變身 ===== */
var fm = stepper(function (i) { return famSteps(FAM[i]); }, function (s) { return s === 0 ? 900 : 1300; });
fm.render = function () {
  buildChips('fmSel', FAM.map(function (d, i) { return { k: i, label: esc(d.r) }; }), fm.i, function (i) { fm.pick(i); });
  var d = FAM[fm.i];
  $('fmNote').innerHTML = d.f.map(function (x) { return sayBtn(enKey(x.w)) + '<b class="en" style="color:' + pc(x.p) + '">' + esc(x.w) + '</b> ' + POS[x.p].lab + ' ' + esc(x.zh); }).join('　') +
    '<br>' + sayBtn(enKey(d.s)) + '<span class="en">' + esc(d.s) + '</span>　<span style="color:' + C.muted + '">（' + esc(d.src) + '）</span>';
  $('fmStepBtn').disabled = fm.step >= famSteps(d);
};
var fq = makeQuiz({
  p: 'fmq', items: FQ, n: 10, type: 'form', pool: 'form', name: '看字尾判斷詞性', title: '🧱 挑戰：看字尾，這個字是什麼詞性？（每輪 10 題）',
  opts: function () { return POS_KEYS.map(function (p) { return POS[p].lab; }); }, ans: function (q) { return POS_KEYS.indexOf(q.x.p); },
  qHtml: function (q) { return '<div class="en" style="font-size:30px;font-weight:700;margin:6px 0">' + esc(q.x.w) + '</div><span style="color:' + C.muted + '">' + esc(q.x.zh) + '</span>'; },
  qText: function (q) { return q.x.w + '（詞性？）'; },
  t: function (q) { return q.x.p !== 'v' && affixes(q.x.m).some(function (a) { return q.x.m.indexOf('[' + a + ']') === 0; }) && !lastSuffix(q.x.m) ? 'pre' : q.x.p; },
  cat: function (q) { return 'fm:' + q.x.p; }, why: function (q) { return q.x.w + '：' + formWhy(q.x); }, full: function (q) { return q.x.w; }
});

/* ===== 8. 分頁：看位置選詞性 ===== */
var sl = stepper(function () { return 2; }, function (s) { return s === 0 ? 1800 : 2200; });
sl.render = function () {
  var el = $('slSel');
  if (!el.options.length) el.innerHTML = SL.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + slPlain(d, false)) + '</option>'; }).join('');
  el.value = String(sl.i);
  var d = SL[sl.i], s = slPlain(d, true);
  $('slNote').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br><span style="color:' + pc(d.p) + '">' + esc(d.zh) + '</span>';
  $('slStepBtn').disabled = sl.step >= 2;
};
var lq = makeQuiz({
  p: 'slq', items: SL, n: 8, type: 'slot', pool: 'slot', name: '看位置選字', title: '📍 挑戰：看空格的位置，選出正確的字形（每輪 8 題）',
  opts: function (d) { return d.o.map(function (x) { return x[0]; }); }, ans: function (d) { return d.a; },
  qHtml: function (d) { return srcTag(d.src) + blankHtml(slPlain(d, false)); },
  qText: function (d) { return slPlain(d, false); },
  t: function (d) { return d.ans === 'unhappy' ? 'pre' : d.p; }, cat: function (d) { return 'sl:' + d.p; }, why: function (d) { return d.zh + ' → ' + d.ans + '。'; }, full: function (d) { return slPlain(d, true); }
});

/* ===== 9. 分頁：字首與反義 ===== */
var pf = stepper(function () { return 2; }, function (s) { return s === 0 ? 1600 : 2000; });
pf.render = function () {
  var el = $('pfSel');
  if (!el.options.length) el.innerHTML = PF.map(function (d, i) { return '<option value="' + i + '">' + esc(PRE[d.pre].lab + '　' + d.label) + '</option>'; }).join('');
  el.value = String(pf.i);
  var d = PF[pf.i];
  $('pfNote').innerHTML = sayBtn(enKey(d.b)) + '<span class="en">' + esc(d.b) + '</span> ' + esc(d.zh0) + '　→　' + sayBtn(enKey(d.w)) + '<b class="en" style="color:' + C[PRE[d.pre].c] + '">' + esc(d.w) + '</b> ' + esc(d.zh1) +
    '<br>' + sayBtn(enKey(d.s)) + '<span class="en">' + esc(d.s) + '</span>';
  $('pfStepBtn').disabled = pf.step >= 2;
};
var pq = makeQuiz({
  p: 'pfq', items: PF, n: 8, type: 'pre', pool: 'pre', name: '加哪個字首', title: '➕ 挑戰：要變成這個意思，該加哪個字首？（每輪 8 題）',
  opts: function (d) { var o = shuffle(PRE_KEYS.filter(function (p) { return p !== d.pre; })).slice(0, 3); o.push(d.pre); return shuffle(o).map(function (p) { return p + d.b; }); },
  ans: function (d, o) { return o.indexOf(d.w); },
  qHtml: function (d) { return '<b class="en">' + esc(d.b) + '</b>（' + esc(d.zh0) + '）→ 要變成「<b>' + esc(d.zh1) + '</b>」'; },
  qText: function (d) { return d.b + ' → ' + d.zh1; },
  t: function () { return 'pre'; }, cat: function (d) { return 'pf:' + d.pre; }, why: function (d) { return PRE[d.pre].lab + PRE[d.pre].how + '：' + d.b + ' → ' + d.w + '。'; }, full: function (d) { return d.s; }
});

/* ===== 10. 章節介面 ===== */
function allEn() {
  var out = [];
  FAM.forEach(function (d) { d.f.forEach(function (x) { out.push(x.w); }); out.push(d.s); });
  SL.forEach(function (d) { out.push(slPlain(d, true)); });
  PF.forEach(function (d) { out.push(d.b, d.w, d.s); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.v02 = {
  tabs: [{ id: 'fam', label: '🧱 字族變身' }, { id: 'slot', label: '📍 看位置選詞性' }, { id: 'pre', label: '➕ 字首與反義' }],
  mindmap: {
    title: '詞性變化與字首字尾',
    root: { t: '一個字，好幾種身分', kids: [
      { t: '📦 名詞字尾', c: 'secondary', kids: [{ t: '-tion／-sion：act → action', en: 'Now action must be taken to stop this.' }, { t: '-ment：excite → excitement' }, { t: '-ness：kind → kindness' },
        { t: '-er／-ist：做這件事的人', en: 'My uncle is a scientist. He works in a lab.' }, { t: '變化特別：choose → choice、know → knowledge' }] },
      { t: '⭐ 形容詞字尾', c: 'warning', kids: [{ t: '-ful 充滿；-less 沒有' }, { t: '-ous：danger → dangerous', en: 'The beach near our town is a very dangerous place.' }, { t: '-y：luck → lucky' },
        { t: '-ed 人感到；-ing 令人', en: 'People got very excited when they watched Ms. Smith dancing at the party.' }] },
      { t: '🏃 副詞 -ly', c: 'purple', kids: [{ t: '形容詞＋ly：terrible → terribly', en: 'Adam slept terribly last night because he kept waking up from bad dreams.' }, { t: 'y 改 i：easy → easily、lucky → luckily' },
        { t: '⚠️ friendly、lovely 是形容詞' }] },
      { t: '📍 看位置', c: 'teal', kids: [{ t: 'a／the／所有格後 → 名詞' }, { t: 'be、very 後、名詞前 → 形容詞' }, { t: '修飾動詞 → 副詞' }, { t: 'to、助動詞後 → 原形動詞' }] },
      { t: '➕ 字首', c: 'primary', kids: [{ t: 'un-：unhappy、unlucky', en: 'Jill is unhappy that the city park is closed.' }, { t: 'dis-：dislike、disagree' }, { t: 'im-／in-：impossible、incorrect' }, { t: 're-：再一次 reuse、rewrite' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'friendly 是形容詞，不是副詞' }, { t: '字首不改變詞性，只改意思' }, { t: '看到空格先看位置，再看字尾' }] }
    ] }
  },
  topicTitle: '各詞性正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [], fillName: '字形填空', fillTitle: '字形填空：把括號裡的字改成正確的詞性', fillHolder: '輸入正確的字形' },
  stat2: {
    title: '🧱 看字尾判斷詞性：四種詞性正確率',
    groups: POS_KEYS.map(function (p) { return { label: POS[p].lab, cats: ['fm:' + p], color: function () { return pc(p); } }; })
  },
  recTypes: { form: { label: '🧱 判斷詞性', c: '--warning' }, slot: { label: '📍 看位置選字', c: '--secondary' }, pre: { label: '➕ 字首', c: '--primary' } },
  pools: [{ id: 'form', label: '判斷詞性錯題', cls: 'purple' }, { id: 'slot', label: '看位置錯題', cls: 'blue' }, { id: 'pre', label: '字首錯題', cls: 'green' }],
  demoTitle: '🧭 解題示範：看位置 → 定詞性 → 選字',
  demoHint: '💡 選項是同一家族的字，或答案是衍生字時：先看空格前後（a＋___＋名詞、修飾動詞），決定要哪種詞性，再看字尾挑出那個字，最後代回去讀。',
  prTips: '<b class="ttl">📌 會考常見的衍生字</b>' +
    '<div>① <span class="hl">形容詞：successful、dangerous、convenient、lucky</span>（107、109、113 年會考）。</div>' +
    '<div>② <span class="hlt">名詞：action、choice、knowledge、service、experience</span>（107、110、111、112、115 年會考）。</div>' +
    '<div>③ <span class="hlg">副詞：terribly、lightly、finally；字首：unhappy</span>（106、110、112、115 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () { var c = { n: 'secondary', adj: 'warning', adv: 'purple', v: 'teal', pre: 'primary' }; Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; }); },
  mount: function () { fm.render(); fq.start(); sl.render(); lq.start(); pf.render(); pq.start(); },
  onTab: function (id, now) { if (id === 'fam') fm.reset(now); if (id === 'slot') sl.reset(now); if (id === 'pre') pf.reset(now); },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'fam') { fm.tick(now); c = fitCanvas('cvFam'); if (c) drawFam(c.ctx, c.w, c.h, FAM[fm.i], fm.step, fm.stepAt, now); }
    else if (tab === 'slot') { sl.tick(now); c = fitCanvas('cvSlot'); if (c) drawSlot(c.ctx, c.w, c.h, SL[sl.i], sl.step, sl.stepAt, now); }
    else if (tab === 'pre') { pf.tick(now); c = fitCanvas('cvPre'); if (c) drawPre(c.ctx, c.w, c.h, PF[pf.i], pf.step, pf.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'slot') { goTab('slot'); lq.start(items); scrollToId('slqCard'); }
    else if (pool === 'pre') { goTab('pre'); pq.start(items); scrollToId('pfqCard'); }
    else { goTab('fam'); fq.start(items); scrollToId('fmqCard'); }
  }
};
return {
  fmPick: fm.pick, fmStep: fm.next, fmReplay: fm.replay, slPick: sl.pick, slStep: sl.next, slReplay: sl.replay, pfPick: pf.pick, pfStep: pf.next, pfReplay: pf.replay,
  _: { POS: POS, FAM: FAM, FQ: FQ, SL: SL, PF: PF, PRE: PRE, MC: MC, FILL: FILL, PANELS: PANELS, fm: fm, sl: sl, pf: pf, fq: fq, lq: lq, pq: pq,
    affixes: affixes, formWhy: formWhy, slPlain: slPlain, famIdx: famIdx, preIdx: preIdx, drawFam: drawFam, drawSlot: drawSlot, drawPre: drawPre, allEn: allEn }
};
})();
