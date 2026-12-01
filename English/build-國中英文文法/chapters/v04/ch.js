/* ===== V4 易混淆字 ===== */
var V04 = (function () {

function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}
var RC = ['secondary', 'teal', 'warning', 'purple'];
function hitMark(s, h, c) {
  var m = new RegExp('(^|[^A-Za-z])(' + h.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])').exec(s);
  return m ? [{ s: m.index + m[1].length, e: m.index + m[1].length + h.length, c: c }] : [];
}
function drawSent(ctx, text, marks, x, top, mw, f, maxH, center) {
  ctx.font = font(f, false, true);
  for (var t = 0; t < 10 && richHeight(ctx, text, mw, f) > maxH; t++) f *= 0.92;
  ctx.font = font(f, false, true);
  var tw = Math.min(mw, ctx.measureText(text).width);
  return drawRich(ctx, text, center ? x - tw / 2 : x, top, mw, f, marks);
}
function srcText(src) { return src === '自編' ? '自編例句' : src; }
function srcSpan(src) { return '<span style="color:' + C.muted + '">（' + esc(srcText(src)) + '）</span>'; }

/* ===== 1. 用法比一比 ===== */
function G(k, title, t, rows, tip) { return { k: k, title: title, t: t, rows: rows.map(function (r) { return { w: r[0], pat: r[1], s: r[2], h: r[3], src: r[4] }; }), tip: tip }; }
var GR = [
  G('cost', '花錢、花時間', 'cost', [
    ['spend', '人 ＋ spend ＋ 時間／錢 ＋ V-ing／on 東西', 'Charles spent a day in the department store looking for a hat.', 'spent', '改寫自 104 年會考'],
    ['cost', '東西 ＋ cost ＋（人）＋ 錢', 'The hat cost him 800 dollars.', 'cost', '自編'],
    ['take', 'It takes ＋（人）＋ 時間 ＋ to V', 'It took me lots of time to prepare a big meal.', 'took', '改寫自 111 年會考'],
    ['pay', '人 ＋ pay ＋ 錢 ＋ for 東西', 'He paid 800 dollars for the hat.', 'paid', '自編']], '主詞是人 → spend／pay；主詞是東西 → cost；It 開頭 → take'),
  G('say', '說', 'sense', [
    ['say', 'say ＋ 說的話／that 句子', 'They should always smile and say “Welcome.”', 'say', '改寫自 104 年會考'],
    ['tell', 'tell ＋ 人 ＋ 事情', 'I can’t tell you what I think of the movie.', 'tell', '113 年會考'],
    ['speak', 'speak ＋ 語言；在台上講話', 'Can you speak English?', 'speak', '自編'],
    ['talk', 'talk to／with 人 ＋ about 事情', 'Now it’s easier for me to talk to people.', 'talk', '改寫自 114 年會考']], 'tell 後面先接人；speak 接語言；talk 後面要先加 to'),
  G('see', '看', 'sense', [
    ['see', '看見（眼睛看到了）', 'David looked out of the window and saw a woman get in his car.', 'saw', '改寫自 111 年會考'],
    ['look', 'look at ＋ 東西（注意去看）', 'Look at the picture.', 'Look', '會考題目'],
    ['watch', '觀看（會動的：電視、比賽）', 'I’m watching TV. It’s the most important game of the season.', 'watching', '改寫自 115 年會考']], 'look 後面要加 at；看電視、看比賽用 watch'),
  G('hear', '聽', 'sense', [
    ['hear', '聽見（耳朵聽到了）', 'When she laughs, everyone in the same building can hear her.', 'hear', '改寫自 110 年會考'],
    ['listen', 'listen to ＋ 聲音（專心去聽）', 'I used to listen to English radio programs every day.', 'listen', '改寫自 108 年會考']], 'listen 後面要加 to；聽到了用 hear'),
  G('borrow', '借', 'verb', [
    ['borrow', '借入：borrow 東西 from 人', 'I finally borrowed the book from the library.', 'borrowed', '改寫自 107 年會考'],
    ['lend', '借出：lend 人 東西／lend 東西 to 人', 'You were wise not to lend Amy money.', 'lend', '111 年會考']], 'from「從…借來」→ borrow；to「借給…」→ lend'),
  G('lose', '丟、錯過', 'verb', [
    ['lose', '遺失；輸掉；減少', 'I don’t have any money with me because I lost my wallet this morning.', 'lost', '107 年會考'],
    ['miss', '錯過；沒去；想念', 'Mark studies very hard and never misses classes.', 'misses', '105 年會考']], '東西不見 → lose；車、課、機會沒趕上 → miss'),
  G('rise', '舉起、上升', 'verb', [
    ['raise', 'raise ＋ 東西（把…舉起、抬高）', 'Can you raise your feet a little off the floor?', 'raise', '109 年會考'],
    ['rise', '自己往上升（後面不接東西）', 'Tom’s voice rises when he talks about his neighbors.', 'rises', '108 年會考']], '後面有東西被抬起 → raise；自己往上 → rise（The sun rises.）'),
  G('yet', '已經、還', 'func', [
    ['already', '肯定句：已經', 'I have already finished my homework.', 'already', '自編'],
    ['yet', '否定句：還沒；問句：了嗎（放句尾）', 'Have you got anything for Joe yet?', 'yet', '105 年會考'],
    ['still', '仍然、到現在還', 'Diane had a bad cold. She is still too weak to go mountain climbing.', 'still', '改寫自 108 年會考']], 'yet 放句尾，用在否定和問句；still 是「到現在還…」'),
  G('other', '另一個', 'func', [
    ['another', '另一個（不特定，還有很多）', 'I don’t like any one of these three watches. Can you show me another one?', 'another', '104 年會考'],
    ['the other', '兩個中的另一個；剩下的最後一個', 'My parents have different hobbies. One enjoys baking; the other enjoys taking pictures.', 'the other', '105 年會考'],
    ['others', '其他的人或東西（複數）', 'Some students like tea, and others like coffee.', 'others', '自編']], '只有兩個、或只剩最後一個 → the other；還有很多 → another'),
  G('few', '數量', 'func', [
    ['few', '很少、幾乎沒有（可數）', 'Few other waiters have worked here longer than Clark.', 'Few', '改寫自 108 年會考'],
    ['a few', '一些（可數）', 'I have a few good friends at school.', 'a few', '自編'],
    ['little', '很少、幾乎沒有（不可數）', 'There is little water in the bottle.', 'little', '自編'],
    ['a little', '一點點（不可數）', 'Can you raise your feet a little off the floor?', 'a little', '109 年會考']], '有 a 是「有一些」，沒 a 是「幾乎沒有」；few 接可數、little 接不可數')
];
GR.forEach(function (g) { g.label = g.rows.map(function (r) { return r.w; }).join('／'); });
function cmpSteps(g) { return g.rows.length + 1; }
function drawCmp(ctx, w, h, g, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 700, 0, 1)), n = g.rows.length;
  var ttl = g.title + '：' + g.label;
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.06);
  var top = h * 0.12, bot = h * 0.85, gy = h * 0.018, rh = (bot - top - gy * (n - 1)) / n, cw = w * 0.2, x0 = w * 0.03, tx = x0 + cw + w * 0.03, tw = w - tx - w * 0.03;
  g.rows.forEach(function (r, i) {
    var col = C[RC[i]], y = top + i * (rh + gy), on = step >= i + 1, u = step === i + 1 ? a : on ? 1 : 0;
    rr(ctx, x0, y, w - x0 * 2, rh, 12); ctx.fillStyle = on ? hexA(col, 0.06) : '#fff'; ctx.fill(); ctx.strokeStyle = on ? hexA(col, 0.5) : C.border; ctx.lineWidth = 1.5; ctx.stroke();
    rr(ctx, x0 + 6, y + 6, cw - 6, rh - 12, 10); ctx.fillStyle = hexA(col, on ? 0.16 : 0.07); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    fitFont(ctx, r.w, Math.min(28 * k + 6, rh * 0.36), cw * 0.86, true, true); ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.fillText(r.w, x0 + 3 + cw / 2, y + rh / 2);
    if (!on) return;
    ctx.save(); ctx.globalAlpha = u;
    var st = srcText(r.src), sf = 11 * k + 3; ctx.font = font(sf, false); var sw = ctx.measureText(st).width;
    ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.fillText(st, tx + tw, y + rh * 0.24);
    var pf = fitFont(ctx, r.pat, Math.min(17 * k + 4, rh * 0.22), tw - sw - 12, true); ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.fillText(r.pat, tx, y + rh * 0.24);
    drawSent(ctx, r.s, hitMark(r.s, r.h, col), tx, y + rh * 0.42, tw, Math.min(16 * k + 4, rh * 0.22), rh * 0.54, false);
    ctx.restore();
  });
  if (step > n) { ctx.save(); ctx.globalAlpha = step === n + 1 ? a : 1; pill(ctx, '🔑 ' + g.tip, w / 2, h * 0.93, C.primary, 17 * k + 4, 6, w - 6); ctx.restore(); }
}
function U(g, src, q, o, why) { return { g: g, src: src, q: q, o: o, why: why }; }
var UQ = [
  U('cost', '自編', 'This bike ___ me 3,000 dollars.', ['cost', 'spent', 'took', 'paid'], '主詞是東西（bike）→ cost。'),
  U('cost', '自編', 'I ___ two hours doing my homework last night.', ['spent', 'cost', 'took', 'paid'], '主詞是人，後面是時間 ＋ V-ing → spent。'),
  U('cost', '自編', 'It ___ me ten minutes to walk to school.', ['takes', 'spends', 'costs', 'pays'], 'It ＋ ___ ＋ 人 ＋ 時間 ＋ to V → takes。'),
  U('cost', '自編', 'Mom ___ 500 dollars for the shoes.', ['paid', 'spent', 'cost', 'took'], '人 pay 錢 for 東西 → paid（spend 要用 on）。'),
  U('say', '自編', 'Can you ___ me the way to the train station?', ['tell', 'say', 'speak', 'talk'], 'tell ＋ 人 ＋ 事情 → tell me the way。'),
  U('say', '自編', 'Mr. Smith can ___ three languages.', ['speak', 'tell', 'say', 'talk'], 'speak ＋ 語言。'),
  U('say', '改寫自 104 年會考', 'The waiters should always smile and ___ “Welcome.”', ['say', 'tell', 'speak', 'talk'], 'say ＋ 說的話 → say “Welcome”。'),
  U('say', '自編', 'I want to ___ to you about the party.', ['talk', 'say', 'tell'], 'talk to 人 about 事情。'),
  U('see', '自編', '___ at the blackboard, please.', ['Look', 'See', 'Watch'], '注意去看要用 look at。'),
  U('see', '自編', 'We ___ TV for two hours every night.', ['watch', 'look', 'see'], '看電視用 watch TV。'),
  U('see', '自編', 'I can’t ___ anything. It’s too dark.', ['see', 'look', 'watch'], '太暗了「看不見」→ see（看見）。'),
  U('hear', '改寫自 110 年會考', '___! The baby is crying in the bedroom.', ['Listen', 'Hear'], '叫人「注意聽」→ Listen!'),
  U('hear', '自編', 'Can you speak louder? I can’t ___ you.', ['hear', 'listen'], '「聽不見」→ hear（listen 後面要加 to）。'),
  U('hear', '自編', 'I like to ___ to music before bed.', ['listen', 'hear'], '後面有 to → listen to。'),
  U('borrow', '自編', 'Can I ___ your pen? I’ll give it back soon.', ['borrow', 'lend'], '我向你借入 → borrow。'),
  U('borrow', '自編', 'Could you ___ me your pen?', ['lend', 'borrow'], '你借出給我 → lend me。'),
  U('lose', '自編', 'I got up late and ___ the bus.', ['missed', 'lost'], '沒趕上公車 → missed。'),
  U('lose', '自編', 'Our team ___ the game 2 to 5.', ['lost', 'missed'], '比數輸了 → lost。'),
  U('lose', '自編', 'I can’t find my keys. I think I ___ them.', ['lost', 'missed'], '東西不見 → lost。'),
  U('rise', '自編', 'If you know the answer, please ___ your hand.', ['raise', 'rise'], '後面有東西（your hand）被舉起 → raise。'),
  U('rise', '自編', 'The sun ___ in the east every morning.', ['rises', 'raises'], '太陽自己升起，後面沒有受詞 → rises。'),
  U('yet', '自編', 'I haven’t finished my homework ___.', ['yet', 'already', 'still'], '否定句句尾「還沒」→ yet。'),
  U('yet', '自編', 'I have ___ eaten lunch, so I’m not hungry.', ['already', 'yet', 'still'], '肯定句「已經」→ already。'),
  U('yet', '自編', 'Ten years later, she ___ lives in the same house.', ['still', 'yet', 'already'], '到現在還住在那裡 → still。'),
  U('other', '自編', 'I have two brothers. One is a doctor, and ___ is a teacher.', ['the other', 'another', 'others'], '只有兩個，另一個 → the other。'),
  U('other', '自編', 'This cup is dirty. Can I have ___ one?', ['another', 'the other', 'others'], '再換一個（還有很多杯子）→ another。'),
  U('few', '自編', 'There is ___ milk in the bottle. Let’s buy some more.', ['little', 'few', 'a few'], 'milk 不可數，「幾乎沒有」→ little。'),
  U('few', '自編', 'I have ___ friends here, so I’m never lonely.', ['a few', 'few', 'little'], 'friends 可數，「有一些」才不寂寞 → a few。')
];
UQ.forEach(function (d) { d.t = GR.filter(function (g) { return g.k === d.g; })[0].t; });

