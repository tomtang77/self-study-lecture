/* ===== W2 中翻英 ===== */
var W02 = (function () {

function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}
var RS = null;
function rs() {
  if (!RS) RS = {
    s: { c: C.secondary, lb: '誰 Who' }, v: { c: C.warning, lb: '做什麼' }, o: { c: C.teal, lb: '什麼 What' }, p: { c: C.purple, lb: '哪裡 Where' },
    t: { c: C.success, lb: '何時 When' }, w: { c: C.pink, lb: '怎樣 How' }, q: { c: C.warning, lb: '問句' }, b: { c: C.primary, lb: '中文沒有', f: true }
  };
  return RS;
}
var XS = null;
function xs() {
  if (!XS) XS = { x: { c: C.pink, lb: '錯' }, v: { c: C.warning, lb: '動詞' }, o: { c: C.teal, lb: '受詞' }, k: { c: C.success, f: true, lb: '改正' }, _new: { c: C.success, f: true } };
  return XS;
}

/* ===== 1. 翻譯四步驟：中文拆塊 → 每塊翻英文 → 照英文順序排 ===== */
function TS(id, lab, t, zh, ch, order, end, tense, tip) { return { id: id, lab: lab, t: t, zh: zh, ch: ch, order: order, end: end, tense: tense, tip: tip }; }
var TSS = [
  TS('park', '打籃球', 'order', '我昨天放學後在公園和朋友打籃球。',
    [['我', 'I', 's'], ['昨天放學後', 'after school yesterday', 't'], ['在公園', 'in the park', 'p'], ['和朋友', 'with my friends', 'w', '和誰'], ['打籃球', 'played basketball', 'v']],
    [0, 4, 3, 2, 1], '.', '有「昨天」→ 過去式 played', '英文順序：誰 → 做什麼 → 和誰 → 哪裡 → 什麼時候'),
  TS('busy', '我很忙', 'verb', '我今天很忙。',
    [['我', 'I', 's'], ['今天', 'today', 't'], ['很忙', 'very busy', 'o', '怎麼樣'], ['', 'am', 'b']],
    [0, 3, 2, 1], '.', '今天 → 現在式 am', '中文「我很忙」沒有「是」，英文一定要有 be 動詞'),
  TS('many', '公園裡有很多人', 'pat', '公園裡有很多人。',
    [['公園裡', 'in the park', 'p'], ['有', 'There are', 'v', '有…'], ['很多人', 'many people', 'o']],
    [1, 2, 0], '.', 'people 是複數 → There are', '「某地有…」→ There is／are ＋ 東西 ＋ 地點'),
  TS('spend', '花時間走路', 'pat', '我每天花三十分鐘走路上學。',
    [['我', 'I', 's'], ['每天', 'every day', 't'], ['花三十分鐘', 'spend thirty minutes', 'v'], ['走路上學', 'walking to school', 'o', '做什麼事']],
    [0, 2, 3, 1], '.', '每天 → 現在式 spend', '「花時間做…」→ spend 時間 V-ing'),
  TS('know', '你知道…在哪裡嗎', 'order', '你知道公車站在哪裡嗎？',
    [['你知道…嗎', 'Do you know', 'q'], ['公車站', 'the bus stop', 's', '主詞'], ['在哪裡', 'where', 'p'], ['', 'is', 'b']],
    [0, 2, 1, 3], '?', '問句放在句子裡 → 不倒裝', '間接問句：where ＋ 主詞 ＋ 動詞；「在」要用 be 動詞 is'),
  TS('book', '這本書是姊姊送的', 'tense', '這本書是我姊姊上個月送我的。',
    [['這本書', 'this book', 'o'], ['我姊姊', 'My sister', 's'], ['上個月', 'last month', 't'], ['送我的', 'gave me', 'v']],
    [1, 3, 0, 2], '.', '上個月 → 過去式 gave', '「是…的」是中文的強調，英文不用翻出來'),
  TS('dinner', '晚餐吃牛肉麵', 'word', '我們晚餐吃了牛肉麵。',
    [['我們', 'We', 's'], ['晚餐', 'for dinner', 't'], ['吃了', 'had', 'v'], ['牛肉麵', 'beef noodles', 'o']],
    [0, 2, 3, 1], '.', '吃「了」→ 過去式 had', '「晚餐吃…」→ have … for dinner'),
  TS('rain', '外面正在下雨', 'verb', '外面正在下雨。',
    [['外面', 'outside', 'p'], ['正在下雨', 'is raining', 'v'], ['', 'It', 'b']],
    [2, 1, 0], '.', '正在 → 現在進行式 is ＋ V-ing', '天氣用 It 當主詞：It is raining'),
  TS('taller', '哥哥比我高', 'pat', '我哥哥比我高。',
    [['我哥哥', 'My brother', 's'], ['比我', 'than me', 'w', '比誰'], ['高', 'taller', 'o', '比較級'], ['', 'is', 'b']],
    [0, 3, 2, 1], '.', '比較 → be 動詞 ＋ 比較級', '「比…還…」→ be ＋ 比較級 ＋ than ＋ 比較的對象'),
  TS('like', '很喜歡看小說', 'word', '我很喜歡看小說。',
    [['我', 'I', 's'], ['很', 'very much', 'w', '多喜歡'], ['喜歡', 'like', 'v'], ['看小說', 'reading novels', 'o']],
    [0, 2, 3, 1], '.', '習慣、喜好 → 現在式 like', '「很喜歡」→ like … very much（very much 放句尾）'),
  TS('japan', '下週去日本', 'tense', '他下週要去日本。',
    [['他', 'He', 's'], ['下週', 'next week', 't'], ['要去', 'will go to', 'v'], ['日本', 'Japan', 'p']],
    [0, 2, 3, 1], '.', '下週 → 未來式 will ＋ 原形', '時間 next week 放句尾')
];
function tsToks(d, on, ids) {
  return ids.map(function (i) { var c = d.ch[i], S = rs()[c[2]]; return { id: 'c' + i, t: c[1], c: on ? S.c : C.border, f: on && !!S.f, lb: on ? (c[3] || S.lb) : '' }; });
}
function tsSent(d) { return wJoin(d.order.map(function (i) { return d.ch[i][1]; })) + d.end; }
function tsSent2(d) { var s = tsSent(d); return s.charAt(0).toUpperCase() + s.slice(1); }
function drawStep(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 900, 0, 1)), R = rs();
  var ttl = ['中翻英：先看中文句子', '① 用 6W 把中文拆成幾塊', '② 每一塊翻成英文（補上中文沒有的字）', '③ 照英文的順序排好'][step];
  fitFont(ctx, ttl, 21 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.06);
  var zi = [], ei = [];
  d.ch.forEach(function (c, i) { if (c[0]) zi.push(i); else ei.push(i); });
  var fz = 26 * k + 6, gap = 14 * k + 6, pad = 14 * k + 6;
  function zw() { ctx.font = font(fz, true); return zi.reduce(function (s, i) { return s + ctx.measureText(d.ch[i][0]).width + pad * 2; }, 0) + gap * (zi.length - 1); }
  for (var n = 0; n < 12 && zw() > w * 0.94; n++) fz *= 0.92;
  var tw = zw(), x = w / 2 - tw / 2, zy = h * 0.2, bh = fz * 1.9, ZB = {};
  zi.forEach(function (i) {
    var c = d.ch[i], S = R[c[2]];
    ctx.font = font(fz, true); var bw = ctx.measureText(c[0]).width + pad * 2;
    rr(ctx, x, zy - bh / 2, bw, bh, 12);
    ctx.fillStyle = step >= 1 ? hexA(S.c, 0.12) : '#fff'; ctx.fill(); ctx.strokeStyle = step >= 1 ? S.c : C.border; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c[0], x + bw / 2, zy + 1);
    if (step >= 1) {
      ctx.save(); ctx.globalAlpha = step === 1 ? a : 1;
      fitFont(ctx, c[3] || S.lb, fz * 0.55, bw + gap * 0.8, true); ctx.fillStyle = S.c; ctx.fillText(c[3] || S.lb, x + bw / 2, zy + bh / 2 + fz * 0.5);
      ctx.restore();
    }
    ZB[i] = { x: x + bw / 2, y: zy + bh / 2 + fz * 0.95 };
    x += bw + gap;
  });
  if (step < 2) return;
  var t0 = tsToks(d, true, zi.concat(ei)), t1 = tsToks(d, true, d.order).concat([{ id: 'end', t: d.end, c: null }]);
  var f = cardFit(ctx, [t0, t1], 24 * k + 6, w * 0.92, 2), lh = f * 2.9;
  var P0 = cardLayout(ctx, t0, w / 2, h * 0.48, f, w * 0.92, lh);
  if (step === 2) {
    zi.forEach(function (i, j) {
      var p = P0['c' + i], u = clamp(a * 1.5 - j * 0.12, 0, 1);
      if (!p || u <= 0) return;
      ctx.save(); ctx.globalAlpha = u * 0.7; ctx.strokeStyle = R[d.ch[i][2]].c; ctx.lineWidth = 2; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(ZB[i].x, ZB[i].y); ctx.lineTo(p.x + p.w / 2, p.y - f * 0.95); ctx.stroke(); ctx.restore();
      drawTok(ctx, p.k, p.x, p.y, f, u, 0.85 + 0.15 * u);
    });
    ei.forEach(function (i) { var p = P0['c' + i], u = clamp((now - stepAt - 700) / 600, 0, 1); if (u > 0) drawTok(ctx, p.k, p.x, p.y, f, u, easeOutBack(u)); });
    if (d.tense && a > 0.5) { ctx.save(); ctx.globalAlpha = (a - 0.5) * 2; pill(ctx, '⏱️ ' + d.tense, w / 2, h * 0.68, C.warning, 15 * k + 4, 6, w - 6); ctx.restore(); }
    return;
  }
  var P1 = cardLayout(ctx, t1, w / 2, h * 0.62, f, w * 0.92, lh);
  wMorph(ctx, P0, P1, a, f);
  if (a > 0.6) { ctx.save(); ctx.globalAlpha = (a - 0.6) / 0.4; pill(ctx, '🔑 ' + d.tip, w / 2, h * 0.94, C.primary, 15 * k + 4, 6, w - 6); ctx.restore(); }
}

