/* ===== T4 閱讀理解：推論、指代與字義猜測 ===== */
var T04 = (function () {

/* 共用：三個分頁都是「選題目 → 逐步播放」 */
function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}
function fillSel(id, list, cur) {
  var el = $(id);
  if (!el.options.length) el.innerHTML = list.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + d.label) + '</option>'; }).join('');
  el.value = String(cur);
}
function markHtml(text, s, e, col) { return esc(text.slice(0, s)) + '<b style="color:' + col + '">' + esc(text.slice(s, e)) + '</b>' + esc(text.slice(e)); }
function rng(text, sub) { var i = text.indexOf(sub); return i < 0 ? null : { s: i, e: i + sub.length }; }
function lastWord(text, w) {
  var re = new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g'), m, at = -1;
  while ((m = re.exec(text))) at = m.index;
  return at < 0 ? null : { s: at, e: at + w.length };
}
function fitBox(ctx, text, maxW, f, maxH) {
  for (var n = 0; n < 14; n++) { if (richHeight(ctx, text, maxW, f) <= maxH) break; f *= 0.92; }
  return f;
}

/* ===== 1. 猜字義：w 是要猜的字，clue 是上下文裡的線索，ct 是線索類型 ===== */
var CT = {
  def: { lab: '後面有解釋', c: 'teal', ic: '📘', how: '冒號、破折號或下一句，常常就在解釋這個字' },
  example: { lab: '舉例說明', c: 'warning', ic: '📋', how: '後面舉了幾個例子，把例子歸納起來就是意思' },
  contrast: { lab: '前後相反', c: 'purple', ic: '↔️', how: '看到 but、however，意思和另一邊相反' },
  result: { lab: '看結果反推', c: 'secondary', ic: '➡️', how: '看它造成什麼結果，倒回去推意思' }
};
var CT_KEYS = ['def', 'example', 'contrast', 'result'];
var WD = [
  { src: '107 年會考', w: 'at your disposal', ct: 'def', zh: '任你使用', ctx: 'Everything in the apartment is at your disposal. The living room, the kitchen, the study, and, of course, the bedrooms are all for your own use.',
    clue: ['are all for your own use'], q: 'What does it mean to say that something is at your disposal?',
    o: ['You are free to use it.', 'You can find it everywhere.', 'You know everything about it.', 'You can buy it at a lower price.'], a: 0, why: '下一句說客廳、廚房、臥室「全都給你自己用」→ 你可以自由使用。' },
  { src: '113 年會考', w: 'advocate', ct: 'def', zh: '提倡者、支持者', ctx: 'From his book, I can see Smith is an advocate of bringing extinct animals back. He says we have lost many animals because we made their living spaces too dirty. He also thinks we must do everything we can to bring them back.',
    clue: ['do everything we can to bring them back'], q: 'What does it mean when someone is an advocate of something?',
    o: ['They talk a lot but do little about it.', 'They believe it is good and should be done.', 'They have had some bad experiences with it.', 'They are one of the first people who have done it.'], a: 1, why: '後面說他認為「要盡一切努力讓牠們回來」→ 他相信這件事是好的、應該做。' },
  { src: '112 年會考', w: 'empathy', ct: 'def', zh: '同理心', ctx: 'Colvin showed great empathy in her stories. She wrote about real people and their real lives. Her writing made you feel so strongly about these people’s stories, just like they were your own.',
    clue: ['made you feel so strongly', 'just like they were your own'], q: 'What does it mean when someone has empathy?',
    o: ['They are good at taking war photos.', 'They like to read other people’s life stories.', 'They are able to understand how other people feel.', 'They are good at helping people change their own lives.'], a: 2, why: '後面說她的文字讓你感同身受，「就像那是你自己的故事」→ 能理解別人的感受。' },
  { src: '110 年會考', w: 'hailed', ct: 'def', zh: '歡迎、贊同', ctx: 'In 1939, the government made Teachers’ Day a national holiday. However, it was on August 27, the day when Confucius’s birthday was celebrated. Not everyone hailed this decision: Teachers’ Day was never about Confucius, and Confucius couldn’t speak for all the teachers either.',
    clue: ['never about Confucius', 'couldn’t speak for all the teachers'], q: 'What does “not everyone hailed this decision” mean in the reading?',
    o: ['Not everyone cared about the decision.', 'Not everyone welcomed the decision.', 'Not everyone heard about the decision.', 'Not everyone remembered the decision.'], a: 1, why: '冒號後面是反對的理由：教師節本來就和孔子無關 → 不是每個人都贊成。' },
  { src: '111 年會考', w: 'A to Z', ct: 'def', zh: '從頭到尾、全部', ctx: 'Just last week I went there and found the A to Z of making chocolate cake—from choosing good chocolate to baking the cake to making sugar flowers on top.',
    clue: ['from choosing good chocolate', 'to baking the cake', 'to making sugar flowers on top'], q: 'What does it mean when you learn something from A to Z?',
    o: ['You can learn it at any time.', 'You learn it in a baking class.', 'You learn everything about it.', 'You spend all your life learning it.'], a: 2, why: '破折號後面說明：從挑巧克力、烤蛋糕，到做蛋糕上的糖花 → 每個步驟全學到。' },
  { src: '114 年會考', w: 'making sacrifices', ct: 'example', zh: '犧牲、放棄', ctx: 'However, for Libby, working at a family business also means making sacrifices. “I’d love to sleep until noon or go to summer camp like other kids. My friends stopped inviting me on trips because I’m always busy in the summer.”',
    clue: ['sleep until noon', 'go to summer camp', 'stopped inviting me on trips'], q: 'What does making sacrifices mean?',
    o: ['Learning to make money and use it wisely.', 'Getting to know different sides of your family.', 'Making excuses for failing to do something difficult.', 'Giving up something important to do something else.'], a: 3, why: '例子：想睡到中午、想去夏令營、朋友不再約她 → 為了工作放棄了這些。' },
  { src: '115 年會考', w: 'prevalence', ct: 'example', zh: '普遍、盛行', ctx: 'The reason for their worry is the prevalence of English in Iceland. “I use English when I talk to my housework robot, use my phone, and watch movies,” said Helgi Atlason, an engineer.',
    clue: ['talk to my housework robot', 'use my phone', 'watch movies'], q: 'What does the prevalence of English mean?',
    o: ['That English is very common.', 'That English is not welcomed.', 'That English is easy and simple.', 'That English is not a national language.'], a: 0, why: '例子：跟機器人說話、用手機、看電影都用英文 → 英文到處都是，很普遍。' },
  { src: '108 年會考', w: 'otherwise', ct: 'contrast', zh: '不同的看法', ctx: 'For many people, having a cup of coffee right out of bed is the best way to start a day. But a report from Asap Science says otherwise. It says the worst time for coffee is soon after we get up.',
    clue: ['the best way to start a day', 'But', 'the worst time for coffee'], q: 'What does it mean when someone thinks otherwise about something?',
    o: ['They are serious about it.', 'They have no idea about it.', 'They think differently about it.', 'They do not think it is a problem.'], a: 2, why: '很多人說起床喝咖啡最好，But 報告說那是最糟的時間 → 想法不同。' },
  { src: '113 年會考', w: 'beg to differ', ct: 'contrast', zh: '不同意', ctx: 'So many of them go to Austria that some people in the country think they have become a problem. But Rohla and Kreytenberg would beg to differ: The refugees don’t have to be a problem.',
    clue: ['think they have become a problem', 'But', 'don’t have to be a problem'], q: 'What does it mean when people beg to differ?',
    o: ['They do not agree.', 'They look different.', 'They cannot speak for others.', 'They do not notice something.'], a: 0, why: '有人說難民是問題，But 他們說「不一定是問題」→ 不同意。' },
  { src: '109 年會考', w: 'slack', ct: 'result', zh: '生意清淡', ctx: 'At first, business was slack. People thought they were just another Chinese food truck. Few people would stop by and try their food. “I couldn’t even give away free food,” said Thomas.',
    clue: ['Few people would stop by', 'couldn’t even give away free food'], q: 'What does it mean when business is slack?',
    o: ['It is bad.', 'It is for sale.', 'It is growing.', 'It is open every day.'], a: 0, why: '結果：很少人停下來買，連免費的都送不出去 → 生意很差。' },
  { src: '109 年會考', w: 'uninhabitable', ct: 'result', zh: '不能住人的', ctx: 'However, their home will become uninhabitable because the island could be covered by the Chukchi Sea by 2025. These Inuit people will have to leave their home.',
    clue: ['covered by the Chukchi Sea', 'have to leave their home'], q: 'What does it mean when we say a place is uninhabitable?',
    o: ['It is not big.', 'It is not popular.', 'It cannot be bought.', 'It cannot be lived in.'], a: 3, why: '島會被海淹沒，居民「必須離開家園」→ 不能再住人。' },
  { src: '104 年會考', w: 'lousy', ct: 'result', zh: '很差、不擅長', ctx: 'My mother was lousy at cooking. To her, cooking was more like an exciting experiment. “No experiments, no experiences.” is what she would say when her experiment did not turn out good, and I heard that a lot.',
    clue: ['did not turn out good', 'I heard that a lot'], q: 'What does it mean when someone is lousy at something?',
    o: ['They are famous for it.', 'They cannot do it well.', 'They think it is important.', 'They are not interested in it.'], a: 1, why: '結果：她的「實驗」常常失敗，而且作者常聽到 → 媽媽很不會煮。' },
  { src: '106 年會考', w: 'horrendous', ct: 'result', zh: '可怕的', ctx: 'I had a horrendous experience last Saturday. … I saw a rope, a knife, and a baseball bat. … He was the crazy killer! I was so afraid that I could not move at all.',
    clue: ['He was the crazy killer!', 'so afraid that I could not move at all'], q: 'How do people feel when they experience something horrendous?',
    o: ['Angry.', 'Sad.', 'Scared.', 'Tired.'], a: 2, why: '遇到瘋狂殺人犯，「怕到完全動不了」→ 可怕的經歷讓人害怕。' }
];
WD.forEach(function (d) { d.label = d.w; });
var WD_ST = ['遇到不會的字，先別慌', '① 往前後找線索', '② 線索告訴我們什麼？', '③ 猜出意思，再選答案'];
function drawWord(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 700, 0, 1), T = CT[d.ct], col = C[T.c];
  fitFont(ctx, WD_ST[step], 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(WD_ST[step], w / 2, h * 0.065);
  var bw = w * 0.9, bx = (w - bw) / 2, pad = 14, f = fitBox(ctx, d.ctx, bw - pad * 2, 21 * k + 6, h * 0.42), th = richHeight(ctx, d.ctx, bw - pad * 2, f), by = h * 0.13;
  var m = [], r = rng(d.ctx, d.w);
  if (r) m.push({ s: r.s, e: r.e, c: C.primary, blank: true });
  if (step >= 1) d.clue.forEach(function (c) { var q = rng(d.ctx, c); if (q) m.push({ s: q.s, e: q.e, c: col }); });
  rr(ctx, bx, by, bw, th + pad * 2, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
  drawRich(ctx, d.ctx, bx + pad, by + pad, bw - pad * 2, f, m);
  var y = by + th + pad * 2 + h * 0.07;
  if (step === 0) {
    ctx.save(); ctx.globalAlpha = a; fitFont(ctx, '「' + d.w + '」是什麼意思？別急著查字典，答案藏在上下文裡。', 17 * k + 4, w * 0.92, false);
    ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText('「' + d.w + '」是什麼意思？別急著查字典，答案藏在上下文裡。', w / 2, y); ctx.restore();
    return;
  }
  ctx.save(); ctx.globalAlpha = step === 1 ? a : 1;
  pill(ctx, T.ic + ' 線索：' + T.lab, w / 2, y, col, 20 * k + 4, 10, w - 8);
  fitFont(ctx, T.how, 16 * k + 4, w * 0.92, false); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(T.how, w / 2, y + h * 0.085);
  ctx.restore();
  if (step >= 2) {
    ctx.save(); ctx.globalAlpha = step === 2 ? a : 1;
    fitFont(ctx, d.why, 16 * k + 4, w * 0.94, false); ctx.fillStyle = C.secondary; ctx.textAlign = 'center'; ctx.fillText(d.why, w / 2, y + h * 0.16);
    ctx.restore();
  }
  if (step >= 3) {
    ctx.save(); ctx.globalAlpha = a;
    var py = Math.min(y + h * 0.27, h * 0.9);
    pill(ctx, '✓ ' + d.w + '＝' + d.zh + '　→　' + d.o[d.a], w / 2, py, C.success, 18 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 2. 指代：pro 是代名詞（取文章裡最後一次出現），cand 是前面可能的名詞，ante 是答案在 cand 的位置 ===== */
var RK = { thing: { lab: '指前面的「人或東西」', c: 'secondary' }, idea: { lab: '指前面的「一件事、一個想法」', c: 'teal' } };
var RF = [
  { src: '104 年會考', pro: 'them', kind: 'thing', text: 'Bill: My parents have kept lots of pets since I was little. We’ve experienced many things together, good and bad, happy and sad. Those stories have always stayed in my mind. One day, I will share them with people by drawing and writing books.',
    cand: ['My parents', 'lots of pets', 'Those stories'], ante: [2], q: 'What does them mean?', o: ['Pets.', 'Books.', 'Stories.', 'Parents.'], a: 2,
    back: 'I will share those stories with people.', why: '代回去：分享「那些故事」通順；分享爸媽、分享寵物都說不通。' },
  { src: '108 年會考', pro: 'It', kind: 'thing', text: 'Mike: OH, NO! I didn’t pick up my soccer team’s sport shirts from the shop! And we’re having this big game tomorrow! Sarah: Too late. They’ve tried. It’s not open on the weekend.',
    cand: ['my soccer team’s sport shirts', 'the shop', 'this big game'], ante: [1], q: 'What does It mean in the dialogue?', o: ['The shop.', 'The fan club.', 'The soccer game.', 'The soccer season.'], a: 0,
    back: 'The shop’s not open on the weekend.', why: '週末「不開門」的只能是店；球衣、比賽都不會 open。' },
  { src: '113 年會考', pro: 'it', kind: 'thing', text: 'Then he asked Chang if he had a big knife. “I’m thinking about killing the horse I rode here so we’ll have something for lunch,” the friend said. “But how are you going to go home without it?”',
    cand: ['a big knife', 'the horse I rode here', 'something for lunch'], ante: [1], q: 'What is it in the second story?', o: ['A big knife.', 'The horse.', 'Lunch.', 'One of Chang’s ducks or chickens.'], a: 1,
    back: 'How are you going to go home without the horse?', why: '沒有了它就「回不了家」→ 是朋友騎來的那匹馬。' },
  { src: '106 年會考', pro: 'it', kind: 'idea', text: 'Ruth: Well, you know this Friday I’m leaving for my vacation in London, and … I was thinking if Charlie could stay with you next week. Nate: You know I hate that stupid dog! Ruth: Please! You’re my last hope. Nate: I need to think about it.',
    cand: ['my vacation in London', 'Charlie could stay with you next week', 'that stupid dog'], ante: [1], q: 'What does it mean in the dialogue?', o: ['Taking care of Charlie.', 'Having dinner with Jessica.', 'Going to the football game.', 'Going to London for vacation.'], a: 0,
    back: 'I need to think about taking care of Charlie.', why: 'Nate 要考慮的是 Ruth 拜託的事：下星期幫她照顧狗 Charlie。' },
  { src: '106 年會考', pro: 'this problem', kind: 'idea', text: 'Doctors in our country often have to work 34 hours or longer without sleep. Most of them work 104 hours a week, and some even 150. … So, how safe would you feel when you are under the care of a tired doctor? Sadly this problem has been around for a long time.',
    cand: ['Doctors in our country', 'work 34 hours or longer without sleep', 'a tired doctor'], ante: [1], q: 'What does this problem mean in the reading?', o: ['Doctors’ long working hours.', 'Doctors’ problems with nurses.', 'Doctors do not see enough people a day.', 'Doctors are not paid enough for their work.'], a: 0,
    back: 'Doctors’ long working hours have been around for a long time.', why: '整段都在說醫生工時太長、沒睡覺 → this problem 指的是這件事，不是醫生本人。' },
  { src: '109 年會考', pro: 'that', kind: 'idea', text: 'Well, they hope one day there will be a block with Taiwanese food in the city, just like there is a Chinatown, a Korea Town, and a Little Italy. And their bian-dang food truck might just help to make that happen.',
    cand: ['a block with Taiwanese food in the city', 'a Chinatown', 'their bian-dang food truck'], ante: [0], q: 'What does that mean in the news story?', o: ['A Taiwanese restaurant.', 'A second Taiwanese food truck.', 'A city block that sells Taiwanese food.', 'A business that is popular across the country.'], a: 2,
    back: 'Their food truck might help to make a Taiwanese food block happen.', why: 'that 指他們的希望：城裡出現一整條台灣美食街。' },
  { src: '110 年會考', pro: 'do that', kind: 'idea', text: 'Is she Pierre’s piano teacher? Or his mother? Well, if you’re a Matisse fan, you’ll know this is in fact another painting by him, Woman on a High Stool. Interesting, right? Matisse likes to do that a lot.',
    cand: ['Pierre’s piano teacher', 'his mother', 'another painting by him'], ante: [2], q: 'What does do that mean in the reading?', o: ['Put his family in his paintings.', 'Paint to remember the good old days.', 'Use a lot of fun colors in his art works.', 'Put his earlier art work in a new painting.'], a: 3,
    back: 'Matisse likes to put his other paintings in a new painting.', why: '畫裡的女士其實是他的另一幅畫 → 他喜歡把自己以前的作品畫進新畫裡。' },
  { src: '108 年會考', pro: 'this trick', kind: 'idea', text: 'This year, a ten-year study showed that this small bird has eggs of different sizes in different kinds of weather. When the weather is hot and dry, … the mother bird will make larger eggs to help her babies grow stronger inside. However, not all mother birds are able to do this trick.',
    cand: ['eggs of different sizes in different kinds of weather', 'make larger eggs', 'grow stronger inside'], ante: [0], q: 'What does this trick mean in the reading?', o: ['Having eggs of different sizes.', 'Growing stronger inside the egg.', 'Saving food for weaker baby birds.', 'Helping baby birds break out of the eggs.'], a: 0,
    back: 'Not all mother birds are able to have eggs of different sizes.', why: '這個「技巧」是依天氣下大小不同的蛋；只說「下大蛋」範圍太小。' },
  { src: '107 年會考', pro: 'things like that', kind: 'idea', text: 'Eric: But how will they know who to give? Anyone can ask for it, even if they’re not poor. … Eric: Perhaps. But will poor people go and ask for a free coffee? Won’t they worry about losing face? Josh: Why do you always say things like that?',
    cand: ['Anyone can ask for it, even if they’re not poor', 'a free coffee', 'worry about losing face'], ante: [0, 2], q: 'What does things like that mean?', o: ['Problems about the free coffee plan.', 'Trouble for people who go to Flora Café.', 'Ways to make the free coffee plan successful.', 'Good things free coffee will bring to Flora Café.'], a: 0,
    back: 'Why do you always talk about problems with the plan?', why: 'Eric 一直在挑這個計畫的毛病：誰都能拿、窮人怕丟臉 → 指計畫的問題。' },
  { src: '105 年會考', pro: 'this one', kind: 'idea', text: 'Ellie: I wouldn’t say a dead fish is really her idea of a nice dinner, and this restaurant sells seafood… Alec: Now you’re wrong about this one. She loved my mom’s fish balls.',
    cand: ['a dead fish is really her idea of a nice dinner', 'this restaurant sells seafood'], ante: [0], q: 'What does this one mean in the dialogue?', o: ['What food Wavelength sells.', 'Why Olivia does not like seafood.', 'What Alec thinks about Wavelength.', 'What food Olivia does not like to eat.'], a: 3,
    back: 'You’re wrong about what food Olivia does not like.', why: 'Ellie 說 Olivia 不愛吃魚；Alec 回「這點你錯了，她很愛魚丸」→ 指 Olivia 不喜歡吃什麼。' }
];
RF.forEach(function (d) { d.label = d.pro; });
var RF_ST = ['這個字指的是什麼？', '① 往前找可能的答案', '② 代回去讀，意思通的就是它', '③ 選項常換個說法'];
function proRange(d) { return lastWord(d.text, d.pro); }
function tokAt(L, s, e) { var r = L.filter(function (t) { return t.s < e && t.e > s; }); return r.length ? r : null; }
function drawRef(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 700, 0, 1);
  fitFont(ctx, RF_ST[step], 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(RF_ST[step], w / 2, h * 0.065);
  var bw = w * 0.9, bx = (w - bw) / 2, pad = 14, f = fitBox(ctx, d.text, bw - pad * 2, 21 * k + 6, h * 0.46) * 0.96, lh = f * 1.5, th = richHeight(ctx, d.text, bw - pad * 2, f), by = h * 0.17;
  var P = proRange(d), m = [{ s: P.s, e: P.e, c: C.purple, blank: true }];
  if (step >= 1) d.cand.forEach(function (c, i) {
    var q = rng(d.text, c); if (!q) return;
    var isA = d.ante.indexOf(i) >= 0;
    if (step === 1 || isA) m.push({ s: q.s, e: q.e, c: step >= 2 && isA ? C.success : C.secondary });
  });
  rr(ctx, bx, by, bw, th + pad * 2, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
  if (step >= 2) {
    ctx.font = font(f, false, true);
    var L = layWords(ctx, d.text, bw - pad * 2), tp = tokAt(L, P.s, P.e)[0], x0 = bx + pad, y0 = by + pad, u = step === 2 ? a : 1;
    d.ante.forEach(function (ai) {
      var q = rng(d.text, d.cand[ai]), ts = tokAt(L, q.s, q.e), ta = ts[Math.floor((ts.length - 1) / 2)];
      var ax = x0 + ta.x + ta.ww / 2, ay = y0 + ta.line * lh + lh * 0.12, px = x0 + tp.x + tp.ww / 2, py = y0 + tp.line * lh + lh * 0.12;
      var cy = Math.min(ay, py) - lh * (0.9 + Math.abs(tp.line - ta.line) * 0.25), cx = (ax + px) / 2;
      ctx.save(); ctx.strokeStyle = C.success; ctx.lineWidth = Math.max(2, f * 0.11); ctx.lineCap = 'round'; ctx.globalAlpha = 0.6;
      ctx.beginPath(); var N = 24, end = Math.max(1, Math.round(N * u));
      for (var j = 0; j <= end; j++) { var t = j / N, x = (1 - t) * (1 - t) * px + 2 * (1 - t) * t * cx + t * t * ax, y = (1 - t) * (1 - t) * py + 2 * (1 - t) * t * cy + t * t * ay; if (j) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
      if (u >= 1) { var dx = ax - cx, dy = ay - cy, an = Math.atan2(dy, dx), s = f * 0.5; ctx.fillStyle = C.success; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - s * Math.cos(an - 0.45), ay - s * Math.sin(an - 0.45)); ctx.lineTo(ax - s * Math.cos(an + 0.45), ay - s * Math.sin(an + 0.45)); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    });
  }
  drawRich(ctx, d.text, bx + pad, by + pad, bw - pad * 2, f, m);
  var y = by + th + pad * 2 + h * 0.07, K = RK[d.kind];
  if (step === 0) { ctx.save(); ctx.globalAlpha = a; pill(ctx, '代名詞：' + d.pro, w / 2, y, C.purple, 20 * k + 4, 10, w - 8); ctx.restore(); return; }
  if (step === 1) { ctx.save(); ctx.globalAlpha = a; pill(ctx, K.lab, w / 2, y, C[K.c], 19 * k + 4, 10, w - 8); ctx.restore(); return; }
  ctx.save(); ctx.globalAlpha = step === 2 ? a : 1;
  fitFont(ctx, '代回去：' + d.back, 18 * k + 4, w * 0.94, true, true); ctx.fillStyle = C.success; ctx.textAlign = 'center'; ctx.fillText('代回去：' + d.back, w / 2, y);
  fitFont(ctx, d.why, 15 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.fillText(d.why, w / 2, y + h * 0.075);
  ctx.restore();
  if (step >= 3) { ctx.save(); ctx.globalAlpha = a; pill(ctx, '✓ ' + d.o[d.a], w / 2, Math.min(y + h * 0.17, h * 0.92), C.success, 18 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 3. 推論：clues 是文章裡的線索句，think 是把線索加起來的結論 ===== */
var IK = { situation: { lab: '推測情境', c: 'secondary' }, feel: { lab: '推測人物的心情', c: 'pink' }, attitude: { lab: '推測看法、立場', c: 'teal' } };
var IK_KEYS = ['situation', 'feel', 'attitude'];
var IF = [
  { src: '104 年會考', kind: 'situation', q: 'What question did the teacher most likely ask in class?',
    clues: ['Lily: I think I can learn how to do business.', 'Ryan: I guess I will learn more about computers.', 'Bill: One day, I will share them with people by drawing and writing books.', 'Anna: One day I’ll join the national team.'],
    think: '四個人都在說「以後」要做什麼：I think I can、I guess I will、One day',
    o: ['“What do you want to do in the future?”', '“What’s your plan for the coming vacation?”', '“What do you like to talk about with your friends?”', '“What’s your favorite thing to do with your family?”'], a: 0 },
  { src: '106 年會考', kind: 'situation', q: 'What is this reading for?',
    clues: ['Has your doctor rested enough?', 'Sadly this problem has been around for a long time.', 'And that is why we doctors are asking you to join us on the street this Sunday.', 'Time: 1 p.m. May 2nd Place: City Hospital Square'],
    think: '醫生寫的、有時間地點、邀你星期天上街 → 這是號召大家支持醫生的傳單',
    o: ['Telling people rules about hospital visits.', 'Getting people to stand up and speak for doctors.', 'Telling people how to find a good doctor for themselves.', 'Getting doctors to share their experiences in saving lives.'], a: 1 },
  { src: '109 年會考', kind: 'feel', q: 'How does Dad feel “when it comes”?',
    clues: ['When it comes, Dad’s face falls.', 'His coat and jeans jump off the clothesline into the pond.', 'The tree leaves hop off and have a party on his new car.'],
    think: '「它」是一陣大風：衣服被吹進池塘、樹葉落滿新車，爸爸臉一沉',
    o: ['He is scared.', 'He is excited.', 'He is not happy.', 'He is not interested.'], a: 2 },
  { src: '106 年會考', kind: 'feel', q: 'What can we learn about the writer and the man with a bag?',
    clues: ['When I gave him water, the bag he carried dropped, and things inside fell out on the grass.', 'The man quickly put all his things back in the bag and looked at us angrily.'],
    think: '東西一掉出來，他就急忙收回去，還生氣地瞪人 → 他不想被看到袋子裡的東西',
    o: ['The man attacked the writer.', 'The writer followed the man into the dark.', 'The writer did not find out who the man was in the end.', 'The man did not want the writer to see things in his bag.'], a: 3 },
  { src: '113 年會考', kind: 'attitude', q: 'What kind of people do Yan’s and Chang’s friends most likely think Yan and Chang are?',
    clues: ['Yan lived a good life in a big house. … there was only one small dish of one small fish.', '“I can’t see the other delicious dishes you’ve prepared for me.”', 'Chang kept a lot of ducks and chickens on his farm. … there wasn’t much food to eat.', '“You wouldn’t mind lending me one of your many ducks or chickens so I can ride it home, would you?”'],
    think: '兩個人都很有錢卻不肯好好請客，朋友用開玩笑的方式諷刺他們',
    o: ['They enjoy good food.', 'They don’t like to share.', 'They like to make friends.', 'They don’t like new things.'], a: 1 },
  { src: '114 年會考', kind: 'attitude', q: 'In the UK in the 1970s, what did people most likely think of the UK electricity workers?',
    clues: ['A year later, the electricity workers asked for another pay rise.', 'People covered themselves in blankets all the time.', 'Many people lost their jobs.', 'For months, people were paying the price while the electricity workers were fighting for their wish.'],
    think: '加薪一次還要再加，全國的人卻為此受凍、失業',
    o: ['They were not brave enough to fix their problems.', 'They worked like robots and never learned to change.', 'They were asking too much and did not know when to stop.', 'They did not care whether their job might hurt people’s health.'], a: 2 },
  { src: '113 年會考', kind: 'attitude', q: 'What does Ellen Zimmer most likely think about bringing back extinct animals?',
    clues: ['Honestly no one knows if they could actually come back.', 'All we have got are only a few dead frog eggs.', 'Dr. Solomon Wang says it is “throwing good money after bad.” And he’s right.'],
    think: '她一直舉出做不到的證據，還同意「白花錢」的說法',
    o: ['It is possible.', 'It is dangerous.', 'It is not possible.', 'It is not dangerous.'], a: 2 },
  { src: '107 年會考', kind: 'attitude', q: 'What can we learn about Josh and Eric?',
    clues: ['Eric: But will Flora Café really give this cup of coffee to someone later?', 'Eric: But how will they know who to give?', 'Josh: Why do you always say things like that?', 'Eric: Well, it may happen.'],
    think: 'Eric 一直提出疑問；Josh 反問他，他還是說「可能會發生」',
    o: ['Josh was not able to change Eric’s mind about free coffee.', 'Eric has more hope for the free coffee plan than Josh does.', 'They found a way to make people feel OK to take free coffee.', 'They do not know whether Flora Café will do business honestly.'], a: 0 }
];
IF.forEach(function (d) { d.label = d.q; });
function ifLast(d) { return d.clues.length + 2; }
function drawInfer(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 600, 0, 1), n = d.clues.length, K = IK[d.kind];
  var title = step === 0 ? '推論題：答案不會直接寫出來' : step <= n ? '① 收集線索（' + step + ' / ' + n + '）' : step === n + 1 ? '② 把線索加起來' : '③ 選最合理的答案';
  fitFont(ctx, title, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, w / 2, h * 0.06);
  var bw = w * 0.9, bx = (w - bw) / 2, pad = 9, gap = h * 0.014, qt = 'Q: ' + d.q, f = 18 * k + 5, qh, hs, avail = h * 0.6;
  for (var t = 0; t < 12; t++) {
    qh = richHeight(ctx, qt, bw - pad * 2, f) + pad * 2;
    hs = d.clues.map(function (c) { return richHeight(ctx, c, bw - pad * 2 - f * 2.3, f * 0.92) + pad * 2; });
    if (qh + hs.reduce(function (x, y) { return x + y; }, 0) + gap * (n + 1) <= avail) break;
    f *= 0.92;
  }
  var y = h * 0.11;
  rr(ctx, bx, y, bw, qh, 10); ctx.fillStyle = hexA(C.secondary, 0.06); ctx.fill(); ctx.strokeStyle = C.secondary; ctx.lineWidth = 2; ctx.stroke();
  drawRich(ctx, qt, bx + pad, y + pad, bw - pad * 2, f, []);
  y += qh + gap * 1.5;
  d.clues.forEach(function (c, i) {
    if (step < i + 1) { y += hs[i] + gap; return; }
    ctx.save(); if (step === i + 1) ctx.globalAlpha = a;
    rr(ctx, bx, y, bw, hs[i], 10); ctx.fillStyle = hexA(C.warning, 0.08); ctx.fill(); ctx.strokeStyle = C.warning; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = font(f * 0.85, true); ctx.fillStyle = C.warning; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('🔍' + (i + 1), bx + pad, y + pad + f * 0.7);
    drawRich(ctx, c, bx + pad + f * 2.3, y + pad, bw - pad * 2 - f * 2.3, f * 0.92, []);
    ctx.restore();
    y += hs[i] + gap;
  });
  if (step <= n) {
    if (step === 0) { ctx.save(); ctx.globalAlpha = a; pill(ctx, K.lab + '：從線索推出「最可能」的答案', w / 2, h * 0.5, C[K.c], 19 * k + 4, 10, w - 8); ctx.restore(); }
    return;
  }
  var ty = Math.min(y + h * 0.045, h * 0.8);
  ctx.save(); ctx.globalAlpha = step === n + 1 ? a : 1;
  pill(ctx, '🧠 ' + d.think, w / 2, ty, C[K.c], 16 * k + 4, 8, w - 8);
  ctx.restore();
  if (step >= n + 2) { ctx.save(); ctx.globalAlpha = a; pill(ctx, '✓ ' + d.o[d.a], w / 2, Math.min(ty + h * 0.1, h * 0.93), C.success, 18 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 4. 題組（會考原題） ===== */
var SETS = [{"src": "104 年會考 21–23 題", "title": "四個學生的回答", "kind": "read", "text": "Below is how four students answered their teacher’s question in class.\n\nLily: I like shopping and talking to people. I think I can learn how to do business. Maybe selling clothes is a good business for me.\n\nRyan: My hobbies are playing computer games and making friends online. We often share our funny stories by e-mail. I guess I will learn more about computers and make super-smart computer programs.\n\nBill: My parents have kept lots of pets since I was little. We’ve experienced many things together, good and bad, happy and sad. Those stories have always stayed in my mind. One day, I will share them with people by drawing and writing books.\n\nAnna: Though my mom and two sisters are all doctors, I’m sure I will stay as far away from a hospital as I can. I hate being sick, and I’m afraid of seeing sick people looking weak and sad. I’ll keep strong by playing my favorite sport, tennis, every day. One day I’ll join the national team and be another Lu Yen-Hsun.", "qs": [{"q": "What question did the teacher most likely ask in class?", "o": ["“What do you want to do in the future?”", "“What’s your plan for the coming vacation?”", "“What do you like to talk about with your friends?”", "“What’s your favorite thing to do with your family?”"], "a": 0, "t": "infer", "why": "四個人都在說將來想做什麼（做生意、寫程式、畫畫寫書、當網球國手）→ 老師問的是「你將來想做什麼？」", "ev": "One day I’ll join the national team"}, {"q": "What do we know from the reading?", "o": ["Lily is good at making clothes.", "One of Bill’s parents is an animal doctor.", "Ryan enjoys meeting people on the Internet.", "Anna was once very sick and stayed in the hospital for a long time."], "a": 2, "t": "detail", "why": "Ryan 的嗜好是在網路上交朋友 → enjoys meeting people on the Internet。Lily 想賣衣服不是做衣服；Bill 的爸媽養寵物，沒說是獸醫；Anna 是怕生病，沒說住過院。", "ev": "making friends online"}, {"q": "What does them mean?", "o": ["Pets.", "Books.", "Stories.", "Parents."], "a": 2, "t": "ref", "why": "前一句說「那些故事一直記在心裡」→ 要分享的 them 就是 stories。", "ev": "Those stories have always stayed in my mind."}]}, {"src": "106 年會考 25–26 題", "title": "醫生累了嗎？", "kind": "read", "text": "When you need to see a doctor, surely you will want to see a good one. But there is one important thing you may never have thought about: Has your doctor rested enough? Doctors in our country often have to work 34 hours or longer without sleep. Most of them work 104 hours a week, and some even 150. (There are only 168 hours a week!) One report said that a doctor who works such long hours cannot think more clearly than a drunk driver. Another found that doctors who sleep 5.8 fewer hours than the week before might make 22% more serious mistakes. Surely no one wants to get in a car that is driven by a drunk driver. So, how safe would you feel when you are under the care of a tired doctor?\n\nSadly this problem has been around for a long time. There are no laws about it yet and hospital bosses don’t look like they care either. And that is why we doctors are asking you to join us on the street this Sunday. Fight together with us on the street so we can fight better for your life in the hospital.\n\nTime: 1 p.m. May 2nd Place: City Hospital Square", "qs": [{"q": "What is this reading for?", "o": ["Telling people rules about hospital visits.", "Getting people to stand up and speak for doctors.", "Telling people how to find a good doctor for themselves.", "Getting doctors to share their experiences in saving lives."], "a": 1, "t": "main", "why": "最後邀請大家星期天一起上街，替醫生發聲 → Getting people to stand up and speak for doctors。", "ev": "And that is why we doctors are asking you to join us on the street this Sunday."}, {"q": "What does this problem mean in the reading?", "o": ["Doctors’ long working hours.", "Doctors’ problems with nurses.", "Doctors do not see enough people a day.", "Doctors are not paid enough for their work."], "a": 0, "t": "ref", "why": "前面一直在說醫生工時太長、沒睡覺 → this problem＝醫生工作時間太長。", "ev": "Doctors in our country often have to work 34 hours or longer without sleep."}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：drunk 酒醉的、law 法律"}, {"src": "109 年會考 25–27 題", "title": "紐約的台灣便當車", "kind": "read", "text": "Taiwanese Bian-dang in Manhattan, New York City 5/30/ 2014 by Eva Schmidt\n\nDuring lunch time, on 53rd Street, you’ll see a long line of people in front of a Taiwanese food truck for their “bian-dang,” a Taiwanese word for “lunch box.” On the menu you can find fried chicken with rice, pork dumplings, tea eggs, and other popular Taiwanese dishes. The owners of the food truck are Thomas and Diana Yang, two Taiwanese-Americans. This brother-sister team started their business in 2009. Back then, there were a few Taiwanese restaurants in the city and several thousand food trucks, but the Yangs were the first to sell Taiwanese food on a food truck.\n\nAt first, business was slack. People thought they were just another Chinese food truck, and the food truck’s name, “Cravings,” often made people think of desserts, not lunch. Few people would stop by and try their food. “I couldn’t even give away free food,” said Thomas. To catch people’s eye, they painted their truck blue, and drew Taiwan’s national flower, the plum blossom, on it. They also changed the food truck’s name to “bian-dang.” Soon people started to notice them, and business finally got better. Now on a good day, they can sell about 150 bian-dangs in about two hours.\n\nSo what’s next for Thomas and Diana? Well, they hope one day there will be a block with Taiwanese food in the city, just like there is a Chinatown, a Korea Town, and a Little Italy. And their bian-dang food truck might just help to make that happen.", "qs": [{"q": "What does the news story say about the Yangs’ food truck?", "o": ["What people love about their food.", "What made them start their business.", "How they made delicious fried chicken.", "How they fixed their business problems."], "a": 3, "t": "main", "why": "一開始生意差，他們把車漆成藍色、改名，生意才變好 → How they fixed their business problems。", "ev": "Soon people started to notice them, and business finally got better."}, {"q": "What does it mean when business is slack?", "o": ["It is bad.", "It is for sale.", "It is growing.", "It is open every day."], "a": 0, "t": "word", "why": "後面說很少人停下來、免費送都送不掉 → slack＝生意差 It is bad。", "ev": "Few people would stop by and try their food."}, {"q": "What does that mean in the news story?", "o": ["A Taiwanese restaurant.", "A second Taiwanese food truck.", "A city block that sells Taiwanese food.", "A business that is popular across the country."], "a": 2, "t": "ref", "why": "that 指前一句的希望：城裡有一整條台灣美食街 → A city block that sells Taiwanese food。", "ev": "there will be a block with Taiwanese food in the city"}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：national 國家的"}, {"src": "110 年會考 22–24 題", "title": "Matisse 的《鋼琴課》", "kind": "read", "text": "Here’s The Piano Lesson, one of Henri Matisse’s most famous paintings. The boy in the picture is the painter’s son, Pierre. In the picture, Pierre looks quite serious. Why? Well, look at the yellow candle on the red piano. It’s almost burned down. So maybe Pierre has already practiced for hours. And Matisse uses a lot of gray, not a very fun color, right? It shows how the poor kid feels, don’t you think?\n\nOn the top right corner, you can see a woman sitting straight on a seat. Is she Pierre’s piano teacher? Or his mother? Well, if you’re a Matisse fan, you’ll know this is in fact another painting by him, Woman on a High Stool. Interesting, right? Matisse likes to do that a lot. In fact, there’s another work by Matisse in the picture. Did you find it? Right! The sculpture on the bottom left corner!\n\nMatisse painted this picture in 1916. Pierre was already 16 then, but the artist painted his son much younger than he really was. Pierre had gone away to be a soldier, and Matisse didn’t know whether he would come back. Maybe this is a worried father’s way to remember the good old days.", "qs": [{"q": "What can we learn about The Piano Lesson from the reading?", "o": ["Matisse painted it when his son was away from home.", "The woman who sits on a seat behind the boy is his mother.", "Matisse uses yellow and red to show that his son was happy.", "The candle on the piano shows that the piano lesson has just begun."], "a": 0, "t": "detail", "why": "畫這幅畫時，兒子去當兵了 → Matisse painted it when his son was away from home。蠟燭快燒完表示練很久；灰色表示不開心；那位女士是另一幅畫。", "ev": "Pierre had gone away to be a soldier"}, {"q": "What does do that mean in the reading?", "o": ["Put his family in his paintings.", "Paint to remember the good old days.", "Use a lot of fun colors in his art works.", "Put his earlier art work in a new painting."], "a": 3, "t": "ref", "why": "右上角的女士其實是他的另一幅畫，「Matisse 很喜歡這樣做」→ 把自己以前的作品畫進新畫裡。", "ev": "this is in fact another painting by him"}, {"q": "What is NOT used in the reading to refer to Henri Matisse?", "o": ["The artist.", "The painter.", "The poor kid.", "A worried father."], "a": 2, "t": "ref", "why": "The artist、The painter、A worried father 都指 Matisse；The poor kid 指的是兒子 Pierre。", "ev": "Maybe this is a worried father’s way to remember the good old days."}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：sculpture 雕像（原卷附有畫作照片，本題不需要看圖）"}, {"src": "110 年會考 25–28 題", "title": "教師節的由來", "kind": "read", "text": "On Teachers’ Day, we thank our teachers for their hard work. We also celebrate this day to remember Confucius, the great Chinese teacher from 2,500 years ago. Well, that’s everything we’re taught about Teachers’ Day. But, the first Teachers’ Day was not on Confucius’s birthday, and it was not about thanking our teachers.\n\nIn 1930, Mr. Tai Shuang-qiu and other teachers celebrated the first Teachers’ Day in Nanjing. But there was nothing to celebrate. Teachers were paid very little and not respected. These teachers took this chance to shout out their problems. They had Teachers’ Day on June 6 because the date was easy to remember and near the end of the school year. This action by Mr. Tai and the other teachers was welcomed and followed by teachers from other cities.\n\nIn 1939, the government made Teachers’ Day a national holiday. However, it was on August 27, the day when Confucius’s birthday was celebrated. Not everyone hailed this decision: Teachers’ Day was never about Confucius, and Confucius couldn’t speak for all the teachers either. One funny thing was that the government was wrong about the date of Confucius’s birthday. In 1952, people found out he was in fact born on September 28. That was when we started to celebrate Teachers’ Day on Confucius’s real birthday.", "qs": [{"q": "What idea is talked about in the reading?", "o": ["How Teachers’ Day is celebrated now.", "Why Teachers’ Day was celebrated at first.", "Why Confucius was seen as a great teacher.", "How teachers today feel about Teachers’ Day."], "a": 1, "t": "main", "why": "第一個教師節不是為了感謝老師，而是老師們藉機說出待遇差的問題 → Why Teachers’ Day was celebrated at first。", "ev": "These teachers took this chance to shout out their problems."}, {"q": "Which is true about Teachers’ Day from the reading?", "o": ["It used to be celebrated on different dates.", "It was started by students for their teachers.", "It has been celebrated in Nanjing for over 2,500 years.", "Teachers decided to celebrate it on Confucius’s birthday."], "a": 0, "t": "detail", "why": "教師節從 6 月 6 日、8 月 27 日，改到 9 月 28 日 → used to be celebrated on different dates。", "ev": "That was when we started to celebrate Teachers’ Day on Confucius’s real birthday."}, {"q": "What does “not everyone hailed this decision” mean in the reading?", "o": ["Not everyone cared about the decision.", "Not everyone welcomed the decision.", "Not everyone heard about the decision.", "Not everyone remembered the decision."], "a": 1, "t": "word", "why": "冒號後面說明反對的理由 → 不是每個人都贊成 Not everyone welcomed the decision。", "ev": "Teachers’ Day was never about Confucius, and Confucius couldn’t speak for all the teachers either."}, {"q": "What does the writer try to do with this reading?", "o": ["To talk about a problem that no one notices.", "To share a fun experience that was not common.", "To tell a piece of history that few people know about.", "To give an example of an idea that is hard to understand."], "a": 2, "t": "main", "why": "作者說「我們學到的只有這些」，接著講大家不知道的歷史 → To tell a piece of history that few people know about。", "ev": "Well, that’s everything we’re taught about Teachers’ Day."}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：respect 尊敬、government 政府"}, {"src": "113 年會考 36–39 題", "title": "絕種動物該復活嗎？", "kind": "read", "text": "If you want to learn about bringing back extinct animals, reading John Smith’s Back from the Dead is a good start. But I have to say I can’t agree with everything he says. — Ellen Zimmer\n\nFrom his book, I can see Smith is an advocate of bringing extinct animals back. He says we have lost many animals because we made their living spaces too dirty. He also thinks we must do everything we can to bring them back. However, I don’t know how much time and money we would need to make the world a better place for them, and honestly no one knows if they could actually come back.\n\nSmith also says that bringing back extinct animals may be good for us. He talks about an extinct frog that grew tadpoles in its stomach. Some women’s babies die before they are born, and Smith believes bringing back the frog may be an answer to the problem. According to him, by studying how the tadpoles grow inside the frog’s stomach, we might be able to find new ways to help these women successfully keep their babies.\n\nBut I don’t think things are as easy as Smith thinks. We have spent ten years and millions of dollars on this kind of frog, but all we have got are only a few dead frog eggs. If we can’t see a real frog, how can we be sure women will get the help they need? Dr. Solomon Wang from the Animal Saving Office says the study of bringing back extinct animals is “throwing good money after bad.” And he’s right. A lot of hard work has been put into this expensive dream, but we haven’t seen anything come out of it. So should we still keep going down this road?", "qs": [{"q": "What does it mean when someone is an advocate of something?", "o": ["They talk a lot but do little about it.", "They believe it is good and should be done.", "They have had some bad experiences with it.", "They are one of the first people who have done it."], "a": 1, "t": "word", "why": "後面說他認為要盡一切努力讓牠們回來 → advocate＝支持、提倡的人。", "ev": "He also thinks we must do everything we can to bring them back."}, {"q": "What is special about the extinct frog in Smith’s book?", "o": ["It can live in a dirty living space.", "It might help fix a health problem.", "It eats its babies when it cannot find food.", "It is the first extinct animal that people studied."], "a": 1, "t": "detail", "why": "研究那種青蛙，也許能幫助懷孕的婦女保住寶寶 → It might help fix a health problem。", "ev": "bringing back the frog may be an answer to the problem"}, {"q": "Why does Ellen Zimmer use the words from Dr. Solomon Wang?", "o": ["To start a new topic.", "To share a big dream.", "To make her idea clearer.", "To invite people to take action."], "a": 2, "t": "main", "why": "她引用專家「白花錢」的說法，再說「他是對的」→ 讓自己的想法更清楚有力 To make her idea clearer。", "ev": "And he’s right."}, {"q": "What does Ellen Zimmer most likely think about bringing back extinct animals?", "o": ["It is possible.", "It is dangerous.", "It is not possible.", "It is not dangerous."], "a": 2, "t": "infer", "why": "她一直說「沒人知道能不能復活」、「只得到幾顆死掉的蛙卵」→ 她認為不可能。", "ev": "honestly no one knows if they could actually come back"}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：extinct 絕種的、tadpole 蝌蚪"}, {"src": "111 年會考 25–26 題", "title": "去 Pinterest 找靈感", "kind": "read", "text": "Darrell: Marina…Marina…MARINA!\nMarina: Oh, sorry. I didn’t hear you. I was thinking about my homework.\nDarrell: What’s it about?\nMarina: Well, I need to draw a future house for my art class, but I haven’t got any ideas. Maybe I should go to the library and look for something useful.\nDarrell: Or you can try Pinterest.\nMarina: Isn’t it a shopping app?\nDarrell: Not really. Many people share their works on Pinterest and tell you how they made them. I’m sure you can get some ideas there.\nMarina: Sounds like you use it often.\nDarrell: Yeah. Just last week I went there and found the A to Z of making chocolate cake—from choosing good chocolate to baking the cake to making sugar flowers on top.\nMarina: Really? I’ll check it out later. Thanks a lot.", "qs": [{"q": "Why did Darrell tell Marina to go to Pinterest?", "o": ["To find some examples for her homework.", "To shop for things that are needed for art classes.", "To meet new friends who have the same interests.", "To share her works and tell people how they are made."], "a": 0, "t": "detail", "why": "Marina 要畫未來的房子卻沒靈感，Darrell 說去 Pinterest 可以找到點子 → To find some examples for her homework。", "ev": "I’m sure you can get some ideas there."}, {"q": "What does it mean when you learn something from A to Z?", "o": ["You can learn it at any time.", "You learn it in a baking class.", "You learn everything about it.", "You spend all your life learning it."], "a": 2, "t": "word", "why": "破折號後面說明：從挑巧克力、烤蛋糕到做糖花 → 全部都學到 You learn everything about it。", "ev": "from choosing good chocolate to baking the cake to making sugar flowers on top"}]}];

/* ===== 5. 講師場景 ===== */
var TOPICS = { word: { name: '字義猜測' }, ref: { name: '指代（it、this、that）' }, infer: { name: '推論（most likely）' }, main: { name: '主旨與寫作目的' }, detail: { name: '細節與是非' } };
var TOPIC_KEYS = ['word', 'ref', 'infer', 'main', 'detail'];
var PANELS = {
  map: { title: '會考閱讀：答案「沒有直接寫」的三種題', cols: [
    { h: '猜字義', c: 'pink', rows: [['🧩', 'What does it mean when…', ''], ['🔎', '看上下文的線索', '']] },
    { h: '指代', c: 'secondary', rows: [['👉', 'What does it／that mean?', ''], ['↩️', '往前找、代回去', '']] },
    { h: '推論', c: 'teal', rows: [['🔮', 'most likely', ''], ['➕', '線索加起來', '']] }] },
  clue: { title: '猜字義的四種線索', cols: [
    { h: '後面有解釋', c: 'teal', rows: [['📘', '冒號、破折號、下一句', '']] },
    { h: '舉例說明', c: 'warning', rows: [['📋', '把例子歸納起來', '']] },
    { h: '前後相反', c: 'purple', rows: [['↔️', 'but、however', '']] },
    { h: '看結果反推', c: 'secondary', rows: [['➡️', '造成什麼結果', '']] }] },
  ref: { title: '指代題三步驟', cols: [
    { h: '① 往前找', c: 'secondary', rows: [['⬅️', '答案通常在前面一兩句', '']] },
    { h: '② 代回去', c: 'success', rows: [['↩️', '意思通的才是答案', '']] },
    { h: '③ 換說法', c: 'teal', rows: [['🔁', '選項常換個說法', '']] }] },
  flow: { title: '答案沒寫出來，怎麼辦？', cols: [
    { h: '猜字義', c: 'pink', rows: [['🔎', '找線索：解釋、例子、相反、結果', '']] },
    { h: '指代', c: 'secondary', rows: [['↩️', '往前找 → 代回去讀', '']] },
    { h: '推論', c: 'teal', rows: [['➕', '收集線索 → 加起來 → 最合理', '']] }] },
  sum: { title: '總整理：推論、指代與字義', cols: [
    { h: '猜字義', c: 'pink', rows: [['🧩', '不用認識這個字', ''], ['🔎', '答案在上下文', '']] },
    { h: '指代', c: 'secondary', rows: [['👉', 'it、them → 東西', ''], ['💡', 'this、that → 一件事', '']] },
    { h: '推論', c: 'teal', rows: [['🔮', '要有證據', ''], ['⚠️', '別用自己的想像', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st, t = now - startAt;
  if (s.type === 'wd') { st = clamp(Math.floor((t - 1200) / 2000) + 1, 0, 3); drawWord(ctx, w, h, WD[s.i], st, startAt + 1200 + (st - 1) * 2000, now); }
  else if (s.type === 'rf') { st = clamp(Math.floor((t - 1200) / 2000) + 1, 0, 3); drawRef(ctx, w, h, RF[s.i], st, startAt + 1200 + (st - 1) * 2000, now); }
  else if (s.type === 'if') { var n = ifLast(IF[s.i]); st = clamp(Math.floor((t - 1200) / 1500) + 1, 0, n); drawInfer(ctx, w, h, IF[s.i], st, startAt + 1200 + (st - 1) * 1500, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：猜字義 ===== */
var wd = stepper(function () { return 3; }, function (s) { return s === 0 ? 1800 : 2200; });
wd.render = function () {
  fillSel('wdSel', WD, wd.i);
  var d = WD[wd.i], T = CT[d.ct];
  $('wdNote').innerHTML = sayBtn(enKey(d.ctx)) + '<span class="en">' + markHtml(d.ctx, d.ctx.indexOf(d.w), d.ctx.indexOf(d.w) + d.w.length, C.primary) + '</span><br>' +
    '<span style="color:' + C[T.c] + '">' + T.ic + ' ' + T.lab + '</span>　<b class="en">' + esc(d.w) + '</b>＝' + esc(d.zh);
  $('wdStepBtn').disabled = wd.step >= 3;
};
var wq = makeQuiz({
  p: 'wdq', items: WD, n: 8, type: 'word', pool: 'word', name: '猜字義', title: '🧩 挑戰：從上下文猜出字義（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { var i = d.ctx.indexOf(d.w); return srcTag(d.src) + '<div class="en" style="line-height:1.7;margin:6px 0">' + markHtml(d.ctx, i, i + d.w.length, C.primary) + '</div><b class="en">' + esc(d.q) + '</b>'; },
  qText: function (d) { return d.q; },
  t: function () { return 'word'; }, cat: function (d) { return 'wd:' + d.ct; }, why: function (d) { return CT[d.ct].ic + ' ' + CT[d.ct].lab + '：' + d.why; }, full: function (d) { return d.ctx; }
});

/* ===== 7. 分頁：指代 ===== */
var rf = stepper(function () { return 3; }, function (s) { return s === 0 ? 1600 : 2200; });
rf.render = function () {
  fillSel('rfSel', RF, rf.i);
  var d = RF[rf.i], P = proRange(d);
  $('rfNote').innerHTML = sayBtn(enKey(d.back)) + '代回去：<b class="en" style="color:' + C.success + '">' + esc(d.back) + '</b><br>' + esc(d.why);
  $('rfStepBtn').disabled = rf.step >= 3;
};
var rq = makeQuiz({
  p: 'rfq', items: RF, n: 8, type: 'ref', pool: 'ref', name: '指代', title: '👉 挑戰：畫線的字指的是什麼？（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { var P = proRange(d); return srcTag(d.src) + '<div class="en" style="line-height:1.7;margin:6px 0">' + markHtml(d.text, P.s, P.e, C.purple).replace('<b style="', '<b style="text-decoration:underline;') + '</div><b class="en">' + esc(d.q) + '</b>'; },
  qText: function (d) { return d.q; },
  t: function () { return 'ref'; }, cat: function (d) { return 'rf:' + d.kind; }, why: function (d) { return d.why; }, full: function (d) { return d.back; }
});

/* ===== 8. 分頁：推論 ===== */
var nf = stepper(function (i) { return ifLast(IF[i]); }, function (s) { return s === 0 ? 1800 : 1500; });
nf.render = function () {
  fillSel('ifSel', IF, nf.i);
  var d = IF[nf.i], K = IK[d.kind];
  $('ifNote').innerHTML = '<span style="color:' + C[K.c] + '">' + esc(K.lab) + '</span>：' + esc(d.think) + '<br>' + sayBtn(enKey(d.o[d.a])) + '<b class="en" style="color:' + C.success + '">' + esc(d.o[d.a]) + '</b>';
  $('ifStepBtn').disabled = nf.step >= ifLast(d);
};
var fq = makeQuiz({
  p: 'ifq', items: IF, n: 8, type: 'infer', pool: 'infer', name: '推論', title: '🔮 挑戰：從線索推出最可能的答案（每輪 8 題）',
  opts: function (d) { return d.o; }, ans: function (d) { return d.a; },
  qHtml: function (d) { return srcTag(d.src) + '<ul class="en" style="margin:6px 0;padding-left:20px;line-height:1.6">' + d.clues.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul><b class="en">' + esc(d.q) + '</b>'; },
  qText: function (d) { return d.q; },
  t: function () { return 'infer'; }, cat: function (d) { return 'if:' + d.kind; }, why: function (d) { return '線索加起來：' + d.think; }, full: function (d) { return d.o[d.a]; }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  WD.forEach(function (d) { out.push(d.ctx); });
  RF.forEach(function (d) { out.push(d.back); });
  IF.forEach(function (d) { out.push(d.o[d.a]); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.t04 = {
  tabs: [{ id: 'word', label: '🧩 猜字義' }, { id: 'ref', label: '👉 指代' }, { id: 'infer', label: '🔮 推論' }],
  mindmap: {
    title: '推論、指代與猜字義',
    root: { t: '答案「沒有直接寫」的三種題', kids: [
      { t: '🧩 猜字義', kids: [
        { t: '題目長相', kids: [{ t: 'What does it mean when…?' }, { t: '不用認識這個字，答案在上下文' }] },
        { t: '📘 後面有解釋', c: 'teal', kids: [{ t: '冒號、破折號或下一句就在解釋它' }, { t: '例：A to Z ＝ 從頭到尾', en: 'I found the A to Z of making chocolate cake.' }] },
        { t: '📋 舉例說明', kids: [{ t: '把後面幾個例子歸納起來' }, { t: '例：prevalence ＝ 很普遍', en: 'The reason for their worry is the prevalence of English in Iceland.' }] },
        { t: '↔️ 前後相反', kids: [{ t: '看到 But、However，意思和另一邊相反' }, { t: '例：otherwise ＝ 不同的看法', en: 'But a report from Asap Science says otherwise.' }] },
        { t: '➡️ 看結果反推', kids: [{ t: '看它造成什麼結果，倒回去推意思' }, { t: '例：slack ＝ 生意很差', en: 'At first, business was slack.' }] }
      ] },
      { t: '👉 指代', kids: [
        { t: '指「人或東西」', kids: [{ t: 'it、them 常指前面的名詞' }, { t: '例：them ＝ those stories', en: RF[0].back }] },
        { t: '指「一件事、一個想法」', kids: [{ t: 'this、that、do that 常指前面整句話' }, { t: '例：this problem ＝ 醫生工時太長', en: RF[4].back }] },
        { t: '三步驟', kids: [{ t: '① 往前找：答案通常在前面一兩句' }, { t: '② 代回去讀，意思通的才是答案' }, { t: '③ 選項常換個說法' }] }
      ] },
      { t: '🔮 推論', kids: [
        { t: '題目長相', kids: [{ t: 'most likely、What can we learn…?' }] },
        { t: '推測情境', kids: [{ t: '從人物在做什麼、說什麼，推出場合' }, { t: '例：四個學生都在說「以後」', en: IF[0].o[IF[0].a] }] },
        { t: '推測心情', kids: [{ t: '看動作和表情：Dad’s face falls' }, { t: '例：爸爸不開心', en: IF[2].o[IF[2].a] }] },
        { t: '推測看法、立場', kids: [{ t: '看作者一直舉什麼證據' }, { t: '例：Ellen 認為不可能', en: IF[6].o[IF[6].a] }] },
        { t: '三步驟', kids: [{ t: '① 收集線索' }, { t: '② 把線索加起來' }, { t: '③ 選「最合理」的，不是自己想像的' }] }
      ] },
      { t: '⚠️ 常見陷阱', kids: [
        { t: '選項用了原文的字，意思卻被改了' }, { t: '指代只往前找一個字，範圍太小' }, { t: '推論加入文章沒寫的常識' }
      ] }
    ] }
  },
  topicTitle: '各題型正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: [], fill: [], clozes: [], sets: SETS },
  stat2: {
    title: '🧩 猜字義：四種線索正確率',
    groups: CT_KEYS.map(function (q) { return { label: CT[q].lab, cats: ['wd:' + q], color: function () { return C[CT[q].c]; } }; })
  },
  recTypes: { word: { label: '🧩 猜字義', c: '--pink' }, ref: { label: '👉 指代', c: '--secondary' }, infer: { label: '🔮 推論', c: '--teal' } },
  pools: [{ id: 'word', label: '猜字義錯題', cls: 'purple' }, { id: 'ref', label: '指代錯題', cls: 'blue' }, { id: 'infer', label: '推論錯題', cls: 'green' }],
  demoTitle: '🧭 解題示範：找線索 → 代回去 → 推出最合理的答案',
  demoHint: '💡 這三種題，答案都不會直接寫在文章裡：猜字義看上下文的線索；指代往前找、代回去讀；推論把幾個線索加起來，選「最可能」而且有證據的答案。',
  prTips: '<b class="ttl">📌 會考閱讀常見考法</b>' +
    '<div>① <span class="hl">What does it mean when … 考的是生難字，答案就在後面一兩句</span>（109、112、113 年會考）。</div>' +
    '<div>② <span class="hlt">What does it／this problem／do that mean? 往前找，代回去讀得通的才對</span>（106、110 年會考）。</div>' +
    '<div>③ <span class="hlg">most likely 的推論題，要選有線索支持的，不是你覺得合理就好</span>（113、114 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { word: 'pink', ref: 'secondary', infer: 'teal', main: 'warning', detail: 'purple' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    wd.render(); wq.start();
    rf.render(); rq.start();
    nf.render(); fq.start();
  },
  onTab: function (id, now) {
    if (id === 'word') wd.reset(now);
    if (id === 'ref') rf.reset(now);
    if (id === 'infer') nf.reset(now);
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'word') { wd.tick(now); c = fitCanvas('cvWord'); if (c) drawWord(c.ctx, c.w, c.h, WD[wd.i], wd.step, wd.stepAt, now); }
    else if (tab === 'ref') { rf.tick(now); c = fitCanvas('cvRef'); if (c) drawRef(c.ctx, c.w, c.h, RF[rf.i], rf.step, rf.stepAt, now); }
    else if (tab === 'infer') { nf.tick(now); c = fitCanvas('cvInfer'); if (c) drawInfer(c.ctx, c.w, c.h, IF[nf.i], nf.step, nf.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'ref') { goTab('ref'); rq.start(items); scrollToId('rfqCard'); }
    else if (pool === 'infer') { goTab('infer'); fq.start(items); scrollToId('ifqCard'); }
    else { goTab('word'); wq.start(items); scrollToId('wdqCard'); }
  }
};
return {
  wdPick: wd.pick, wdStep: wd.next, wdReplay: wd.replay, rfPick: rf.pick, rfStep: rf.next, rfReplay: rf.replay, ifPick: nf.pick, ifStep: nf.next, ifReplay: nf.replay,
  _: { CT: CT, WD: WD, RK: RK, RF: RF, IK: IK, IF: IF, SETS: SETS, PANELS: PANELS, wd: wd, rf: rf, nf: nf, wq: wq, rq: rq, fq: fq,
    proRange: proRange, ifLast: ifLast, drawWord: drawWord, drawRef: drawRef, drawInfer: drawInfer, allEn: allEn }
};
})();
