/* ===== W3 短文寫作 ===== */
var W03 = (function () {

function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}

/* ===== 1. 導圖構思：5 個題目 ===== */
function B(w, q, a, s, p) { return { w: w, q: q, a: a, s: s, p: p }; }
function PL(id, topic, zh, br, para, conns, st) { return { id: id, topic: topic, zh: zh, br: br, para: para, conns: conns, st: st, paraTitle: '📝 長成段落：' + topic }; }
var PLANS = [
  PL('friend', 'My Best Friend', '題目：我最好的朋友', [
    B('Who', '是誰？', 'Amy, my classmate', 'My best friend is Amy, my classmate.', 'My best friend is Amy, my classmate'),
    B('What', '她怎麼樣？', 'kind and funny', 'She is kind and funny.', 'She is kind and funny'),
    B('When', '什麼時候認識？', 'in seventh grade', 'We met in seventh grade.', 'We met in seventh grade'),
    B('Where', '在哪裡相處？', 'next to each other in class', 'We sit next to each other in class.', 'we sit next to each other in class'),
    B('Why', '為什麼喜歡她？', 'helps me with math', 'She always helps me with math.', 'she always helps me with math'),
    B('How', '我的感覺？', 'lucky', 'I feel lucky to have her as my friend.', 'I feel lucky to have her as my friend')],
    'My best friend is Amy, my classmate. We met in seventh grade, and we sit next to each other in class. She is kind and funny. Also, she always helps me with math when I have problems. I feel lucky to have her as my friend.',
    ['Also', 'when'], ['My best friend is …', 'He／She is …（個性）', 'We met …', 'We often … in／at …', 'I like him／her because …', 'I feel … to have him／her as my friend.']),
  PL('summer', 'My Summer Vacation', '題目：我的暑假', [
    B('Who', '和誰？', 'my family', 'I went on a trip with my family.', 'with my family'),
    B('What', '做了什麼？', 'rode bikes, ate seafood', 'We rode bikes and ate seafood.', 'we rode bikes along the beach'),
    B('When', '什麼時候？', 'last July, for three days', 'We went there last July for three days.', 'Last July'),
    B('Where', '去哪裡？', 'Hualien', 'We went to Hualien.', 'Hualien'),
    B('Why', '為什麼去？', 'Dad wanted us to relax', 'My dad wanted us to relax.', 'my dad wanted us to relax'),
    B('How', '感覺如何？', 'tired but happy', 'I was tired but happy.', 'I was tired but happy')],
    'Last July, I went on a trip to Hualien with my family because my dad wanted us to relax. We stayed there for three days. First, we rode bikes along the beach. Then, we ate fresh seafood at a night market. When we got home, I was tired but happy. It was the best summer vacation ever.',
    ['because', 'First', 'Then', 'When'], ['Last summer, I went … with …', 'We … and …', 'We stayed there for …', 'We went to …', 'We went there because …', 'I felt …']),
  PL('cny', 'My Favorite Holiday', '題目：我最喜歡的節日', [
    B('Who', '和誰過？', 'my whole family', 'I celebrate it with my whole family.', 'my whole family'),
    B('What', '是什麼節日？', 'Chinese New Year', 'My favorite holiday is Chinese New Year.', 'My favorite holiday is Chinese New Year'),
    B('When', '什麼時候？', 'in January or February', 'It comes in January or February.', 'in January or February'),
    B('Where', '在哪裡過？', 'at my grandma’s house', 'We get together at my grandma’s house.', 'at my grandma’s house'),
    B('Why', '為什麼喜歡？', 'red envelopes', 'I get red envelopes from my relatives.', 'I get red envelopes from my relatives'),
    B('How', '感覺如何？', 'warm and happy', 'It makes me feel warm and happy.', 'makes me feel warm and happy')],
    'My favorite holiday is Chinese New Year. It comes in January or February every year. On New Year’s Eve, my whole family gets together at my grandma’s house and eats a big dinner. I like this holiday because I get red envelopes from my relatives. Chinese New Year always makes me feel warm and happy.',
    ['On New Year’s Eve', 'because'], ['My favorite holiday is …', 'On that day, we …', 'It comes in …', 'We get together at …', 'I like it because …', 'It makes me feel …']),
  PL('dog', 'A Day I Will Never Forget', '題目：難忘的一天', [
    B('Who', '主角是誰？', 'my dog Lucky', 'I have a dog named Lucky.', 'My dog Lucky'),
    B('What', '發生什麼事？', 'Lucky ran away', 'Lucky ran away from home.', 'ran away'),
    B('When', '什麼時候？', 'last Sunday evening', 'It happened last Sunday evening.', 'Last Sunday evening'),
    B('Where', '在哪裡找到？', 'near the park', 'We found him near the park.', 'near the park'),
    B('Why', '為什麼會這樣？', 'the door was open', 'Someone left the door open.', 'someone left the door open'),
    B('How', '結果和感覺？', 'hugged him, cried happily', 'I hugged him and cried happily.', 'I hugged him and cried happily')],
    'Last Sunday evening was a day I will never forget. My dog Lucky ran away because someone left the door open. My family looked for him everywhere. Two hours later, we finally found him near the park. I hugged him and cried happily. From then on, I always check the door.',
    ['because', 'Two hours later', 'finally', 'From then on'], ['… was a day I will never forget.', 'That day, …', 'It happened …', 'It was at／in …', 'It happened because …', 'In the end, I felt …']),
  PL('job', 'My Dream Job', '題目：我的夢想職業', [
    B('Who', '想成為誰？', 'a vet', 'I want to be a vet in the future.', 'I want to be a vet in the future'),
    B('What', '做什麼工作？', 'help sick animals', 'A vet helps sick animals.', 'A vet helps sick animals'),
    B('When', '什麼時候？', 'after college', 'I will start working after college.', 'After college'),
    B('Where', '在哪裡工作？', 'an animal hospital in my hometown', 'I want to work at an animal hospital in my hometown.', 'at an animal hospital in my hometown'),
    B('Why', '為什麼？', 'I love animals', 'I love animals very much.', 'I love animals very much'),
    B('How', '怎麼做到？', 'study hard, volunteer', 'I will study hard and volunteer at an animal shelter.', 'I will study hard and volunteer at an animal shelter')],
    'I want to be a vet in the future because I love animals very much. A vet helps sick animals and keeps them healthy. After college, I hope to work at an animal hospital in my hometown. To make my dream come true, I will study hard and volunteer at an animal shelter. I believe I can do it.',
    ['because', 'To make my dream come true'], ['I want to be … in the future.', 'A … helps …', 'After …, I will …', 'I want to work at／in …', 'I want to be … because …', 'To make my dream come true, I will …'])
];

/* ===== 2. 段落骨架（漢堡）===== */
function BG(id, lab, title, top, fills, bot, endConn, t) { return { id: id, lab: lab, title: title, top: top, fills: fills, bot: bot, endConn: endConn, t: t }; }
var BURGERS = [
  BG('school', '理由：My School', 'My School', 'I love my school for three reasons.',
    [['First', 'First, the teachers are kind and patient.'], ['Second', 'Second, I have many good friends there.'], ['Finally', 'Finally, the library has lots of interesting books.']],
    'That is why I enjoy going to school every day.', 'That is why', 'conn'),
  BG('sandwich', '步驟：How to Make a Sandwich', 'How to Make a Sandwich', 'Making a sandwich is easy.',
    [['First', 'First, put some ham on a piece of bread.'], ['Next', 'Next, add some lettuce and an egg.'], ['Then', 'Then, put another piece of bread on top.']],
    'Now your sandwich is ready to eat!', 'Now', 'conn'),
  BG('phone', '正反：Cell Phones', 'Cell Phones: Good or Bad?', 'Cell phones are useful, but they also cause problems.',
    [['On the one hand', 'On the one hand, we can call our family anytime.'], ['Also', 'Also, we can look up information quickly.'], ['However', 'However, some students play games on their phones all night.']],
    'In short, we should use cell phones wisely.', 'In short', 'conn'),
  BG('exercise', '舉例：Why Exercise Is Important', 'Why Exercise Is Important', 'Exercise is important for everyone.',
    [['For example', 'For example, running makes our hearts stronger.'], ['In addition', 'In addition, playing sports helps us make friends.'], ['Most importantly', 'Most importantly, exercise makes us feel happy.']],
    'So let’s exercise for thirty minutes every day.', 'So', 'conn')
];
var FOOD = [['🍞', '#d6a05f', '主題句'], ['🥬', '#6fa85a', '支持句 1'], ['🍅', '#d9674e', '支持句 2'], ['🧀', '#e5b33a', '支持句 3'], ['🍞', '#d6a05f', '結尾句']];
function bgLayers(d) {
  var L = [{ s: d.top, f: FOOD[0], conn: '' }];
  d.fills.forEach(function (x, i) { L.push({ s: x[1], f: FOOD[1 + i], conn: x[0] }); });
  L.push({ s: d.bot, f: FOOD[4], conn: d.endConn });
  return L;
}
function bgSteps(d) { return d.fills.length + 3; }
function bgPara(d) { return [d.top].concat(d.fills.map(function (x) { return x[1]; }), [d.bot]).join(' '); }
function shapePath(ctx, x, y, w, h, rt, rb) {
  ctx.beginPath();
  ctx.moveTo(x + rt, y); ctx.lineTo(x + w - rt, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rt);
  ctx.lineTo(x + w, y + h - rb); ctx.quadraticCurveTo(x + w, y + h, x + w - rb, y + h);
  ctx.lineTo(x + rb, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rb);
  ctx.lineTo(x, y + rt); ctx.quadraticCurveTo(x, y, x + rt, y); ctx.closePath();
}
function drawBurger(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 700, 0, 1)), L = bgLayers(d), n = L.length, fin = step >= n + 1;
  var ttl = d.title + '（段落骨架）';
  fitFont(ctx, ttl, 21 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.05);
  var y0 = h * 0.1, gy = h * 0.012, u = (h * 0.8 - gy * (n - 1)) / (n + 0.15), x0 = w * 0.04, lw = w * 0.92, labW = w * 0.17, y = y0;
  L.forEach(function (ly, i) {
    var lh = i === 0 ? u * 1.15 : u, on = step >= i + 1, al = on ? (step === i + 1 ? a : 1) : 0, col = ly.f[1];
    if (al > 0) {
      ctx.save(); ctx.globalAlpha = al;
      var oy = step === i + 1 ? (1 - a) * -26 : 0, rt = i === 0 ? Math.min(lh * 0.7, 46) : 10, rb = i === n - 1 ? Math.min(lh * 0.6, 36) : 10;
      shapePath(ctx, x0, y + oy, lw, lh, rt, rb); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = hexA(col, 0.2); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
      var es = Math.min(26 * k + 6, lh * 0.42);
      drawEmoji(ctx, ly.f[0], x0 + labW * 0.24, y + oy + lh / 2, es, 1);
      fitFont(ctx, ly.f[2], 15 * k + 3, labW * 0.6, true); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(ly.f[2], x0 + labW * 0.42, y + oy + lh / 2);
      var marks = fin && ly.conn ? paraMarks(ly.s, [[ly.conn, C.primary]]) : [];
      var sf = Math.min(19 * k + 4, lh * 0.32), sw = lw - labW - w * 0.03;
      ctx.font = font(sf, false, true);
      for (var t = 0; t < 10 && richHeight(ctx, ly.s, sw, sf) > lh * 0.86; t++) sf *= 0.92;
      var rh = richHeight(ctx, ly.s, sw, sf);
      drawRich(ctx, ly.s, x0 + labW, y + oy + (lh - rh) / 2, sw, sf, marks);
      ctx.restore();
    } else {
      ctx.save(); ctx.setLineDash([8, 6]); shapePath(ctx, x0, y, lw, lh, i === 0 ? Math.min(lh * 0.7, 46) : 10, i === n - 1 ? Math.min(lh * 0.6, 36) : 10);
      ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
      fitFont(ctx, ly.f[2] + '？', 15 * k + 3, labW, true); ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(ly.f[2] + '？', x0 + labW * 0.42, y + lh / 2);
    }
    y += lh + gy;
  });
  if (fin) { ctx.save(); ctx.globalAlpha = step === n + 1 ? a : 1; pill(ctx, '🔑 主題句 → 支持句（用紅色的連接詞串起來）→ 結尾句', w / 2, h * 0.955, C.primary, 14 * k + 3, 6, w - 6); ctx.restore(); }
}