/* ===== 2. 中式英文 ===== */
function XT(id, lab, t, zh, bad, good, hint, tip) { return { id: id, lab: lab, t: t, zh: zh, cue: '中文：' + zh, src: [bad], out: good, hint: hint, tip: tip, lab0: '✗ 中式英文：' }; }
var XTS = [
  XT('like', 'very like', 'word', '我很喜歡它。', 'I [very|x] like it.', 'I like it [very much|k].', 'very 不能放在動詞前面', '「很喜歡」→ like … very much'),
  XT('busy', 'I very busy', 'verb', '我很忙。', 'I very busy.', 'I [am|k] very busy.', '中文沒有「是」，英文要補 be 動詞', '形容詞前面要有 am／is／are'),
  XT('went', 'go yesterday', 'tense', '我昨天去學校。', 'I [go|v] to school yesterday.', 'I [went|v] to school yesterday.', '有 yesterday → 要用過去式', '時間詞決定時態：yesterday → went'),
  XT('walks', 'He walk', 'tense', '他每天走路上學。', 'He [walk|v] to school every day.', 'He [walks|v] to school every day.', 'every day → 現在式；He 是第三人稱單數', '第三人稱單數，現在式動詞加 s'),
  XT('there', 'The park has', 'pat', '公園裡有很多人。', '[The park|x] [has|x2] many people.', '[There are|k] many people [in the park|k2].', '「某地有…」不用 has', '某地有… → There is／are ＋ 東西 ＋ 地點'),
  XT('light', 'open the light', 'word', '請開燈。', 'Please [open|x] the light.', 'Please [turn on|k] the light.', '「開」燈不是 open', '開燈、開電視 → turn on；關掉 → turn off'),
  XT('wait', 'wait the bus', 'word', '我在等公車。', 'I am waiting [the bus|o].', 'I am waiting [for|k] [the bus|o].', 'wait 後面不能直接接東西', '等… → wait for …'),
  XT('though', 'Although … but', 'pat', '雖然下雨，但是我們還是去了。', 'Although it rained, [but|x] we still went.', 'Although it rained, we still went.', '「雖然…但是」英文只能留一個', 'although 和 but 不能一起用'),
  XT('bored', 'I am boring', 'word', '我很無聊。', 'I am [boring|x].', 'I am [bored|k].', '人「覺得」無聊 → bored', 'boring 是「令人無聊的」；bored 是「覺得無聊」'),
  XT('clothes', 'This clothes', 'noun', '這些衣服很貴。', '[This|x] clothes [is|x2] expensive.', '[These|k] clothes [are|k2] expensive.', 'clothes 一定是複數', 'These clothes are …'),
  XT('brothers', 'two brother', 'noun', '我有兩個哥哥。', 'I have two [brother|x].', 'I have two [brothers|k].', '兩個以上 → 名詞要加 s', '中文沒有複數，英文要記得加 s'),
  XT('live', 'live Taipei', 'word', '我住台北。', 'I live Taipei.', 'I live [in|k] Taipei.', 'live 後面接地點要加介系詞', 'live in ＋ 地點'),
  XT('hobby', 'is read', 'verb', '我的興趣是看書。', 'My hobby is [read|x] books.', 'My hobby is [reading|k] books.', 'is 後面不能直接接原形動詞', '當名詞用的動作 → V-ing'),
  XT('will', 'He will come?', 'verb', '他明天會來嗎？', 'He will come tomorrow?', 'Will he come tomorrow?', '英文問句要把助動詞搬到前面', '問句：助動詞 ＋ 主詞 ＋ 原形'),
  XT('family', 'I and my family', 'order', '我和家人上週末去墾丁。', '[I and my family|x] went to Kenting last weekend.', '[My family and I|k] went to Kenting last weekend.', '英文禮貌：I 放在最後', '我和別人 → … and I'),
  XT('everyday', 'I every day get up', 'order', '我每天七點起床。', 'I every day get up at seven.', 'I get up at seven every day.', '時間詞 every day 不放在動詞前面', '時間通常放句尾')
];

