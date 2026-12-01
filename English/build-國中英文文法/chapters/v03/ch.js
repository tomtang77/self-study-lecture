/* ===== V3 片語 ===== */
var V03 = (function () {

function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}

/* '[turn|v] [back|p]' → { t: 純文字, m: 標色範圍 } */
function mk(s, col) {
  var t = '', m = [], last = 0, re = /\[([^\]|]+)\|(\w+)\]/g, x;
  while ((x = re.exec(s))) { t += s.slice(last, x.index); m.push({ s: t.length, e: t.length + x[1].length, c: col[x[2]] || C.secondary }); t += x[1]; last = re.lastIndex; }
  return { t: t + s.slice(last), m: m };
}
function blankTag(s, tag) { var done = false; return markPlain(s.replace(/\[([^\]|]+)\|(\w+)\]/g, function (all, a, b) { if (b === tag && !done) { done = true; return '___'; } return all; })); }
function drawSent(ctx, text, marks, cx, top, mw, f, maxH) {
  ctx.font = font(f, false, true);
  for (var t = 0; t < 10 && richHeight(ctx, text, mw, f) > maxH; t++) f *= 0.92;
  ctx.font = font(f, false, true);
  var tw = Math.min(mw, ctx.measureText(text).width);
  return drawRich(ctx, text, cx - tw / 2, top, mw, f, marks);
}
function srcText(src) { return src === '自編' ? '自編例句' : '例句：' + src; }
function card(ctx, text, cx, cy, f, col, fill, dashed, en) {
  ctx.font = font(f, true, en !== false);
  var tw = ctx.measureText(text).width, pw = tw + f * 0.9, ph = f * 1.45;
  rr(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph * 0.25);
  ctx.fillStyle = fill ? hexA(col, 0.14) : '#fff'; ctx.fill();
  if (dashed) ctx.setLineDash([6, 5]);
  ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + 1);
  return pw;
}