/* ===== 3. 看圖寫作 ===== */
function PN4(e, s, p) { return { e: e, s: s, p: p }; }
function PS(id, lab, title, panels, para, conns) { return { id: id, lab: lab, title: title, panels: panels, para: para, conns: conns }; }
var PICS = [
  PS('late', '下雨的早上', 'A Rainy Morning', [
    PN4(['⏰', '😴', '🛏️'], 'Tom got up late this morning.', 'Tom got up late'),
    PN4(['🏃', '🌧️', '☂️'], 'He ran to the bus stop in the rain.', 'He ran to the bus stop in the rain'),
    PN4(['🚌', '💨', '😱'], 'The bus left before he got there.', 'the bus left before he got there'),
    PN4(['👨', '🚗', '🏫'], 'Luckily, his dad drove him to school.', 'his dad drove him to school')],
    'One rainy morning, Tom got up late. He ran to the bus stop in the rain. However, the bus left before he got there. Luckily, his dad drove him to school, and he got there on time.',
    ['One rainy morning', 'However', 'Luckily']),
  PS('help', '幫助老奶奶', 'Helping an Old Woman', [
    PN4(['👵', '🛍️', '🛍️'], 'An old woman was carrying two heavy bags.', 'an old woman was carrying two heavy bags'),
    PN4(['👦', '🙋', '👵'], 'A boy asked if he could help her.', 'asked if he could help her'),
    PN4(['👦', '🛍️', '🏠'], 'He carried the bags to her house.', 'he carried the bags all the way to her house'),
    PN4(['👵', '🍪', '😊'], 'She thanked him and gave him some cookies.', 'she thanked him and gave him some cookies')],
    'One afternoon, an old woman was carrying two heavy bags on the street. A boy saw her and asked if he could help her. Then, he carried the bags all the way to her house. In the end, she thanked him and gave him some cookies. The boy felt very happy.',
    ['One afternoon', 'Then', 'In the end']),
  PS('puppy', '走失的小狗', 'The Lost Puppy', [
    PN4(['👧', '🐶', '🌳'], 'Amy found a little dog in the park.', 'Amy found a little dog in the park'),
    PN4(['📝', '📌', '🐶'], 'She made posters about the dog.', 'made posters about it'),
    PN4(['📞', '👨', '☎️'], 'The next day, a man called her.', 'a man called her'),
    PN4(['👨', '🐶', '❤️'], 'He came to take his dog home.', 'He came to take his dog home')],
    'Last Saturday, Amy found a little dog in the park. It looked lost and hungry, so she took it home and made posters about it. The next day, a man called her. He was the dog’s owner. He came to take his dog home and thanked Amy again and again.',
    ['Last Saturday', 'so', 'The next day'])
];
function picMarks(S) {
  return paraMarks(S.para, S.panels.map(function (p, i) { return [p.p, C[PLAN_COLS[i]]]; }).concat(S.conns.map(function (c) { return [c, C.primary]; })));
}
function drawPic(ctx, w, h, S, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 700, 0, 1));
  var ttl = step >= 5 ? S.title : S.title + '：每一格寫一句' + (step === 0 ? '（先看懂圖）' : '');
  fitFont(ctx, ttl, 21 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.06);
  var gap = w * 0.02, pw = (w * 0.94 - gap * 3) / 4, ph = h * 0.44, py = h * 0.12, fade = step >= 5 ? 1 - (step === 5 ? a : 1) * 0.9 : 1;
  ctx.save(); ctx.globalAlpha = fade;
  S.panels.forEach(function (p, i) {
    var x = w * 0.03 + i * (pw + gap), col = C[PLAN_COLS[i]], cx = x + pw / 2, cy = py + ph * 0.52, es = Math.min(pw, ph) * 0.34;
    rr(ctx, x, py, pw, ph, 14); ctx.fillStyle = hexA(col, 0.08); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    var r = 13 * k + 4; ctx.beginPath(); ctx.arc(x + r + 6, py + r + 6, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
    ctx.font = font(r * 1.1, true, true); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(i + 1), x + r + 6, py + r + 7);
    drawEmoji(ctx, p.e[0], cx - es * 0.45, cy - es * 0.15, es, 1);
    if (p.e[1]) drawEmoji(ctx, p.e[1], cx + es * 0.6, cy - es * 0.45, es * 0.72, 1);
    if (p.e[2]) drawEmoji(ctx, p.e[2], cx + es * 0.45, cy + es * 0.62, es * 0.66, 1);
    var top = py + ph + h * 0.025, bh = h * 0.3, on = step >= i + 1;
    rr(ctx, x, top, pw, bh, 12); ctx.fillStyle = on ? '#fff' : '#f6f7f9'; ctx.fill(); ctx.strokeStyle = on ? col : C.border; ctx.lineWidth = on ? 2 : 1.5; ctx.stroke();
    if (!on) { fitFont(ctx, '？', 26 * k + 4, pw, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText('？', cx, top + bh / 2); return; }
    ctx.save(); ctx.globalAlpha *= step === i + 1 ? a : 1;
    var sf = Math.min(17 * k + 3, 20), sw = pw - 16;
    ctx.font = font(sf, false, true);
    for (var t = 0; t < 10 && richHeight(ctx, p.s, sw, sf) > bh - 14; t++) sf *= 0.92;
    var rh = richHeight(ctx, p.s, sw, sf);
    drawRich(ctx, p.s, x + 8, top + (bh - rh) / 2, sw, sf, []);
    ctx.restore();
  });
  ctx.restore();
  if (step >= 5) drawParaCard(ctx, w, h, '📝 加上連接詞，串成一段：' + S.title, S.para, picMarks(S), step === 5 ? a : 1);
}