/* ===== 3. 語塊翻譯（含中式英文干擾字塊） ===== */
function TL(zh, ch, extra, t, why, alts) { return { zh: zh, ch: ch, extra: extra, t: t, why: why, alts: alts || [] }; }
var TLS = [
  TL('我很喜歡打籃球。', ['I', 'like', 'playing basketball', 'very much', '.'], ['very'], 'word', 'very much 放句尾，不說 very like。'),
  TL('公園裡有很多人。', ['There are', 'many people', 'in the park', '.'], ['The park has'], 'pat', '某地有… → There are ＋ 東西 ＋ 地點。'),
  TL('我昨天和朋友去看電影。', ['I', 'went to the movies', 'with my friends', 'yesterday', '.'], ['go to the movies'], 'tense', 'yesterday → 過去式 went；時間放句尾。'),
  TL('請把電視關掉。', ['Please', 'turn off', 'the TV', '.'], ['close'], 'word', '關電視、關燈 → turn off。'),
  TL('我正在等我媽媽。', ['I', 'am waiting', 'for', 'my mom', '.'], ['am wait'], 'verb', '正在 → am waiting；wait 後面要加 for。'),
  TL('她每天搭公車上學。', ['She', 'takes', 'the bus', 'to school', 'every day', '.'], ['take', 'sits'], 'tense', 'She 是第三人稱單數 → takes；搭公車用 take the bus。'),
  TL('我對科學很有興趣。', ['I', 'am interested', 'in', 'science', '.'], ['am interesting'], 'word', '人「感到」有興趣 → interested in。'),
  TL('我花了一個小時做這個蛋糕。', ['I', 'spent', 'an hour', 'making', 'this cake', '.'], ['make', 'cost'], 'pat', '人 spend 時間 V-ing；cost 的主詞要是東西。'),
  TL('我哥哥比我高。', ['My brother', 'is', 'taller', 'than', 'me', '.'], ['more tall'], 'pat', 'be ＋ 比較級 ＋ than；tall 的比較級是 taller。'),
  TL('你知道車站在哪裡嗎？', ['Do you know', 'where', 'the station', 'is', '?'], ['is the station'], 'order', '間接問句不倒裝：where the station is。'),
  TL('雖然很累，我還是完成了功課。', ['Although', 'I was tired,', 'I', 'finished', 'my homework', '.'], ['but'], 'pat', '用了 although 就不能再用 but。', ['I finished my homework although I was tired.']),
  TL('我和家人住在台中。', ['My family and I', 'live', 'in', 'Taichung', '.'], ['I and my family'], 'order', 'I 放最後；live in ＋ 地點。'),
  TL('外面正在下雨。', ['It', 'is raining', 'outside', '.'], ['Outside', 'is rain'], 'verb', '天氣用 It 當主詞；正在 → is raining。'),
  TL('這些鞋子很舒服。', ['These shoes', 'are', 'very comfortable', '.'], ['This shoes', 'is'], 'noun', 'shoes 是複數 → These shoes are。'),
  TL('我每天早上七點起床。', ['I', 'get up', 'at seven', 'every morning', '.'], ['in seven'], 'order', '幾點鐘用 at；時間放句尾。'),
  TL('我已經做完功課了。', ['I', 'have', 'already', 'finished', 'my homework', '.'], ['finish'], 'tense', '「已經…了」→ 現在完成式 have already ＋ p.p.。')
];

