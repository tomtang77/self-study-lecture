/* ===== T2 克漏字題組 ===== */
var T02 = (function () {

/* ===== 1. 線索在哪：side 是線索的位置（pre 前一句、post 後一句、cur 空格句本身）；clue 是要標出的字句；far 表示線索隔了好幾句 ===== */
var SIDE = { pre: '空格前面', post: '空格後面', cur: '空格所在的句子' };
var SIDE_KEYS = ['pre', 'post', 'cur'];
var CZ = [
  { src: '104 年會考', pre: 'Uncle Billy and I are excited about your visit.', cur: 'The weather has ___ these days.', nxt: 'Like today, it was sunny in the morning, but rained heavily at noon.',
    side: 'post', clue: ['sunny in the morning', 'rained heavily at noon'], ans: 'changed a lot', t: 'post', zh: '早上晴天、中午大雨 → 天氣變化很大' },
  { src: '104 年會考', pre: 'Like today, it was sunny in the morning, but rained heavily at noon.', cur: 'So we’ve ___:', nxt: 'If the weather is nice, I’m going to take you to Smith Farm.',
    side: 'post', clue: ['If the weather is nice'], ans: 'made two plans for you', t: 'post', zh: '冒號後面開始列晴天、雨天的安排 → 做了兩個計畫' },
  { src: '107 年會考', pre: 'One day when he was walking in the park, he heard a woman calling his name.', cur: 'He stopped to look around, but didn’t see anything ___.', nxt: 'Shortly after Robert saw it, it was gone.',
    side: 'post', clue: ['Robert saw it'], ans: 'except a little snake', t: 'post', zh: '後一句說他看到了「它」→ 他其實看到了一樣東西：一條小蛇' },
  { src: '110 年會考', pre: 'We’re happy to invite you and your family to Daniel’s fifth birthday party this Saturday.', cur: 'We know we told you that the party would be in ___.', nxt: 'Please don’t go to Northbank Park next to our old house.', far: true,
    side: 'post', clue: ['Northbank Park next to our old house'], ans: 'Northbank Park', t: 'post', zh: '線索在幾句之後：別去「舊家旁邊」的 Northbank Park → 原本說的就是那裡' },
  { src: '110 年會考', pre: 'If it rains, we’ll move the party inside our home.', cur: 'However, if we’re ___ and it is fine, we’ll still have the party at the garden.', nxt: 'Again, we’re all very happy and excited to welcome you to join us for some fun this weekend!',
    side: 'pre', clue: ['If it rains'], ans: 'lucky', t: 'pre', zh: 'However 和前一句相反：下雨是倒楣，沒下雨就是運氣好' },
  { src: '108 年會考', pre: 'I know you won’t be happy but I still have to say this again.', cur: 'It hurts me to think that you’re going to ___.', nxt: 'I know you’ve always wanted to be like those actresses with big eyes and slim legs, but in fact you are already beautiful.',
    side: 'post', clue: ['wanted to be like those actresses', 'you are already beautiful'], ans: 'change the way you are', t: 'post', zh: '她想變得像女明星，但其實已經很美 → 她想改變自己的樣子' },
  { src: '108 年會考', pre: 'What you are born with makes you special because nobody looks the same as you.', cur: 'It worries me more that ___.', nxt: 'If you don’t try to like yourself first, no one else will.',
    side: 'post', clue: ['like yourself first'], ans: 'you don’t think you’re good enough', t: 'post', zh: '要先喜歡自己 → 擔心的是她覺得自己不夠好' },
  { src: '112 年會考', pre: 'The use of words tells us where people are from, like Katz’s book says.', cur: 'But in my experience, it also shows ___.', nxt: 'But my grandfather says “plimsolls,” and my daughter says “kicks” or “vans.”', far: true,
    side: 'post', clue: ['grandfather', 'daughter'], ans: 'how old they are', t: 'post', zh: '爺爺和女兒說法不同 → 用字也透露出年紀' },
  { src: '115 年會考', pre: 'He gave it water every day and made sure there was sun to help it grow.', cur: '___.', nxt: 'But Wong still didn’t find anything in his.', far: true,
    side: 'post', clue: ['still didn’t find anything'], ans: 'Months passed but nothing grew from it', t: 'post', zh: '後面說 Wong 的盆子裡還是什麼都沒有 → 一直沒長出來' },
  { src: '115 年會考', pre: 'I boiled the seeds before I gave them out, so no plants could grow from them.', cur: 'There is only one child who is ___ enough to be king.', nxt: 'Ten years later, the king died.',
    side: 'pre', clue: ['no plants could grow from them'], ans: 'honest', t: 'pre', zh: '種子根本長不出來 → 只有帶空盆來的 Wong 說了實話' },
  { src: '109 年會考', pre: 'You’ll also have less time for friends and family, for exercise, or for a nice meal.', cur: 'A long commute not only eats up your time but also ___.', nxt: 'Studies show that people who have a long commute get fat easily and often have neck or back problems.',
    side: 'post', clue: ['get fat easily', 'neck or back problems'], ans: 'hurts your health', t: 'post', zh: '容易變胖、脖子背痛 → 傷害健康' },
  { src: '115 年會考', pre: 'The king was worried that his land would fall into the wrong hands after his death, so he decided to pick a child in his land to take the high seat.', cur: '“Come back on New Year’s Day and show me what you have grown, and I will ___.”', nxt: 'Every child brought their seeds home carefully.',
    side: 'pre', clue: ['pick a child in his land to take the high seat'], ans: 'choose a person to be the next king', t: 'pre', zh: '國王要選一個孩子坐上王位 → 選出下一任國王' },
  { src: '105 年會考', pre: 'She turned and looked at her store one last time.', cur: 'She wanted to remember what it ___ at the moment.', nxt: 'A few hours later, people would come and clean out everything in the store.',
    side: 'cur', clue: ['at the moment'], ans: 'looked like', t: 'tense', zh: '故事用過去式；at the moment 是當時那一刻 → looked like' },
  { src: '105 年會考', pre: 'A few hours later, people would come and clean out everything in the store. A young man had bought it.', cur: 'He ___ it into a flower shop.', nxt: 'Before it was a bakery, this place …',
    side: 'pre', clue: ['A few hours later', 'had bought it'], ans: 'was going to change', t: 'tense', zh: '店剛賣掉，改成花店是之後才要做的事 → 過去的未來 was going to' }
];
function czFill(d, s, on) { return on ? s.replace('___', d.ans) : s; }
function czFull(d) { return [d.pre, czFill(d, d.cur, true), d.nxt].join(' '); }
function czMarks(d, box, step) {
  var m = [], s = box === 'cur' ? d.cur : box === 'pre' ? d.pre : d.nxt;
  if (box === 'cur') {
    var b = s.indexOf('___');
    if (b >= 0) m.push({ s: b, e: b + (step >= 2 ? d.ans.length : 3), c: step >= 2 ? C.success : C.secondary, blank: step < 2 });
  }
  if (step >= 1 && box === d.side) d.clue.forEach(function (q) {
    var src = box === 'cur' && step >= 2 ? czFill(d, s, true) : s, i = src.indexOf(q);
    if (i >= 0) m.push({ s: i, e: i + q.length, c: C.warning });
  });
  return m;
}
var CZ_ST = ['空格要填什麼？線索在哪裡？', '① 找到線索', '② 線索 → 答案'];
function drawThree(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 700, 0, 1);
  fitFont(ctx, CZ_ST[step], 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(CZ_ST[step], w / 2, h * 0.07);
  var narrow = w < 560, lw = narrow ? 0 : Math.min(w * 0.16, 130), bx = w * 0.04 + lw, bw = w * 0.92 - lw, pad = 12;
  var rows = [['pre', '前一句', d.pre], ['cur', '空格句', czFill(d, d.cur, step >= 2)], ['post', d.far ? '幾句之後' : '後一句', d.nxt]];
  var top = h * 0.14, avail = h * (step >= 2 ? 0.7 : 0.8), f = 19 * k + 5, gap = h * 0.035, hs;
  for (var n = 0; n < 10; n++) {
    ctx.font = font(f, false, true);
    hs = rows.map(function (r) { return (layWords(ctx, r[2], bw - pad * 2).slice(-1)[0].line + 1) * f * 1.5 + pad * 2 + (narrow ? f * 1.2 : 0); });
    if (hs[0] + hs[1] + hs[2] + gap * 2 <= avail) break;
    f *= 0.9;
  }
  var y = top + Math.max(0, avail - hs[0] - hs[1] - hs[2] - gap * 2) * 0.4, Y = {};
  rows.forEach(function (r, i) {
    var key = r[0], hi = step >= 1 && key === d.side, isCur = key === 'cur', col = hi ? C.warning : isCur ? C.secondary : C.border;
    rr(ctx, bx, y, bw, hs[i], 12);
    ctx.fillStyle = hi ? hexA(C.warning, 0.08 + 0.06 * (step === 1 ? a : 1)) : isCur ? hexA(C.secondary, 0.05) : '#fff'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = hi || isCur ? 2.5 : 1.5; ctx.stroke();
    var ty = y + pad;
    if (narrow) { ctx.font = font(f * 0.8, true); ctx.fillStyle = col === C.border ? C.muted : col; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText(r[1], bx + pad, ty); ty += f * 1.2; }
    else { fitFont(ctx, r[1], 16 * k + 3, lw - 10, true); ctx.fillStyle = col === C.border ? C.muted : col; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillText(r[1], bx - 10, y + hs[i] / 2); }
    drawRich(ctx, r[2], bx + pad, ty, bw - pad * 2, f, czMarks(d, key, step));
    Y[key] = y + hs[i] / 2; y += hs[i] + gap;
  });
  if (step >= 2 && d.side !== 'cur') {
    var u = clamp(a / 0.6, 0, 1), ax = narrow ? w * 0.025 : bx - lw * 0.5, y0 = Y[d.side], y1 = Y.cur + (d.side === 'pre' ? -14 : 14), ym = y0 + (y1 - y0) * u;
    ctx.save(); ctx.strokeStyle = C.warning; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (!narrow) { ax = bx + bw + 4; ym = y0 + (y1 - y0) * u; ctx.beginPath(); ctx.moveTo(ax, y0); ctx.quadraticCurveTo(ax + w * 0.03, (y0 + ym) / 2, ax, ym); ctx.stroke(); }
    else { ctx.beginPath(); ctx.moveTo(ax, y0); ctx.lineTo(ax, ym); ctx.stroke(); }
    if (u >= 1) { var dir = y1 > y0 ? 1 : -1; ctx.beginPath(); ctx.moveTo(ax - 7, ym - 9 * dir); ctx.lineTo(ax, ym); ctx.lineTo(ax + 7, ym - 9 * dir); ctx.stroke(); }
    ctx.restore();
  }
  if (step >= 2 && a > 0.5) {
    ctx.save(); ctx.globalAlpha = clamp((a - 0.5) / 0.5, 0, 1);
    pill(ctx, d.zh, w / 2, Math.min(y + h * 0.02, h * 0.93), C.success, 17 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 2. 轉折與連接：rel 是兩句的關係 ===== */
var REL = {
  contrast: { lab: '相反、轉折', c: 'primary', ic: '↔️', w: 'but、however、though' },
  result: { lab: '結果', c: 'success', ic: '➡️', w: 'so、that’s why' },
  reason: { lab: '原因', c: 'teal', ic: '⬅️', w: 'because' },
  example: { lab: '舉例', c: 'warning', ic: '🔍', w: 'for example、like' },
  add: { lab: '補充、再加上', c: 'purple', ic: '➕', w: 'also、besides、that’s not all' },
  order: { lab: '時間順序', c: 'secondary', ic: '⏩', w: 'then、later、soon' }
};
var REL_KEYS = ['contrast', 'result', 'reason', 'example', 'add', 'order'];
var CN = [
  { src: '113 年會考', a: 'The city used several ways of social distancing at the same time to deal with the pandemic.', b: '___, sick people were kept away from healthy ones; schools were closed; public activities were not allowed.', o: ['Also', 'At first', 'However', 'For example'], ans: 3, rel: 'example', zh: '後面列出好幾個做法 → 舉例' },
  { src: '109 年會考', a: 'It’s easier for them to have heart problems too.', b: '___. Studies find that these people get angry more often, feel less happy with their lives, and do less well at work.', o: ['And that’s why', 'But that’s not all', 'And here’s an example', 'But that can be stopped'], ans: 1, rel: 'add', zh: '前面說身體，後面又加上心情和工作 → 還不只這樣' },
  { src: '改寫自 113 年會考', a: 'Jasmine planned to spend her summer in the country.', b: '___ right after she got there, she started to miss the noise in the city.', o: ['But', 'So', 'Because', 'For example'], ans: 0, rel: 'contrast', zh: '想去鄉下，卻開始想念城市 → 前後相反' },
  { src: '改寫自 111 年會考', a: 'The movie starts at two o’clock.', b: '___, let’s meet at the theater at one forty-five.', o: ['So', 'But', 'Because', 'However'], ans: 0, rel: 'result', zh: '兩點開演 → 所以一點四十五見' },
  { src: '改寫自 105 年會考', a: 'Her daughter was never interested in baking.', b: '___, after some serious thinking, Molly decided to close the bakery.', o: ['So', 'However', 'For example', 'Because'], ans: 0, rel: 'result', zh: '女兒對烘焙沒興趣 → 所以決定把店收掉' },
  { src: '改寫自 107 年會考', a: 'Robert was too afraid to move away from the bench.', b: 'He didn’t move ___ he saw a snake on the bench.', o: ['because', 'so', 'but', 'or'], ans: 0, rel: 'reason', zh: '不敢動的原因：長椅上有蛇' },
  { src: '改寫自 113 年會考', a: 'Portland and Denver did well in the first few weeks.', b: '___, both cities stopped social distancing too soon.', o: ['However', 'So', 'For example', 'Also'], ans: 0, rel: 'contrast', zh: '一開始做得好，後來卻太早停 → 轉折' },
  { src: '改寫自 109 年會考', a: 'Having a long commute means you’ll get fewer hours of sleep.', b: 'You’ll ___ have less time for friends and family.', o: ['also', 'never', 'already', 'yet'], ans: 0, rel: 'add', zh: '睡得少，再加上陪家人的時間也少 → 補充' },
  { src: '改寫自 115 年會考', a: 'Every child brought their seeds home carefully.', b: '___, Sung told people that a small plant was growing from his seed.', o: ['Then', 'Because', 'For example', 'Or'], ans: 0, rel: 'order', zh: '先帶種子回家，接著 Sung 說發芽了 → 時間順序' },
  { src: '改寫自 112 年會考', a: 'There are different names for sports shoes.', b: '___, in the northeast of the US, people say “sneakers.”', o: ['For example', 'However', 'So', 'Because'], ans: 0, rel: 'example', zh: '先說名稱不同，再舉 sneakers 當例子' },
  { src: '改寫自 115 年會考', a: 'Wong gave his seed water every day.', b: '___ nothing grew from it.', o: ['But', 'So', 'Because', 'For example'], ans: 0, rel: 'contrast', zh: '每天澆水，卻什麼都沒長 → 相反' },
  { src: '改寫自 115 年會考', a: 'The king had no child of his own.', b: '___ he decided to pick a child in his land to take the high seat.', o: ['So', 'But', 'Although', 'Or'], ans: 0, rel: 'result', zh: '沒有孩子 → 所以要選一個孩子接位' },
  { src: '改寫自 105 年會考', a: 'Molly bought the coffee shop.', b: 'She bought it ___ baking was her dream.', o: ['because', 'so', 'but', 'until'], ans: 0, rel: 'reason', zh: '買下店的原因：烘焙是她的夢想' }
];
function cnFull(d) { return d.a + ' ' + d.b.replace('___', d.o[d.ans]).replace(/^(\w)/, function (m) { return m.toUpperCase(); }); }
function drawConn(ctx, w, h, d, startAt, now) {
  var k = textK(w, h), t = now - startAt, show = t > 1600, a = clamp((t - 1600) / 600, 0, 1), R = REL[d.rel], col = C[R.c];
  var ttl = show ? R.ic + ' ' + R.lab : '兩句是什麼關係？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = show ? col : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var bw = w * 0.88, bx = (w - bw) / 2, pad = 14, f = 20 * k + 5, ha, hb, b = d.b.replace('___', show ? d.o[d.ans] : '___');
  for (var n = 0; n < 10; n++) {
    ctx.font = font(f, false, true);
    ha = (layWords(ctx, d.a, bw - pad * 2).slice(-1)[0].line + 1) * f * 1.5 + pad * 2;
    hb = (layWords(ctx, b, bw - pad * 2).slice(-1)[0].line + 1) * f * 1.5 + pad * 2;
    if (ha + hb + h * 0.2 <= h * 0.74) break;
    f *= 0.9;
  }
  var y1 = h * 0.15, mid = y1 + ha + h * 0.1, y2 = mid + h * 0.1;
  rr(ctx, bx, y1, bw, ha, 12); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 1.5; ctx.stroke();
  drawRich(ctx, d.a, bx + pad, y1 + pad, bw - pad * 2, f, []);
  rr(ctx, bx, y2, bw, hb, 12); ctx.fillStyle = hexA(C.secondary, 0.05); ctx.fill(); ctx.strokeStyle = show ? col : C.secondary; ctx.lineWidth = 2.5; ctx.stroke();
  var bi = b.indexOf(show ? d.o[d.ans] : '___');
  drawRich(ctx, b, bx + pad, y2 + pad, bw - pad * 2, f, bi >= 0 ? [{ s: bi, e: bi + (show ? d.o[d.ans].length : 3), c: show ? col : C.secondary, blank: !show }] : []);
  var r = Math.min(h * 0.06, 34 * k + 10);
  ctx.beginPath(); ctx.arc(w / 2, mid, r, 0, Math.PI * 2); ctx.fillStyle = show ? hexA(col, 0.15 + 0.1 * a) : '#f3f0ea'; ctx.fill(); ctx.strokeStyle = show ? col : C.border; ctx.lineWidth = 2; ctx.stroke();
  if (show) drawEmoji(ctx, R.ic, w / 2, mid, r * 1.1, a);
  else { ctx.font = font(r, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', w / 2, mid); }
  if (show) {
    ctx.save(); ctx.globalAlpha = a;
    fitFont(ctx, '常見字：' + R.w, 15 * k + 4, w * 0.4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.fillText('常見字：' + R.w, w / 2 + r + 12, mid);
    pill(ctx, d.zh, w / 2, Math.min(y2 + hb + h * 0.07, h * 0.94), col, 17 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 3. 選項比一比（整句、片語選項的刪去法） ===== */
var WHY = { logic: '和前後文矛盾', topic: '和文章主題無關', detail: '細節和文章不合', time: '時間不合' };
var WHY_KEYS = ['logic', 'topic', 'detail', 'time'];
var EL = [
  { src: '115 年會考', ctx: 'The king decided to pick a child in his land to take the high seat.', q: '“Come back on New Year’s Day and show me what you have grown, and I will ___.”',
    o: ['give you a piece of good land', 'choose a person to be the next king', 'put the beautiful ones in my castle', 'decide who will work in my garden'], a: 1,
    r: ['detail', null, 'topic', 'detail'], n: ['國王要選繼承人，不是送土地', '', '故事重點是選國王，不是收植物', '要選的是王位，不是花園工人'] },
  { src: '115 年會考', ctx: 'Sung told people that a small plant was growing from his seed.', q: 'He was ___. Soon, more and more children were also saying that they had something in their pots.',
    o: ['the last one to give up', 'the first one to share good news', 'the first one to bring his pot to the king', 'the only one to take good care of his plant'], a: 1,
    r: ['logic', null, 'detail', 'logic'], n: ['後面說「接著越來越多人」，他是第一個', '', '帶盆子進城堡是後來的事', 'Wong 也每天照顧，不是只有他'] },
  { src: '109 年會考', ctx: 'But there’s a problem: it’s a long way from home.', q: 'But before you decide whether it’s OK to have such a long commute, it’s best to know ___.',
    o: ['what else you can do', 'how you can enjoy it more', 'how it will change your life', 'what is the best way of commute for you'], a: 2,
    r: ['topic', 'logic', null, 'topic'], n: ['後文沒談還能做什麼', '後文都在說缺點，不是享受', '', '後文沒比較哪種交通方式'] },
  { src: '112 年會考', ctx: 'The quiz asked what words people use for something.', q: 'I just love Josh Katz’s new book! It’s about ___ in different parts of the US.',
    o: ['what things are called', 'how sports are played', 'why different languages are spoken', 'what words are often spelled differently'], a: 0,
    r: [null, 'topic', 'detail', 'detail'], n: ['', '書在講用字，不是運動', '都是英文，只是用字不同', '例子是說法不同，不是拼法'] },
  { src: '110 年會考', ctx: 'If it rains, we’ll move the party inside our home.', q: 'The weather report said that it may be rainy this weekend, but ___.',
    o: ['we have a plan if this happens', 'we could just wait for the rain to stop', 'we should be fine if the rain isn’t too heavy', 'we will let you know if we’ll still have the party'], a: 0,
    r: [null, 'logic', 'logic', 'logic'], n: ['', '下雨就搬進家裡，不是等雨停', '下雨就搬進室內，不管大小', '已經安排好，不用再通知'] },
  { src: '104 年會考', ctx: 'We can go shopping at Mimi’s Department Store; there we can walk around without getting wet.', q: 'If the weather is nice, I’m going to take you to Smith Farm. And ___.',
    o: ['we’ll agree with each other', 'don’t worry if it rains', 'we all love animals very much', 'don’t forget to check the weather'], a: 1,
    r: ['topic', null, 'topic', 'logic'], n: ['和天氣的安排無關', '', '百貨公司和動物無關', '阿姨已經安排好，不用 Mary 看天氣'] },
  { src: '107 年會考', ctx: 'The woman was talking to Robert, her pet snake.', q: '“Come here, Robert. You can’t stay on the bench like that. ___.”',
    o: ['The bench is broken', 'The seat has been taken', 'People will be scared by you', 'The paint of the bench is still wet'], a: 2,
    r: ['detail', 'detail', null, 'detail'], n: ['文中沒說長椅壞了', '文中沒說位子有人坐', '', '文中沒說油漆未乾'] },
  { src: '108 年會考', ctx: 'If you don’t try to like yourself first, no one else will.', q: 'It worries me more that ___.',
    o: ['you’re too shy to talk with people', 'you just don’t want to be like others', 'you don’t think you’re good enough', 'you don’t know what you’ve missed'], a: 2,
    r: ['detail', 'logic', null, 'topic'], n: ['信裡沒提到她害羞', '她其實想變得像女明星', '', '和「喜歡自己」無關'] },
  { src: '105 年會考', ctx: 'Molly worked in the shop as a waitress. When her boss planned to sell the shop, she bought it.', q: 'Before it was a bakery, this place ___ a small coffee shop.',
    o: ['used to be', 'would be', 'has been', 'is'], a: 0,
    r: [null, 'time', 'time', 'time'], n: ['', 'would 是「之後會」，這裡是以前', '現在完成式不合「以前是」', '咖啡店是以前，現在已經不是'] }
];
function elFull(d) { return d.q.replace('___', d.o[d.a]); }

/* ===== 4. 題組（會考原題；text 以空行分段，{n} 是空格） ===== */
var SETS = [{"src": "104 年會考 13–15 題", "title": "阿姨的歡迎信", "kind": "cloze", "text": "From: Lisa Clyne (lisaclyne@mail.com)\n\nTo: Mary Faber (maryfaber@mail.com)\n\nDate: Thursday, April 2, 2015\n\nSubject: Welcome\n\nDear Mary,\n\nUncle Billy and I are excited about your visit. The weather has {1} these days. Like today, it was sunny in the morning, but rained heavily at noon. So we’ve {2} : If the weather is nice, I’m going to take you to Smith Farm. They’re having a special horse show this week. I’m sure you’ll like it. And {3} . We can go shopping at Mimi’s Department Store; there we can walk around without getting wet. Rain or shine, we hope you will have a good time here.\n\nSee you tomorrow at the train station at 9:00 a.m.\n\nLove,\n\nAunt Lisa", "qs": [{"q": "", "o": ["got better", "been warm", "changed a lot", "become wet and cold"], "a": 2, "t": "post", "why": "線索在後一句：早上晴天、中午大雨 → 天氣變化很大 changed a lot。", "ev": "it was sunny in the morning, but rained heavily at noon"}, {"q": "", "o": ["made two plans for you", "worried about your trip to here", "decided to take you to a nice place", "prepared everything you’ve asked for"], "a": 0, "t": "post", "why": "冒號後面說了晴天去農場、下雨去百貨公司兩種安排 → made two plans for you。", "ev": "If the weather is nice"}, {"q": "", "o": ["we’ll agree with each other", "don’t worry if it rains", "we all love animals very much", "don’t forget to check the weather"], "a": 1, "t": "post", "why": "後面說去百貨公司「不會淋濕」→ 是下雨的備案：don’t worry if it rains。", "ev": "there we can walk around without getting wet"}]}, {"src": "107 年會考 16–18 題", "title": "公園裡的 Robert", "kind": "cloze", "text": "Robert likes to take a walk in the park after work. One day when he was walking in the park, he heard a woman calling his name. He stopped to look around, but didn’t see anything {1} . Shortly after Robert saw it, it was gone.\n\nThough Robert felt a little strange, he did not think about it too much and sat down for a rest on a bench in the park. Then he noticed the snake he had just seen {2} . Robert was too afraid to move away from the bench. Right at this moment, a woman behind him shouted, “Come here, Robert. You can’t stay on the bench like that. {3} .”\n\nIn surprise, Robert turned around and said to the woman, “Excuse me, but that’s not a very nice thing to say, and in fact some people say I’m handsome.”\n\n“I’m not talking to you,” said the woman. “I’m telling Robert, my pet snake, to get down from the bench, not you.”", "qs": [{"q": "", "o": ["like a snake", "that could move", "except a little snake", "that could make noise"], "a": 2, "t": "post", "why": "後一句說「他看到它，它就不見了」，後面又說 the snake he had just seen → 他只看到一條小蛇 except a little snake。", "ev": "Shortly after Robert saw it, it was gone"}, {"q": "", "o": ["climbing up the bench", "running after a woman", "stopping beside his feet", "falling down from a tree"], "a": 0, "t": "post", "why": "後一句說他嚇得不敢離開長椅 → 蛇正爬上長椅 climbing up the bench。", "ev": "Robert was too afraid to move away from the bench"}, {"q": "", "o": ["The bench is broken", "The seat has been taken", "People will be scared by you", "The paint of the bench is still wet"], "a": 2, "t": "whole", "why": "最後揭曉：女士叫的 Robert 是她的寵物蛇 → 「大家會被你嚇到」People will be scared by you。", "ev": "I’m telling Robert, my pet snake, to get down from the bench"}]}, {"src": "110 年會考 35–37 題", "title": "生日派對邀請信", "kind": "cloze", "text": "From: Mia Loren <mloren@qmail.com>\n\nTo: Dave Doddo <dd1225@qmail.com>\n\nDate: Tue, Oct 24, 2017 at 10:01 AM\n\nSubject: Daniel’s 5th Birthday Party – This Saturday!\n\nHello Dave,\n\nWe’re happy to invite you and your family to Daniel’s fifth birthday party this Saturday.\n\nWe know we told you that the party would be in {1} . However, we just moved to Carlton City last month, so the party won’t be in Pattersons Town. It’ll be at Mosman Garden right next to Victor Zoo, just across from our new apartment. Please don’t go to Northbank Park next to our old house.\n\nThe weather report said that it may be rainy this weekend, but {2} . If it rains, we’ll move the party inside our home. However, if we’re {3} and it is fine, we’ll still have the party at the garden.\n\nAgain, we’re all very happy and excited to welcome you to join us for some fun this weekend!\n\nBest, Mia, Sam & Daniel", "qs": [{"q": "", "o": ["Victor Zoo", "Carlton City", "Mosman Garden", "Northbank Park"], "a": 3, "t": "post", "why": "後面說「別去舊家旁邊的 Northbank Park」→ 原本說的地點就是 Northbank Park。", "ev": "Please don’t go to Northbank Park next to our old house"}, {"q": "", "o": ["we have a plan if this happens", "we could just wait for the rain to stop", "we should be fine if the rain isn’t too heavy", "we will let you know if we’ll still have the party"], "a": 0, "t": "post", "why": "後一句說下雨就移到家裡 → 已經有備案 we have a plan if this happens。", "ev": "If it rains, we’ll move the party inside our home"}, {"q": "", "o": ["crazy", "good", "lucky", "strong"], "a": 2, "t": "pre", "why": "However 前面說下雨的情況 → 這裡是運氣好、沒下雨 lucky。", "ev": "If it rains"}]}, {"src": "108 年會考 36–37 題", "title": "給 Maggie 的信", "kind": "cloze", "text": "Dear Maggie,\n\nI know you won’t be happy but I still have to say this again. It hurts me to think that you’re going to {1} . I know you’ve always wanted to be like those actresses with big eyes and slim legs, but in fact you are already beautiful. What you are born with makes you special because nobody looks the same as you.\n\nIt worries me more that {2} . But sadly, there’s no quick fix to this, not even with the doctor’s help. If you don’t try to like yourself first, no one else will. People like you not because of your face, but because of your heart. You need to understand this first. Until you understand this, nothing is going to be different even if you have this change.\n\nI truly hope you think this through again.\n\nLove,\n\nLinda", "qs": [{"q": "", "o": ["change the way you are", "give up being an actress", "travel with a theater group", "run away from your friends"], "a": 0, "t": "post", "why": "後面說「其實你已經很美了」→ Maggie 想改變自己的樣子 change the way you are。", "ev": "in fact you are already beautiful"}, {"q": "", "o": ["you’re too shy to talk with people", "you just don’t want to be like others", "you don’t think you’re good enough", "you don’t know what you’ve missed"], "a": 2, "t": "post", "why": "後面說「你不先喜歡自己，別人也不會」→ 擔心的是她覺得自己不夠好。", "ev": "If you don’t try to like yourself first, no one else will"}]}, {"src": "109 年會考 35–37 題", "title": "長途通勤", "kind": "cloze", "text": "After a lot of tests and interviews, you finally got into a good school or got a good job. But there’s a problem: it’s a long way from home. “Well, I can take the bus or drive,” you might think. But before you decide whether it’s OK to have such a long commute, it’s best to know {1} .\n\nHaving a long commute means you’ll get fewer hours of sleep, and that’ll make you feel tired easily. You’ll also have less time for friends and family, for exercise, or for a nice meal.\n\nA long commute not only eats up your time but also {2} . Studies show that people who have a long commute get fat easily and often have neck or back problems. It’s easier for them to have heart problems too. {3} . Studies find that these people get angry more often, feel less happy with their lives, and do less well at work.\n\nNow, does that good school or that good job still sound good to you?", "qs": [{"q": "", "o": ["what else you can do", "how you can enjoy it more", "how it will change your life", "what is the best way of commute for you"], "a": 2, "t": "whole", "why": "後面整段都在說通勤怎麼影響睡眠、時間、健康 → 要先知道它會怎麼改變你的生活。", "ev": "you’ll get fewer hours of sleep"}, {"q": "", "o": ["costs you money", "hurts your health", "makes traffic terrible", "kills the planet slowly"], "a": 1, "t": "post", "why": "後一句說容易變胖、脖子背痛、心臟問題 → 傷害健康 hurts your health。", "ev": "get fat easily and often have neck or back problems"}, {"q": "", "o": ["And that’s why", "But that’s not all", "And here’s an example", "But that can be stopped"], "a": 1, "t": "conn", "why": "前面說身體，後面又加上心情和工作 → 還不只這樣 But that’s not all（補充）。", "ev": "get angry more often"}]}, {"src": "115 年會考 40–43 題", "title": "國王的種子", "kind": "cloze", "text": "A long time ago, there was an old king who had no child of his own. The king was worried that his land would fall into the wrong hands after his death, so he decided to pick a child in his land to take the high seat. One day, he called all the children to his castle and gave each of them a seed. “Come back on New Year’s Day and show me what you have grown,” he said to them, “and I will {1} .”\n\nEvery child brought their seeds home carefully. One of the children, Wong, planted his seed in a pot. He gave it water every day and made sure there was sun to help it grow. {2} .\n\nThen, Sung, the child of the richest family in the land, told people that a small plant was growing from his seed. He was {3} . Everyone excitedly said that he would be king. Soon, one after another, more and more children were also saying that they had something in their pots. But Wong still didn’t find anything in his.\n\nOn the big day, when Wong brought his pot to the castle, he saw all the other children carrying interesting plants. Some had flowers in the shape of a bird, and some had grasses of different colors. Everyone proudly showed their plants to the king, but the king looked unhappy until he saw Wong’s pot. “I boiled the seeds before I gave them out, so no plants could grow from them.” The king looked seriously at the children. “There is only one child who is {4} enough to be king.”\n\nTen years later, the king died. On his deathbed, he was not worried because he knew Wong would be a good king.", "qs": [{"q": "", "o": ["give you a piece of good land", "choose a person to be the next king", "put the beautiful ones in my castle", "decide who will work in my garden"], "a": 1, "t": "pre", "why": "前面說國王沒有孩子、要選一個孩子接位 → choose a person to be the next king。", "ev": "he decided to pick a child in his land to take the high seat"}, {"q": "", "o": ["But he lost his pot a few weeks later", "Months passed but nothing grew from it", "But soon the plant that grew from it died", "The seed grew into a big tree in a short time"], "a": 1, "t": "post", "why": "後面說 Wong 的盆子裡還是什麼都沒有 → 過了幾個月什麼都沒長出來。", "ev": "But Wong still didn’t find anything in his"}, {"q": "", "o": ["the last one to give up", "the first one to share good news", "the first one to bring his pot to the king", "the only one to take good care of his plant"], "a": 1, "t": "post", "why": "後面說「接著越來越多孩子也這麼說」→ Sung 是第一個說有好消息的人。", "ev": "more and more children were also saying"}, {"q": "", "o": ["wise", "strong", "honest", "popular"], "a": 2, "t": "whole", "why": "種子煮過根本長不出來，只有 Wong 帶空盆來 → 誠實的 honest。", "ev": "I boiled the seeds before I gave them out"}]}, {"src": "105 年會考 35–38 題", "title": "Molly 的麵包店", "kind": "cloze", "text": "It was 11 p.m. and Molly walked out of her bakery. She turned and looked at her store one last time. She wanted to remember what it {1} at the moment. A few hours later, people would come and clean out everything in the store. A young man had bought it. He {2} it into a flower shop.\n\nBefore it was a bakery, this place {3} a small coffee shop. Molly worked in the shop as a waitress. But taking orders was never Molly’s dream; baking was. When she knew her boss planned to sell the shop, she borrowed money and bought it.\n\nHer bakery had been open for thirty years. Thirty very wonderful years. However, it would all come to an end tonight. Molly {4} the bakery to be a family business. But her daughter was never interested in baking. Molly did not want her business in a stranger’s hands, so after some serious thinking, she decided to close it.\n\n“Goodbye, my dear old friend,” Molly looked at the store, whispering.", "qs": [{"q": "", "o": ["had looked like", "looked like", "would look like", "has looked like"], "a": 1, "t": "tense", "why": "故事用過去式，at the moment 是「當下」那一刻的樣子 → looked like。", "ev": "at the moment"}, {"q": "", "o": ["had changed", "changed", "was going to change", "has changed"], "a": 2, "t": "tense", "why": "店才剛賣掉、之後才會改裝 → 過去的未來 was going to change。", "ev": "A few hours later"}, {"q": "", "o": ["used to be", "would be", "has been", "is"], "a": 0, "t": "tense", "why": "在變成麵包店以前，這裡「曾經是」咖啡店 → used to be。", "ev": "Before it was a bakery"}, {"q": "", "o": ["had wanted", "has wanted", "would want", "will want"], "a": 0, "t": "tense", "why": "「本來希望」麵包店變成家族事業，是比今晚更早的想法 → had wanted。", "ev": "Her bakery had been open for thirty years"}], "note": "故事用過去式講「今晚」，比今晚更早的事用過去完成式，之後才要發生的事用 would ＋ 原形或 was going to。"}];

/* ===== 5. 講師場景 ===== */
var TOPICS = { pre: { name: '線索在前面' }, post: { name: '線索在後面' }, conn: { name: '轉折與連接詞' }, tense: { name: '動詞時態' }, whole: { name: '全文大意' } };
var TOPIC_KEYS = ['pre', 'post', 'conn', 'tense', 'whole'];
var PANELS = {
  what: { title: '會考克漏字長什麼樣？', cols: [
    { h: '一篇短文', c: 'teal', rows: [['📄', '信件、故事、文章', ''], ['🔢', '2～4 個空格', '']] },
    { h: '選項', c: 'purple', rows: [['🧩', '單字、片語', ''], ['📝', '常常是一整句', '']] },
    { h: '要看什麼', c: 'warning', rows: [['👀', '前後文的意思', ''], ['🧭', '整篇在講什麼', '']] }] },
  read: { title: '做克漏字的順序', cols: [
    { h: '① 先讀完整篇', c: 'teal', rows: [['📖', '遇到空格先跳過', ''], ['🧭', '抓住大意和語氣', '']] },
    { h: '② 一空一空找線索', c: 'warning', rows: [['⬅️', '前一句', ''], ['➡️', '後一句、甚至更後面', '']] },
    { h: '③ 填好再讀一遍', c: 'success', rows: [['✅', '前後通順才算對', '']] }] },
  flow: { title: '克漏字解題四步驟', cols: [
    { h: '① 讀全文', c: 'teal', rows: [['📖', '空格先跳過', '']] },
    { h: '② 找線索', c: 'warning', rows: [['🔎', '前後句、連接詞', '']] },
    { h: '③ 比選項', c: 'primary', rows: [['✂️', '刪掉矛盾、離題的', '']] },
    { h: '④ 填回去讀', c: 'success', rows: [['✅', '整段唸一遍', '']] }] },
  sum: { title: '總整理：克漏字', cols: [
    { h: '線索在哪', c: 'warning', rows: [['➡️', '後一句最常見', ''], ['⏭️', '有時隔好幾句', '']] },
    { h: '連接詞', c: 'purple', rows: [['↔️', 'but、however：相反', ''], ['➡️', 'so：結果', '']] },
    { h: '整句選項', c: 'primary', rows: [['✂️', '刪掉矛盾、離題的', ''], ['🧭', '要符合全文主題', '']] }] }
};
function czScene(i, startAt, now) { var st = clamp(Math.floor((now - startAt - 900) / 2000) + 1, 0, 2); return { st: st, at: startAt + 900 + (st - 1) * 2000 }; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st;
  if (s.type === 'cz') { st = czScene(s.i, startAt, now); drawThree(ctx, w, h, CZ[s.i], st.st, st.at, now); }
  else if (s.type === 'conn') drawConn(ctx, w, h, CN[s.i], startAt + 300, now);
  else if (s.type === 'elim') { var n = elOrder(EL[s.i]).length + 1; st = clamp(Math.floor((now - startAt - 1200) / 1600) + 1, 0, n); drawElim(ctx, w, h, EL[s.i], st, startAt + 1200 + (st - 1) * 1600, now, WHY); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：線索在哪 ===== */
var cz = { i: 0, step: 0, stepAt: 0, auto: true };
function czRender() {
  var el = $('czSel');
  if (!el.options.length) el.innerHTML = CZ.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + d.cur) + '</option>'; }).join('');
  el.value = String(cz.i);
  var d = CZ[cz.i], s = czFill(d, d.cur, true);
  $('czNote').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br><span style="color:' + C.warning + '">線索在' + SIDE[d.side] + (d.far ? '（隔了好幾句）' : '') + '：' + esc(d.zh) + '</span>';
  $('czStepBtn').disabled = cz.step >= 2;
}
function czPick(v) { cz.i = +v; cz.step = 0; cz.stepAt = performance.now(); cz.auto = true; czRender(); }
function czStep() { if (cz.step < 2) { cz.step++; cz.stepAt = performance.now(); cz.auto = false; czRender(); } }
function czReplay() { cz.step = 0; cz.stepAt = performance.now(); cz.auto = true; czRender(); }
function czTick(now) { if (cz.auto && cz.step < 2 && now - cz.stepAt > (cz.step === 0 ? 1600 : 2000)) { cz.step++; cz.stepAt = now; czRender(); } }
var zq = makeQuiz({
  p: 'czq', items: CZ, n: 8, type: 'side', pool: 'side', name: '線索在哪', title: '🔍 挑戰：這個空格的線索在哪裡？（每輪 8 題）',
  opts: function () { return SIDE_KEYS.map(function (q) { return SIDE[q]; }); }, ans: function (d) { return SIDE_KEYS.indexOf(d.side); },
  qHtml: function (d) {
    return '<div class="hint" style="margin:0">' + esc(d.pre) + '</div><div class="en" style="margin:4px 0">' + blankHtml(d.cur) + '</div><div class="hint" style="margin:0">' + (d.far ? '（…）' : '') + esc(d.nxt) + '</div>' +
      '<div class="hint" style="margin-top:6px">答案是 <b class="en">' + esc(d.ans) + '</b>。線索在哪裡？</div>';
  },
  qText: function (d) { return d.cur + '（線索在哪？）'; },
  t: function (d) { return d.t; }, cat: function (d) { return 'cz:' + d.side; }, why: function (d) { return d.zh; }, full: czFull
});

/* ===== 7. 分頁：轉折與連接 ===== */
var cn = { i: 0, changeAt: 0 };
function cnRender() {
  buildChips('cnSel', CN.map(function (d, i) { return { k: i, label: REL[d.rel].ic + ' ' + (i + 1) }; }), cn.i, function (q) { cn.i = q; cn.changeAt = performance.now(); cnRender(); });
  var d = CN[cn.i], s = cnFull(d), R = REL[d.rel];
  $('cnOut').innerHTML = srcTag(d.src) + sayBtn(enKey(s)) + '<span class="en">' + esc(s) + '</span><br><span style="color:' + C[R.c] + '">' + R.ic + ' ' + R.lab + '：' + esc(d.zh) + '</span>';
}
var nq = makeQuiz({
  p: 'cnq', items: CN, n: 8, type: 'conn', pool: 'conn', name: '轉折與連接', title: '🔗 挑戰：選出最合適的連接詞（每輪 8 題）',
  opts: function (d) { return d.o.slice(); }, ans: function (d) { return d.ans; },
  qHtml: function (d) { return '<span class="en">' + esc(d.a) + '</span><br>' + blankHtml(d.b); },
  qText: function (d) { return d.a + ' ' + d.b; },
  t: function () { return 'conn'; }, cat: function (d) { return 'cn:' + d.rel; }, why: function (d) { return REL[d.rel].lab + '：' + d.zh; }, full: cnFull
});

/* ===== 8. 分頁：選項比一比 ===== */
var el = { i: 0, step: 0, stepAt: 0, auto: true };
function elRender() {
  var s = $('cmSel');
  if (!s.options.length) s.innerHTML = EL.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + d.q) + '</option>'; }).join('');
  s.value = String(el.i);
  var d = EL[el.i], f = elFull(d), n = elOrder(d).length + 1;
  $('cmNote').innerHTML = sayBtn(enKey(f)) + '<b class="en">' + esc(f) + '</b>';
  $('cmStepBtn').disabled = el.step >= n;
}
function elPick(v) { el.i = +v; el.step = 0; el.stepAt = performance.now(); el.auto = true; elRender(); }
function elStep() { if (el.step < elOrder(EL[el.i]).length + 1) { el.step++; el.stepAt = performance.now(); el.auto = false; elRender(); } }
function elReplay() { el.step = 0; el.stepAt = performance.now(); el.auto = true; elRender(); }
function elTick(now) { var n = elOrder(EL[el.i]).length + 1; if (el.auto && el.step < n && now - el.stepAt > (el.step === 0 ? 1800 : 1600)) { el.step++; el.stepAt = now; elRender(); } }
var EQ = [];
EL.forEach(function (d, i) { elOrder(d).forEach(function (j) { EQ.push({ e: i, j: j }); }); });
var eq = makeQuiz({
  p: 'cmq', items: EQ, n: 8, type: 'cmp', pool: 'cmp', name: '選項比一比', title: '✂️ 挑戰：這個選項為什麼不對？（每輪 8 題）',
  opts: function () { return WHY_KEYS.map(function (q) { return WHY[q]; }); }, ans: function (x) { return WHY_KEYS.indexOf(EL[x.e].r[x.j]); },
  qHtml: function (x) {
    var d = EL[x.e];
    return '<div class="hint" style="margin:0">' + esc(d.ctx) + '</div>' + blankHtml(d.q) + '<div class="hint" style="margin-top:6px">為什麼不選 <b class="en" style="color:' + C.primary + '">(' + 'ABCD'[x.j] + ') ' + esc(d.o[x.j]) + '</b>？</div>';
  },
  qText: function (x) { var d = EL[x.e]; return d.q + '（刪 ' + d.o[x.j] + '？）'; },
  t: function (x) { var r = EL[x.e].r[x.j]; return r === 'time' ? 'tense' : r === 'topic' ? 'whole' : 'post'; },
  cat: function (x) { return 'cm:' + EL[x.e].r[x.j]; }, why: function (x) { return EL[x.e].n[x.j]; }, full: function (x) { return elFull(EL[x.e]); }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  CZ.forEach(function (d) { out.push(czFill(d, d.cur, true)); });
  CN.forEach(function (d) { out.push(cnFull(d)); });
  EL.forEach(function (d) { out.push(elFull(d)); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.t02 = {
  tabs: [{ id: 'side', label: '🔍 線索在哪' }, { id: 'conn', label: '🔗 轉折與連接' }, { id: 'cmp', label: '✂️ 選項比一比' }],
  mindmap: {
    title: '會考克漏字',
    root: { t: '克漏字：讀懂前後文', kids: [
      { t: '🧭 四步驟', kids: [{ t: '① 先讀全文，空格跳過' }, { t: '② 找線索' }, { t: '③ 比選項' }, { t: '④ 填回去讀一遍' }] },
      { t: '🔍 線索在哪', kids: [{ t: '最常在後一句', en: 'Like today, it was sunny in the morning, but rained heavily at noon.' }, { t: '也可能在前一句：However 前後相反' }, { t: '可能隔好幾句' }] },
      { t: '🔗 轉折與連接', kids: [{ t: '相反：but、however' }, { t: '因果：so、because' }, { t: '舉例：For example' }, { t: '補充：also、besides' }, { t: '故事時態：更早 had p.p.；之後 would' }] },
      { t: '✂️ 整句選項比一比', kids: [{ t: '和前後文矛盾 → 刪' }, { t: '離題 → 刪' }, { t: '細節不合、順序不對 → 刪' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: '只讀空格那一句' }, { t: '被熟悉的字吸引' }, { t: '沒填回去再讀一遍' }] }
    ] }
  },
  topicTitle: '各題型正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: [], fill: [], clozes: [], sets: SETS },
  stat2: {
    title: '🔍 找線索：前面、後面、本句',
    groups: SIDE_KEYS.map(function (q, i) { return { label: SIDE[q], cats: ['cz:' + q], color: function () { return C[['teal', 'warning', 'purple'][i]]; } }; })
  },
  recTypes: { side: { label: '🔍 線索在哪', c: '--warning' }, conn: { label: '🔗 轉折與連接', c: '--purple' }, cmp: { label: '✂️ 選項比一比', c: '--primary' } },
  pools: [{ id: 'side', label: '線索在哪錯題', cls: 'blue' }, { id: 'conn', label: '連接詞錯題', cls: 'purple' }, { id: 'cmp', label: '選項比一比錯題', cls: 'green' }],
  demoTitle: '🧭 克漏字解題示範：讀全文 → 找線索 → 比選項',
  demoHint: '💡 克漏字四步驟：① 先把整篇讀一遍，空格先跳過；② 一空一空找線索，前一句、後一句，有時候隔好幾句；③ 整句選項用刪去法，刪掉和前後文矛盾、和主題無關的；④ 填好後整段再讀一遍。',
  prTips: '<b class="ttl">📌 會考克漏字常見考法</b>' +
    '<div>① <span class="hl">線索最常在後一句：The weather has ___ these days. Like today, it was sunny in the morning, but rained heavily at noon.</span>（104 年會考）。</div>' +
    '<div>② <span class="hlt">連接詞題看兩句的關係：相反用 But / However，補充用 Also / That’s not all，舉例用 For example</span>。</div>' +
    '<div>③ <span class="hlg">故事用過去式時，「更早」用過去完成式、「之後才要」用 would ／ was going to</span>（105 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { pre: 'teal', post: 'warning', conn: 'purple', tense: 'secondary', whole: 'success' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    czRender(); zq.start();
    cnRender(); nq.start();
    elRender(); eq.start();
  },
  onTab: function (id, now) {
    if (id === 'side') { cz.step = 0; cz.stepAt = now; cz.auto = true; czRender(); }
    if (id === 'conn') cn.changeAt = now;
    if (id === 'cmp') { el.step = 0; el.stepAt = now; el.auto = true; elRender(); }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'side') { czTick(now); c = fitCanvas('cvSide'); if (c) drawThree(c.ctx, c.w, c.h, CZ[cz.i], cz.step, cz.stepAt, now); }
    else if (tab === 'conn') { c = fitCanvas('cvConn'); if (c) drawConn(c.ctx, c.w, c.h, CN[cn.i], cn.changeAt, now); }
    else if (tab === 'cmp') { elTick(now); c = fitCanvas('cvElim2'); if (c) drawElim(c.ctx, c.w, c.h, EL[el.i], el.step, el.stepAt, now, WHY); }
  },
  retry: function (pool, items) {
    if (pool === 'conn') { goTab('conn'); nq.start(items); scrollToId('cnqCard'); }
    else if (pool === 'cmp') { goTab('cmp'); eq.start(items); scrollToId('cmqCard'); }
    else { goTab('side'); zq.start(items); scrollToId('czqCard'); }
  }
};
return {
  czPick: czPick, czStep: czStep, czReplay: czReplay, elPick: elPick, elStep: elStep, elReplay: elReplay,
  _: { SIDE: SIDE, CZ: CZ, REL: REL, CN: CN, WHY: WHY, EL: EL, EQ: EQ, SETS: SETS, PANELS: PANELS, cz: cz, cn: cn, el: el, zq: zq, nq: nq, eq: eq,
    czFill: czFill, czFull: czFull, czMarks: czMarks, cnFull: cnFull, elFull: elFull, czRender: czRender, cnRender: cnRender, elRender: elRender,
    drawThree: drawThree, drawConn: drawConn, drawElim: function (ctx, w, h, d, st, sa, now) { drawElim(ctx, w, h, d, st, sa, now, WHY); }, allEn: allEn }
};
})();