/* ===== 1. 動詞片語：動詞＋小副詞 ===== */
var PART = {
  up: { zh: '向上；做完、到底', ic: '⬆️', c: 'success' }, out: { zh: '出來；找出、拿出', ic: '📤', c: 'warning' },
  back: { zh: '回來、回去', ic: '↩️', c: 'secondary' }, off: { zh: '離開；關掉', ic: '🔌', c: 'pink' },
  on: { zh: '接上；穿上、開著', ic: '💡', c: 'teal' }, over: { zh: '翻過來', ic: '🔄', c: 'purple' }, away: { zh: '離開；不見', ic: '💨', c: 'primary' }
};
var PART_KEYS = ['up', 'out', 'back', 'off', 'on', 'over', 'away'];
function V(v, vz, p, zh, s, src, o, disp, sayP) { return { v: v, vz: vz, p: p, zh: zh, s: s, src: src, o: o, disp: disp || v + ' ' + p, sayP: sayP || v + ' ' + p }; }
var PV = [
  V('turn', '轉', 'back', '掉頭、折返', 'This road goes the wrong way. Now we have to [turn|v] [back|p] and take another road.', '改寫自 105 年會考', ['up', 'on', 'out']),
  V('give', '給', 'up', '放棄', 'I practiced swimming for years, but I [gave|v] it [up|p] because of heavy schoolwork.', '改寫自 112 年會考', ['on', 'over', 'off']),
  V('find', '找到', 'out', '查出、發現', 'It took the police lots of time to [find|v] [out|p] who entered Liu’s house.', '改寫自 107 年會考', ['up', 'on', 'back']),
  V('pick', '挑', 'out', '挑選出來', 'I don’t think Katie will read any one of the books you’ve [picked|v] [out|p] for her.', '改寫自 106 年會考', ['on', 'over', 'back']),
  V('take', '拿', 'out', '拿出去', 'He never does any housework. His brothers at least [take|v] [out|p] the garbage sometimes.', '111 年會考', ['on', 'up', 'over']),
  V('turn', '轉', 'off', '關掉', 'Josh [turned|v] [off|p] the screen and sat back.', '111 年會考', ['up', 'out', 'back']),
  V('leave', '留下', 'on', '（燈、電器）開著', 'Peter is afraid of the dark. He even [leaves|v] the lights [on|p] when sleeping.', '111 年會考', ['off', 'out', 'up'], 'leave … on', 'leave the lights on'),
  V('come', '來', 'out', '出來、露臉', 'It has been rainy for days. I hope the sun will [come|v] [out|p] soon.', '改寫自 106 年會考', ['off', 'over', 'on']),
  V('turn', '轉', 'over', '翻覆、翻過來', 'Last night a garbage truck hit a tree and [turned|v] [over|p]. Now the street is dirty with lots of garbage.', '108 年會考', ['up', 'on', 'out']),
  V('give', '給', 'back', '歸還', 'You were wise not to lend Amy money. She never [gives|v] [back|p] what she borrows.', '111 年會考', ['up', 'over', 'on']),
  V('try', '試', 'on', '試穿', 'I [tried|v] [on|p] these shoes in several different colors.', '改寫自 112 年會考', ['up', 'away', 'back']),
  V('go', '去', 'away', '離開、消失', 'It’s not a good idea to go mountain climbing now. We should wait until the typhoon [goes|v] [away|p].', '113 年會考', ['up', 'on', 'back']),
  V('blow', '吹', 'away', '吹走', 'It was very windy. Some of the shirts on the balcony were [blown|v] [away|p] and fell in the pond.', '114 年會考', ['up', 'on', 'back']),
  V('pull', '拉', 'out', '拔出來', 'I want to find another dentist because mine [pulled|v] [out|p] a good tooth last time.', '改寫自 113 年會考', ['on', 'away', 'over']),
  V('get', '得到', 'up', '起床', '[Getting|v] [up|p] early on a cold morning is not easy.', '104 年會考', ['on', 'over', 'away']),
  V('wake', '醒', 'up', '醒來', 'Adam slept terribly because he kept [waking|v] [up|p] from bad dreams.', '改寫自 115 年會考', ['on', 'out', 'away'])
];
PV.forEach(function (d) { d.plain = markPlain(d.s); d.label = d.disp + '　' + d.zh; });
function drawPv(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 800, 0, 1)), P0 = PART[d.p], col = C[P0.c];
  var ttl = step === 0 ? '動詞 ＋ 小副詞 ＝ ？' : step === 1 ? d.disp + '：' + d.zh : '會考句子裡的 ' + d.disp;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = step ? col : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var f = 40 * k + 8, cy = h * 0.25;
  ctx.font = font(f, true, true);
  var vw = ctx.measureText(d.v).width + f * 0.9, pw = ctx.measureText(d.p).width + f * 0.9, tot = vw + pw + f * 0.25;
  var u = step >= 1 ? (step === 1 ? a : 1) : 0;
  var vx = lerp(w * 0.3, w / 2 - tot / 2 + vw / 2, u), px = lerp(w * 0.7, w / 2 + tot / 2 - pw / 2, u);
  card(ctx, d.v, vx, cy, f, C.secondary, true, false);
  ctx.save(); ctx.globalAlpha = 1 - u; fitFont(ctx, '＋', f, w, true); ctx.fillStyle = C.muted; ctx.fillText('＋', w / 2, cy); ctx.restore();
  card(ctx, d.p, px, cy, f, col, u > 0, u === 0, true);
  ctx.save(); ctx.globalAlpha = 1 - u;
  fitFont(ctx, d.vz, 15 * k + 4, w * 0.3, false); ctx.fillStyle = C.muted; ctx.fillText(d.vz, vx, cy + f * 1.15);
  fitFont(ctx, P0.zh, 15 * k + 4, w * 0.3, false); ctx.fillStyle = col; ctx.fillText(P0.zh, px, cy + f * 1.15);
  ctx.restore();
  if (step === 0) { ctx.save(); ctx.globalAlpha = 0.6; drawEmoji(ctx, P0.ic, w * 0.7 + pw / 2 + 4, cy - f * 0.75, 22 * k + 6, 1); ctx.restore(); }
  if (step >= 1) {
    ctx.save(); ctx.globalAlpha = step === 1 ? a : 1;
    pill(ctx, d.disp + '＝' + d.zh, w / 2, h * 0.47, col, 22 * k + 4, 8, w - 8);
    var hint = d.p + '：' + P0.zh + '　→　整組記，不要逐字翻';
    fitFont(ctx, hint, 14 * k + 4, w * 0.9, false); ctx.fillStyle = C.muted; ctx.fillText(hint, w / 2, h * 0.57);
    drawEmoji(ctx, P0.ic, w / 2 - ctx.measureText(hint).width / 2 - 16 * k - 6, h * 0.57, 18 * k + 4, 1);
    ctx.restore();
  }
  if (step >= 2) {
    ctx.save(); ctx.globalAlpha = step === 2 ? a : 1;
    var M = mk(d.s, { v: C.secondary, p: col });
    fitFont(ctx, srcText(d.src), 12 * k + 3, w * 0.9, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(srcText(d.src), w / 2, h * 0.66);
    drawSent(ctx, M.t, M.m, w / 2, h * 0.7, w * 0.9, 19 * k + 4, h * 0.27);
    ctx.restore();
  }
}