/* ===== 4. 挑戰題 ===== */
function SQ(zh, o, t, why) { return { zh: zh, o: o, t: t, why: why }; }
var SQS = [
  SQ('我昨天在圖書館讀書。', ['I studied in the library yesterday.', 'I yesterday studied in the library.', 'I in the library studied yesterday.'], 'order', '誰 → 做什麼 → 哪裡 → 何時。'),
  SQ('他每天早上七點起床。', ['He gets up at seven every morning.', 'He every morning at seven gets up.', 'He gets up every morning seven.'], 'order', '時間放句尾；幾點鐘用 at。'),
  SQ('我們下週要去台南。', ['We will go to Tainan next week.', 'We next week will go to Tainan.', 'We go to Tainan next week will.'], 'tense', '下週 → will ＋ 原形；時間放句尾。'),
  SQ('我很累。', ['I am very tired.', 'I very tired.', 'I very am tired.'], 'verb', '形容詞前面要有 be 動詞 am。'),
  SQ('桌上有一本書。', ['There is a book on the desk.', 'On the desk has a book.', 'Have a book on the desk.'], 'pat', '某地有… → There is ＋ 東西 ＋ 地點。'),
  SQ('我花了兩天看完這本書。', ['I spent two days reading this book.', 'I spent two days to read this book.', 'I cost two days reading this book.'], 'pat', '人 spend 時間 V-ing。'),
  SQ('外面正在下雨。', ['It is raining outside.', 'Outside is raining.', 'It raining outside.'], 'verb', '天氣用 It；進行式 is ＋ V-ing。'),
  SQ('她比她姊姊高。', ['She is taller than her sister.', 'She taller than her sister.', 'She is more tall than her sister.'], 'pat', 'be ＋ 比較級 taller ＋ than。'),
  SQ('我很喜歡音樂。', ['I like music very much.', 'I very like music.', 'I like very music.'], 'word', 'like … very much。'),
  SQ('這是我昨天買的書。', ['This is the book that I bought yesterday.', 'This is I bought yesterday book.', 'This is the book I bought it yesterday.'], 'order', '先說 the book，再用 that 子句說明；it 不能留下。'),
  SQ('你知道他住哪裡嗎？', ['Do you know where he lives?', 'Do you know where does he live?', 'You know he lives where?'], 'order', '間接問句：where ＋ 主詞 ＋ 動詞。'),
  SQ('我和我弟弟都喜歡貓。', ['My brother and I both like cats.', 'I and my brother both like cats.', 'Me and my brother both likes cats.'], 'order', 'I 放最後；兩個人是複數 → like。'),
  SQ('我已經看過這部電影了。', ['I have already seen this movie.', 'I already see this movie.', 'I have already saw this movie.'], 'tense', '已經…了 → have ＋ p.p.（seen）。'),
  SQ('他上週沒有來上學。', ['He didn’t come to school last week.', 'He doesn’t come to school last week.', 'He didn’t came to school last week.'], 'tense', '上週 → 過去式否定 didn’t ＋ 原形。')
];
function XQ(zh, ch, err, fix, t, why) { return { zh: zh, ch: ch, err: err, fix: fix, t: t, why: why }; }
var XQS = [
  XQ('我很喜歡它。', ['I', 'very like', 'it'], 1, 'I like it very much.', 'word', 'very 不能放在動詞前面 → like it very much。'),
  XQ('請開燈。', ['Please', 'open', 'the light'], 1, 'Please turn on the light.', 'word', '開燈用 turn on。'),
  XQ('我在等公車。', ['I am', 'waiting the bus', 'now'], 1, 'I am waiting for the bus now.', 'word', 'wait 後面要加 for：waiting for the bus。'),
  XQ('我很無聊。', ['I', 'am', 'boring'], 2, 'I am bored.', 'word', '人覺得無聊用 bored。'),
  XQ('我昨天去游泳。', ['I', 'go swimming', 'yesterday'], 1, 'I went swimming yesterday.', 'tense', 'yesterday → 過去式 went。'),
  XQ('公園裡有很多人。', ['The park has', 'many', 'people'], 0, 'There are many people in the park.', 'pat', '某地有… → There are … in the park。'),
  XQ('這些衣服很貴。', ['This clothes', 'are', 'expensive'], 0, 'These clothes are expensive.', 'noun', 'clothes 是複數 → These clothes。'),
  XQ('我有兩隻狗。', ['I', 'have', 'two dog'], 2, 'I have two dogs.', 'noun', '兩隻以上 → dogs。'),
  XQ('我和家人住在台北。', ['I', 'live Taipei', 'with my family'], 1, 'I live in Taipei with my family.', 'word', 'live 後面接地點要加 in。'),
  XQ('他每天走路上學。', ['He', 'walk', 'to school every day'], 1, 'He walks to school every day.', 'tense', '第三人稱單數現在式 → walks。'),
  XQ('我的興趣是看書。', ['My hobby', 'is', 'read books'], 2, 'My hobby is reading books.', 'verb', 'is 後面接動作要用 V-ing：reading。'),
  XQ('雖然下雨，但我們還是去了。', ['Although it rained,', 'but', 'we still went'], 1, 'Although it rained, we still went.', 'pat', 'although 和 but 不能一起用。'),
  XQ('他明天會來嗎？', ['He will', 'come', 'tomorrow?'], 0, 'Will he come tomorrow?', 'verb', '問句要把 will 搬到主詞前面：Will he …?'),
  XQ('我和我的家人去了墾丁。', ['I and my family', 'went to', 'Kenting'], 0, 'My family and I went to Kenting.', 'order', 'I 要放在最後：My family and I。'),
  XQ('他對音樂很有興趣。', ['He', 'is interesting', 'in music'], 1, 'He is interested in music.', 'word', '人「感到」有興趣 → interested。'),
  XQ('我每天七點起床。', ['I', 'every day', 'get up at seven'], 1, 'I get up at seven every day.', 'order', '時間 every day 放句尾。')
];

