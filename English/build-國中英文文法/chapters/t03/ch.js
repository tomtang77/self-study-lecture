/* ===== T3 閱讀理解：主旨與細節 ===== */
var T03 = (function () {

/* ===== 1. 先看題目：k 是題型，kw 是題目裡判斷題型的關鍵字 ===== */
var QT = {
  main: { lab: '主旨題', c: 'teal', how: '看全篇：第一段、最後一段、一直重複的字', ic: '📄' },
  detail: { lab: '細節題', c: 'warning', how: '圈出題目的關鍵字，回文章找同一句', ic: '🔎' },
  tf: { lab: '是非題', c: 'purple', how: '四個選項逐一回文章核對，刪掉錯的', ic: '✔️' },
  purpose: { lab: '作者目的、看法', c: 'secondary', how: '想一想：作者為什麼這樣寫、他的語氣是什麼', ic: '✍️' }
};
var QT_KEYS = ['main', 'detail', 'tf', 'purpose'];
var QS = [
  { src: '112 年會考', q: 'What is the reading mostly about?', k: 'main', kw: ['mostly about'], why: 'mostly about（主要在講什麼）→ 主旨題' },
  { src: '108 年會考', q: 'Which is the best title for this reading?', k: 'main', kw: ['best title'], why: 'best title（最適合的標題）→ 主旨題' },
  { src: '104 年會考', q: 'What lesson can we learn from Froggie’s story?', k: 'main', kw: ['lesson'], why: 'lesson（故事的道理）→ 看整個故事的結局，是主旨題' },
  { src: '114 年會考', q: 'What do we learn from the first paragraph?', k: 'main', kw: ['first paragraph'], why: '問「第一段」在講什麼 → 段落主旨' },
  { src: '113 年會考', q: 'Why did Philip go out?', k: 'detail', kw: ['Why', 'Philip go out'], why: 'Why ＋ 特定事件 → 回文章找 go out 那一句' },
  { src: '114 年會考', q: 'How did the writer help Rex?', k: 'detail', kw: ['How', 'help Rex'], why: 'How ＋ 特定事件 → 找作者怎麼幫 Rex' },
  { src: '114 年會考', q: 'What is Rolling Acres?', k: 'detail', kw: ['Rolling Acres'], why: '問一個特定名稱 → 回文章找 Rolling Acres 出現的地方' },
  { src: '113 年會考', q: 'Why was Philip’s father angry?', k: 'detail', kw: ['Why', 'angry'], why: 'Why ＋ angry → 找爸爸生氣的那一段' },
  { src: '112 年會考', q: 'Which is true about Marie Colvin?', k: 'tf', kw: ['true'], why: 'Which is true → 四個選項都要核對，是非題' },
  { src: '104 年會考', q: 'What do we know about Froggie?', k: 'tf', kw: ['What do we know'], why: 'What do we know（我們知道什麼）→ 沒有特定關鍵字，要逐一核對選項' },
  { src: '108 年會考', q: 'What does the report NOT suggest?', k: 'tf', kw: ['NOT'], why: 'NOT → 找「文章沒說」的那一個，是非題' },
  { src: '110 年會考', q: 'What will NOT get you BeautiMed points?', k: 'tf', kw: ['NOT'], why: 'NOT → 三個有、一個沒有，逐一核對' },
  { src: '109 年會考', q: 'What does the writer think about the Inuit people in Kivalina?', k: 'purpose', kw: ['writer think'], why: '問作者的想法 → 作者看法題' },
  { src: '113 年會考', q: 'Why does the writer talk about doctors and a health center in the reading?', k: 'purpose', kw: ['Why does the writer'], why: '問作者「為什麼這樣寫」→ 寫作目的題' },
  { src: '115 年會考', q: 'Why does the title say “Glass Bottles’ Second Life”?', k: 'purpose', kw: ['Why does the title'], why: '問標題為什麼這樣下 → 寫作目的題' }
];
function kwMarks(text, kws, c) {
  var m = [];
  kws.forEach(function (k) { var i = text.indexOf(k); if (i >= 0) m.push({ s: i, e: i + k.length, c: c }); });
  return m;
}
function drawQType(ctx, w, h, d, startAt, now) {
  var k = textK(w, h), t = now - startAt, T = QT[d.k], col = C[T.c], hl = t > 900, show = t > 1800, a = clamp((t - 1800) / 600, 0, 1);
  fitFont(ctx, '先看題目：這是哪一類題？', 22 * k + 4, w * 0.9, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('先看題目：這是哪一類題？', w / 2, h * 0.08);
  var bw = w * 0.86, bx = (w - bw) / 2, pad = 16, f = 26 * k + 6, txt = 'Q: ' + d.q, th;
  for (var n = 0; n < 10; n++) { th = richHeight(ctx, txt, bw - pad * 2, f); if (th <= h * 0.3) break; f *= 0.9; }
  var by = h * 0.17;
  rr(ctx, bx, by, bw, th + pad * 2, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = show ? col : C.border; ctx.lineWidth = 2; ctx.stroke();
  drawRich(ctx, txt, bx + pad, by + pad, bw - pad * 2, f, hl ? kwMarks(txt, d.kw, C.warning) : []);
  if (!show) return;
  var y = by + th + pad * 2 + h * 0.1;
  ctx.save(); ctx.globalAlpha = a;
  pill(ctx, T.ic + ' ' + T.lab, w / 2, y, col, 22 * k + 4, 10, w - 8);
  fitFont(ctx, T.how, 17 * k + 4, w * 0.92, false); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.fillText(T.how, w / 2, y + h * 0.11);
  if (t > 2600) { ctx.globalAlpha = clamp((t - 2600) / 600, 0, 1); fitFont(ctx, d.why, 15 * k + 4, w * 0.92, false); ctx.fillStyle = C.muted; ctx.fillText(d.why, w / 2, y + h * 0.2); }
  ctx.restore();
}

/* ===== 2. 找證據：sents 是文章裡的幾句，ev 是證據句的位置；kw 是題目關鍵字，match 是證據句裡對應的字；para 是「文章說法 ⇄ 選項說法」 ===== */
var EV = [
  { src: '113 年會考', q: 'Why did Philip go out?', ans: 'To buy food for his brother.', t: 'detail', kw: ['Why', 'go out'], ev: 2, match: ['take Jason out for some food'],
    sents: ['Jason was hungry and kept crying.', 'But Philip couldn’t cook and their father was not home yet.', 'So Philip decided to take Jason out for some food.', 'Half an hour later, when they came back home, Philip was surprised.'],
    para: ['take Jason out for some food', 'To buy food for his brother'] },
  { src: '114 年會考', q: 'How did the writer help Rex?', ans: 'By making him exercise.', t: 'detail', kw: ['help Rex'], ev: 1, match: ['take him for a walk every evening'],
    sents: ['We went to see Rex in the hospital that day after school.', 'Two weeks later, Rex was much better, and we decided to take him for a walk every evening.', 'Soon he could happily run and jump again.'],
    para: ['take him for a walk every evening', 'making him exercise'] },
  { src: '107 年會考', q: 'What does the reading say about shaking?', ans: 'Shaking themselves dry may help animals run faster in dangerous moments.', t: 'tf', kw: ['shaking'], ev: 2, match: ['harder to run'],
    sents: ['The study found that animal shaking begins with the head and ends with the tail.', 'Smaller animals must shake faster than bigger animals to get water off.', 'Being wet makes animals heavier, and that makes it harder to run.', 'In the animal world, how fast an animal can run often decides whether it will live or not.'],
    para: ['wet → heavier → harder to run', 'shaking dry may help animals run faster'] },
  { src: '107 年會考', q: 'What can we learn from the reading?', ans: 'Larger animals get themselves drier at each shake than smaller animals.', t: 'tf', kw: ['learn'], ev: 2, match: ['Bigger animals', 'fewer shakes'],
    sents: ['A wet dog can throw off half the water on its body by shaking for less than a second.', 'In one second, a rat can shake 18 times, a dog 6 times, and a bear 4 times.', 'Bigger animals can get their bodies dry with fewer shakes.'],
    para: ['Bigger animals … with fewer shakes', 'Larger animals get drier at each shake'] },
  { src: '113 年會考', q: 'Why is Chen Bing-Hong’s job important in the example he gave?', ans: 'It helps people think of special moments in the past.', t: 'detail', kw: ['important', 'example'], ev: 3, match: ['brought back to the days with his teacher'],
    sents: ['It was very old and half of its cover was lost.', 'Its owner still wanted to keep it because it was a gift from a teacher.', 'When he got his book back, he was very surprised at the new-old book.', 'He felt he was brought back to the days with his teacher.'],
    para: ['brought back to the days with his teacher', 'think of special moments in the past'] },
  { src: '112 年會考', q: 'Which is true about Marie Colvin?', ans: 'The experience in Sri Lanka did not change her way of reporting news.', t: 'tf', kw: ['true'], ev: 2, match: ['never stopped her'],
    sents: ['When she was a student at Yale University, Colvin decided that she wanted to be a reporter.', 'When she was reporting on the war in Sri Lanka, she lost her left eye.', 'But that never stopped her.', 'Colvin was killed when the house she was staying in was attacked.'],
    para: ['that never stopped her', 'did not change her way of reporting'] },
  { src: '114 年會考（節錄）', q: 'What is Rolling Acres?', ans: 'A vacation farm.', t: 'detail', kw: ['Rolling Acres'], ev: 2, match: ['go on vacation'],
    sents: ['Libby’s grandparents started Rolling Acres in 1970.', 'Rolling Acres used to be just a sheep farm.', 'Now it has become a popular place for families to go on vacation.', 'Visitors can pick fruits, collect eggs, and feed the animals.'],
    para: ['a popular place for families to go on vacation', 'A vacation farm'] },
  { src: '109 年會考', q: 'What does the reading say about the Arctic ice?', ans: 'The Arctic ice helped the Inuit people in Kivalina during bad weather.', t: 'detail', kw: ['Arctic ice'], ev: 2, match: ['Arctic ice', 'terrible wind and rain'],
    sents: ['Over the past twenty years, winters have become warmer.', 'These changes have made it harder to live by hunting and fishing.', 'What’s worse, there is no Arctic ice thick enough to keep them safe from terrible wind and rain.'],
    para: ['ice … keep them safe from terrible wind and rain', 'helped … during bad weather'] },
  { src: '113 年會考', q: 'Why was Philip’s father angry?', ans: 'The police didn’t believe what he said.', t: 'detail', kw: ['angry'], ev: 2, match: ['didn’t believe him'],
    sents: ['Philip’s father was very angry and kept shouting, “I didn’t do anything wrong!”', '“I forgot my keys and was just trying to get into MY OWN HOUSE!”', 'But the police didn’t believe him until Philip ran to them and explained everything.'],
    para: ['the police didn’t believe him', 'The police didn’t believe what he said'] }
];
var EV_ST = ['先看題目，再回文章找', '① 圈出題目的關鍵字', '② 找到證據句', '③ 選項是證據句的「換句話說」'];
function drawEv(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 700, 0, 1);
  fitFont(ctx, EV_ST[step], 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(EV_ST[step], w / 2, h * 0.065);
  var bw = w * 0.9, bx = (w - bw) / 2, pad = 10, qt = 'Q: ' + d.q, f = 19 * k + 5, qh, hs, gap = h * 0.018, avail = h * (step >= 3 ? 0.62 : 0.78);
  for (var n = 0; n < 12; n++) {
    qh = richHeight(ctx, qt, bw - pad * 2, f * 1.05) + pad * 2;
    hs = d.sents.map(function (s, i) { return richHeight(ctx, s, bw - pad * 2 - f * 1.6, f) + pad * 2; });
    if (qh + hs.reduce(function (x, y) { return x + y; }, 0) + gap * (hs.length + 1) <= avail) break;
    f *= 0.9;
  }
  var y = h * 0.12;
  rr(ctx, bx, y, bw, qh, 10); ctx.fillStyle = hexA(C.secondary, 0.06); ctx.fill(); ctx.strokeStyle = C.secondary; ctx.lineWidth = 2; ctx.stroke();
  ctx.save(); ctx.font = font(f * 1.05, true, true);
  drawRich(ctx, qt, bx + pad, y + pad, bw - pad * 2, f * 1.05, step >= 1 ? kwMarks(qt, d.kw, C.warning) : []);
  ctx.restore();
  y += qh + gap * 1.6;
  d.sents.forEach(function (s, i) {
    var isEv = i === d.ev && step >= 2, dim = step >= 2 && !isEv;
    ctx.save(); if (dim) ctx.globalAlpha = step === 2 ? 1 - 0.55 * a : 0.45;
    rr(ctx, bx, y, bw, hs[i], 10); ctx.fillStyle = isEv ? hexA(C.warning, 0.1) : '#fff'; ctx.fill(); ctx.strokeStyle = isEv ? C.warning : C.border; ctx.lineWidth = isEv ? 2.5 : 1.2; ctx.stroke();
    ctx.font = font(f * 0.9, true); ctx.fillStyle = isEv ? C.warning : C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('①②③④⑤'[i], bx + pad, y + pad + f * 0.75);
    drawRich(ctx, s, bx + pad + f * 1.6, y + pad, bw - pad * 2 - f * 1.6, f, isEv ? kwMarks(s, d.match, C.warning) : step >= 1 ? kwMarks(s, d.kw, C.warning) : []);
    ctx.restore();
    y += hs[i] + gap;
  });
  if (step >= 3) {
    ctx.save(); ctx.globalAlpha = a;
    var py = Math.min(y + h * 0.06, h * 0.84);
    pill(ctx, '✓ ' + d.ans, w / 2, py, C.success, 18 * k + 4, 8, w - 8);
    var line = '文章：' + d.para[0] + '　⇄　選項：' + d.para[1];
    fitFont(ctx, line, 15 * k + 4, w * 0.94, false); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(line, w / 2, py + h * 0.085);
    ctx.restore();
  }
}

/* ===== 3. 主旨題的刪去法 ===== */
var WHY = { narrow: '只講到一部分（太窄）', broad: '範圍太大（太廣）', wrong: '和文章意思不合', none: '文章沒提到' };
var WHY_KEYS = ['narrow', 'broad', 'wrong', 'none'];
var MN = [
  { src: '112 年會考', ctx: '文章：Colvin 大學立志當記者 → 進報社、到各地採訪 → 失去左眼仍不退縮 → 在 Homs 殉職', q: 'What is the reading mostly about?',
    o: ['Marie Colvin’s war reports.', 'Marie Colvin’s working life.', 'Marie Colvin’s schooldays at Yale.', 'Marie Colvin’s experiences in Homs.'], a: 1, t: 'main',
    r: ['narrow', null, 'narrow', 'narrow'], n: ['戰地報導只是她工作的一部分', '', '只有第二段開頭提到', '只有最後一段'] },
  { src: '104 年會考', ctx: '故事：Froggie 跳進冷水鍋 → 水慢慢變熱 → 他覺得很舒服 → 睡著再也沒醒來', q: 'What lesson can we learn from Froggie’s story?',
    o: ['Life is too short; one should live it to the fullest.', 'Those who use their time well will win in the end.', 'People are blind to problems that slowly get worse over time.', 'It is difficult to give up old habits, but easy to pick up new ones.'], a: 2, t: 'main',
    r: ['none', 'none', null, 'none'], n: ['故事沒談人生短暫', '故事沒談善用時間', '', '故事沒談改掉舊習慣'] },
  { src: '114 年會考', ctx: '第一段：Libby 五點起床拖地、拿信、準備接待遊客；教小朋友餵小羊', q: 'What do we learn from the first paragraph?',
    o: ['What Libby does at Rolling Acres.', 'What visitors think of Rolling Acres.', 'Why Libby’s grandparents started Rolling Acres.', 'What the Larson family’s plans are for Rolling Acres.'], a: 0, t: 'main',
    r: [null, 'none', 'none', 'none'], n: ['', '第一段沒寫遊客的想法', '只說哪一年開的，沒說為什麼', '第一段沒提到未來計畫'] },
  { src: '109 年會考', ctx: '文章：Kivalina 可能被海淹沒 → 生活越來越難 → 搬村缺錢 → 還有團體在努力、居民在祈禱', q: 'What can we learn about Kivalina?',
    o: ['It is waiting to shine.', 'It has become history.', 'It is fighting for one last hope.', 'It has given up its chance to rise.'], a: 2, t: 'main',
    r: ['wrong', 'wrong', null, 'wrong'], n: ['快被淹沒，不是等著發光', '還沒消失，大家還在努力', '', '他們沒放棄，還在想辦法'] },
  { src: '113 年會考', ctx: '文章：Chen 把自己當「書的醫生」；大圖書館像醫院修大問題，他的店像衛生所修小問題', q: 'Why does the writer talk about doctors and a health center in the reading?',
    o: ['To explain Chen’s services.', 'To talk about Chen’s future plans.', 'To explain Chen’s love for books.', 'To show why bookstores are important.'], a: 0, t: 'purpose',
    r: [null, 'none', 'wrong', 'broad'], n: ['', '文章沒談未來計畫', '比喻是在說他的工作，不是愛書', '講的是 Chen 的店，不是所有書店'] },
  { src: '104 年會考', ctx: '文章：坦尚尼亞女孩要取水 → 少上學 → 工作、婚姻、下一代都受影響', q: 'What is the reading mostly about?',
    o: ['Why it is important to save water.', 'How water may give a country power.', 'How water may play a part in one’s future.', 'Why it is hard to get water in poor countries.'], a: 2, t: 'main',
    r: ['none', 'wrong', null, 'narrow'], n: ['文章沒談節約用水', '「知識就是力量」不是指國家', '', '取水困難只是開頭的背景'] },
  { src: '107 年會考', ctx: '文章：飯店貴、旅舍擠 → 度假公寓空間大、設備齊全、比較便宜 → 和家人朋友出遊最適合', q: 'What is the reading mostly about?',
    o: ['Where to find a nice holiday apartment.', 'How to choose a nice holiday apartment.', 'Why one should choose a holiday apartment.', 'How one can change their house into a holiday apartment.'], a: 2, t: 'main',
    r: ['none', 'none', null, 'none'], n: ['沒說去哪裡找', '沒教怎麼挑選', '', '沒說怎麼把房子改成公寓'] },
  { src: '108 年會考', ctx: '文章：一種澳洲小鳥，鳥媽媽依天氣下大小不同的蛋，幫寶寶度過難關', q: 'Which is the best title for this reading?',
    o: ['Australia: The Best Place for Birds.', 'Mother Bird Fights Weather Changes.', 'Larger Mother Birds Have Larger Eggs.', 'Family Love: Brothers & Sisters Work Together.'], a: 1, t: 'main',
    r: ['broad', null, 'wrong', 'narrow'], n: ['只講一種鳥，不是澳洲所有鳥', '', '蛋的大小看天氣，不是看體型', '兄姊幫忙只是其中一部分'] },
  { src: '114 年會考', ctx: '文章：從一張 1970 年代英國電力工人的照片，講當年罷工的經過和影響', q: 'What is the reading mainly about?',
    o: ['The tips on using a picture to tell a story.', 'The change that electricity brought to people’s lives.', 'The history behind the picture of a UK electricity worker.', 'The story of a famous UK electricity worker from the 1970s.'], a: 2, t: 'main',
    r: ['none', 'wrong', null, 'wrong'], n: ['不是在教怎麼用照片說故事', '講的是罷工的影響，不是電的好處', '', '照片裡不是某位名人'] }
];
function mnFull(d) { return d.q + ' ' + d.o[d.a]; }

/* ===== 4. 題組（會考原題） ===== */
var SETS = [{"src": "113 年會考 22–23 題", "title": "Philip 的星期六晚上", "kind": "read", "text": "It was around eight o’clock on Saturday night. Philip was at home with his little brother, Jason. Jason was hungry and kept crying. But Philip couldn’t cook and their father was not home yet because he was working late in the office. So Philip decided to take Jason out for some food.\n\nHalf an hour later, when they came back home, Philip was surprised to find that their father was talking to the police and a woman outside their house. He didn’t know who the woman was. She looked scared and stood behind the police. Philip’s father was very angry and kept shouting, “I didn’t do anything wrong! I forgot my keys and was just trying to get into MY OWN HOUSE!” But the police didn’t believe him until Philip ran to them and explained everything.\n\nThe police told Philip that the woman called 110 when she saw Philip’s father trying to get into a house through a window. That was how it all happened.", "qs": [{"q": "Why did Philip go out?", "o": ["To meet a woman.", "To look for his father.", "To ask the police for help.", "To buy food for his brother."], "a": 3, "t": "detail", "why": "文章說 take Jason out for some food → 選項換個說法：To buy food for his brother。", "ev": "So Philip decided to take Jason out for some food."}, {"q": "Why was Philip’s father angry?", "o": ["He forgot his keys.", "The woman was hiding from him.", "The police didn’t believe what he said.", "Philip and his brother went out at night."], "a": 2, "t": "detail", "why": "爸爸一直喊「我沒做錯事」，警察卻不相信他 → The police didn’t believe what he said。忘了鑰匙是事情的起因，不是他生氣的理由。", "ev": "But the police didn’t believe him until Philip ran to them and explained everything."}]}, {"src": "114 年會考 20–21 題", "title": "學校旁的狗 Rex", "kind": "read", "text": "Rex is a dog that lives at the bakery next to our school. He is cute and friendly. Every morning, he stands in front of the school to welcome everybody. We all see Rex as one of us. But one Monday morning, I was surprised that Rex was not there to say hello to us. “Rex is in the hospital. He was hit by a car last night,” my classmate told me. We went to see Rex in the hospital that day after school. Two weeks later, Rex was much better, and we decided to take him for a walk every evening. Because of the exercise, Rex became healthier and stronger. Soon he could happily run and jump again. He is now as handsome and strong as before!", "qs": [{"q": "What happened to Rex?", "o": ["He got lost.", "He got hurt.", "He bit people.", "He ate too much."], "a": 1, "t": "detail", "why": "被車撞 hit by a car → 換個說法就是受傷 He got hurt。", "ev": "He was hit by a car last night"}, {"q": "How did the writer help Rex?", "o": ["By calling the police.", "By making him exercise.", "By taking him to see a doctor.", "By looking for a new home for him."], "a": 1, "t": "detail", "why": "每天傍晚帶牠散步 → 讓牠運動 By making him exercise。去醫院是探望牠，不是送牠去看醫生。", "ev": "we decided to take him for a walk every evening"}]}, {"src": "112 年會考 39–41 題", "title": "戰地記者 Marie Colvin", "kind": "read", "text": "Marie Colvin was a world-famous war reporter. She was born in New York, USA, in 1956 and died in Homs, Syria, in 2012.\n\nWhen she was a student at Yale University, Colvin decided that she wanted to be a reporter in the future. She joined the Sunday Times, a UK newspaper, in 1985 and soon became its Middle East reporter. Besides the Middle East, she also reported from other parts of the world: Chechnya, Kosovo and Sri Lanka, for example. When she was reporting on the war in Sri Lanka, she lost her left eye. But that never stopped her. She still went to dangerous places that few reporters wanted to visit and stayed when others left.\n\nColvin showed great empathy in her stories. For her, war reporting was not just some quick interviews and a few photos. She wrote about real people and their real lives. Her writing made you feel so strongly about these people’s stories, just like they were your own. She hoped that through her work the world would understand what really happened in war, and would take action to stop the fighting.\n\nOn February 22, 2012, the day after she gave her report on the war in Homs, Colvin was killed when the house she was staying in was attacked. She always knew what price a war reporter might have to pay. She already lost an eye before. This time, she gave her life to the work she could not give up — telling the true stories to the world.", "qs": [{"q": "What is the reading mostly about?", "o": ["Marie Colvin’s war reports.", "Marie Colvin’s working life.", "Marie Colvin’s schooldays at Yale.", "Marie Colvin’s experiences in Homs."], "a": 1, "t": "main", "why": "文章從她大學立志、進報社、到各地採訪，一直寫到殉職，講的是她的整個工作生涯 → working life。war reports、Yale、Homs 都只是其中一部分（太窄）。", "ev": "Marie Colvin was a world-famous war reporter."}, {"q": "What does it mean when someone has empathy?", "o": ["They are good at taking war photos.", "They like to read other people’s life stories.", "They are able to understand how other people feel.", "They are good at helping people change their own lives."], "a": 2, "t": "word", "why": "後面解釋：她寫真實的人，讓讀者覺得那些故事就像自己的一樣 → 能理解別人的感受。", "ev": "Her writing made you feel so strongly about these people’s stories, just like they were your own."}, {"q": "Which is true about Marie Colvin?", "o": ["The chance to study at Yale made her leave her job in the Middle East.", "The experience in Sri Lanka did not change her way of reporting news.", "She was killed in Homs when she was interviewing soldiers there for her report.", "She was not sure what to do in the future until she worked for the Sunday Times."], "a": 1, "t": "tf", "why": "在斯里蘭卡失去左眼，「但這從來沒有讓她停下來」→ 沒有改變她採訪新聞的方式。(C) 她是在住處被攻擊時遇害，不是在訪問士兵。", "ev": "But that never stopped her."}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：war 戰爭"}, {"src": "114 年會考 26–28 題", "title": "Libby 的暑假工作", "kind": "read", "text": "At 5 o’clock every morning, while most people are sleeping, 16-year-old Libby Larson is already up. She mops the floor, gets the mail and the newspapers, and gets ready for visitors to Rolling Acres. Libby’s grandparents started Rolling Acres in 1970, and since then all of the Larson family have been working there. Rolling Acres used to be just a sheep farm, but now, with its fruit trees, vegetable gardens, and many other kinds of animals, it has become a popular place for families to go on vacation. Visitors can pick fruits, collect eggs, and feed the animals. It is one of Libby’s jobs to show kids how to feed the baby sheep.\n\nFor her work, Libby is paid $10 an hour. This summer, she expects to make about $1,200 and plans to buy a cell phone. Her friends think it’s great to make that much money in a summer. However, for Libby, working at a family business also means making sacrifices. “I’d love to sleep until noon or go to summer camp like other kids. My friends stopped inviting me on trips because I’m always busy in the summer.” However, Libby also said, “But it’s better to see both sides. Working with your family is great. You feel closer to each other.”", "qs": [{"q": "What is Rolling Acres?", "o": ["A zoo.", "A campground.", "A vacation farm.", "A family restaurant."], "a": 2, "t": "detail", "why": "有果樹、菜園、很多動物，是家庭度假的熱門地點 → a vacation farm。", "ev": "it has become a popular place for families to go on vacation"}, {"q": "What do we learn from the first paragraph?", "o": ["What Libby does at Rolling Acres.", "What visitors think of Rolling Acres.", "Why Libby’s grandparents started Rolling Acres.", "What the Larson family’s plans are for Rolling Acres."], "a": 0, "t": "main", "why": "第一段從早上五點開始，一直在說 Libby 在農場做的工作 → What Libby does at Rolling Acres。", "ev": "She mops the floor, gets the mail and the newspapers, and gets ready for visitors to Rolling Acres."}, {"q": "What does making sacrifices mean?", "o": ["Learning to make money and use it wisely.", "Getting to know different sides of your family.", "Making excuses for failing to do something difficult.", "Giving up something important to do something else."], "a": 3, "t": "word", "why": "她想睡到中午、想去夏令營，卻因為要工作而放棄 → 為了做某件事，放棄重要的東西。", "ev": "I’d love to sleep until noon or go to summer camp like other kids."}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：paragraph 段落"}, {"src": "109 年會考 31–34 題", "title": "快被海淹沒的 Kivalina", "kind": "read", "text": "Kivalina, an island village in Alaska, USA, is known by only a few people. It cannot be found on most maps of Alaska because it is only 10 km2. This small Arctic village is home to 400 Inuit people*. However, their home will become uninhabitable because the island could be covered by the Chukchi Sea by 2025. These Inuit people will have to leave their home.\n\nBut life now is already difficult. Over the past twenty years, winters have become warmer, the Arctic ice has kept melting, and the sea has been rising. These changes have made it harder to live by hunting and fishing than before. What’s worse, there is no Arctic ice thick enough to keep them safe from terrible wind and rain.\n\nThese Inuit people think it is the oil and power companies in Alaska that have brought all these troubles, but they are the ones who are paying the price. It would cost hundreds of millions to move their village, and they have no idea where to get the money. Groups like ReLocate are working together with the Inuit people to save Kivalina, but nobody is sure if their hard work will come to anything. All the Inuit people can do now is to pray the rising sea will not cover their home too soon.\n\n* The Inuit people are a group of people who live in the Arctic.", "qs": [{"q": "What can we learn about Kivalina?", "o": ["It is waiting to shine.", "It has become history.", "It is fighting for one last hope.", "It has given up its chance to rise."], "a": 2, "t": "main", "why": "島可能被海淹沒，大家還在努力搶救、祈禱 → 為最後一絲希望奮鬥 fighting for one last hope。", "ev": "Groups like ReLocate are working together with the Inuit people to save Kivalina"}, {"q": "What does it mean when we say a place is uninhabitable?", "o": ["It is not big.", "It is not popular.", "It cannot be bought.", "It cannot be lived in."], "a": 3, "t": "word", "why": "下一句說居民必須離開家園 → 不能住人 cannot be lived in。", "ev": "These Inuit people will have to leave their home."}, {"q": "What does the writer think about the Inuit people in Kivalina?", "o": ["Their way of living has been hurting the earth.", "They might not be able to get enough money to move their village.", "They should make the oil and power companies fix their problems.", "There are better ways than to move their village to somewhere else."], "a": 1, "t": "purpose", "why": "搬村要花好幾億，他們不知道錢從哪裡來 → 可能籌不到足夠的錢。", "ev": "they have no idea where to get the money"}, {"q": "What does the reading say about the Arctic ice?", "o": ["The Arctic ice covered 10 km2 of Kivalina.", "The melting Arctic ice kills about 400 Inuit people each year.", "The Arctic ice helped the Inuit people in Kivalina during bad weather.", "The melting Arctic ice has given the Inuit people enough water to use."], "a": 2, "t": "detail", "why": "「現在已經沒有夠厚的冰能保護他們」→ 表示以前的冰在壞天氣時保護過他們。", "ev": "there is no Arctic ice thick enough to keep them safe from terrible wind and rain"}], "direction": "先看題目，再回到文章找證據句。答完會把證據句標出來。　📖 字詞註：melt 融化、hunt 打獵、company 公司"}, {"src": "104 年會考 35–36 題", "title": "青蛙 Froggie", "kind": "read", "text": "Froggie was a frog who never remembered where he had been. His biggest dream was to find the best pond to swim freely without worrying about water snakes. One day, Froggie hopped to a kitchen and jumped into a pot full of hot water. Froggie felt the burning heat and hurried out of the water as fast as his legs could carry him. “I almost died there!” Froggie thought.\n\nA few days later, Froggie went back to the same kitchen, totally forgetting he had been there. He again hopped into the same pot. This time, the water inside was cool. He looked around and thought, “There’s no water snake trying to eat me and I can have this place all to myself!” At that moment, Froggie knew it was his dream pond. What he didn’t know was that the water was warming up over a low heat.\n\nAfter thirty minutes of swimming, Froggie felt the water was warmer but he thought of this as a nice surprise. “This sure is the best place for swimming. I get to have a hot bath, too.” During his comfortable bath, the water kept getting warmer and warmer. Froggie was so comfortable that he fell asleep. And he never woke up.", "qs": [{"q": "What lesson can we learn from Froggie’s story?", "o": ["Life is too short; one should live it to the fullest.", "Those who use their time well will win in the end.", "People are blind to problems that slowly get worse over time.", "It is difficult to give up old habits, but easy to pick up new ones."], "a": 2, "t": "main", "why": "水慢慢變熱，青蛙一直沒發現，最後睡著再也沒醒來 → 人看不見慢慢變糟的問題（溫水煮青蛙）。", "ev": "the water kept getting warmer and warmer"}, {"q": "What do we know about Froggie?", "o": ["He learned to share what he liked with others.", "He thought what he had hoped for became real.", "He once almost lost a dear friend to a water snake.", "He wanted to go back to the same pot for a hot bath."], "a": 1, "t": "detail", "why": "他以為找到了夢想中的池塘 → 他覺得自己的願望實現了。(D) 他是忘了來過，不是想回去泡澡。", "ev": "At that moment, Froggie knew it was his dream pond."}]}];

/* ===== 5. 講師場景 ===== */
var TOPICS = { main: { name: '主旨與標題' }, detail: { name: '細節題' }, tf: { name: '是非題（TRUE／NOT）' }, purpose: { name: '作者目的與看法' }, word: { name: '字義猜測' } };
var TOPIC_KEYS = ['main', 'detail', 'tf', 'purpose', 'word'];
var PANELS = {
  map: { title: '會考閱讀題組：常考哪些題型？', cols: [
    { h: '主旨題', c: 'teal', rows: [['📄', 'mostly about、best title', ''], ['🧭', '看全篇', '']] },
    { h: '細節題', c: 'warning', rows: [['🔎', 'Why、How、What happened', ''], ['📍', '回文章找同一句', '']] },
    { h: '是非題', c: 'purple', rows: [['✔️', 'Which is true、NOT', ''], ['✂️', '逐一核對選項', '']] }] },
  order: { title: '閱讀題組的順序', cols: [
    { h: '① 先看題目', c: 'secondary', rows: [['👀', '知道要找什麼', '']] },
    { h: '② 帶著問題讀', c: 'teal', rows: [['📖', '邊讀邊圈關鍵字', '']] },
    { h: '③ 找證據句', c: 'warning', rows: [['🔎', '答案一定在文章裡', '']] },
    { h: '④ 選換句話說', c: 'success', rows: [['🔁', '選項常換個說法', '']] }] },
  time: { title: '時間分配：先細節、後主旨', cols: [
    { h: '細節題', c: 'warning', rows: [['⏩', '答案多半照文章順序', ''], ['⏱️', '先做，比較快', '']] },
    { h: '主旨題', c: 'teal', rows: [['🧭', '讀完全篇再做', ''], ['✂️', '刪掉太窄、太廣的', '']] }] },
  flow: { title: '閱讀題組四步驟', cols: [
    { h: '① 看題目', c: 'secondary', rows: [['🏷️', '分辨題型', '']] },
    { h: '② 圈關鍵字', c: 'warning', rows: [['🔎', '回文章找', '']] },
    { h: '③ 找證據句', c: 'primary', rows: [['📍', '答案要有根據', '']] },
    { h: '④ 換句話說', c: 'success', rows: [['🔁', '比對選項', '']] }] },
  sum: { title: '總整理：主旨與細節', cols: [
    { h: '主旨題', c: 'teal', rows: [['🧭', '涵蓋全篇', ''], ['✂️', '刪太窄、太廣、沒提到', '']] },
    { h: '細節題', c: 'warning', rows: [['🔎', '關鍵字 → 證據句', ''], ['🔁', '選項換句話說', '']] },
    { h: '是非題', c: 'purple', rows: [['✔️', '逐一核對', ''], ['⚠️', '注意 NOT', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st;
  if (s.type === 'qt') drawQType(ctx, w, h, QS[s.i], startAt + 300, now);
  else if (s.type === 'ev') { st = clamp(Math.floor((now - startAt - 900) / 1900) + 1, 0, 3); drawEv(ctx, w, h, EV[s.i], st, startAt + 900 + (st - 1) * 1900, now); }
  else if (s.type === 'mn') { var n = elOrder(MN[s.i]).length + 1; st = clamp(Math.floor((now - startAt - 1400) / 1600) + 1, 0, n); drawElim(ctx, w, h, MN[s.i], st, startAt + 1400 + (st - 1) * 1600, now, WHY); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 6. 分頁：先看題目 ===== */
var qt = { i: 0, changeAt: 0 };
function qtRender() {
  buildChips('qtSel', QS.map(function (d, i) { return { k: i, label: d.q.length > 26 ? d.q.slice(0, 24) + '…' : d.q }; }), qt.i, function (q) { qt.i = q; qt.changeAt = performance.now(); qtRender(); });
  var d = QS[qt.i], T = QT[d.k];
  $('qtOut').innerHTML = srcTag(d.src) + sayBtn(enKey(d.q)) + '<span class="en">' + esc(d.q) + '</span><br><span style="color:' + C[T.c] + '">' + T.ic + ' ' + T.lab + '：' + esc(d.why) + '</span>';
}
var tq = makeQuiz({
  p: 'qtq', items: QS, n: 8, type: 'qtype', pool: 'qtype', name: '判斷題型', title: '🏷️ 挑戰：只看題目，這是哪一類題？（每輪 8 題）',
  opts: function () { return QT_KEYS.map(function (q) { return QT[q].lab; }); }, ans: function (d) { return QT_KEYS.indexOf(d.k); },
  qHtml: function (d) { return '<span class="en">' + esc(d.q) + '</span>'; },
  qText: function (d) { return d.q + '（哪一類？）'; },
  t: function (d) { return d.k; }, cat: function (d) { return 'qt:' + d.k; }, why: function (d) { return d.why; }, full: function (d) { return d.q; }
});

/* ===== 7. 分頁：找證據 ===== */
var ev = { i: 0, step: 0, stepAt: 0, auto: true };
function evRender() {
  var el = $('evSel');
  if (!el.options.length) el.innerHTML = EV.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + d.q) + '</option>'; }).join('');
  el.value = String(ev.i);
  var d = EV[ev.i], s = d.sents[d.ev];
  $('evNote').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br><span style="color:' + C.success + '">答案：<span class="en">' + esc(d.ans) + '</span></span>';
  $('evStepBtn').disabled = ev.step >= 3;
}
function evPick(v) { ev.i = +v; ev.step = 0; ev.stepAt = performance.now(); ev.auto = true; evRender(); }
function evStep() { if (ev.step < 3) { ev.step++; ev.stepAt = performance.now(); ev.auto = false; evRender(); } }
function evReplay() { ev.step = 0; ev.stepAt = performance.now(); ev.auto = true; evRender(); }
function evTick(now) { if (ev.auto && ev.step < 3 && now - ev.stepAt > (ev.step === 0 ? 1500 : 1900)) { ev.step++; ev.stepAt = now; evRender(); } }
var vq = makeQuiz({
  p: 'evq', items: EV, n: 8, type: 'evid', pool: 'evid', name: '找證據', title: '🔎 挑戰：哪一句是這題的證據？（每輪 8 題）',
  opts: function (d) { return d.sents.map(function (s, i) { return '①②③④⑤'[i] + ' ' + s; }); }, ans: function (d) { return d.ev; },
  qHtml: function (d) { return '<b class="en">Q: ' + esc(d.q) + '</b><div class="hint" style="margin-top:6px">答案是 <b class="en">' + esc(d.ans) + '</b>。文章裡哪一句可以證明？</div>'; },
  qText: function (d) { return d.q + '（證據句？）'; },
  t: function (d) { return d.t; }, why: function (d) { return '文章：' + d.para[0] + ' ⇄ 選項：' + d.para[1]; }, full: function (d) { return d.sents[d.ev]; }
});

/* ===== 8. 分頁：主旨題 ===== */
var mn = { i: 0, step: 0, stepAt: 0, auto: true };
function mnRender() {
  var s = $('mnSel');
  if (!s.options.length) s.innerHTML = MN.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + d.q) + '</option>'; }).join('');
  s.value = String(mn.i);
  var d = MN[mn.i], n = elOrder(d).length + 1;
  $('mnNote').innerHTML = esc(d.ctx) + '<br>' + sayBtn(enKey(d.o[d.a])) + '<b class="en" style="color:' + C.success + '">' + esc(d.o[d.a]) + '</b>';
  $('mnStepBtn').disabled = mn.step >= n;
}
function mnPick(v) { mn.i = +v; mn.step = 0; mn.stepAt = performance.now(); mn.auto = true; mnRender(); }
function mnStep() { if (mn.step < elOrder(MN[mn.i]).length + 1) { mn.step++; mn.stepAt = performance.now(); mn.auto = false; mnRender(); } }
function mnReplay() { mn.step = 0; mn.stepAt = performance.now(); mn.auto = true; mnRender(); }
function mnTick(now) { var n = elOrder(MN[mn.i]).length + 1; if (mn.auto && mn.step < n && now - mn.stepAt > (mn.step === 0 ? 1800 : 1600)) { mn.step++; mn.stepAt = now; mnRender(); } }
var MQ = [];
MN.forEach(function (d, i) { elOrder(d).forEach(function (j) { MQ.push({ e: i, j: j }); }); });
var mq = makeQuiz({
  p: 'mnq', items: MQ, n: 8, type: 'main', pool: 'main', name: '主旨刪去法', title: '🎯 挑戰：這個選項為什麼不是主旨？（每輪 8 題）',
  opts: function () { return WHY_KEYS.map(function (q) { return WHY[q]; }); }, ans: function (x) { return WHY_KEYS.indexOf(MN[x.e].r[x.j]); },
  qHtml: function (x) {
    var d = MN[x.e];
    return '<div class="hint" style="margin:0">' + esc(d.ctx) + '</div><b class="en">' + esc(d.q) + '</b><div class="hint" style="margin-top:6px">為什麼不選 <b class="en" style="color:' + C.primary + '">(' + 'ABCD'[x.j] + ') ' + esc(d.o[x.j]) + '</b>？</div>';
  },
  qText: function (x) { var d = MN[x.e]; return d.q + '（刪 ' + d.o[x.j] + '？）'; },
  t: function (x) { return MN[x.e].t; }, cat: function (x) { return 'mn:' + MN[x.e].r[x.j]; }, why: function (x) { return MN[x.e].n[x.j]; }, full: function (x) { return MN[x.e].o[MN[x.e].a]; }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  QS.forEach(function (d) { out.push(d.q); });
  EV.forEach(function (d) { out.push(d.sents[d.ev]); });
  MN.forEach(function (d) { out.push(d.o[d.a]); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.t03 = {
  tabs: [{ id: 'qtype', label: '🏷️ 先看題目' }, { id: 'evid', label: '🔎 找證據' }, { id: 'main', label: '🎯 主旨題' }],
  mindmap: {
    title: '會考閱讀：主旨與細節',
    root: { t: '閱讀題組：看題目 → 找證據', kids: [
      { t: '🏷️ 先看題目分題型', kids: [{ t: '主旨題', en: 'What is the reading mainly about?' }, { t: '細節題：Why、How＋特定的事' }, { t: '是非題', en: 'Which is true about the writer?' }, { t: '作者目的', en: 'Why does the writer mention this?' }] },
      { t: '🔎 找證據', kids: [{ t: '圈關鍵字 → 證據句 → 答案' }, { t: '正確選項常「換句話說」' }, { t: '細節題答案多半照文章順序' }, { t: '是非題：逐一核對每個選項' }] },
      { t: '🎯 主旨題刪去法', kids: [{ t: '只講到一段 → 太窄' }, { t: '超出文章 → 太廣' }, { t: '意思不合、沒提到 → 刪' }, { t: '故事題：看結局，想道理' }] },
      { t: '⏱️ 時間分配', kids: [{ t: '先做細節題，最後做主旨題' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: '選項用了文章的字，意思卻不對' }, { t: '加入自己的常識' }, { t: '是非題沒有逐一核對' }] }
    ] }
  },
  topicTitle: '各題型正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: [], fill: [], clozes: [], sets: SETS },
  stat2: {
    title: '🏷️ 判斷題型：四類正確率',
    groups: QT_KEYS.map(function (q) { return { label: QT[q].lab, cats: ['qt:' + q], color: function () { return C[QT[q].c]; } }; })
  },
  recTypes: { qtype: { label: '🏷️ 判斷題型', c: '--secondary' }, evid: { label: '🔎 找證據', c: '--warning' }, main: { label: '🎯 主旨題', c: '--teal' } },
  pools: [{ id: 'qtype', label: '判斷題型錯題', cls: 'purple' }, { id: 'evid', label: '找證據錯題', cls: 'blue' }, { id: 'main', label: '主旨題錯題', cls: 'green' }],
  demoTitle: '🧭 閱讀題組解題示範：看題目 → 找證據 → 換句話說',
  demoHint: '💡 閱讀四步驟：① 先看題目，分辨主旨、細節、是非題；② 圈出關鍵字，回文章找；③ 找到證據句；④ 選項通常是證據句的「換句話說」，不會一字不差。',
  prTips: '<b class="ttl">📌 會考閱讀常見考法</b>' +
    '<div>① <span class="hl">細節題的選項常換個說法：take Jason out for some food → 選項寫成 To ___ food for his brother</span>（113 年會考）。</div>' +
    '<div>② <span class="hlt">主旨題要涵蓋全篇：只講到一段的選項太窄，講到文章以外的太廣</span>（112 年會考）。</div>' +
    '<div>③ <span class="hlg">是非題、NOT 題要四個選項逐一回文章核對</span>，文章沒說的就不能選。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { main: 'teal', detail: 'warning', tf: 'purple', purpose: 'secondary', word: 'pink' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    qtRender(); tq.start();
    evRender(); vq.start();
    mnRender(); mq.start();
  },
  onTab: function (id, now) {
    if (id === 'qtype') qt.changeAt = now;
    if (id === 'evid') { ev.step = 0; ev.stepAt = now; ev.auto = true; evRender(); }
    if (id === 'main') { mn.step = 0; mn.stepAt = now; mn.auto = true; mnRender(); }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'qtype') { c = fitCanvas('cvQType'); if (c) drawQType(c.ctx, c.w, c.h, QS[qt.i], qt.changeAt, now); }
    else if (tab === 'evid') { evTick(now); c = fitCanvas('cvEvid'); if (c) drawEv(c.ctx, c.w, c.h, EV[ev.i], ev.step, ev.stepAt, now); }
    else if (tab === 'main') { mnTick(now); c = fitCanvas('cvMain'); if (c) drawElim(c.ctx, c.w, c.h, MN[mn.i], mn.step, mn.stepAt, now, WHY); }
  },
  retry: function (pool, items) {
    if (pool === 'evid') { goTab('evid'); vq.start(items); scrollToId('evqCard'); }
    else if (pool === 'main') { goTab('main'); mq.start(items); scrollToId('mnqCard'); }
    else { goTab('qtype'); tq.start(items); scrollToId('qtqCard'); }
  }
};
return {
  evPick: evPick, evStep: evStep, evReplay: evReplay, mnPick: mnPick, mnStep: mnStep, mnReplay: mnReplay,
  _: { QT: QT, QS: QS, EV: EV, WHY: WHY, MN: MN, MQ: MQ, SETS: SETS, PANELS: PANELS, qt: qt, ev: ev, mn: mn, tq: tq, vq: vq, mq: mq,
    kwMarks: kwMarks, mnFull: mnFull, qtRender: qtRender, evRender: evRender, mnRender: mnRender,
    drawQType: drawQType, drawEv: drawEv, drawElim: function (ctx, w, h, d, st, sa, now) { drawElim(ctx, w, h, d, st, sa, now, WHY); }, allEn: allEn }
};
})();