/* ===== 2. 拼字雙胞胎 ===== */
function T(k, ws, tip) { return { k: k, ws: ws.map(function (x) { return { w: x[0], pos: x[1], zh: x[2], s: x[3], src: x[4] }; }), tip: tip }; }
var TW = [
  T('quiet', [['quiet', '形', '安靜的', 'Please be quiet in the library.', '自編'], ['quite', '副', '相當、很', 'The math test was quite easy.', '自編']], 'quiet 是兩個音節 qui-et；quite 字尾的 e 不發音'),
  T('weather', [['weather', '名', '天氣', 'It’s not a good idea to go mountain climbing in this bad weather.', '113 年會考'], ['whether', '連', '是否', 'I don’t know whether he will come.', '自編']], 'whether 是 wh 開頭，和 what、when 一樣是疑問字'),
  T('though', [['though', '連', '雖然', 'Ken is going abroad with a woman he met online, though he doesn’t know her well.', '115 年會考'], ['through', '介', '穿過、通過', 'The rainwater came in through the kitchen window.', '改寫自 114 年會考'], ['thought', '動', '想（think 的過去式）', 'I thought the girl was Kate, but it was her sister.', '改寫自 115 年會考']], 'through 多了 r（穿過 run through）；thought 多了 t（think → thought）'),
  T('lose', [['lose', '動', '遺失', 'Don’t lose your keys again.', '自編'], ['loose', '形', '鬆的', 'These pants are too loose for me.', '自編']], 'loose 多一個 o，褲子太鬆、多了空間'),
  T('desert', [['desert', '名', '沙漠', 'It rarely rains in the desert.', '自編'], ['dessert', '名', '甜點', 'We had ice cream for dessert.', '自編']], 'dessert 甜點多一個 s：甜的東西想再吃一份'),
  T('advice', [['advice', '名', '建議（名詞）', 'Thank you for your advice.', '自編'], ['advise', '動', '建議（動詞）', 'Doctors advise people to sleep eight hours a day.', '自編']], '名詞 advice 用 c，動詞 advise 用 s'),
  T('except', [['except', '介', '除了', 'Everyone in the class enjoys playing chess except Bill.', '108 年會考'], ['accept', '動', '接受', 'Please accept my gift.', '自編']], 'ex- 是「排除在外」→ except；ac- 是「拿進來」→ accept'),
  T('cloth', [['cloth', '名', '布', 'Clean the table with a wet cloth.', '自編'], ['clothes', '名', '衣服', 'The girl is packing the clothes.', '107 年會考']], 'clothes 衣服一定是複數，多了 es'),
  T('polite', [['polite', '形', '有禮貌的', 'The waiters are asked to be polite.', '改寫自 104 年會考'], ['popular', '形', '受歡迎的', 'Mr. Jackson is a very popular writer; people of all ages enjoy his stories.', '105 年會考']], 'po 開頭都一樣，看後面：-lite 有禮貌、-pular 受歡迎'),
  T('kitchen', [['kitchen', '名', '廚房', 'Dad is busy cooking in the kitchen.', '114 年會考'], ['chicken', '名', '雞', 'We had fried chicken for dinner.', '自編']], 'kitchen 是 k 開頭（kitchen 有 tch）；chicken 是 ch 開頭'),
  T('breath', [['breath', '名', '呼吸（名詞）', 'Take a deep breath.', '自編'], ['breathe', '動', '呼吸（動詞）', 'Fish can breathe under water.', '自編']], '動詞 breathe 多一個 e')
];
TW.forEach(function (d) { d.label = d.ws.map(function (x) { return x.w; }).join('／'); });
/* 和另一個字比，不在最長共同子序列裡的字母要標色 */
function diffMask(a, b) {
  var n = a.length, m = b.length, L = [], i, j;
  for (i = 0; i <= n; i++) { L.push([]); for (j = 0; j <= m; j++) L[i].push(0); }
  for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  var keep = a.split('').map(function () { return false; });
  i = 0; j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { keep[i] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  return keep.map(function (x) { return !x; });
}
function twMask(d, i) {
  if (d.ws.length === 2) return diffMask(d.ws[i].w, d.ws[1 - i].w);
  return i === 0 ? d.ws[0].w.split('').map(function () { return false; }) : diffMask(d.ws[i].w, d.ws[0].w);
}
var POSZH = { '形': '形容詞', '副': '副詞', '名': '名詞', '動': '動詞', '連': '連接詞', '介': '介系詞' };
function drawTwin(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 800, 0, 1)), n = d.ws.length;
  var ttl = step === 0 ? '這幾個字哪裡不一樣？' : step === 1 ? '有顏色的字母就是差別' : '放進句子裡比一比';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var f = (n === 3 ? 38 : 46) * k + 8, gy = n === 3 ? h * 0.13 : h * 0.17, y0 = h * 0.2, maxW = 0;
  ctx.font = font(f, true, true);
  d.ws.forEach(function (x) { maxW = Math.max(maxW, ctx.measureText(x.w).width); });
  var wx = Math.max(w * 0.06, w * 0.36 - maxW / 2);
  d.ws.forEach(function (x, i) {
    var col = C[RC[i]], y = y0 + i * gy, mask = twMask(d, i), cx = wx;
    ctx.font = font(f, true, true); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    x.w.split('').forEach(function (ch, j) {
      var cw = ctx.measureText(ch).width, hl = step >= 1 && mask[j];
      if (hl) { ctx.save(); ctx.globalAlpha = step === 1 ? a : 1; rr(ctx, cx - 1, y - f * 0.62, cw + 2, f * 1.24, 6); ctx.fillStyle = hexA(C.primary, 0.22); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = hl ? C.primary : step >= 1 ? col : C.text; ctx.fillText(ch, cx, y); cx += cw;
    });
    if (step >= 1) {
      ctx.save(); ctx.globalAlpha = step === 1 ? a : 1;
      var lx = Math.max(wx + maxW + w * 0.05, w * 0.6);
      pill(ctx, POSZH[x.pos], lx + 30 * k + 10, y, col, 14 * k + 3, lx, lx + 80 * k + 30);
      fitFont(ctx, x.zh, 20 * k + 4, w - (lx + 80 * k + 34) - w * 0.03, true); ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.fillText(x.zh, lx + 70 * k + 26, y);
      ctx.restore();
    }
  });
  if (step >= 2) {
    ctx.save(); ctx.globalAlpha = step === 2 ? a : 1;
    var sy = y0 + n * gy - gy * 0.2, sh = (h * 0.86 - sy) / n;
    d.ws.forEach(function (x, i) {
      var col = C[RC[i]], y = sy + i * sh;
      drawSent(ctx, x.s, hitMark(x.s, x.w, col), w / 2, y, w * 0.9, 17 * k + 4, sh * 0.78, true);
    });
    pill(ctx, '🔑 ' + d.tip, w / 2, h * 0.93, C.primary, 16 * k + 4, 6, w - 6);
    ctx.restore();
  }
}
var TQ = [];
TW.forEach(function (d, i) { d.ws.forEach(function (x, j) {
  var mk = hitMark(x.s, x.w, '')[0];
  TQ.push({ ti: i, j: j, w: x.w, src: x.src, q: x.s.slice(0, mk.s) + '___' + x.s.slice(mk.e), o: d.ws.map(function (y) { return y.w; }), zh: x.zh });
}); });