/* ===== 4. 挑戰題 ===== */
function Q(q, o, t, why) { return { q: q, o: o, t: t, why: why }; }
var BQ = [
  Q('I wanted to go out. ___, it was raining.', ['However', 'So', 'First', 'For example'], 'conn', '想出去卻下雨：轉折 → However。'),
  Q('Fruit is good for us. ___, apples have lots of vitamins.', ['For example', 'However', 'Finally', 'But'], 'conn', 'apples 是水果的例子 → For example。'),
  Q('First, wash the rice. ___, put it in the rice cooker.', ['Then', 'However', 'For example', 'Because'], 'conn', '步驟的下一步 → Then。'),
  Q('I missed the bus. ___, I was late for school.', ['As a result', 'For example', 'However', 'First'], 'conn', '錯過公車的結果是遲到 → As a result。'),
  Q('Taipei has many interesting places. ___, it has great food.', ['In addition', 'However', 'For example', 'Finally'], 'conn', '再補充一個優點 → In addition。'),
  Q('We tried very hard. ___, we won the game.', ['In the end', 'For example', 'However', 'First'], 'conn', '努力之後的最後結果 → In the end。'),
  Q('___, I think everyone should learn to swim.', ['In short', 'For example', 'However', 'Then'], 'conn', '段落最後下結論 → In short。'),
  Q('I like summer. ___, I don’t like the hot weather.', ['However', 'So', 'For example', 'In addition'], 'conn', '喜歡夏天卻不喜歡熱：轉折 → However。'),
  Q('「My Pet」段落最適合的主題句是？', ['I have a cute dog named Max.', 'Max likes to eat bones.', 'Yesterday he slept all day.', 'My friend has a cat.'], 'topic', '主題句要說出整段要講什麼：我的寵物 Max。'),
  Q('「My Favorite Season」段落最適合的主題句是？', ['My favorite season is winter.', 'It often snows in Japan.', 'I wear a coat.', 'Summer is very hot.'], 'topic', '主題句直接回答題目：最喜歡的季節是冬天。'),
  Q('段落「Reasons I Like Reading」最適合的結尾句是？', ['That is why reading is my favorite hobby.', 'First, books teach me new things.', 'My sister likes music.', 'Books are made of paper.'], 'topic', '結尾句呼應主題、做總結：That is why …'),
  Q('段落「How to Make Tea」最適合的主題句是？', ['Making a cup of tea is easy.', 'First, boil some water.', 'Tea comes from China.', 'I like coffee better.'], 'topic', '主題句點出這段要教泡茶，First 是第一個步驟。'),
  Q('段落「My Weekend」中，哪一句離題？', ['My brother likes math.', 'On Saturday, I cleaned my room.', 'On Sunday, I went hiking with my dad.', 'I had a busy but happy weekend.'], 'unity', '整段在講週末做的事，哥哥喜歡數學和主題無關。'),
  Q('段落「My School Library」中，哪一句離題？', ['My dog is very cute.', 'The library is on the third floor.', 'It has many books and comics.', 'I often read there after lunch.'], 'unity', '整段在講圖書館，狗和主題無關。'),
  Q('段落「Healthy Habits」中，哪一句不符合主題？', ['I often watch TV until midnight.', 'I go to bed before ten.', 'I eat fruit every day.', 'I walk to school every morning.'], 'unity', '整段講健康的習慣，看電視到半夜不健康，不符合主題。'),
  Q('Yesterday I ___ my grandparents.', ['visited', 'visit', 'will visit', 'am visiting'], 'tense', 'Yesterday → 過去式 visited。'),
  Q('Last weekend, we ___ a movie and ate pizza.', ['watched', 'watch', 'watches', 'are watching'], 'tense', '後面 ate 是過去式，前後時態一致 → watched。'),
  Q('Every morning, my mom ___ breakfast for us.', ['makes', 'made', 'make', 'is make'], 'tense', 'Every morning 是習慣 → 現在式 makes。')
];
var PQ = [
  { e: ['⏰', '😴'], o: ['Tom got up late this morning.', 'Tom got up early this morning.', 'Tom goes to bed late every night.'] },
  { e: ['🏃', '🌧️'], o: ['He ran to the bus stop in the rain.', 'He walked to the park on a sunny day.', 'He is swimming in the sea.'] },
  { e: ['🚌', '💨'], o: ['The bus left before he got there.', 'He got on the bus happily.', 'He is washing the bus.'] },
  { e: ['👵', '🛍️'], o: ['An old woman was carrying two heavy bags.', 'An old woman was baking a cake.', 'A young girl was riding a bike.'] },
  { e: ['👦', '🛍️', '🏠'], o: ['The boy carried the bags to her house.', 'The boy threw the bags away.', 'The boy was sleeping at home.'] },
  { e: ['👵', '🍪'], o: ['She gave him some cookies.', 'She asked him for some money.', 'She was reading a newspaper.'] },
  { e: ['👧', '🐶', '🌳'], o: ['Amy found a little dog in the park.', 'Amy lost her cat at school.', 'Amy is buying a fish at the market.'] },
  { e: ['📞', '👨'], o: ['A man called her the next day.', 'She went shopping with her mom.', 'A man sent her a birthday card.'] },
  { e: ['🎂', '🎁', '👨‍👩‍👧'], o: ['My family had a birthday party for me.', 'I went to a wedding with my friends.', 'We cleaned the house together.'] },
  { e: ['🏖️', '🏊', '☀️'], o: ['We swam at the beach on a sunny day.', 'We went skiing in the mountains.', 'We stayed home because it rained.'] },
  { e: ['🤒', '🛏️', '💊'], o: ['I was sick, so I stayed in bed.', 'I played basketball all day.', 'I went to the zoo with my friends.'] },
  { e: ['📚', '✏️', '🌙'], o: ['She studied late into the night.', 'She got up early to go jogging.', 'She watched TV all night.'] }
];