/* ===== 2. 介系詞搭配 ===== */
function R(h, p, zh, s, src, o) { return { h: h, p: p, zh: zh, s: s, src: src, o: o }; }
var PR = [
  R('be proud', 'of', '以…為榮', 'Our school team won the national game. We are so [proud|h] [of|p] them.', '改寫自 113 年會考', ['in', 'with', 'at']),
  R('be afraid', 'of', '害怕', 'Peter is [afraid|h] [of|p] the dark. He even leaves the lights on when sleeping.', '111 年會考', ['in', 'with', 'to']),
  R('be interested', 'in', '對…有興趣', 'If you’re [interested|h] [in|p] our business plan, call this number and ask for Ms. Lee.', '110 年會考', ['of', 'for', 'at']),
  R('be good', 'for', '對…有益', 'Playing sports at least three times a week is [good|h] [for|p] your health.', '105 年會考', ['of', 'in', 'with']),
  R('be famous', 'for', '因…而有名', 'Actor David Piper became tired of talking about the movie he is [famous|h] [for|p].', '改寫自 104 年會考', ['of', 'in', 'with']),
  R('be popular', 'with', '受…歡迎', 'Playing games on the cellphone is [popular|h] [with|p] high school students.', '108 年會考', ['of', 'at', 'in']),
  R('be covered', 'with', '被…蓋滿', 'Her face is [covered|h] [with|p] lines and she looks much older than she is.', '105 年會考', ['of', 'for', 'at']),
  R('be filled', 'with', '裝滿了…', 'Jenny’s bag is very heavy because it is [filled|h] [with|p] toy cars.', '106 年會考', ['of', 'at', 'for']),
  R('be known', 'as', '被稱為…', 'B&J Café had been [known|h] [as|p] the tallest building in town.', '104 年會考', ['of', 'in', 'with']),
  R('be tired', 'of', '厭倦', 'Actor David Piper became [tired|h] [of|p] talking about the movie.', '改寫自 104 年會考', ['at', 'in', 'to']),
  R('be ready', 'for', '為…做好準備', 'Tomorrow we are all going back home and getting [ready|h] [for|p] school.', '107 年會考', ['of', 'with', 'at']),
  R('listen', 'to', '聽', 'In my school days, I used to [listen|h] [to|p] English radio programs every day.', '108 年會考', ['at', 'for', 'with']),
  R('wait', 'for', '等待', 'Excuse me. I really need to go now. My kids are [waiting|h] [for|p] me at school.', '106 年會考', ['to', 'at', 'with']),
  R('look', 'for', '尋找', 'Mr. Firth is [looking|h] [for|p] someone to take care of his kids during the vacation.', '111 年會考', ['to', 'with', 'of']),
  R('bow', 'to', '向…鞠躬', 'In the picture, the boy is [bowing|h] [to|p] the old man.', '110 年會考', ['for', 'of', 'in']),
  R('be worried', 'about', '擔心', 'Mom is always [worried|h] [about|p] me when I go out at night.', '自編', ['of', 'with', 'at'])
];
var PREP_COL = { of: 'secondary', in: 'teal', for: 'warning', with: 'purple', as: 'pink', to: 'success', about: 'primary', at: 'muted' };
function prc(p) { return C[PREP_COL[p] || 'secondary']; }
PR.forEach(function (d) { d.plain = markPlain(d.s); d.ph = d.h + ' ' + d.p; d.label = d.ph + '　' + d.zh; d.opts = [d.p].concat(d.o).sort(); });
function drawPr(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 800, 0, 1)), col = prc(d.p);
  var ttl = step === 0 ? d.h + ' 後面要接哪個介系詞？' : step === 1 ? d.ph + '：' + d.zh : '會考句子裡的 ' + d.ph;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = step ? col : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var f = 34 * k + 6, cy = h * 0.3;
  ctx.font = font(f, true, true);
  var hw = ctx.measureText(d.h).width + f * 0.9, hx = w * 0.3, right = hx + hw / 2;
  card(ctx, d.h, hx, cy, f, C.text, true, false);
  var f2 = 20 * k + 4, n = d.opts.length, gy = h * 0.115, y0 = cy - gy * (n - 1) / 2, mx = w * 0.76, u = step >= 1 ? (step === 1 ? a : 1) : 0;
  d.opts.forEach(function (p, i) {
    var ok = p === d.p, y = y0 + i * gy, c = ok && step >= 1 ? col : C.muted;
    ctx.save();
    if (ok) {
      ctx.font = font(f, true, true); var pw = ctx.measureText(p).width + f * 0.9;
      var tx = lerp(mx, right + 8 + pw / 2, u), ty = lerp(y, cy, u);
      card(ctx, p, tx, ty, lerp(f2, f, u), c, u > 0, false);
    } else { ctx.globalAlpha = 1 - 0.7 * u; card(ctx, p, mx, y, f2, C.muted, false, false); }
    ctx.restore();
  });
  if (step === 0) { ctx.save(); ctx.globalAlpha = 0.5; drawEmoji(ctx, '🧲', right + (mx - right) / 2, cy, 28 * k + 6, 1); ctx.restore(); }
  if (step >= 1) { ctx.save(); ctx.globalAlpha = step === 1 ? a : 1; pill(ctx, d.ph + '＝' + d.zh, w / 2, h * 0.58, col, 22 * k + 4, 8, w - 8); ctx.restore(); }
  if (step >= 2) {
    ctx.save(); ctx.globalAlpha = step === 2 ? a : 1;
    var M = mk(d.s, { h: C.text, p: col });
    fitFont(ctx, srcText(d.src), 12 * k + 3, w * 0.9, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(srcText(d.src), w / 2, h * 0.68);
    drawSent(ctx, M.t, M.m, w / 2, h * 0.72, w * 0.9, 19 * k + 4, h * 0.25);
    ctx.restore();
  }
}