/* ===== 5. 6W 構思導圖：拆中文 → 英文順序 ===== */
var PLAN = {
  topic: '我昨天放學後和朋友在公園打籃球。', zh: '用 6W 拆開，再照英文順序組句', paraTitle: '📝 照英文順序 ① → ⑤ 組成句子',
  br: [
    { w: 'Who', q: '誰？→ 主詞', a: 'I', n: 1, p: 'I' },
    { w: 'What', q: '做什麼？→ 動詞', a: 'played basketball', n: 2, p: 'played basketball' },
    { w: 'With whom', q: '和誰？', a: 'with my friends', n: 3, p: 'with my friends' },
    { w: 'Where', q: '在哪裡？', a: 'in the park', n: 4, p: 'in the park' },
    { w: 'When', q: '什麼時候？', a: 'after school yesterday', n: 5, p: 'after school yesterday' },
    { w: 'How', q: '怎麼寫？', a: 'yesterday → 過去式 played' }
  ],
  para: 'I played basketball with my friends in the park after school yesterday.',
  conns: []
};

/* ===== 6. 題庫 ===== */
var TOPICS = {
  order: { name: '英文語序（時間地點放句尾）' }, verb: { name: '補上 be 動詞與助動詞' }, tense: { name: '看時間詞選時態' },
  pat: { name: '中英句型對照' }, word: { name: '用字搭配（中式英文）' }, noun: { name: '名詞單複數' }
};
var TOPIC_KEYS = ['order', 'verb', 'tense', 'pat', 'word', 'noun'];
var MC = [
  { src: '自編', q: '我每天騎腳踏車上學。→ ___', o: ['I ride my bike to school every day.', 'I every day ride my bike to school.', 'I ride my bike every day to school go.', 'I riding my bike to school every day.'], a: 0, t: 'order', why: '誰 → 做什麼 → 哪裡 → 何時；every day 放句尾。' },
  { src: '自編', q: '我爸爸是一位醫生。→ ___', o: ['My father is a doctor.', 'My father a doctor.', 'My father is doctor.', 'My father does a doctor.'], a: 0, t: 'noun', why: '要有 be 動詞 is；職業前面要加 a。' },
  { src: '自編', q: '昨天晚上我看了一部很棒的電影。→ ___', o: ['I saw a great movie last night.', 'I see a great movie last night.', 'Last night I have seen a great movie.', 'I saw a very movie last night.'], a: 0, t: 'tense', why: 'last night → 過去式 saw。' },
  { src: '自編', q: '冰箱裡有一些牛奶。→ ___', o: ['There is some milk in the refrigerator.', 'There are some milks in the refrigerator.', 'The refrigerator has some milks.', 'In the refrigerator have some milk.'], a: 0, t: 'pat', why: '某地有… → There is；milk 不可數，不加 s。' },
  { src: '自編', q: '我花了三百元買這本書。→ ___', o: ['I spent 300 dollars on this book.', 'I spent 300 dollars to this book.', 'I cost 300 dollars on this book.', 'This book spent me 300 dollars.'], a: 0, t: 'pat', why: '人 spend 錢 on 東西。' },
  { src: '自編', q: '她唱歌唱得很好。→ ___', o: ['She sings very well.', 'She sings very good.', 'She very well sings.', 'She is sing very well.'], a: 0, t: 'word', why: '修飾動詞 sings 用副詞 well，放在動詞後面。' },
  { src: '自編', q: '請不要在教室裡吃東西。→ ___', o: ['Please don’t eat in the classroom.', 'Please not eat in the classroom.', 'Please don’t eating in the classroom.', 'Please no eat in the classroom.'], a: 0, t: 'verb', why: '否定祈使句：Don’t ＋ 原形。' },
  { src: '自編', q: '我覺得這本書很有趣。→ ___', o: ['I think this book is interesting.', 'I think this book interesting.', 'I feel this book is interested.', 'I think this book is interested.'], a: 0, t: 'word', why: '書「令人」有趣 → interesting；要有 be 動詞 is。' },
  { src: '自編', q: '我們明天要去爬山。→ ___', o: ['We are going to go hiking tomorrow.', 'We go hiking tomorrow will.', 'We are going to going hiking tomorrow.', 'We will going hiking tomorrow.'], a: 0, t: 'tense', why: '未來：be going to ＋ 原形，或 will ＋ 原形。' },
  { src: '自編', q: '這個問題太難了，我回答不出來。→ ___', o: ['This question is too difficult for me to answer.', 'This question is too difficult to answer it.', 'This question is so difficult I answer.', 'This question very difficult, I can’t answer.'], a: 0, t: 'pat', why: '太…而不能 → too … for 人 to V，句尾不再寫 it。' },
  { src: '自編', q: '你可以告訴我現在幾點嗎？→ ___', o: ['Can you tell me what time it is?', 'Can you tell me what time is it?', 'Can you tell me what is time?', 'Can you tell me it is what time?'], a: 0, t: 'order', why: '間接問句不倒裝：what time it is。' },
  { src: '自編', q: '我從來沒去過日本。→ ___', o: ['I have never been to Japan.', 'I never have gone Japan.', 'I have never went to Japan.', 'I have never been Japan.'], a: 0, t: 'tense', why: '經驗 → have never been to ＋ 地方。' },
  { src: '自編', q: '那個戴眼鏡的女孩是我姊姊。→ ___', o: ['The girl who wears glasses is my sister.', 'The girl wears glasses is my sister.', 'Wears glasses the girl is my sister.', 'The girl who wear glasses is my sister.'], a: 0, t: 'order', why: '中文「戴眼鏡的」放前面，英文用 who 子句放在 the girl 後面。' },
  { src: '自編', q: '下課後我常常和同學打籃球。→ ___', o: ['I often play basketball with my classmates after class.', 'I often after class with my classmates play basketball.', 'I often play basketball after class with my classmate together play.', 'Often I playing basketball with my classmates after class.'], a: 0, t: 'order', why: '誰 → 頻率 often → 做什麼 → 和誰 → 何時。' }
];
var FILL = [
  { src: '自編', q: '我昨天沒去上學。→ I ___ to school yesterday.', a: ['didn’t go', 'did not go'], t: 'tense', why: '過去式否定：didn’t ＋ 原形 go。' },
  { src: '自編', q: '桌上有兩本書。→ ___ two books on the desk.', a: ['There are'], t: 'pat', why: '某地有…（複數）→ There are。' },
  { src: '自編', q: '我很喜歡畫畫。→ I like drawing ___.', a: ['very much'], t: 'word', why: '「很喜歡」→ like … very much。' },
  { src: '自編', q: '我在等我的朋友。→ I am waiting ___ my friend.', a: ['for'], t: 'word', why: '等… → wait for。' },
  { src: '自編', q: '他每天搭捷運上班。→ He ___ the MRT to work every day.', a: ['takes'], t: 'tense', why: '第三人稱單數現在式 → takes。' },
  { src: '自編', q: '我對歷史很有興趣。→ I am very ___ in history.', a: ['interested'], t: 'word', why: '人「感到」有興趣 → interested in。' },
  { src: '自編', q: '請關掉電燈。→ Please ___ the light.', a: ['turn off', 'switch off'], t: 'word', why: '關燈 → turn off。' },
  { src: '自編', q: '我花了兩個小時打掃房間。→ I ___ two hours cleaning my room.', a: ['spent'], t: 'pat', why: '人 spend 時間 V-ing；過去式 spent。' },
  { src: '自編', q: '外面正在下大雨。→ ___ raining hard outside.', a: ['It is', 'It’s'], t: 'verb', why: '天氣用 It；進行式 It is raining。' },
  { src: '自編', q: '這些褲子太長了。→ ___ pants are too long.', a: ['These'], t: 'noun', why: 'pants 是複數 → These。' },
  { src: '自編', q: '我和我姊姊都喜歡狗。→ My sister ___ I both like dogs.', a: ['and'], t: 'order', why: 'My sister and I，I 放最後。' },
  { src: '自編', q: '我已經吃過晚餐了。→ I have already ___ dinner.', a: ['eaten', 'had'], t: 'tense', why: '現在完成式 have ＋ p.p.（eaten／had）。' }
];