/* ===== 3. 一字多義 ===== */
function M(w, ms) { return { w: w, ms: ms.map(function (x) { return { zh: x[0], ic: x[1], s: x[2], h: x[3], src: x[4] }; }) }; }
var MW = [
  M('save', [['節省（時間、錢）', '⏱️', 'It’s great that we can buy train tickets over the phone. It saves us a lot of time.', 'saves', '109 年會考'],
    ['挽救', '🏪', 'Duncan spent all his money trying to save the bookstore his mom left him.', 'save', '110 年會考'],
    ['拯救（生命）', '💊', 'The new medicine has saved thousands of lives.', 'saved', '改寫自 112 年會考'],
    ['存（錢）', '🐷', 'I save 100 dollars every week.', 'save', '自編']]),
  M('miss', [['想念', '💭', 'Paul misses his parents a lot.', 'misses', '110 年會考'],
    ['錯過（車、機會）', '🚌', 'Buses to the airport only come once every hour, and we just missed one.', 'missed', '111 年會考'],
    ['缺席、沒去', '🏫', 'Mark studies very hard and never misses classes.', 'misses', '105 年會考']]),
  M('keep', [['養（動物）', '🐍', 'Tara enjoys being with all kinds of animals; she even keeps a snake as a pet.', 'keeps', '115 年會考'],
    ['一直（做…）', '🔁', 'Adam slept terribly because he kept waking up from bad dreams.', 'kept', '改寫自 115 年會考'],
    ['使保持', '🧤', 'My mom puts the gloves on to keep her hands away from water.', 'keep', '改寫自 109 年會考'],
    ['留住、保有', '💇', 'He hoped he would be able to keep his thick hair.', 'keep', '115 年會考']]),
  M('take', [['帶著', '🗺️', 'Take a map with you when you go to a place for the first time.', 'Take', '106 年會考'],
    ['花（時間）', '⏳', 'It took me lots of time to prepare a big meal for ten people.', 'took', '改寫自 111 年會考'],
    ['搭乘', '🚌', 'I didn’t take the bus today because it was full.', 'take', '改寫自 112 年會考'],
    ['採取（行動）', '✊', 'Now action must be taken to stop this.', 'taken', '107 年會考']]),
  M('last', [['最後的', '🏁', 'Tomorrow is Sam’s last day in the office.', 'last', '113 年會考'],
    ['上一個（昨晚、上週）', '🌙', 'Adam slept terribly last night.', 'last', '改寫自 115 年會考'],
    ['持續', '⏲️', 'The meeting lasted for two hours.', 'lasted', '自編']]),
  M('line', [['皺紋', '👵', 'Her face is covered with lines and she looks much older than she is.', 'lines', '105 年會考'],
    ['（公車、捷運）路線', '🚏', 'With the new bus line, it is much more convenient for Fanny to go to school.', 'line', '107 年會考'],
    ['線條', '✏️', 'Draw a line under the new words.', 'line', '自編'],
    ['隊伍', '🧍', 'Please wait in line.', 'line', '自編']]),
  M('full', [['滿的', '🈵', 'I didn’t take the bus today because it was full. All the seats were taken.', 'full', '112 年會考'],
    ['吃飽的', '🍽️', 'Beverly eats lots of snacks, so she is often too full to eat anything at mealtimes.', 'full', '改寫自 110 年會考']]),
  M('face', [['臉', '😊', 'Her face is covered with lines.', 'face', '改寫自 105 年會考'],
    ['（新）面孔、人', '👥', 'There are so many new faces in the office. It’ll take me some time to remember who is who.', 'faces', '114 年會考'],
    ['面對', '💪', 'We must face the problem together.', 'face', '自編']]),
  M('kind', [['種類', '🎵', 'What kind of music do you like?', 'kind', '自編'],
    ['仁慈的、善待', '🤗', 'The last five years have not been kind to Jennie.', 'kind', '105 年會考']])
];
MW.forEach(function (d) { d.label = d.w; });
function drawMulti(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 700, 0, 1)), n = d.ms.length;
  fitFont(ctx, d.w, 34 * k + 8, w * 0.5, true, true); ctx.fillStyle = C.purple; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.w, w / 2, h * 0.07);
  var sub = '一個字，' + n + ' 種意思：看句子決定';
  fitFont(ctx, sub, 13 * k + 3, w * 0.9, false); ctx.fillStyle = C.muted; ctx.fillText(sub, w / 2, h * 0.14);
  var cols = n <= 2 ? n : 2, rows = Math.ceil(n / cols), gx = w * 0.025, gy = h * 0.025, top = h * 0.19;
  var cw = (w * 0.94 - gx * (cols - 1)) / cols, ch = (h * 0.97 - top - gy * (rows - 1)) / rows;
  d.ms.forEach(function (m, i) {
    var r = Math.floor(i / cols), c = i % cols, bx = w * 0.03 + c * (cw + gx), by = top + r * (ch + gy), col = C[RC[i]], on = step >= i + 1;
    ctx.save(); ctx.globalAlpha = on ? (step === i + 1 ? a : 1) : 0.35;
    rr(ctx, bx, by + (on && step === i + 1 ? (1 - a) * 14 : 0), cw, ch, 14); ctx.fillStyle = on ? hexA(col, 0.07) : '#fff'; ctx.fill(); ctx.strokeStyle = on ? col : C.border; ctx.lineWidth = 2; ctx.stroke();
    var es = Math.min(30 * k + 6, ch * 0.24);
    if (!on) { fitFont(ctx, '？', es, cw, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText('？', bx + cw / 2, by + ch / 2); ctx.restore(); return; }
    drawEmoji(ctx, m.ic, bx + es * 0.75 + 6, by + es * 0.75 + 4, es, 1);
    fitFont(ctx, m.zh, Math.min(20 * k + 4, ch * 0.16), cw - es * 1.6 - 24, true); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(m.zh, bx + es * 1.5 + 10, by + es * 0.75 + 4);
    var st = srcText(m.src); fitFont(ctx, st, 11 * k + 3, cw * 0.6, false); ctx.fillStyle = C.muted; ctx.textAlign = 'right'; ctx.fillText(st, bx + cw - 10, by + ch - 12 * k - 6);
    drawSent(ctx, m.s, hitMark(m.s, m.h, col), bx + 12, by + es * 1.5 + 8, cw - 24, Math.min(19 * k + 4, ch * 0.14), ch - es * 1.5 - 32 * k - 18, false);
    ctx.restore();
  });
}
var MQ = [];
MW.forEach(function (d, i) { d.ms.forEach(function (m, j) { MQ.push({ wi: i, j: j, w: d.w, zh: m.zh, s: m.s, h: m.h, src: m.src }); }); });