/* ===== 5. 題庫 ===== */
var TOPICS = {
  plan: { name: '6W 導圖構思' }, topic: { name: '主題句與結尾句' }, conn: { name: '連接詞串句子' },
  unity: { name: '段落一致（不離題）' }, tense: { name: '時態一致' }, pic: { name: '看圖寫作' }
};
var TOPIC_KEYS = ['plan', 'topic', 'conn', 'unity', 'tense', 'pic'];
var MC = [
  { src: '自編', q: '「My Hometown」段落最適合的主題句是？___', o: ['My hometown, Tainan, is a wonderful place to live.', 'Tainan has a lot of temples.', 'I went to Tainan last year.', 'Many people like beef soup.'], a: 0, t: 'topic', why: '主題句要點出整段在講什麼：家鄉台南是個好地方。' },
  { src: '自編', q: '段落「Why I Like Music」最適合的結尾句是？___', o: ['In short, music makes my life happier.', 'First, music helps me relax.', 'My brother plays the guitar.', 'Music is a kind of art.'], a: 0, t: 'topic', why: '結尾句用 In short 做總結、呼應主題。' },
  { src: '自編', q: 'I wanted to buy the shoes. ___, they were too expensive.', o: ['However', 'For example', 'First', 'In addition'], a: 0, t: 'conn', why: '想買卻太貴：轉折 → However。' },
  { src: '自編', q: 'There are many ways to stay healthy. ___, you can eat more vegetables.', o: ['For example', 'However', 'In the end', 'But'], a: 0, t: 'conn', why: '吃蔬菜是保持健康的例子 → For example。' },
  { src: '自編', q: 'First, open the box. ___, take out the toy.', o: ['Next', 'However', 'For example', 'Because'], a: 0, t: 'conn', why: '步驟的下一步 → Next。' },
  { src: '自編', q: 'He studied very hard. ___, he passed the exam.', o: ['As a result', 'However', 'For example', 'First'], a: 0, t: 'conn', why: '用功的結果 → As a result。' },
  { src: '自編', q: '段落「My Favorite Food」中，哪一句離題？___', o: ['My cousin lives in Japan.', 'I love beef noodles.', 'The soup is rich and tasty.', 'I eat it every weekend.'], a: 0, t: 'unity', why: '整段講牛肉麵，表哥住日本和主題無關。' },
  { src: '自編', q: '段落「A Trip to the Zoo」中，哪一句離題？___', o: ['I have a math test tomorrow.', 'We saw pandas and monkeys.', 'The lions were sleeping.', 'We had lunch near the zoo.'], a: 0, t: 'unity', why: '整段講動物園之旅，數學考試和主題無關。' },
  { src: '自編', q: 'Last summer, I ___ to Kenting with my family.', o: ['went', 'go', 'will go', 'am going'], a: 0, t: 'tense', why: 'Last summer → 過去式 went。' },
  { src: '自編', q: 'Yesterday was my birthday. My parents ___ me a new bike.', o: ['gave', 'give', 'will give', 'giving'], a: 0, t: 'tense', why: '寫昨天的事 → 過去式 gave，全段時態要一致。' },
  { src: '自編', q: '看圖寫作的第一步應該做什麼？___', o: ['看懂每一格圖發生什麼事', '直接背一篇範文', '先寫結尾句', '只寫第一格就好'], a: 0, t: 'pic', why: '先看懂每一格的人物、動作，再一格寫一句。' },
  { src: '自編', q: '用 6W 構思時，Why 要回答什麼？___', o: ['原因：為什麼', '地點：在哪裡', '時間：什麼時候', '人物：是誰'], a: 0, t: 'plan', why: 'Why 問原因；Where 問地點、When 問時間、Who 問人物。' }
];
var FILL = [
  { src: '自編', q: 'I was hungry. ___, I made a sandwich.（所以）', a: ['So', 'As a result', 'Therefore'], t: 'conn', why: '前因後果 → So／As a result。' },
  { src: '自編', q: 'I like dogs. ___, I don’t like cats.（然而）', a: ['However'], t: 'conn', why: '前後相反 → However，後面加逗號。' },
  { src: '自編', q: '___, put the eggs in a bowl.（首先）', a: ['First', 'First of all', 'Firstly'], t: 'conn', why: '步驟的第一步 → First。' },
  { src: '自編', q: 'Exercise is good for us. ___, swimming makes us strong.（例如）', a: ['For example', 'For instance'], t: 'conn', why: '舉例 → For example。' },
  { src: '自編', q: 'Last Sunday, we ___ a picnic in the park.（have）', a: ['had'], t: 'tense', why: 'Last Sunday → 過去式 had。' },
  { src: '自編', q: 'Two days ago, my sister ___ a new dress.（buy）', a: ['bought'], t: 'tense', why: 'Two days ago → 過去式 bought。' },
  { src: '自編', q: '___, I think we should save water.（總之）', a: ['In short', 'In conclusion', 'In a word', 'To sum up'], t: 'topic', why: '結尾句下結論 → In short。' },
  { src: '自編', q: 'We waited for a long time. ___, the bus came.（終於）', a: ['Finally', 'At last', 'In the end'], t: 'conn', why: '等了很久終於來了 → Finally／At last。' }
];
var CLOZES = [
  { title: '短文填空：My Day at the Beach', direction: '用括號內的提示填空：中文提示填連接詞，英文提示填動詞的正確形式。先讀完整篇，注意這是過去發生的事。',
    parts: ['Last Saturday, I ', 0, ' to the beach with my family. ', 1, ', we built a big sandcastle. Then, we ', 2, ' in the sea for an hour. ', 3,
      ' it was very hot, we had a great time. In the end, we ', 4, ' some ice cream and went home.'],
    blanks: [
      { v: 'go', a: ['went'], t: 'tense', why: 'Last Saturday → 過去式 went。' },
      { v: '首先', a: ['First', 'First of all'], t: 'conn', why: '第一件事 → First。' },
      { v: 'swim', a: ['swam'], t: 'tense', why: '過去式 swam（不是 swimmed）。' },
      { v: '雖然', a: ['Although', 'Though'], t: 'conn', why: '很熱卻玩得很開心 → Although（後面不能再加 but）。' },
      { v: 'eat', a: ['ate'], t: 'tense', why: '過去式 ate。' }],
    note: '寫經驗文：時態全部用過去式；用 First、Then、In the end 把事情的順序串起來。' },
  { title: '短文填空：Why I Like My Bike', direction: '填入適當的連接詞（看括號裡的中文提示）。',
    parts: ['I like riding my bike for two reasons. ', 0, ', it is good exercise. ', 1, ', it saves money ', 2, ' I don’t need to take the bus. ', 3, ', riding my bike is fun and useful.'],
    blanks: [
      { v: '第一', a: ['First', 'Firstly', 'First of all'], t: 'conn', why: '第一個理由 → First。' },
      { v: '第二', a: ['Second', 'Secondly', 'Also', 'In addition'], t: 'conn', why: '第二個理由 → Second。' },
      { v: '因為', a: ['because'], t: 'conn', why: '說明省錢的原因 → because。' },
      { v: '總之', a: ['In short', 'In conclusion', 'To sum up', 'In a word'], t: 'topic', why: '結尾句做總結 → In short。' }],
    note: '理由型段落：主題句說「有兩個理由」，再用 First、Second 各講一個，最後用 In short 收尾。' }
];