/* ===== 7. 講師場景 ===== */
var PANELS = {
  map: { title: '中翻英：不是一個字一個字翻', cols: [
    { h: '① 拆', c: 'secondary', rows: [['🧩', '用 6W 把中文拆成幾塊', '']] },
    { h: '② 翻', c: 'teal', rows: [['🔤', '每一塊翻成英文', ''], ['➕', '補上中文沒有的字', '']] },
    { h: '③ 排', c: 'warning', rows: [['↔️', '照英文順序排', ''], ['⏱️', '時間、地點放句尾', '']] },
    { h: '④ 查', c: 'purple', rows: [['✅', '時態、單複數、標點', '']] }] },
  sum: { title: '總整理：中翻英', cols: [
    { h: '語序', c: 'secondary', rows: [['↔️', '誰 → 做什麼 → 哪裡 → 何時', '']] },
    { h: '補字', c: 'teal', rows: [['➕', 'be 動詞、There is、It', '']] },
    { h: '時態', c: 'warning', rows: [['⏱️', '看時間詞：yesterday、every day', '']] },
    { h: '避開中式英文', c: 'purple', rows: [['🚫', 'very like、open the light、although … but', '']] }] }
};
function idx(L, id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return 0; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var t = now - startAt, st;
  if (s.type === 'ts') { st = clamp(Math.floor((t - 900) / 2200) + 1, 0, 3); drawStep(ctx, w, h, TSS[idx(TSS, s.k)], st, startAt + 900 + (st - 1) * 2200, now); }
  else if (s.type === 'xt') { st = clamp(Math.floor((t - 900) / 2100) + 1, 0, 3); drawWMorph(ctx, w, h, XTS[idx(XTS, s.k)], xs(), st, startAt + 900 + (st - 1) * 2100, now); }
  else if (s.type === 'plan') { st = clamp(Math.floor((t - 700) / 2000) + 1, 0, 4); drawPlanMap(ctx, w, h, PLAN, st, easeOut(clamp((now - startAt - 700 - (st - 1) * 2000) / 800, 0, 1))); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 8. 分頁 ===== */
var ts = stepper(function () { return 3; }, function (s) { return s === 0 ? 1200 : 2400; });
ts.render = function () {
  buildChips('tsSel', TSS.map(function (d, i) { return { k: i, label: esc(d.lab) }; }), ts.i, function (i) { ts.pick(i); });
  var d = TSS[ts.i], R = rs();
  $('tsNote').innerHTML = '<b>中文：</b>' + esc(d.zh) + '<br>' +
    d.ch.map(function (c) { var S = R[c[2]]; return '<span style="color:' + S.c + ';font-weight:bold">' + esc(c[3] || S.lb) + '</span> ' + esc(c[0] || '（中文沒有）') + ' → <span class="en">' + esc(c[1]) + '</span>'; }).join('　') +
    '<br>' + sayBtn(enKey(tsSent2(d))) + '<b class="en" style="color:' + C.primary + '">' + esc(tsSent2(d)) + '</b><br>⏱️ ' + esc(d.tense) + '<br><b>🔑 ' + esc(d.tip) + '</b>';
  $('tsStepBtn').disabled = ts.step >= 3;
};
var sq = makeQuiz({
  p: 'wsq', items: SQS, n: 10, type: 'step', pool: 'step', name: '語序與句型', title: '🧭 挑戰：選出順序和句型都正確的翻譯（每輪 10 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.o[0]); },
  qHtml: function (d) { return '<span style="font-size:22px">' + esc(d.zh) + '</span>'; }, qText: function (d) { return d.zh; },
  t: function (d) { return d.t; }, cat: function (d) { return 'ts:' + d.t; }, why: function (d) { return d.why; }, full: function (d) { return d.o[0]; }
});
var xt = stepper(function () { return 3; }, function (s) { return s === 0 ? 1200 : 2200; });
xt.render = function () {
  buildChips('xtSel', XTS.map(function (d, i) { return { k: i, label: esc(d.lab) }; }), xt.i, function (i) { xt.pick(i); });
  var d = XTS[xt.i], bad = wPlain(d.src[0]), good = wPlain(d.out);
  $('xtNote').innerHTML = '<b>中文：</b>' + esc(d.zh) + '<br><span style="color:' + C.primary + '">✗ <s class="en">' + esc(bad) + '</s></span><br>' +
    sayBtn(enKey(good)) + '<b style="color:' + C.success + '">✓ </b><b class="en">' + esc(good) + '</b><br>💡 ' + esc(d.hint) + '<br><b>🔑 ' + esc(d.tip) + '</b>';
  $('xtStepBtn').disabled = xt.step >= 3;
};
var xq = makeQuiz({
  p: 'wxq', items: XQS, n: 10, type: 'trap', pool: 'trap', name: '找出中式英文', title: '🚫 挑戰：這句英文哪一塊錯了？（每輪 10 題）',
  opts: function (d) { return d.ch.slice(); }, ans: function (d) { return d.err; },
  qHtml: function (d) { return '<div style="font-size:18px;color:' + C.muted + '">' + esc(d.zh) + '</div><span class="en">' + d.ch.map(function (c) { return '<span style="border-bottom:2px dashed ' + C.border + ';padding:0 3px">' + esc(c) + '</span>'; }).join(' ') + '</span>'; },
  qText: function (d) { return d.zh + '　' + d.ch.join(' '); }, t: function (d) { return d.t; }, cat: function (d) { return 'xq:' + d.t; },
  why: function (d) { return d.why + '　✓ ' + d.fix; }, full: function (d) { return d.fix; }
});
var tl = makeBuild({
  p: 'wtl', items: TLS, n: 8, type: 'tile', pool: 'tile', name: '語塊翻譯', title: '🧩 挑戰：看中文排出英文，小心中式英文的字塊（每輪 8 題）',
  chunks: function (d) { return d.ch; }, extra: function (d) { return d.extra; }, alts: function (d) { return d.alts; },
  qHtml: function (d) { return '<span style="font-size:22px">' + esc(d.zh) + '</span><div style="font-size:15px;color:' + C.muted + '">⚠️ 有 ' + d.extra.length + ' 個字塊是陷阱，用不到</div>'; }, qText: function (d) { return d.zh; },
  t: function (d) { return d.t; }, cat: function (d) { return 'tl:' + d.t; }, why: function (d) { return d.why; }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  TSS.forEach(function (d) { out.push(tsSent2(d)); });
  XTS.forEach(function (d) { out.push(wPlain(d.out)); });
  SQS.forEach(function (d) { out.push(d.o[0]); });
  XQS.forEach(function (d) { out.push(d.fix); });
  TLS.forEach(function (d) { out.push(wJoin(d.ch)); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.w02 = {
  tabs: [{ id: 'step', label: '🧭 翻譯四步驟' }, { id: 'trap', label: '🚫 中式英文' }, { id: 'tile', label: '🧩 語塊翻譯' }],
  mindmap: {
    title: '中翻英（題目：我昨天放學後和朋友在公園打籃球）',
    root: { t: '題目：我昨天放學後和朋友在公園打籃球。　用 6W 拆中文，再照英文順序組句', kids: PLAN.br.map(function (b, i) {
      return { t: b.w + ' ' + b.q, c: PLAN_COLS[i], kids: [{ t: b.a + (b.n ? '（英文第 ' + b.n + ' 個）' : '') }] };
    }).concat([
      { t: '🧭 照英文順序組句', c: 'primary', kids: [
        { t: '誰 → 做什麼 → 和誰 → 哪裡 → 何時' },
        { t: '組好的句子', en: 'I played basketball with my friends in the park after school yesterday.' }] },
      { t: '🧰 中英句型對照', c: 'teal', kids: [
        { t: '某地有… → There is／are', en: 'There are many people in the park.' },
        { t: '花時間做… → spend 時間 V-ing', en: 'I spend thirty minutes walking to school every day.' },
        { t: '比…還… → be ＋ 比較級 ＋ than', en: 'My brother is taller than me.' }] },
      { t: '⚠️ 常見中式英文', kids: [
        { t: '✗ I very like it.', en: 'I like it very much.' },
        { t: '✗ I very busy.', en: 'I am very busy.' },
        { t: '✗ open the light', en: 'Please turn on the light.' },
        { t: '✗ Although …, but …' }] }
    ]) }
  },
  topicTitle: '各類翻譯重點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [], mcName: '翻譯選擇題', fillName: '翻譯填空', fillTitle: '翻譯填空：看中文，填入空格裡的英文', fillHolder: '輸入空格裡的英文', loose: true },
  stat2: {
    title: '🧾 三種練習的正確率',
    groups: [
      { label: '🧭 語序與句型', cats: TOPIC_KEYS.map(function (k) { return 'ts:' + k; }), color: function () { return C.secondary; } },
      { label: '🚫 找中式英文', cats: TOPIC_KEYS.map(function (k) { return 'xq:' + k; }), color: function () { return C.pink; } },
      { label: '🧩 語塊翻譯', cats: TOPIC_KEYS.map(function (k) { return 'tl:' + k; }), color: function () { return C.purple; } }
    ]
  },
  recTypes: { step: { label: '🧭 語序與句型', c: '--secondary' }, trap: { label: '🚫 找中式英文', c: '--pink' }, tile: { label: '🧩 語塊翻譯', c: '--purple' } },
  pools: [{ id: 'step', label: '語序錯題', cls: 'blue' }, { id: 'trap', label: '中式英文錯題', cls: 'purple' }, { id: 'tile', label: '語塊錯題', cls: 'green' }],
  prLabel: '✍️ 寫作練習',
  prGo: '✍️ 去「寫作練習」做翻譯題',
  demoTitle: '🧭 翻譯示範：拆、翻、排、查',
  demoHint: '💡 中翻英四步驟：① 用 6W 把中文拆成幾塊；② 每一塊翻成英文，補上中文沒有的字（be 動詞、There is、It）；③ 照英文順序排，時間、地點放句尾；④ 檢查時態、單複數和標點。',
  prTips: '<b class="ttl">📌 段考翻譯題常見的扣分點</b>' +
    '<div>① <span class="hl">時態</span>：看到 yesterday、last week 用過去式；every day 用現在式；「已經」用完成式。</div>' +
    '<div>② <span class="hlt">中文沒有的字</span>：be 動詞、冠詞 a／the、複數 s。</div>' +
    '<div>③ <span class="hlg">中式英文</span>：very like、open the light、wait the bus、although … but。</div>' +
    '<div style="color:var(--text-muted)">※ 會考英語沒有寫作題，這一章的題目都是自編練習，給段考與高中銜接用。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () { var c = { order: 'secondary', verb: 'teal', tense: 'warning', pat: 'purple', word: 'pink', noun: 'success' }; Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; }); RS = null; XS = null; },
  mount: function () { $('wtlCard').innerHTML = buildCardHtml('wtl', '🧩 挑戰'); ts.render(); sq.start(); xt.render(); xq.start(); tl.start(); },
  onTab: function (id, now) { if (id === 'step') ts.reset(now); if (id === 'trap') xt.reset(now); },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'step') { ts.tick(now); c = fitCanvas('cvStep'); if (c) drawStep(c.ctx, c.w, c.h, TSS[ts.i], ts.step, ts.stepAt, now); }
    else if (tab === 'trap') { xt.tick(now); c = fitCanvas('cvTrap'); if (c) drawWMorph(c.ctx, c.w, c.h, XTS[xt.i], xs(), xt.step, xt.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'trap') { goTab('trap'); xq.start(items); scrollToId('wxqCard'); }
    else if (pool === 'tile') { goTab('tile'); tl.start(items); scrollToId('wtlCard'); }
    else { goTab('step'); sq.start(items); scrollToId('wsqCard'); }
  }
};
return {
  tsPick: ts.pick, tsStep: ts.next, tsReplay: ts.replay, xtPick: xt.pick, xtStep: xt.next, xtReplay: xt.replay,
  _: { TSS: TSS, XTS: XTS, TLS: TLS, SQS: SQS, XQS: XQS, MC: MC, FILL: FILL, PLAN: PLAN, PANELS: PANELS, ts: ts, xt: xt, sq: sq, xq: xq, tl: tl, xs: xs, idx: idx, tsSent2: tsSent2, drawStep: drawStep, allEn: allEn }
};
})();