/* ===== 4. 題庫 ===== */
var TOPICS = {
  cost: { name: '花錢、花時間：spend／cost／take／pay' }, sense: { name: '看、聽、說' }, verb: { name: '易混動詞：借、丟、舉起' },
  func: { name: '小字：yet／still、another／the other、few' }, spell: { name: '拼字雙胞胎' }, multi: { name: '一字多義' }
};
var TOPIC_KEYS = ['cost', 'sense', 'verb', 'func', 'spell', 'multi'];
var MC = [
  { src: '109 年會考', q: 'It’s great that we can buy train tickets over the phone without going out. It ___ us a lot of time.', o: ['lends', 'prepares', 'saves', 'takes'], a: 2, t: 'cost', why: '不用出門就能買票 → 「省下」很多時間 saves；takes us time 是「花掉」時間，意思相反。' },
  { src: '114 年會考', q: 'There are online videos that teach you exercises you can do at home. They’ll ___ you a trip to the gym, and some money too.', o: ['cost', 'give', 'keep', 'save'], a: 3, t: 'multi', why: '在家就能運動 → 「省去」跑一趟健身房 save you a trip。' },
  { src: '110 年會考', q: 'Duncan spent all his money trying to ___ the bookstore his mom left him. Sadly, the business never got better, and he had to close it in the end.', o: ['build', 'buy', 'save', 'start'], a: 2, t: 'multi', why: '書店是媽媽留下的、生意一直不好 → 想「挽救」書店 save。' },
  { src: '113 年會考', q: 'Jasmine planned to spend her summer in the country, but right after she got there, she started to ___ the noise in the city.', o: ['enjoy', 'mind', 'miss', 'notice'], a: 2, t: 'multi', why: '到了鄉下反而「懷念」城市的吵鬧 → miss（想念）。' },
  { src: '108 年會考', q: 'Tom’s voice ___ when he talks about his neighbors. He speaks faster, his face becomes redder and you can almost see fire in his eyes.', o: ['appears', 'drops', 'grows', 'rises'], a: 3, t: 'verb', why: '講話變快、臉變紅 → 聲音「自己升高」rises（後面沒有受詞，不用 raise）。' },
  { src: '105 年會考', q: 'Have you got anything for Joe ___? He’d be happy to get your gift on his birthday.', o: ['almost', 'either', 'soon', 'yet'], a: 3, t: 'func', why: '問句句尾「了嗎」→ yet。' },
  { src: '113 年會考', q: 'Your refrigerator shouldn’t be making loud noises now, but if it ___ does, just give me a call and I’ll come check it again.', o: ['already', 'even', 'finally', 'still'], a: 3, t: 'func', why: '修好了不該再響，如果「仍然」會響 → still。' },
  { src: '108 年會考', q: '___ other waiters in the restaurant have worked here longer than Clark; only Lois and Lana started working here before him.', o: ['All', 'Most', 'Some', 'Few'], a: 3, t: 'func', why: '只有兩個人比他早 → 「很少」其他服務生比他久 Few。' },
  { src: '104 年會考', q: 'I don’t like any one of these three watches. Can you show me ___ one?', o: ['the others', 'other', 'either', 'another'], a: 3, t: 'func', why: '三支都不喜歡，再拿「另一支」（還有很多）→ another。' },
  { src: '105 年會考', q: 'My parents have different hobbies. One enjoys baking; ___ enjoys taking pictures.', o: ['another', 'the next', 'the other', 'the second'], a: 2, t: 'func', why: '父母只有兩個人，一個 One，另一個 the other。' },
  { src: '114 年會考', q: 'Mr. and Mrs. Wu have three daughters. Two are in high school, and ___ is in elementary school.', o: ['each', 'the other', 'the one', 'the next'], a: 1, t: 'func', why: '三個女兒，兩個讀高中，「剩下的最後一個」→ the other。' },
  { src: '109 年會考', q: 'Ms. Johnson has been taking phone calls since she entered the office this morning. Just when she thought she could finally leave work, ___ call came in.', o: ['another', 'each', 'the next', 'the other'], a: 0, t: 'func', why: '電話接了一整天，又來「另一通」（不知道還有幾通）→ another。' },
  { src: '104 年會考', q: 'The waiters are asked to be ___; they should always smile and remember to say “Welcome” and “Please.”', o: ['honest', 'polite', 'special', 'strong'], a: 1, t: 'spell', why: '微笑、說「歡迎」「請」→ 有禮貌的 polite（別和 popular 受歡迎的搞混）。' },
  { src: '115 年會考', q: 'Tara enjoys being with all kinds of animals; she even ___ a snake as a pet.', o: ['drops', 'gives', 'keeps', 'makes'], a: 2, t: 'multi', why: 'as a pet 當寵物 → keep 在這裡是「養」。' },
  { src: '111 年會考', q: 'We won’t see the sun even after the typhoon leaves, because the news said that heavier rain will soon ___.', o: ['catch', 'follow', 'move', 'stop'], a: 1, t: 'multi', why: '颱風走了還看不到太陽 → 更大的雨「接著來」follow（不是「跟隨某人」）。' },
  { src: '107 年會考', q: 'The beach party tonight ___ the end of our summer vacation. Tomorrow we are all going back home and getting ready for school.', o: ['changes', 'marks', 'passes', 'saves'], a: 1, t: 'multi', why: '派對「標誌著」暑假結束 → marks（mark 不只是「記號、分數」）。' },
  { src: '114 年會考', q: 'I guess the rainwater has come in from the kitchen. See? ___ of the windows are closed except the one in the kitchen.', o: ['All', 'Both', 'Most', 'Some'], a: 0, t: 'func', why: '除了廚房那一扇，「全部」都關著 → All（Both 只用在兩個）。' },
  { src: '109 年會考', q: '___ of my sisters are older than I am. I’m the youngest of the three children in my family.', o: ['Both', 'Few', 'Most', 'Some'], a: 0, t: 'func', why: '三個小孩、我最小 → 兩個姊姊「都」比我大 Both。' },
  { src: '115 年會考', q: 'You can’t push that door open with only one hand. It’s too heavy. You have to use ___!', o: ['all', 'another', 'both', 'one'], a: 2, t: 'func', why: '手只有兩隻 → 兩隻都要用 both。' }
];
var FILL = [
  { src: '自編', q: 'This bag ___ (cost) me 900 dollars last week.', a: ['cost'], t: 'cost', why: '主詞是東西 → cost；過去式還是 cost。' },
  { src: '自編', q: 'It ___ (take) me an hour to get there yesterday.', a: ['took'], t: 'cost', why: 'It takes 人 時間 to V；yesterday → 過去式 took。' },
  { src: '自編', q: 'He ___ (spend) all his money on games last year.', a: ['spent'], t: 'cost', why: '人 spend 錢 on 東西；過去式 spent。' },
  { src: '自編', q: 'I ___ (pay) 50 dollars for this book yesterday.', a: ['paid'], t: 'cost', why: '人 pay 錢 for 東西；過去式 paid。' },
  { src: '自編', q: 'Could you ___ me your eraser?（借給我）', a: ['lend'], t: 'verb', why: '借出給別人 → lend 人 東西。' },
  { src: '自編', q: 'The sun ___ (rise) at six this morning.', a: ['rose'], t: 'verb', why: '太陽自己升起 → rise；過去式 rose。' },
  { src: '自編', q: 'I can’t find my wallet. I think I ___ it.（遺失，過去式）', a: ['lost'], t: 'verb', why: '東西不見 → lose；過去式 lost。' },
  { src: '自編', q: 'Please be ___. The baby is sleeping.（安靜的）', a: ['quiet'], t: 'spell', why: '安靜的 quiet（不是 quite 相當）。' },
  { src: '自編', q: 'We had cake for ___ after dinner.（甜點）', a: ['dessert'], t: 'spell', why: '甜點 dessert 有兩個 s（desert 是沙漠）。' },
  { src: '自編', q: 'Can you give me some ___?（建議，名詞）', a: ['advice'], t: 'spell', why: '名詞 advice 用 c（動詞 advise 用 s）。' },
  { src: '自編', q: 'I have two cats. One is white, and ___ is black.', a: ['the other'], t: 'func', why: '兩個中的另一個 → the other。' },
  { src: '自編', q: 'Have you finished your homework ___?（了嗎，放句尾）', a: ['yet'], t: 'func', why: '問句句尾「了嗎」→ yet。' }
];