/* ===== 3. 固定句型：parts 是 [文字, 'k' 關鍵字／'s' 空位] ===== */
function X(id, parts, zh, s, src, bw, o, t) { return { id: id, parts: parts, zh: zh, s: s, src: src, bw: bw, o: o, t: t || 'fx' }; }
var FX = [
  X('spend', [['人', 's'], ['spend', 'k'], ['時間／錢', 's'], ['V-ing', 'k']], '花時間或錢做某事', '[Charles|s] [spent|k] [a day|s] in the department store [looking|k] for a hat for his wife.', '104 年會考', 'spent', ['spent', 'cost', 'took', 'paid']),
  X('take', [['It takes', 'k'], ['人', 's'], ['時間', 's'], ['to V', 'k']], '某人花多少時間做某事', '[It took|k] [me|s] [lots of time|s] [to prepare|k] a big meal for ten people.', '改寫自 111 年會考', 'took', ['took', 'spent', 'paid', 'gave']),
  X('too', [['too', 'k'], ['形容詞', 's'], ['to V', 'k']], '太…而不能…', 'Diane had a bad cold. She is still [too|k] [weak|s] [to go|k] mountain climbing with you.', '改寫自 108 年會考', 'too', ['too', 'so', 'very', 'enough']),
  X('so', [['so', 'k'], ['形容詞／副詞', 's'], ['that', 'k'], ['句子', 's']], '如此…以致於…', 'Frank Kane is [so|k] [good|s] in the movie [that|k] [many people expect he will win the best actor prize.|s]', '112 年會考', 'so', ['so', 'too', 'very', 'such']),
  X('notonly', [['not only', 'k'], ['A', 's'], ['but also', 'k'], ['B', 's']], '不但…而且…', 'You need [not only|k] [good luck|s] [but also|k] [hard work|s] to become a successful baseball player.', '107 年會考', 'also', ['also', 'too', 'either', 'so']),
  X('used', [['used to', 'k'], ['原形動詞', 's']], '以前常常…（現在不再）', 'In my school days, I [used to|k] [listen|s] to English radio programs every day.', '108 年會考', 'used', ['used', 'use', 'am used', 'using']),
  X('have', [['have to／had to', 'k'], ['原形動詞', 's']], '必須', 'I did not do my homework, so my teacher said I [had to|k] [stay|s] after school to finish it.', '111 年會考', 'had', ['had', 'hoped', 'failed', 'used']),
  X('sure', [['make sure', 'k'], ['（that）句子', 's']], '確定、務必', 'Jo won’t be happy if you’re late, so [make sure|k] [that you arrive on time.|s]', '改寫自 114 年會考', 'sure', ['sure', 'true', 'right', 'real']),
  X('wait', [['can’t wait to', 'k'], ['原形動詞', 's']], '等不及要…', 'Ms. Lee is coming to the bookstore. My two little kids just [can’t wait to|k] [see|s] her.', '改寫自 104 年會考', 'wait', ['wait', 'help', 'keep', 'mind']),
  X('enjoy', [['enjoy', 'k'], ['V-ing', 's']], '喜歡做…', 'Cindy [enjoys|k] [listening|s] to her dad read stories to her before bed.', '114 年會考', 'listening', ['listening', 'to listen', 'listen', 'listens']),
  X('least', [['at least', 'k'], ['數量', 's']], '至少', 'The beach is very dangerous. Every summer [at least|k] [one kid|s] dies there in the water.', '改寫自 109 年會考', 'least', ['least', 'last', 'less', 'little'], 'pp'),
  X('by', [['by', 'k'], ['myself／yourself…', 's']], '獨自', 'My wife enjoys going to the movies, but I like to watch TV at home [by|k] [myself|s].', '改寫自 109 年會考', 'by', ['by', 'on', 'of', 'at'], 'pp'),
  X('end', [['in the end', 'k']], '最後、到頭來', 'The business never got better, and he had to close it [in the end|k].', '改寫自 110 年會考', 'end', ['end', 'last', 'first', 'finish'], 'pp'),
  X('first', [['for the first time', 'k']], '第一次', 'Take a map with you when you go to a place [for the first time|k].', '106 年會考', 'first', ['first', 'one', 'once', 'start'], 'pp'),
  X('as', [['as', 'k'], ['形容詞', 's'], ['as', 'k']], '和…一樣', 'The knife doesn’t cut very well. It’s not [as|k] [sharp|s] [as|k] before.', '113 年會考', 'as', ['as', 'more', 'very', 'too'])
];
FX.forEach(function (d) {
  d.plain = markPlain(d.s); d.pat = d.parts.map(function (p) { return p[0]; }).join(' ＋ '); d.label = d.pat + '　' + d.zh;
  d.q = d.plain.replace(new RegExp('\\b' + d.bw.replace(/[’']/g, '.') + '\\b'), '___');
});
function drawFx(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 800, 0, 1)), kc = C.purple, sc = C.secondary;
  var ttl = step === 0 ? '句型公式' : step === 1 ? '把會考句子套進公式' : d.zh;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = step === 2 ? kc : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var f = 26 * k + 6, gap = f * 0.9, ws, tot;
  for (var t = 0; t < 10; t++) {
    gap = f * 0.9;
    ws = d.parts.map(function (p) { ctx.font = font(f, true, p[1] === 'k'); return ctx.measureText(p[0]).width + f * 0.9; });
    tot = ws.reduce(function (s, x) { return s + x; }, 0) + gap * (ws.length - 1);
    if (tot <= w * 0.92) break; f *= 0.9;
  }
  var x = w / 2 - tot / 2, cy = h * 0.21;
  d.parts.forEach(function (p, i) {
    var isK = p[1] === 'k', c = isK ? kc : sc;
    card(ctx, p[0], x + ws[i] / 2, cy, f, c, isK, !isK, isK);
    if (i < d.parts.length - 1) { ctx.font = font(f * 0.6, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText('＋', x + ws[i] + gap / 2, cy); }
    x += ws[i] + gap;
  });
  ctx.save(); ctx.globalAlpha = 0.85; ctx.font = font(13 * k + 3, false); ctx.textAlign = 'center';
  ctx.fillStyle = kc; ctx.fillText('■ 固定要寫的字', w / 2 - 80 * k - 20, h * 0.31); ctx.fillStyle = sc; ctx.fillText('□ 自己換的部分', w / 2 + 80 * k + 20, h * 0.31); ctx.restore();
  if (step >= 1) {
    ctx.save(); ctx.globalAlpha = step === 1 ? a : 1;
    var M = mk(d.s, { k: kc, s: sc });
    fitFont(ctx, srcText(d.src), 12 * k + 3, w * 0.9, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(srcText(d.src), w / 2, h * 0.4);
    drawSent(ctx, M.t, M.m, w / 2, h * 0.44, w * 0.9, 21 * k + 4, h * 0.3);
    ctx.restore();
  }
  if (step >= 2) { ctx.save(); ctx.globalAlpha = step === 2 ? a : 1; pill(ctx, d.pat + '：' + d.zh, w / 2, h * 0.86, kc, 19 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 4. 題庫 ===== */
var TOPICS = {
  pv: { name: '動詞片語（動詞＋小副詞）' }, prep: { name: '形容詞／動詞＋介系詞' }, fx: { name: '固定句型' }, pp: { name: '介系詞片語' }
};
var TOPIC_KEYS = ['pv', 'prep', 'fx', 'pp'];
var MC = [
  { src: '105 年會考', q: 'I told you this road went the wrong way, but you just wouldn’t listen. Now we have to ___ and take another road.', o: ['go ahead', 'move away', 'pass by', 'turn back'], a: 3, t: 'pv', why: '走錯路要換另一條 → 掉頭 turn back；go ahead 往前、move away 搬走、pass by 經過。' },
  { src: '113 年會考', q: 'Our school basketball team won the national game last night. We are so ___ them.', o: ['popular with', 'proud of', 'sorry for', 'worried about'], a: 1, t: 'prep', why: '校隊拿下全國冠軍 → 以他們為榮 be proud of。' },
  { src: '111 年會考', q: 'I did not do my homework, so my teacher said I ___ stay after school to finish it.', o: ['failed to', 'had to', 'hoped to', 'used to'], a: 1, t: 'fx', why: '沒寫作業被老師留下來 → 必須 had to ＋ 原形動詞。' },
  { src: '108 年會考', q: 'In my school days, I ___ to English radio programs every day. That was how I learned English at that time.', o: ['listen', 'have listened', 'used to listen', 'was listening'], a: 2, t: 'fx', why: 'In my school days 以前常常做、現在不做了 → used to ＋ 原形動詞；listen to 聽。' },
  { src: '112 年會考', q: 'Now I often think of those days with Pip, my pet dog. When I read in my room, he ___ quietly beside me.', o: ['will come and sit', 'comes and sits', 'has come and sat', 'used to come and sit'], a: 3, t: 'fx', why: '懷念以前和狗狗的日子 → 以前常常 used to ＋ 原形動詞。' },
  { src: '108 年會考', q: 'Everyone in the class enjoys playing chess ___ Bill; he thinks the game is boring.', o: ['except', 'for', 'like', 'of'], a: 0, t: 'pp', why: 'Bill 覺得無聊，是例外 → 除了 except。' },
  { src: '110 年會考', q: 'Beverly eats lots of snacks ___ meals. That’s why she is often too full to eat anything at mealtimes.', o: ['after', 'between', 'during', 'from'], a: 1, t: 'pp', why: '正餐時間吃不下 → 在兩餐「之間」吃零食 between meals。' },
  { src: '113 年會考', q: 'The temple sits alone in the mountains at a height of 3,000m ___ sea level.', o: ['above', 'at', 'below', 'in'], a: 0, t: 'pp', why: '山上的廟 → 海拔 3,000 公尺 above sea level（在海平面之上）。' },
  { src: '115 年會考', q: 'Little Eric chose the doll ___ big brown eyes because it was the cutest in the store.', o: ['at', 'in', 'on', 'with'], a: 3, t: 'pp', why: '「有著…的」外表特徵用 with：the doll with big brown eyes 有棕色大眼睛的娃娃。' },
  { src: '107 年會考', q: 'Anyone who reads Loren’s business plan will quickly see some serious problems in it, or ___ feel something is not right.', o: ['at least', 'even', 'in fact', 'still'], a: 0, t: 'pp', why: '會看到嚴重問題，或「至少」會覺得怪怪的 → at least。' },
  { src: '109 年會考', q: 'My wife enjoys going to the movies with her friends, but I like to watch TV at home by ___.', o: ['I', 'me', 'myself', 'mine'], a: 2, t: 'pp', why: '獨自 by ＋ oneself → by myself。' },
  { src: '114 年會考', q: 'Jo won’t be happy if you’re late for his party tonight, so ___ sure that you arrive on time.', o: ['make', 'makes', 'to make', 'is making'], a: 0, t: 'fx', why: '祈使句用原形：make sure that … 務必確定…。' },
  { src: '107 年會考', q: 'It took the police lots of time ___ who entered Liu’s house and killed her one year ago.', o: ['and found out', 'find out', 'finding out', 'to find out'], a: 3, t: 'fx', why: 'It takes 人 時間 to V → to find out（查出）。' },
  { src: '111 年會考', q: 'Although it took me lots of time ___ a big meal for ten people, I was happy that everyone enjoyed it.', o: ['prepare', 'to prepare', 'preparing', 'prepared'], a: 1, t: 'fx', why: 'It takes 人 時間 to V → to prepare。' },
  { src: '108 年會考', q: 'Diane had a bad cold last week. She is still too ___ to go mountain climbing with you.', o: ['busy', 'short', 'weak', 'young'], a: 2, t: 'fx', why: 'too ＋ 形容詞 ＋ to V 太…而不能；感冒剛好 → 太虛弱 weak。' },
  { src: '104 年會考', q: 'Actor David Piper became tired of talking about the movie ___ after he was interviewed about it many times.', o: ['he is famous', 'that he is famous', 'that is famous for', 'he is famous for'], a: 3, t: 'prep', why: '因為那部電影而有名 → be famous for，for 不能省：the movie he is famous for。' }
];
var FILL = [
  { src: '自編', q: 'Please turn ___ the lights when you leave the room.（關掉）', a: ['off'], t: 'pv', why: 'turn off 關掉；turn on 打開。' },
  { src: '自編', q: 'It’s cold outside. Put ___ your jacket.（穿上）', a: ['on'], t: 'pv', why: 'put on 穿上；take off 脫掉。' },
  { src: '自編', q: 'Don’t give ___! You can do it.（放棄）', a: ['up'], t: 'pv', why: 'give up 放棄。' },
  { src: '改寫自 106 年會考', q: 'I hope the sun will come ___ soon.（出來）', a: ['out'], t: 'pv', why: 'come out 出來、露臉。' },
  { src: '改寫自 113 年會考', q: 'We are so proud ___ our school team.', a: ['of'], t: 'prep', why: 'be proud of 以…為榮。' },
  { src: '改寫自 111 年會考', q: 'Peter is afraid ___ the dark.', a: ['of'], t: 'prep', why: 'be afraid of 害怕。' },
  { src: '自編', q: 'Are you interested ___ music?', a: ['in'], t: 'prep', why: 'be interested in 對…有興趣。' },
  { src: '改寫自 105 年會考', q: 'Eating vegetables is good ___ your health.', a: ['for'], t: 'prep', why: 'be good for 對…有益。' },
  { src: '改寫自 106 年會考', q: 'My kids are waiting ___ me at school.', a: ['for'], t: 'prep', why: 'wait for 等待。' },
  { src: '自編', q: 'It took me two hours ___ (finish) my homework.', a: ['to finish'], t: 'fx', why: 'It takes 人 時間 to V → to finish。' },
  { src: '自編', q: 'She was too tired ___ (walk) any farther.', a: ['to walk'], t: 'fx', why: 'too ＋ 形容詞 ＋ to V → to walk。' },
  { src: '自編', q: 'I used to ___ (play) basketball after school.', a: ['play'], t: 'fx', why: 'used to ＋ 原形動詞 → play。' },
  { src: '自編', q: 'Mia enjoys ___ (read) comic books.', a: ['reading'], t: 'fx', why: 'enjoy ＋ V-ing → reading。' },
  { src: '改寫自 109 年會考', q: 'I like to travel by ___ (I).', a: ['myself'], t: 'pp', why: 'by oneself 獨自 → by myself。' }
];

/* ===== 5. 講師場景 ===== */
var PANELS = {
  map: { title: '片語：幾個字合成一個意思', cols: [
    { h: '動詞＋小副詞', c: 'secondary', rows: [['↩️', 'turn back', '', '掉頭'], ['⬆️', 'give up', '', '放棄'], ['📤', 'find out', '', '查出']] },
    { h: '形容詞＋介系詞', c: 'warning', rows: [['🏆', 'be proud of', '', '以…為榮'], ['😨', 'be afraid of', '', '害怕'], ['🎨', 'be interested in', '', '有興趣']] },
    { h: '固定句型', c: 'purple', rows: [['⏳', 'It takes … to V', '', '花時間'], ['🥵', 'too … to V', '', '太…不能'], ['🕰️', 'used to V', '', '以前常']] }] },
  part: { title: '小副詞的方向感', cols: [
    { h: 'up', c: 'success', rows: [['⬆️', '向上：get up', ''], ['✅', '做到底：give up', '']] },
    { h: 'out', c: 'warning', rows: [['📤', '出來：come out', ''], ['🔍', '找出：find out', '']] },
    { h: 'back／away', c: 'secondary', rows: [['↩️', '回來：give back', ''], ['💨', '離開：go away', '']] },
    { h: 'on／off', c: 'teal', rows: [['💡', '穿上、開著：try on', ''], ['🔌', '關掉：turn off', '']] }] },
  sum: { title: '總整理：片語', cols: [
    { h: '① 整組記', c: 'secondary', rows: [['🧩', 'give up 不是「給上」', '']] },
    { h: '② 看搭配', c: 'warning', rows: [['🧲', 'proud of、good for', '']] },
    { h: '③ 套句型', c: 'purple', rows: [['📐', 'too … to、so … that', '']] },
    { h: '④ 代回讀', c: 'success', rows: [['✅', '意思通順才對', '']] }] }
};
function pvIdx(v, p) { for (var i = 0; i < PV.length; i++) if (PV[i].v === v && PV[i].p === p) return i; return 0; }
function prIdx(h) { for (var i = 0; i < PR.length; i++) if (PR[i].h === h) return i; return 0; }
function fxIdx(id) { for (var i = 0; i < FX.length; i++) if (FX[i].id === id) return i; return 0; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st, t = now - startAt, T0 = 1200, T = 2200;
  if (s.type === 'pv' || s.type === 'pr' || s.type === 'fx') {
    st = clamp(Math.floor((t - T0) / T) + 1, 0, 2);
    var at = startAt + T0 + (st - 1) * T;
    if (s.type === 'pv') drawPv(ctx, w, h, PV[pvIdx(s.v, s.p)], st, at, now);
    else if (s.type === 'pr') drawPr(ctx, w, h, PR[prIdx(s.h)], st, at, now);
    else drawFx(ctx, w, h, FX[fxIdx(s.id)], st, at, now);
  } else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：動詞片語 ===== */
function selFill(id, list, cur) {
  var el = $(id);
  if (!el.options.length) el.innerHTML = list.map(function (d, i) { return '<option value="' + i + '">' + esc(d.label) + '</option>'; }).join('');
  el.value = String(cur);
}
function srcSpan(src) { return '<span style="color:' + C.muted + '">（' + esc(src) + '）</span>'; }
var pv = stepper(function () { return 2; }, function (s) { return s === 0 ? 1600 : 2200; });
pv.render = function () {
  selFill('pvSel', PV, pv.i);
  var d = PV[pv.i], P0 = PART[d.p];
  $('pvNote').innerHTML = sayBtn(enKey(d.sayP)) + '<b class="en" style="color:' + C[P0.c] + '">' + esc(d.disp) + '</b>　' + esc(d.zh) + '　<span style="color:' + C.muted + '">（' + d.p + '：' + esc(P0.zh) + '）</span>' +
    '<br>' + sayBtn(enKey(d.plain)) + '<span class="en">' + esc(d.plain) + '</span> ' + srcSpan(d.src);
  $('pvStepBtn').disabled = pv.step >= 2;
};
var vq = makeQuiz({
  p: 'pvq', items: PV, n: 8, type: 'pv', pool: 'pv', name: '動詞片語', title: '🧩 挑戰：空格要填哪個小副詞？（每輪 8 題）',
  opts: function (d) { return shuffle([d.p].concat(d.o)); }, ans: function (d, o) { return o.indexOf(d.p); },
  qHtml: function (d) { return srcTag(d.src) + blankHtml(blankTag(d.s, 'p')) + '<div style="color:' + C.muted + ';margin-top:4px">提示：' + esc(d.zh) + '</div>'; },
  qText: function (d) { return blankTag(d.s, 'p'); },
  t: function () { return 'pv'; }, cat: function (d) { return 'pv:' + d.p; },
  why: function (d) { return d.disp + '＝' + d.zh + '（' + d.p + '：' + PART[d.p].zh + '）。'; }, full: function (d) { return d.plain; }
});

/* ===== 7. 分頁：介系詞搭配 ===== */
var pr = stepper(function () { return 2; }, function (s) { return s === 0 ? 1600 : 2200; });
pr.render = function () {
  selFill('prSel', PR, pr.i);
  var d = PR[pr.i];
  $('prNote').innerHTML = sayBtn(enKey(d.ph)) + '<b class="en" style="color:' + prc(d.p) + '">' + esc(d.ph) + '</b>　' + esc(d.zh) +
    '<br>' + sayBtn(enKey(d.plain)) + '<span class="en">' + esc(d.plain) + '</span> ' + srcSpan(d.src);
  $('prStepBtn').disabled = pr.step >= 2;
};
var rq = makeQuiz({
  p: 'prq', items: PR, n: 8, type: 'prep', pool: 'prep', name: '介系詞搭配', title: '🧲 挑戰：這個字後面要接哪個介系詞？（每輪 8 題）',
  opts: function (d) { return shuffle([d.p].concat(d.o)); }, ans: function (d, o) { return o.indexOf(d.p); },
  qHtml: function (d) { return srcTag(d.src) + blankHtml(blankTag(d.s, 'p')); },
  qText: function (d) { return blankTag(d.s, 'p'); },
  t: function () { return 'prep'; }, cat: function (d) { return 'pr:' + d.p; },
  why: function (d) { return d.ph + '＝' + d.zh + '。'; }, full: function (d) { return d.plain; }
});

/* ===== 8. 分頁：固定句型 ===== */
var fx = stepper(function () { return 2; }, function (s) { return s === 0 ? 1600 : 2400; });
fx.render = function () {
  selFill('fxSel', FX, fx.i);
  var d = FX[fx.i];
  $('fxNote').innerHTML = '<b style="color:' + C.purple + '">' + esc(d.pat) + '</b>　' + esc(d.zh) +
    '<br>' + sayBtn(enKey(d.plain)) + '<span class="en">' + esc(d.plain) + '</span> ' + srcSpan(d.src);
  $('fxStepBtn').disabled = fx.step >= 2;
};
var xq = makeQuiz({
  p: 'fxq', items: FX, n: 8, type: 'fx', pool: 'fx', name: '固定句型', title: '📐 挑戰：套進句型，空格填哪一個？（每輪 8 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.o[0]); },
  qHtml: function (d) { return srcTag(d.src) + blankHtml(d.q); },
  qText: function (d) { return d.q; },
  t: function (d) { return d.t; }, cat: function (d) { return 'fx:' + d.t; },
  why: function (d) { return d.pat + '：' + d.zh + ' → ' + d.bw + '。'; }, full: function (d) { return d.plain; }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  PV.forEach(function (d) { out.push(d.sayP, d.plain); });
  PR.forEach(function (d) { out.push(d.ph, d.plain); });
  FX.forEach(function (d) { out.push(d.plain); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.v03 = {
  tabs: [{ id: 'pv', label: '🧩 動詞片語' }, { id: 'prep', label: '🧲 介系詞搭配' }, { id: 'fx', label: '📐 固定句型' }],
  mindmap: {
    title: '片語',
    root: { t: '片語：整組記、整組用', kids: [
      { t: '🧩 動詞＋小副詞', c: 'secondary', kids: [{ t: 'back 回：turn back、give back', en: 'Now we have to turn back and take another road.' }, { t: 'up 做到底：give up、get up、wake up' },
        { t: 'out 出：find out、come out、take out', en: 'I hope the sun will come out soon.' }, { t: 'on／off：try on、turn off、leave … on' }, { t: 'away 離開：go away、blow away' }] },
      { t: '🧲 形容詞＋介系詞', c: 'warning', kids: [{ t: 'of：proud of、afraid of、tired of', en: 'We are so proud of them.' }, { t: 'in：interested in' }, { t: 'for：good for、famous for、ready for' },
        { t: 'with：popular with、covered with、filled with' }, { t: 'as：known as；about：worried about' }] },
      { t: '👂 動詞＋介系詞', c: 'teal', kids: [{ t: 'listen to、bow to' }, { t: 'wait for、look for', en: 'My kids are waiting for me at school.' }] },
      { t: '📐 固定句型', c: 'purple', kids: [{ t: 'It takes 人 時間 to V', en: 'It took me lots of time to prepare a big meal for ten people.' }, { t: '人 spend 時間 V-ing' }, { t: 'too … to、so … that' },
        { t: 'not only … but also' }, { t: 'used to V、have to V、can’t wait to V' }] },
      { t: '📍 介系詞片語', c: 'primary', kids: [{ t: 'at least 至少' }, { t: 'by myself 獨自' }, { t: 'in the end 最後' }, { t: 'for the first time 第一次' }, { t: 'with ＋ 外表特徵：the doll with big eyes' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: '片語不能逐字翻：give up ≠ 給上' }, { t: 'leave the lights on：受詞夾在中間' }, { t: 'enjoy 後面接 V-ing，不接 to V' }, { t: 'the movie he is famous for：for 不能省' }] }
    ] }
  },
  topicTitle: '各類片語正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [], fillName: '片語填空', fillTitle: '片語填空：填入正確的小副詞、介系詞或動詞形式', fillHolder: '輸入答案' },
  stat2: {
    title: '🧩 動詞片語：各小副詞正確率',
    groups: PART_KEYS.map(function (p) { return { label: p, cats: ['pv:' + p], color: function () { return C[PART[p].c]; } }; })
  },
  recTypes: { pv: { label: '🧩 動詞片語', c: '--secondary' }, prep: { label: '🧲 介系詞搭配', c: '--warning' }, fx: { label: '📐 固定句型', c: '--purple' } },
  pools: [{ id: 'pv', label: '動詞片語錯題', cls: 'blue' }, { id: 'prep', label: '介系詞錯題', cls: 'purple' }, { id: 'fx', label: '句型錯題', cls: 'green' }],
  demoTitle: '🧭 解題示範：找線索 → 想整組片語 → 代回去讀',
  demoHint: '💡 選項是片語時，不要一個字一個字翻：先看前後文的線索，想出整組的意思（turn back 掉頭、proud of 以…為榮），再代回句子讀一遍。',
  prTips: '<b class="ttl">📌 會考常考的片語</b>' +
    '<div>① <span class="hl">動詞片語：turn back、find out、give up、take out</span>（105、107、111、112 年會考）。</div>' +
    '<div>② <span class="hlt">介系詞搭配：proud of、famous for、popular with</span>（104、108、113 年會考）。</div>' +
    '<div>③ <span class="hlg">句型：It takes … to V、used to V、too … to、at least</span>（107、108、111 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () { var c = { pv: 'secondary', prep: 'warning', fx: 'purple', pp: 'primary' }; Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; }); },
  mount: function () { pv.render(); vq.start(); pr.render(); rq.start(); fx.render(); xq.start(); },
  onTab: function (id, now) { if (id === 'pv') pv.reset(now); if (id === 'prep') pr.reset(now); if (id === 'fx') fx.reset(now); },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'pv') { pv.tick(now); c = fitCanvas('cvPv'); if (c) drawPv(c.ctx, c.w, c.h, PV[pv.i], pv.step, pv.stepAt, now); }
    else if (tab === 'prep') { pr.tick(now); c = fitCanvas('cvPrep'); if (c) drawPr(c.ctx, c.w, c.h, PR[pr.i], pr.step, pr.stepAt, now); }
    else if (tab === 'fx') { fx.tick(now); c = fitCanvas('cvFx'); if (c) drawFx(c.ctx, c.w, c.h, FX[fx.i], fx.step, fx.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'prep') { goTab('prep'); rq.start(items); scrollToId('prqCard'); }
    else if (pool === 'fx') { goTab('fx'); xq.start(items); scrollToId('fxqCard'); }
    else { goTab('pv'); vq.start(items); scrollToId('pvqCard'); }
  }
};
return {
  pvPick: pv.pick, pvStep: pv.next, pvReplay: pv.replay, prPick: pr.pick, prStep: pr.next, prReplay: pr.replay, fxPick: fx.pick, fxStep: fx.next, fxReplay: fx.replay,
  _: { PART: PART, PART_KEYS: PART_KEYS, PV: PV, PR: PR, FX: FX, MC: MC, FILL: FILL, PANELS: PANELS, pv: pv, pr: pr, fx: fx, vq: vq, rq: rq, xq: xq,
    mk: mk, blankTag: blankTag, pvIdx: pvIdx, prIdx: prIdx, fxIdx: fxIdx, drawPv: drawPv, drawPr: drawPr, drawFx: drawFx, allEn: allEn }
};
})();