/* ===== 6. 講師場景 ===== */
var PANELS = {
  map: { title: '短文寫作三步驟', cols: [
    { h: '① 構思', c: 'secondary', rows: [['🧠', '畫 6W 導圖', ''], ['✍️', '每個問題寫答案', '']] },
    { h: '② 搭骨架', c: 'warning', rows: [['🍞', '主題句', ''], ['🥬', '支持句 ＋ 連接詞', ''], ['🍞', '結尾句', '']] },
    { h: '③ 寫完檢查', c: 'purple', rows: [['⏱️', '時態一致', ''], ['🎯', '沒有離題', ''], ['🔠', '大寫和標點', '']] }] },
  unity: { title: '段落一致：每一句都要跟主題有關', cols: [
    { h: '主題：My Weekend', c: 'secondary', rows: [['🧹', 'On Saturday, I cleaned my room.', 'ok'], ['🥾', 'On Sunday, I went hiking.', 'ok'], ['➗', 'My brother likes math.', 'ng', '離題，刪掉']] },
    { h: '時態一致', c: 'warning', rows: [['✅', 'Last Sunday, I went to the zoo.', 'ok'], ['❌', 'Last Sunday, I go to the zoo.', 'ng', '要用過去式']] }] },
  check: { title: '寫完檢查表', cols: [
    { h: '內容', c: 'secondary', rows: [['🎯', '有主題句、結尾句', ''], ['🧩', '每一句都和主題有關', '']] },
    { h: '文法', c: 'warning', rows: [['⏱️', '時態一致', ''], ['🔢', '單複數、主詞動詞一致', '']] },
    { h: '格式', c: 'purple', rows: [['🔠', '句首大寫、I 大寫', ''], ['⏺️', '句尾有標點', '']] }] },
  sum: { title: '總整理：短文寫作', cols: [
    { h: '構思', c: 'secondary', rows: [['🧠', 'Who／What／When／Where／Why／How', '']] },
    { h: '骨架', c: 'warning', rows: [['🍔', '主題句 → 支持句 → 結尾句', '']] },
    { h: '連接詞', c: 'teal', rows: [['🔗', 'First、Then、However、For example', '']] },
    { h: '檢查', c: 'purple', rows: [['✅', '時態、離題、大寫標點', '']] }] }
};
function idx(L, id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return 0; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var t = now - startAt, st;
  if (s.type === 'plan') {
    var P = PLANS[idx(PLANS, s.k)], s0 = s.from || 0;
    st = t < 700 ? s0 : clamp(s0 + Math.floor((t - 700) / 2000) + 1, s0, 4);
    drawPlanMap(ctx, w, h, P, st, st === s0 ? 1 : easeOut(clamp((t - 700 - (st - s0 - 1) * 2000) / 800, 0, 1)));
  }
  else if (s.type === 'burger') { var d = BURGERS[idx(BURGERS, s.k)], n = bgSteps(d); st = clamp(Math.floor((t - 800) / 1700) + 1, 0, n); drawBurger(ctx, w, h, d, st, startAt + 800 + (st - 1) * 1700, now); }
  else if (s.type === 'pic') { st = clamp(Math.floor((t - 900) / 1800) + 1, 0, 5); drawPic(ctx, w, h, PICS[idx(PICS, s.k)], st, startAt + 900 + (st - 1) * 1800, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 7. 分頁：導圖構思 ＋ 換你寫 ===== */
var pl = stepper(function () { return 4; }, function (s) { return s === 0 ? 1000 : 2300; });
pl.render = function () {
  buildChips('plSel', PLANS.map(function (d, i) { return { k: i, label: esc(d.topic) }; }), pl.i, function (i) { pl.pick(i); wsRender(); });
  var P = PLANS[pl.i];
  $('plNote').innerHTML = P.br.map(function (b, i) { return sayBtn(enKey(b.s)) + '<b style="color:' + C[PLAN_COLS[i]] + '">' + b.w + '</b> ' + esc(b.q) + ' <span class="en">' + esc(b.a) + '</span> → <span class="en">' + esc(b.s) + '</span>'; }).join('<br>') +
    '<br>' + sayBtn(enKey(P.para)) + '<b>📝 範文：</b><span class="en">' + esc(P.para) + '</span>';
  $('plStepBtn').disabled = pl.step >= 4;
};
var WS = { built: '' };
function wsRender() {
  var P = PLANS[pl.i];
  $('wsTopic').textContent = P.topic + '（' + P.zh.replace('題目：', '') + '）';
  $('wsGrid').innerHTML = P.br.map(function (b, i) {
    return '<label style="color:' + C[PLAN_COLS[i]] + '">' + b.w + ' ' + esc(b.q) + '</label><input id="wsIn' + i + '" autocomplete="off" spellcheck="false" placeholder="' + esc(P.st[i]) + '">';
  }).join('');
  $('wsOut').innerHTML = '<span style="color:var(--text-muted)">寫好上面的句子後，按「組成段落」。</span>';
  $('wsChk').innerHTML = '';
  WS.built = '';
}
var CONN_RE = /\b(because|and|but|so|when|also|first|then|next|finally|however|after|before|although|if|in the end|for example)\b/i;
function wsCheck(raw) {
  var s = raw.filter(function (x) { return x.trim(); });
  return [
    ['寫了 5 句以上（目前 ' + s.length + ' 句）', s.length >= 5],
    ['每一句開頭都大寫', s.length > 0 && s.every(function (x) { return /^[A-Z“"]/.test(x.trim()); })],
    ['每一句結尾都有標點（. ! ?）', s.length > 0 && s.every(function (x) { return /[.!?”"]$/.test(x.trim()); })],
    ['每一句至少 4 個字', s.length > 0 && s.every(function (x) { return x.trim().split(/\s+/).length >= 4; })],
    ['用了連接詞（because、and、but、so、when、first、then…）', s.some(function (x) { return CONN_RE.test(x); })]
  ];
}
function wsBuild() {
  var P = PLANS[pl.i], raw = P.br.map(function (b, i) { return $('wsIn' + i).value; });
  var sents = raw.filter(function (x) { return x.trim(); }).map(function (x) { x = x.trim().replace(/\s+/g, ' '); x = x.charAt(0).toUpperCase() + x.slice(1); return /[.!?”"]$/.test(x) ? x : x + '.'; });
  WS.built = sents.join(' ');
  $('wsOut').innerHTML = sents.length ? '<b>📝 我的段落：</b><br><span class="en">' + esc(WS.built) + '</span>' : '<span class="ng">✏️ 先在上面寫幾句英文！</span>';
  $('wsChk').innerHTML = wsCheck(raw).map(function (c) { return (c[1] ? '✅ ' : '⬜ ') + esc(c[0]); }).join('<br>') +
    '<br>💡 自己再檢查：時態有沒有一致（寫經驗用過去式）、每一句都和題目有關。<br><button class="btn ghost" onclick="W03.wsModel()">👀 對照範文</button>';
}
function wsModel() {
  var P = PLANS[pl.i];
  $('wsChk').innerHTML += '<div class="rule-note">' + sayBtn(enKey(P.para)) + '<b>範文：</b><span class="en">' + esc(P.para) + '</span></div>';
}

/* ===== 8. 分頁：段落骨架 ===== */
var bg = stepper(function (i) { return bgSteps(BURGERS[i]); }, function (s) { return s === 0 ? 900 : 1800; });
bg.render = function () {
  buildChips('bgSel', BURGERS.map(function (d, i) { return { k: i, label: esc(d.lab) }; }), bg.i, function (i) { bg.pick(i); });
  var d = BURGERS[bg.i];
  $('bgNote').innerHTML = bgLayers(d).map(function (ly) { return sayBtn(enKey(ly.s)) + ly.f[0] + ' <b style="color:' + ly.f[1] + '">' + ly.f[2] + '</b>　<span class="en">' + esc(ly.s) + '</span>' + (ly.conn ? '　<span class="badge" style="--c:' + C.primary + '">' + esc(ly.conn) + '</span>' : ''); }).join('<br>') +
    '<br>' + sayBtn(enKey(bgPara(d))) + '<b>整段念一次</b>';
  $('bgStepBtn').disabled = bg.step >= bgSteps(d);
};
var bq = makeQuiz({
  p: 'wbq', items: BQ, n: 10, type: 'bone', pool: 'bone', name: '段落骨架', title: '🍔 挑戰：連接詞、主題句、離題句、時態（每輪 10 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.o[0]); },
  qHtml: function (d) { return /___/.test(d.q) ? blankHtml(d.q) : esc(d.q); }, qText: function (d) { return d.q; },
  t: function (d) { return d.t; }, cat: function (d) { return 'bq:' + d.t; }, why: function (d) { return d.why; }, full: function (d) { return /___/.test(d.q) ? d.q.replace('___', d.o[0]) : d.o[0]; }
});

/* ===== 9. 分頁：看圖寫作 ===== */
var pc = stepper(function () { return 5; }, function (s) { return s === 0 ? 1400 : 2200; });
pc.render = function () {
  buildChips('pcSel', PICS.map(function (d, i) { return { k: i, label: esc(d.lab) }; }), pc.i, function (i) { pc.pick(i); });
  var S = PICS[pc.i];
  $('pcNote').innerHTML = S.panels.map(function (p, i) { return sayBtn(enKey(p.s)) + '<b style="color:' + C[PLAN_COLS[i]] + '">第 ' + (i + 1) + ' 格</b> ' + p.e.join('') + '　<span class="en">' + esc(p.s) + '</span>'; }).join('<br>') +
    '<br>' + sayBtn(enKey(S.para)) + '<b>📝 串成段落：</b><span class="en">' + esc(S.para) + '</span><br>🔗 用到的連接詞：<b class="en">' + esc(S.conns.join('、')) + '</b>';
  $('pcStepBtn').disabled = pc.step >= 5;
};
var pq = makeQuiz({
  p: 'wpq', items: PQ, n: 10, type: 'pic', pool: 'pic', name: '看圖選句子', title: '🖼️ 挑戰：哪一句最符合這張圖？（每輪 10 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.o[0]); },
  qHtml: function (d) { return '<div style="font-size:54px;line-height:1.3;letter-spacing:8px">' + d.e.join('') + '</div><div style="color:' + C.muted + ';font-size:17px">哪一句英文最符合這張圖？</div>'; },
  qText: function (d) { return d.e.join('') + '（看圖選句子）'; }, t: function () { return 'pic'; }, cat: function () { return 'pq:pic'; },
  why: function (d) { return '圖裡是 ' + d.e.join('') + '：' + d.o[0]; }, full: function (d) { return d.o[0]; }
});

/* ===== 10. 章節介面 ===== */
function allEn() {
  var out = [];
  PLANS.forEach(function (P) { P.br.forEach(function (b) { out.push(b.s); }); out.push(P.para); });
  BURGERS.forEach(function (d) { bgLayers(d).forEach(function (ly) { out.push(ly.s); }); out.push(bgPara(d)); });
  PICS.forEach(function (S) { S.panels.forEach(function (p) { out.push(p.s); }); out.push(S.para); });
  BQ.forEach(function (d) { out.push(/___/.test(d.q) ? d.q.replace('___', d.o[0]) : d.o[0]); });
  PQ.forEach(function (d) { out.push(d.o[0]); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
var P0 = PLANS[0];
CH.w03 = {
  tabs: [{ id: 'plan', label: '🌱 導圖構思' }, { id: 'bone', label: '🍔 段落骨架' }, { id: 'pic', label: '🖼️ 看圖寫作' }],
  mindmap: {
    title: '短文寫作（題目：My Best Friend）',
    root: { t: '題目：My Best Friend　用 6W 想內容 → 長成句子 → 組成段落', kids: P0.br.map(function (b, i) {
      return { t: b.w + ' ' + b.q, c: PLAN_COLS[i], kids: [{ t: b.a, kids: [{ t: b.s, en: b.s }] }] };
    }).concat([
      { t: '🍔 段落骨架', c: 'primary', kids: [
        { t: '主題句：說出整段要講什麼', en: 'My best friend is Amy, my classmate.' },
        { t: '支持句：用 Also、when 串起細節', en: 'Also, she always helps me with math when I have problems.' },
        { t: '結尾句：說出感覺、做總結', en: 'I feel lucky to have her as my friend.' }] },
      { t: '🔗 常用連接詞', c: 'teal', kids: [{ t: '順序：First、Then、Finally' }, { t: '補充：Also、In addition' }, { t: '轉折：However' }, { t: '舉例：For example' }, { t: '結論：In short、That is why' }] },
      { t: '⚠️ 寫完檢查', kids: [{ t: '時態一致：寫經驗用過去式' }, { t: '每一句都和題目有關' }, { t: '句首大寫、句尾標點' }] }
    ]) }
  },
  topicTitle: '各寫作技巧正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: CLOZES, mcName: '寫作選擇題', fillName: '連接詞與時態填空', fillTitle: '填空：看括號裡的提示，填入連接詞或動詞的正確形式', fillHolder: '輸入答案', loose: true },
  stat2: {
    title: '🧾 兩種挑戰的正確率',
    groups: [
      { label: '🔗 連接詞', cats: ['bq:conn'], color: function () { return C.teal; } },
      { label: '🎯 主題句與結尾句', cats: ['bq:topic'], color: function () { return C.secondary; } },
      { label: '🧩 段落一致', cats: ['bq:unity'], color: function () { return C.warning; } },
      { label: '⏱️ 時態一致', cats: ['bq:tense'], color: function () { return C.purple; } },
      { label: '🖼️ 看圖選句子', cats: ['pq:pic'], color: function () { return C.pink; } }
    ]
  },
  recTypes: { bone: { label: '🍔 段落骨架', c: '--warning' }, pic: { label: '🖼️ 看圖寫作', c: '--pink' } },
  pools: [{ id: 'bone', label: '骨架錯題', cls: 'blue' }, { id: 'pic', label: '看圖錯題', cls: 'purple' }],
  prLabel: '✍️ 寫作練習',
  prGo: '✍️ 去「寫作練習」做題目',
  demoTitle: '🧭 寫作示範：主題句、離題句、連接詞、看圖',
  demoHint: '💡 寫一段短文：① 用 6W 導圖想內容；② 主題句先說整段要講什麼；③ 支持句用連接詞串起來，每句都要和主題有關；④ 結尾句做總結；⑤ 檢查時態、大寫和標點。',
  prTips: '<b class="ttl">📌 段考短文寫作的評分重點</b>' +
    '<div>① <span class="hl">內容</span>：有主題句、支持句、結尾句，每一句都和題目有關。</div>' +
    '<div>② <span class="hlt">組織</span>：用 First、Then、However、For example 這些連接詞把句子串起來。</div>' +
    '<div>③ <span class="hlg">文法與格式</span>：時態一致、單複數正確、句首大寫、句尾有標點。</div>' +
    '<div style="color:var(--text-muted)">※ 會考英語沒有寫作題，這一章的題目都是自編練習，給段考與高中銜接用。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () { var c = { plan: 'secondary', topic: 'warning', conn: 'teal', unity: 'purple', tense: 'pink', pic: 'primary' }; Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; }); },
  mount: function () { pl.render(); wsRender(); bg.render(); bq.start(); pc.render(); pq.start(); },
  onTab: function (id, now) { if (id === 'plan') pl.reset(now); if (id === 'bone') bg.reset(now); if (id === 'pic') pc.reset(now); },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'plan') { pl.tick(now); c = fitCanvas('cvPlan'); if (c) drawPlanMap(c.ctx, c.w, c.h, PLANS[pl.i], pl.step, easeOut(clamp((now - pl.stepAt) / 800, 0, 1))); }
    else if (tab === 'bone') { bg.tick(now); c = fitCanvas('cvBone'); if (c) drawBurger(c.ctx, c.w, c.h, BURGERS[bg.i], bg.step, bg.stepAt, now); }
    else if (tab === 'pic') { pc.tick(now); c = fitCanvas('cvPic'); if (c) drawPic(c.ctx, c.w, c.h, PICS[pc.i], pc.step, pc.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'pic') { goTab('pic'); pq.start(items); scrollToId('wpqCard'); }
    else { goTab('bone'); bq.start(items); scrollToId('wbqCard'); }
  }
};
return {
  plPick: pl.pick, plStep: pl.next, plReplay: pl.replay, bgPick: bg.pick, bgStep: bg.next, bgReplay: bg.replay, pcPick: pc.pick, pcStep: pc.next, pcReplay: pc.replay,
  wsBuild: wsBuild, wsModel: wsModel,
  _: { PLANS: PLANS, BURGERS: BURGERS, PICS: PICS, BQ: BQ, PQ: PQ, MC: MC, FILL: FILL, CLOZES: CLOZES, PANELS: PANELS, pl: pl, bg: bg, pc: pc, bq: bq, pq: pq,
    idx: idx, bgSteps: bgSteps, bgLayers: bgLayers, picMarks: picMarks, wsCheck: wsCheck, drawBurger: drawBurger, drawPic: drawPic, allEn: allEn }
};
})();