/* ===== 5. 講師場景 ===== */
var PANELS = {
  map: { title: '易混淆字三大類', cols: [
    { h: '用法不同', c: 'secondary', rows: [['💰', 'spend／cost／take', ''], ['👀', 'see／look／watch', ''], ['🤝', 'borrow／lend', '']] },
    { h: '拼字很像', c: 'warning', rows: [['🤫', 'quiet／quite', ''], ['☁️', 'weather／whether', ''], ['🍨', 'desert／dessert', '']] },
    { h: '一字多義', c: 'purple', rows: [['💾', 'save：節省、挽救', ''], ['💭', 'miss：想念、錯過', ''], ['🐍', 'keep：養、一直', '']] }] },
  sum: { title: '總整理：易混淆字', cols: [
    { h: '① 看主詞', c: 'secondary', rows: [['👤', '人 spend、東西 cost', '']] },
    { h: '② 看後面', c: 'teal', rows: [['➡️', '有受詞 raise、有 to listen', '']] },
    { h: '③ 看拼字', c: 'warning', rows: [['🔤', 'quiet／quite 差一個字母', '']] },
    { h: '④ 看上下文', c: 'purple', rows: [['🎭', 'save、miss、keep 一字多義', '']] }] }
};
function grIdx(k) { for (var i = 0; i < GR.length; i++) if (GR[i].k === k) return i; return 0; }
function twIdx(k) { for (var i = 0; i < TW.length; i++) if (TW[i].k === k) return i; return 0; }
function mwIdx(k) { for (var i = 0; i < MW.length; i++) if (MW[i].w === k) return i; return 0; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st, t = now - startAt;
  if (s.type === 'cmp') { var g = GR[grIdx(s.k)]; st = clamp(Math.floor((t - 800) / 1800) + 1, 0, cmpSteps(g)); drawCmp(ctx, w, h, g, st, startAt + 800 + (st - 1) * 1800, now); }
  else if (s.type === 'twin') { st = clamp(Math.floor((t - 1200) / 2200) + 1, 0, 2); drawTwin(ctx, w, h, TW[twIdx(s.k)], st, startAt + 1200 + (st - 1) * 2200, now); }
  else if (s.type === 'multi') { var d = MW[mwIdx(s.w)]; st = clamp(Math.floor((t - 800) / 1800) + 1, 0, d.ms.length); drawMulti(ctx, w, h, d, st, startAt + 800 + (st - 1) * 1800, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：用法比一比 ===== */
var cm = stepper(function (i) { return cmpSteps(GR[i]); }, function (s) { return s === 0 ? 900 : 1800; });
cm.render = function () {
  buildChips('cmSel', GR.map(function (g, i) { return { k: i, label: esc(g.label) }; }), cm.i, function (i) { cm.pick(i); });
  var g = GR[cm.i];
  $('cmNote').innerHTML = g.rows.map(function (r, i) { return sayBtn(enKey(r.s)) + '<b class="en" style="color:' + C[RC[i]] + '">' + esc(r.w) + '</b>　' + esc(r.pat) + '<br><span class="en" style="margin-left:34px">' + esc(r.s) + '</span> ' + srcSpan(r.src); }).join('<br>') +
    '<br><b>🔑 ' + esc(g.tip) + '</b>';
  $('cmStepBtn').disabled = cm.step >= cmpSteps(g);
};
var uq = makeQuiz({
  p: 'usq', items: UQ, n: 10, type: 'use', pool: 'use', name: '用法比一比', title: '⚖️ 挑戰：看句子，選出用法正確的字（每輪 10 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.o[0]); },
  qHtml: function (d) { return srcTag(srcText(d.src)) + blankHtml(d.q); }, qText: function (d) { return d.q; },
  t: function (d) { return d.t; }, cat: function (d) { return 'us:' + d.g; }, why: function (d) { return d.why; }, full: function (d) { return d.q.replace('___', d.o[0]); }
});

/* ===== 7. 分頁：拼字雙胞胎 ===== */
var tw = stepper(function () { return 2; }, function (s) { return s === 0 ? 1600 : 2400; });
tw.render = function () {
  buildChips('twSel', TW.map(function (d, i) { return { k: i, label: esc(d.label) }; }), tw.i, function (i) { tw.pick(i); });
  var d = TW[tw.i];
  $('twNote').innerHTML = d.ws.map(function (x, i) { return sayBtn(enKey(x.w)) + '<b class="en" style="color:' + C[RC[i]] + '">' + esc(x.w) + '</b> ' + POSZH[x.pos] + ' ' + esc(x.zh) + '　' + sayBtn(enKey(x.s)) + '<span class="en">' + esc(x.s) + '</span> ' + srcSpan(x.src); }).join('<br>') +
    '<br><b>🔑 ' + esc(d.tip) + '</b>';
  $('twStepBtn').disabled = tw.step >= 2;
};
var tq = makeQuiz({
  p: 'twq', items: TQ, n: 10, type: 'twin', pool: 'twin', name: '拼字雙胞胎', title: '🔤 挑戰：拼字很像，句子裡該用哪一個？（每輪 10 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.w); },
  qHtml: function (d) { return srcTag(srcText(d.src)) + blankHtml(d.q); }, qText: function (d) { return d.q; },
  t: function () { return 'spell'; }, cat: function (d) { return 'tw:' + TW[d.ti].k; }, why: function (d) { return d.w + '＝' + d.zh + '。' + TW[d.ti].tip + '。'; }, full: function (d) { return d.q.replace('___', d.w); }
});

/* ===== 8. 分頁：一字多義 ===== */
var mu = stepper(function (i) { return MW[i].ms.length; }, function (s) { return s === 0 ? 900 : 1800; });
mu.render = function () {
  buildChips('muSel', MW.map(function (d, i) { return { k: i, label: esc(d.w) }; }), mu.i, function (i) { mu.pick(i); });
  var d = MW[mu.i];
  $('muNote').innerHTML = d.ms.map(function (m, i) { return sayBtn(enKey(m.s)) + '<b style="color:' + C[RC[i]] + '">' + esc(m.zh) + '</b>　<span class="en">' + esc(m.s) + '</span> ' + srcSpan(m.src); }).join('<br>');
  $('muStepBtn').disabled = mu.step >= d.ms.length;
};
var mq = makeQuiz({
  p: 'muq', items: MQ, n: 10, type: 'multi', pool: 'multi', name: '一字多義', title: '🎭 挑戰：這個句子裡的字是什麼意思？（每輪 10 題）',
  opts: function (d) { return shuffle(MW[d.wi].ms.map(function (m) { return m.zh; })); }, ans: function (d, o) { return o.indexOf(d.zh); },
  qHtml: function (d) {
    var m = hitMark(d.s, d.h, '')[0];
    return srcTag(srcText(d.src)) + '<span class="en">' + esc(d.s.slice(0, m.s)) + '<b style="color:' + C.purple + ';text-decoration:underline">' + esc(d.h) + '</b>' + esc(d.s.slice(m.e)) + '</span><div style="color:' + C.muted + ';margin-top:4px">這裡的 <b class="en">' + esc(d.h) + '</b> 是什麼意思？</div>';
  },
  qText: function (d) { return d.s + '（' + d.h + '？）'; },
  t: function () { return 'multi'; }, cat: function (d) { return 'mu:' + d.w; }, why: function (d) { return '這裡的 ' + d.h + '＝' + d.zh + '。'; }, full: function (d) { return d.s; }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  GR.forEach(function (g) { g.rows.forEach(function (r) { out.push(r.s); }); });
  TW.forEach(function (d) { d.ws.forEach(function (x) { out.push(x.w, x.s); }); });
  MW.forEach(function (d) { d.ms.forEach(function (m) { out.push(m.s); }); });
  UQ.forEach(function (d) { out.push(d.q.replace('___', d.o[0])); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.v04 = {
  tabs: [{ id: 'cmp', label: '⚖️ 用法比一比' }, { id: 'twin', label: '🔤 拼字雙胞胎' }, { id: 'multi', label: '🎭 一字多義' }],
  mindmap: {
    title: '易混淆字',
    root: { t: '易混淆字：比一比、看上下文', kids: [
      { t: '💰 花錢、花時間', c: 'secondary', kids: [{ t: '人 spend 時間 V-ing', en: 'Charles spent a day in the department store looking for a hat.' }, { t: '東西 cost 人 錢' }, { t: 'It takes 人 時間 to V' }, { t: '人 pay 錢 for 東西' }] },
      { t: '👀 看、聽、說', c: 'teal', kids: [{ t: 'see 看見、look at 注視、watch 觀看' }, { t: 'hear 聽見、listen to 專心聽', en: 'I used to listen to English radio programs every day.' }, { t: 'tell 人、speak 語言、talk to 人' }] },
      { t: '🔁 易混動詞', c: 'warning', kids: [{ t: 'borrow from 借入、lend to 借出' }, { t: 'lose 遺失、miss 錯過' }, { t: 'raise 舉起（有受詞）、rise 上升', en: 'Can you raise your feet a little off the floor?' }] },
      { t: '⏰ 小字', c: 'purple', kids: [{ t: 'already 已經、yet 還沒／了嗎、still 仍然' }, { t: 'another 另一個、the other 兩者中另一個', en: 'One enjoys baking; the other enjoys taking pictures.' }, { t: 'few／a few 可數、little／a little 不可數' }, { t: 'both 兩個都、all 三個以上全部' }] },
      { t: '🔤 拼字雙胞胎', c: 'pink', kids: [{ t: 'quiet 安靜的／quite 相當' }, { t: 'weather 天氣／whether 是否' }, { t: 'though／through／thought' }, { t: 'desert 沙漠／dessert 甜點' }] },
      { t: '🎭 一字多義', c: 'primary', kids: [{ t: 'save：節省、挽救、存錢', en: 'It saves us a lot of time.' }, { t: 'miss：想念、錯過、缺席' }, { t: 'keep：養、一直、保持' }, { t: 'take：帶、花時間、搭乘' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'cost 的主詞是東西，不是人' }, { t: 'rise 後面不能接受詞' }, { t: 'listen、look 後面要先加 to、at' }] }
    ] }
  },
  topicTitle: '各類易混字正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [], fillName: '易混字填空', fillTitle: '易混字填空：填入正確的字（注意時態）', fillHolder: '輸入正確的字' },
  stat2: {
    title: '⚖️ 用法比一比：各組正確率',
    groups: GR.map(function (g, i) { return { label: g.label, cats: ['us:' + g.k], color: function () { return C[RC[i % 4]]; } }; })
  },
  recTypes: { use: { label: '⚖️ 用法比一比', c: '--secondary' }, twin: { label: '🔤 拼字雙胞胎', c: '--warning' }, multi: { label: '🎭 一字多義', c: '--purple' } },
  pools: [{ id: 'use', label: '用法錯題', cls: 'blue' }, { id: 'twin', label: '拼字錯題', cls: 'purple' }, { id: 'multi', label: '一字多義錯題', cls: 'green' }],
  demoTitle: '🧭 解題示範：看主詞、看後面、看上下文',
  demoHint: '💡 選項是一組易混淆字時：先看主詞是人還是東西（spend／cost），再看空格後面有沒有受詞或介系詞（raise／rise、listen to），最後用上下文決定意思（the other、keep 養）。',
  prTips: '<b class="ttl">📌 會考常見的易混淆字</b>' +
    '<div>① <span class="hl">another／the other、both／all、few</span>（104、105、108、109、114、115 年會考）。</div>' +
    '<div>② <span class="hlt">rise／raise、yet／still</span>（105、108、113 年會考）。</div>' +
    '<div>③ <span class="hlg">一字多義：save、miss、keep、follow、mark</span>（107、109、110、111、113、114、115 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () { var c = { cost: 'secondary', sense: 'teal', verb: 'warning', func: 'purple', spell: 'pink', multi: 'primary' }; Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; }); },
  mount: function () { cm.render(); uq.start(); tw.render(); tq.start(); mu.render(); mq.start(); },
  onTab: function (id, now) { if (id === 'cmp') cm.reset(now); if (id === 'twin') tw.reset(now); if (id === 'multi') mu.reset(now); },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'cmp') { cm.tick(now); c = fitCanvas('cvCmp'); if (c) drawCmp(c.ctx, c.w, c.h, GR[cm.i], cm.step, cm.stepAt, now); }
    else if (tab === 'twin') { tw.tick(now); c = fitCanvas('cvTwin'); if (c) drawTwin(c.ctx, c.w, c.h, TW[tw.i], tw.step, tw.stepAt, now); }
    else if (tab === 'multi') { mu.tick(now); c = fitCanvas('cvMulti'); if (c) drawMulti(c.ctx, c.w, c.h, MW[mu.i], mu.step, mu.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'twin') { goTab('twin'); tq.start(items); scrollToId('twqCard'); }
    else if (pool === 'multi') { goTab('multi'); mq.start(items); scrollToId('muqCard'); }
    else { goTab('cmp'); uq.start(items); scrollToId('usqCard'); }
  }
};
return {
  cmPick: cm.pick, cmStep: cm.next, cmReplay: cm.replay, twPick: tw.pick, twStep: tw.next, twReplay: tw.replay, muPick: mu.pick, muStep: mu.next, muReplay: mu.replay,
  _: { GR: GR, UQ: UQ, TW: TW, TQ: TQ, MW: MW, MQ: MQ, MC: MC, FILL: FILL, PANELS: PANELS, cm: cm, tw: tw, mu: mu, uq: uq, tq: tq, mq: mq,
    hitMark: hitMark, diffMask: diffMask, twMask: twMask, grIdx: grIdx, twIdx: twIdx, mwIdx: mwIdx, drawCmp: drawCmp, drawTwin: drawTwin, drawMulti: drawMulti, allEn: allEn }
};
})();
