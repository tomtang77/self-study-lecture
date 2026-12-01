/* ===== W1 句子改寫與合併 ===== */
var W01 = (function () {

function stepper(n, wait) {
  var s = { i: 0, step: 0, stepAt: 0, auto: true, render: null };
  s.pick = function (v) { s.i = +v; s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.next = function () { if (s.step < n(s.i)) { s.step++; s.stepAt = performance.now(); s.auto = false; s.render(); } };
  s.replay = function () { s.step = 0; s.stepAt = performance.now(); s.auto = true; s.render(); };
  s.reset = function (now) { s.step = 0; s.stepAt = now; s.auto = true; s.render(); };
  s.tick = function (now) { if (s.auto && s.step < n(s.i) && now - s.stepAt > wait(s.step)) { s.step++; s.stepAt = now; s.render(); } };
  return s;
}
var STY = null;
function sty() {
  if (!STY) STY = {
    s: { c: C.secondary, lb: '主詞' }, v: { c: C.warning, lb: '動詞' }, o: { c: C.teal, lb: '受詞' }, h: { c: C.secondary, lb: '人' },
    n: { c: C.teal, lb: '同一個' }, r: { c: C.pink, lb: '重複' }, x: { c: C.pink, lb: '刪掉' }, q: { c: C.purple, lb: '疑問詞' },
    k: { c: C.primary, f: true }, _new: { c: C.primary, f: true }
  };
  return STY;
}

/* ===== 1. 兩句合一句 ===== */
function CB(id, lab, t, cue, a, b, out, hint, tip, map) { return { id: id, lab: lab, t: t, cue: cue, src: [a, b], out: out, hint: hint, tip: tip, map: map }; }
var CBS = [
  CB('but', 'but', 'conj', '用 but 合併：前後意思相反', 'I like dogs.', 'My sister likes cats.', 'I like dogs, but my sister likes cats.', '一個喜歡狗、一個喜歡貓：意思相反 → but', '逗號 ＋ but，連接兩個完整的句子'),
  CB('so', 'so', 'conj', '用 so 合併：前面是原因，後面是結果', 'It rained hard.', 'We stayed home.', 'It rained hard, so we stayed home.', '下大雨（原因）→ 待在家（結果）→ so', 'so 後面接「結果」'),
  CB('and', 'and', 'conj', '用 and 合併：重複的部分只寫一次', 'Ben can play the piano.', '[He|r] [can|x] [play|x2] the guitar.', 'Ben can play the piano and the guitar.', 'He 就是 Ben，can play 也重複 → 省掉', '重複的主詞和動詞只要寫一次'),
  CB('or', 'or', 'conj', '用 or 合併：兩個選一個', 'You can take the bus.', '[You|r] [can|x] [take|x2] the MRT.', 'You can take the bus or the MRT.', '公車、捷運選一個 → or', '二選一用 or'),
  CB('because', 'because', 'adv', '用 because 合併：說明原因', 'I was late for school.', 'I missed the bus.', 'I was late for school because I missed the bus.', '錯過公車是遲到的「原因」→ because', 'because 後面接原因'),
  CB('when', 'when', 'adv', '用 when 合併：同一個時間點', 'I got home.', 'My mom was cooking dinner.', 'When I got home, my mom was cooking dinner.', '「我到家的時候」→ When', 'When 子句放句首時，後面加逗號'),
  CB('if', 'if', 'adv', '用 if 合併：如果…就…', 'It [will be|v] sunny tomorrow.', 'We will go hiking.', 'If it [is|v] sunny tomorrow, we will go hiking.', '「如果」→ If；If 子句要改成現在式', '條件句：If ＋ 現在式，另一句用 will'),
  CB('although', 'although', 'adv', '用 although 合併：雖然…還是…', 'He was tired.', 'He kept working.', 'Although he was tired, he kept working.', '雖然很累、還是繼續 → Although（不能再加 but）', 'although 和 but 不能一起用'),
  CB('before', 'before', 'adv', '用 before 合併：先後順序', 'Wash your hands.', 'You eat.', 'Wash your hands before you eat.', '先洗手、再吃飯 → before', 'before 後面接「後做的事」'),
  CB('who', 'who', 'rel', '用 who 合併：說明是哪一個人', 'I have [a friend|n].', '[She|r] lives in Tainan.', 'I have [a friend|n] [who|k] lives in Tainan.', 'She 就是 a friend → 換成 who', '人 → who；who 緊跟在它說明的人後面'),
  CB('that', 'that', 'rel', '用 that 合併：說明是哪一個東西', 'This is [the bike|n].', 'My dad bought [it|r] for me.', 'This is [the bike|n] [that|k] my dad bought for me.', 'it 就是 the bike → 換成 that，搬到前面', '東西 → which／that；原本的 it 要刪掉'),
  CB('who2', 'who（插在中間）', 'rel', '用 who 合併：插在主詞後面', '[The boy|n] is my brother.', '[He|r] is playing basketball.', '[The boy|n] [who|k] is playing basketball is my brother.', 'He 就是 The boy → who 子句插在 The boy 後面', '關係子句緊跟在它說明的名詞後面'),
  CB('which', 'which', 'rel', '用 which 合併：說明是哪一個東西', 'I lost [the umbrella|n].', 'Mom gave [it|r] to me.', 'I lost [the umbrella|n] [which|k] Mom gave to me.', 'it 就是 the umbrella → 換成 which', '東西用 which 或 that'),
  CB('sothat', 'so … that', 'pat', '用 so … that 合併：太…所以…', 'The soup was [very|x] hot.', 'I couldn’t eat it.', 'The soup was [so|k] hot [that|k2] I couldn’t eat it.', 'very 換成 so，結果前面加 that', 'so ＋ 形容詞 ＋ that ＋ 結果'),
  CB('tooto', 'too … to', 'pat', '用 too … to 合併：太…而不能…', 'Grandpa is [very|x] old.', '[He|r] [can’t|x2] drive.', 'Grandpa is [too|k] old [to|k2] drive.', 'very 換成 too；He can’t 拿掉，改成 to ＋ 原形', 'too ＋ 形容詞 ＋ to V（太…而不能）'),
  CB('both', 'both … and', 'pat', '用 both … and 合併：兩個都…', 'Amy likes math.', 'Ken [likes|x] math.', '[Both|k] Amy [and|k2] Ken like math.', '兩個人都喜歡數學 → Both A and B', 'Both A and B 是複數，動詞用原形 like', { like: 'likes' })
];

/* ===== 2. 句型轉換 ===== */
function TR(id, lab, t, cue, src, out, hint, tip) { return { id: id, lab: lab, t: t, cue: cue, src: typeof src === 'string' ? [src] : src, out: out, hint: hint, tip: tip }; }
var TRS = [
  TR('p1', '被動：過去式', 'pass', '改成被動語態', '[Tom|s] [cleaned|v] [the room|o].', '[The room|o] [was cleaned|v] [by Tom|s].', '受詞 the room 搬到最前面', '被動：受詞 ＋ be ＋ p.p. ＋ by 原主詞'),
  TR('p2', '被動：現在式', 'pass', '改成被動語態', '[Many people|s] [speak|v] [English|o].', '[English|o] [is spoken|v] [by many people|s].', '現在式 → is ＋ p.p.（speak → spoken）', '時態不變：現在式用 am／is／are ＋ p.p.'),
  TR('p3', '被動：未來式', 'pass', '改成被動語態', '[My mom|s] [will make|v] [a cake|o].', '[A cake|o] [will be made|v] [by my mom|s].', '未來式 → will be ＋ p.p.', '未來式被動：will be ＋ p.p.'),
  TR('p4', '被動：省略 by', 'pass', '改成被動語態（不知道是誰做的）', '[Someone|s] [stole|v] [my bike|o] last night.', '[My bike|o] [was stolen|v] last night.', 'Someone（某人）不重要 → 省略 by someone', '不知道或不重要的人，by … 可以省略'),
  TR('p5', '被動：助動詞', 'pass', '改成被動語態', '[You|s] [must finish|v] [the work|o] today.', '[The work|o] [must be finished|v] today.', '助動詞 must 後面 → be ＋ p.p.', '助動詞被動：must／can ＋ be ＋ p.p.'),
  TR('iq1', '間接問句：where', 'iq', '把問句放進 Do you know …?', ['Do you know?', '[Where|q] [does|x] [Amy|s] [live|v]?'], 'Do you know [where|q] [Amy|s] [lives|v]?', 'does 拿掉，動詞變回 lives', '間接問句：疑問詞 ＋ 主詞 ＋ 動詞（直述句語序）'),
  TR('iq2', '間接問句：what time', 'iq', '把問句放進 Can you tell me …?', ['Can you tell me?', '[What time|q] [is|v] [it|s]?'], 'Can you tell me [what time|q] [it|s] [is|v]?', '把 is 移到主詞 it 後面', '間接問句不倒裝：what time it is'),
  TR('iq3', '間接問句：why', 'iq', '把問句放進 I don’t know …', ['I don’t know.', '[Why|q] [was|v] [he|s] late?'], 'I don’t know [why|q] [he|s] [was|v] late.', 'was 移到 he 後面；整句是直述句 → 句號', '前面是直述句，句尾用句號'),
  TR('iq4', '間接問句：if', 'iq', '把 Yes／No 問句放進 Please tell me …', ['Please tell me.', '[Is|v] [the store|s] open?'], 'Please tell me [if|k] [the store|s] [is|v] open.', '沒有疑問詞 → 加 if（是否）', 'Yes／No 問句 → if／whether ＋ 主詞 ＋ 動詞'),
  TR('iq5', '間接問句：who', 'iq', '把問句放進 I wonder …', ['I wonder.', '[Who|q] [broke|v] the window?'], 'I wonder [who|q] [broke|v] the window.', 'Who 本身就是主詞 → 語序不用改', '疑問詞當主詞時，語序不變'),
  TR('take', 'spend ↔ It takes', 'pat', '同義句型互換：spend → It takes', '[I|h] [spent|v] two hours [doing|v2] my homework.', 'It [took|v] [me|h] two hours [to do|v2] my homework.', '人 spend 時間 V-ing ＝ It takes 人 時間 to V', 'spend 的主詞是人；take 用 It 開頭'),
  TR('too', 'so … that ↔ too … to', 'pat', '同義句型互換：so … that → too … to', 'The box is [so|x] heavy [that|x2] [I|h] [can’t|x3] carry [it|x4].', 'The box is [too|k] heavy [for me|h] [to|k2] carry.', 'so … that … can’t ＝ too … to', 'too … to 後面不再寫 it'),
  TR('most', '比較級 ↔ 最高級', 'pat', '同義句型互換：比較級 → 最高級', '[No one|x] in my class is [taller|v] than [Ken|h].', '[Ken|h] is [the tallest|v] in my class.', '沒有人比 Ken 高 ＝ Ken 最高', 'No one … 比較級 than A ＝ A … 最高級'),
  TR('how', 'Let’s ↔ How about', 'pat', '同義句型互換：提出建議', '[Let’s|x] [go|v] to the park.', '[How about|k] [going|v] to the park?', 'Let’s ＋ 原形 ＝ How about ＋ V-ing?', 'How about 後面接 V-ing，句尾用問號'),
  TR('asas', 'as … as ↔ 比較級', 'pat', '同義句型互換：not as … as → 比較級', '[Kevin|h] [is not as tall as|v] [Sam|h2].', '[Sam|h2] [is taller than|v] [Kevin|h].', 'Kevin 沒有 Sam 高 ＝ Sam 比 Kevin 高', 'A not as … as B ＝ B 比較級 than A')
];
function moNote(d) {
  return d.src.map(function (s, i) { var p = wPlain(s); return sayBtn(enKey(p)) + (d.src.length > 1 ? (i ? '② ' : '① ') : '原句：') + '<span class="en">' + esc(p) + '</span>'; }).join('<br>') +
    '<br>' + sayBtn(enKey(wPlain(d.out))) + '<b>➜ </b><b class="en" style="color:' + C.primary + '">' + esc(wPlain(d.out)) + '</b>' +
    '<br>💡 ' + esc(d.hint) + '<br><b>🔑 ' + esc(d.tip) + '</b>';
}

/* ===== 3. 句子重組 ===== */
function OR(zh, chunks, t, why, alts) { return { zh: zh, ch: chunks, t: t, why: why, alts: alts || [] }; }
var ORS = [
  OR('我有一個住在台南的朋友。', ['I', 'have', 'a friend', 'who', 'lives', 'in Tainan', '.'], 'rel', 'who 子句緊跟在 a friend 後面，說明是哪一個朋友。'),
  OR('這個房間是 Tom 打掃的。', ['The room', 'was', 'cleaned', 'by Tom', '.'], 'pass', '被動：主詞 ＋ was ＋ p.p. ＋ by 做動作的人。'),
  OR('你知道 Amy 住在哪裡嗎？', ['Do', 'you', 'know', 'where', 'Amy', 'lives', '?'], 'iq', '間接問句：where ＋ 主詞 ＋ 動詞，不倒裝。'),
  OR('因為錯過公車，我上學遲到了。', ['I', 'was', 'late', 'for school', 'because', 'I', 'missed', 'the bus', '.'], 'adv', 'because 後面接原因；也可以把 Because 子句放句首。', ['Because I missed the bus, I was late for school.']),
  OR('湯太燙了，我沒辦法喝。', ['The soup', 'was', 'so', 'hot', 'that', 'I', 'couldn’t', 'eat', 'it', '.'], 'pat', 'so ＋ 形容詞 ＋ that ＋ 結果；喝湯在英文用 eat soup。'),
  OR('爺爺太老了，不能開車。', ['Grandpa', 'is', 'too', 'old', 'to', 'drive', '.'], 'pat', 'too ＋ 形容詞 ＋ to V：太…而不能…'),
  OR('我喜歡狗，但我姊姊喜歡貓。', ['I', 'like', 'dogs,', 'but', 'my sister', 'likes', 'cats', '.'], 'conj', '前後意思相反用 but；my sister 是第三人稱單數，動詞 likes。'),
  OR('這是我爸爸買給我的腳踏車。', ['This', 'is', 'the bike', 'that', 'my dad', 'bought', 'for me', '.'], 'rel', 'that 子句放在 the bike 後面，說明是哪一台腳踏車。'),
  OR('如果明天天氣晴朗，我們就去健行。', ['If', 'it', 'is', 'sunny', 'tomorrow,', 'we', 'will', 'go hiking', '.'], 'adv', 'If 子句用現在式 is，另一句用 will。', ['We will go hiking if it is sunny tomorrow.']),
  OR('可以告訴我現在幾點嗎？', ['Can', 'you', 'tell', 'me', 'what time', 'it', 'is', '?'], 'iq', '間接問句不倒裝：what time it is。'),
  OR('英語被很多人使用。', ['English', 'is', 'spoken', 'by', 'many people', '.'], 'pass', '現在式被動：is ＋ p.p.（spoken）。'),
  OR('我花了兩個小時寫功課。', ['It', 'took', 'me', 'two hours', 'to do', 'my homework', '.'], 'pat', 'It takes 人 時間 to V；過去式 took。'),
  OR('雖然他很累，他還是繼續工作。', ['Although', 'he', 'was', 'tired,', 'he', 'kept', 'working', '.'], 'adv', 'Although 子句放句首加逗號；後面不能再加 but。', ['He kept working although he was tired.']),
  OR('那個在打籃球的男孩是我哥哥。', ['The boy', 'who', 'is playing', 'basketball', 'is', 'my brother', '.'], 'rel', 'who 子句插在 The boy 後面，主要動詞 is 在最後。'),
  OR('我不知道他為什麼遲到。', ['I', 'don’t', 'know', 'why', 'he', 'was', 'late', '.'], 'iq', '間接問句：why ＋ 主詞 ＋ 動詞；整句是直述句，用句號。')
];

/* ===== 4. 挑戰題 ===== */
function Q(q, o, t, why) { return { q: q, o: o, t: t, why: why }; }
var CQ = [
  Q('I was hungry, ___ I ate two bowls of rice.', ['so', 'but', 'because', 'or'], 'conj', '餓了是原因，吃兩碗飯是結果 → so。'),
  Q('The test was hard, ___ I passed it.', ['but', 'so', 'or', 'because'], 'conj', '很難卻通過了：意思轉折 → but。'),
  Q('Do you want tea ___ coffee?', ['or', 'and', 'but', 'so'], 'conj', '兩個選一個 → or。'),
  Q('I bought a pen ___ a notebook.', ['and', 'but', 'so', 'because'], 'conj', '兩樣都買了 → and。'),
  Q('I stayed home ___ I was sick.', ['because', 'so', 'but', 'if'], 'adv', '生病是待在家的原因 → because。'),
  Q('___ I was walking home, it started to rain.', ['When', 'Because', 'If', 'So'], 'adv', '「我走路回家的時候」→ When。'),
  Q('___ you study hard, you will pass the test.', ['If', 'Although', 'But', 'So'], 'adv', '「如果」用功就會通過 → If。'),
  Q('___ it was raining, they still played soccer.', ['Although', 'Because', 'If', 'So'], 'adv', '雖然下雨、還是踢球（still）→ Although。'),
  Q('Brush your teeth ___ you go to bed.', ['before', 'after', 'because', 'if'], 'adv', '先刷牙、再睡覺 → before。'),
  Q('I have a friend ___ can speak French.', ['who', 'which', 'what', 'where'], 'rel', 'a friend 是人 → who。'),
  Q('This is the cake ___ my mom made.', ['that', 'who', 'what', 'where'], 'rel', 'the cake 是東西 → that（也可以用 which）。'),
  Q('The girl ___ is singing is my sister.', ['who', 'which', 'whose', 'what'], 'rel', 'The girl 是人，後面缺主詞 → who。'),
  Q('I like the book ___ you gave me.', ['which', 'who', 'what', 'where'], 'rel', 'the book 是東西 → which。'),
  Q('The bag was ___ heavy that I couldn’t carry it.', ['so', 'too', 'very', 'such'], 'pat', '後面有 that ＋ 結果 → so … that。'),
  Q('He is ___ young to drive a car.', ['too', 'so', 'very', 'enough'], 'pat', '後面是 to ＋ 原形，太年輕而不能開車 → too … to。'),
  Q('___ Amy and Ken like math.', ['Both', 'Either', 'Neither', 'All'], 'pat', '動詞是原形 like，兩個人都喜歡 → Both A and B。')
];
var TQ = [
  Q('Ann wrote this letter.（改成被動）', ['This letter was written by Ann.', 'This letter was wrote by Ann.', 'This letter written by Ann.'], 'pass', '過去式被動 was ＋ p.p.；write 的 p.p. 是 written。'),
  Q('People sell fruit at the market.（改成被動）', ['Fruit is sold at the market.', 'Fruit is sell at the market.', 'Fruit sold by people at the market.'], 'pass', '現在式被動 is ＋ p.p.（sold）；by people 可以省略。'),
  Q('Ben will fix the bike.（改成被動）', ['The bike will be fixed by Ben.', 'The bike will fixed by Ben.', 'The bike is will be fixed by Ben.'], 'pass', '未來式被動 will be ＋ p.p.。'),
  Q('You can see the stars at night.（改成被動）', ['The stars can be seen at night.', 'The stars can seen at night.', 'The stars can be saw at night.'], 'pass', '助動詞 ＋ be ＋ p.p.；see 的 p.p. 是 seen。'),
  Q('Where is the station?（放進 Do you know …?）', ['Do you know where the station is?', 'Do you know where is the station?', 'Do you know where the station?'], 'iq', '間接問句：where ＋ 主詞 ＋ 動詞，is 放到最後。'),
  Q('What does he want?（放進 I don’t know …）', ['I don’t know what he wants.', 'I don’t know what does he want.', 'I don’t know what he want.'], 'iq', 'does 拿掉，動詞變回 wants。'),
  Q('Did she call you?（放進 I want to know …）', ['I want to know if she called you.', 'I want to know did she call you.', 'I want to know if did she call you.'], 'iq', 'Yes／No 問句加 if；did 拿掉，動詞變過去式 called。'),
  Q('How old is your sister?（放進 Can you tell me …?）', ['Can you tell me how old your sister is?', 'Can you tell me how old is your sister?', 'Can you tell me how your sister is old?'], 'iq', 'how old 要放在一起，後面接主詞 ＋ 動詞。'),
  Q('Who took my pen?（放進 I wonder …）', ['I wonder who took my pen.', 'I wonder who did take my pen.', 'I wonder who my pen took.'], 'iq', 'Who 本身是主詞，語序不變。'),
  Q('It took me an hour to clean my room.（用 spend 改寫）', ['I spent an hour cleaning my room.', 'I spent an hour to clean my room.', 'I spent an hour clean my room.'], 'pat', '人 spend 時間 V-ing。'),
  Q('The water is so cold that we can’t swim in it.（用 too … to 改寫）', ['The water is too cold for us to swim in.', 'The water is too cold that we can’t swim.', 'The water is so cold to swim in.'], 'pat', 'too ＋ 形容詞 ＋ for 人 ＋ to V，不再寫 it。'),
  Q('No other student in my class is as tall as Ken.（改成最高級）', ['Ken is the tallest student in my class.', 'Ken is the taller student in my class.', 'Ken is tallest than other students.'], 'pat', '沒有人和 Ken 一樣高 ＝ Ken 最高：the tallest。'),
  Q('I have a cat. It is very cute.（用 which 合併）', ['I have a cat which is very cute.', 'I have a cat which it is very cute.', 'I have a cat who it is very cute.'], 'rel', 'It 換成 which，不能留下 it。'),
  Q('He was sick. He went to school.（用 although 合併）', ['Although he was sick, he went to school.', 'Although he was sick, but he went to school.', 'Although he was sick, so he went to school.'], 'adv', 'although 不能和 but、so 一起用。'),
  Q('Let’s play basketball.（用 How about 改寫）', ['How about playing basketball?', 'How about play basketball?', 'How about to play basketball?'], 'pat', 'How about ＋ V-ing。')
];

/* ===== 5. 6W 構思導圖 ===== */
var PLAN = {
  topic: 'My Weekend', zh: '題目：我的週末', paraTitle: '📝 用 who、because、when 合併成段落',
  br: [
    { w: 'Who', q: '誰？', a: 'my cousin Amy', s: 'My cousin Amy lives in Taipei.', p: 'my cousin Amy, who lives in Taipei' },
    { w: 'What', q: '做了什麼？', a: 'visited me', s: 'She visited me.', p: 'visited me' },
    { w: 'When', q: '什麼時候？', a: 'last Saturday', s: 'She came last Saturday.', p: 'Last Saturday' },
    { w: 'Where', q: '去哪裡？', a: 'a night market in Tainan', s: 'We went to a night market in Tainan.', p: 'We went to a night market in Tainan' },
    { w: 'Why', q: '為什麼？', a: 'to try local food', s: 'She wanted to try local food.', p: 'she wanted to try local food' },
    { w: 'How', q: '感覺如何？', a: 'full and happy', s: 'We were full and happy.', p: 'we were full and happy' }
  ],
  para: 'Last Saturday, my cousin Amy, who lives in Taipei, visited me. We went to a night market in Tainan because she wanted to try local food. When we got home, we were full and happy.',
  conns: ['who', 'because', 'When']
};

/* ===== 6. 題庫 ===== */
var TOPICS = {
  conj: { name: '對等連接詞 and／but／so／or' }, adv: { name: '從屬連接詞 because／when／if' }, rel: { name: '關係代名詞 who／which／that' },
  pass: { name: '主動變被動' }, iq: { name: '間接問句' }, pat: { name: '句型合併與互換' }
};
var TOPIC_KEYS = ['conj', 'adv', 'rel', 'pass', 'iq', 'pat'];
var MC = [
  { src: '自編', q: 'Tom broke the window. →（被動）___', o: ['The window was broken by Tom.', 'The window broke by Tom.', 'The window was broke by Tom.', 'The window is broken by Tom.'], a: 0, t: 'pass', why: '過去式被動：was ＋ p.p.（broken）。' },
  { src: '自編', q: 'They will hold the party tomorrow. →（被動）___', o: ['The party will be held tomorrow.', 'The party will held tomorrow.', 'The party will be hold tomorrow.', 'The party is held tomorrow.'], a: 0, t: 'pass', why: '未來式被動：will be ＋ p.p.；hold → held；by them 可省略。' },
  { src: '自編', q: 'Mr. Lin teaches English. →（被動）___', o: ['English is taught by Mr. Lin.', 'English is teached by Mr. Lin.', 'English was taught by Mr. Lin.', 'English taught by Mr. Lin.'], a: 0, t: 'pass', why: '現在式被動：is ＋ p.p.；teach → taught，時態不能改。' },
  { src: '自編', q: 'Do you know? ＋ When will the movie start? → Do you know ___?', o: ['when the movie will start', 'when will the movie start', 'when the movie start', 'when does the movie start'], a: 0, t: 'iq', why: '間接問句：疑問詞 ＋ 主詞 ＋ 動詞（will start 放在主詞後面）。' },
  { src: '自編', q: 'I wonder. ＋ What is in the box? → I wonder ___.', o: ['what is in the box', 'what the box is in', 'what in the box is', 'what does in the box'], a: 0, t: 'iq', why: 'what 本身是主詞，語序不變。' },
  { src: '自編', q: 'Tell me. ＋ Are you free tonight? → Tell me ___.', o: ['if you are free tonight', 'are you free tonight', 'if are you free tonight', 'that are you free tonight'], a: 0, t: 'iq', why: 'Yes／No 問句 → if ＋ 主詞 ＋ 動詞。' },
  { src: '自編', q: 'I met a girl. She can speak four languages. → ___', o: ['I met a girl who can speak four languages.', 'I met a girl which can speak four languages.', 'I met a girl who she can speak four languages.', 'I met a girl can speak four languages.'], a: 0, t: 'rel', why: '人用 who，She 要換掉，不能留下。' },
  { src: '自編', q: 'The movie was great. I saw it last night. → ___', o: ['The movie which I saw last night was great.', 'The movie who I saw last night was great.', 'The movie which I saw it last night was great.', 'The movie I saw it last night was great.'], a: 0, t: 'rel', why: '東西用 which；it 已經換成 which，要刪掉。' },
  { src: '自編', q: 'It was cold. We stayed at home. → ___', o: ['It was cold, so we stayed at home.', 'It was cold, but we stayed at home.', 'Because it was cold, so we stayed at home.', 'It was cold, or we stayed at home.'], a: 0, t: 'conj', why: '前因後果用 so；because 和 so 不能一起用。' },
  { src: '自編', q: 'She was tired. She kept studying. → ___', o: ['Although she was tired, she kept studying.', 'Although she was tired, but she kept studying.', 'Because she was tired, she kept studying.', 'She was tired, so she kept studying.'], a: 0, t: 'adv', why: '雖然累還是繼續 → Although；不能再加 but。' },
  { src: '自編', q: 'It will rain tomorrow. We will stay home. → ___', o: ['If it rains tomorrow, we will stay home.', 'If it will rain tomorrow, we will stay home.', 'If it rains tomorrow, we stay home will.', 'If it rained tomorrow, we will stay home.'], a: 0, t: 'adv', why: 'If 子句用現在式代替未來式：If it rains。' },
  { src: '自編', q: 'The question is very difficult. I can’t answer it. → ___', o: ['The question is too difficult for me to answer.', 'The question is too difficult for me to answer it.', 'The question is so difficult to answer.', 'The question is very difficult to me answer.'], a: 0, t: 'pat', why: 'too … for 人 to V；句尾不再寫 it。' },
  { src: '自編', q: 'It takes Amy ten minutes to walk to school. → ___', o: ['Amy spends ten minutes walking to school.', 'Amy spends ten minutes to walk to school.', 'Amy takes ten minutes walking to school.', 'Amy costs ten minutes walking to school.'], a: 0, t: 'pat', why: '人 spend 時間 V-ing。' },
  { src: '自編', q: 'Tim is not as old as Jerry. → ___', o: ['Jerry is older than Tim.', 'Tim is older than Jerry.', 'Jerry is as old as Tim.', 'Jerry is oldest than Tim.'], a: 0, t: 'pat', why: 'Tim 沒有 Jerry 老 ＝ Jerry 比 Tim 老。' }
];
var FILL = [
  { src: '自編', q: 'Ken washed the car. → The car ___ by Ken.', a: ['was washed'], t: 'pass', why: '過去式被動：was ＋ p.p.。' },
  { src: '自編', q: 'People speak Spanish in Mexico. → Spanish ___ in Mexico.', a: ['is spoken'], t: 'pass', why: '現在式被動：is ＋ p.p.（spoken）。' },
  { src: '自編', q: 'We will plant trees tomorrow. → Trees ___ tomorrow.', a: ['will be planted'], t: 'pass', why: '未來式被動：will be ＋ p.p.。' },
  { src: '自編', q: 'Where does Ben live? → Do you know where Ben ___?', a: ['lives'], t: 'iq', why: 'does 拿掉，動詞變回第三人稱單數 lives。' },
  { src: '自編', q: 'What time is it? → Can you tell me what time ___?', a: ['it is'], t: 'iq', why: '間接問句不倒裝：it is。' },
  { src: '自編', q: 'Is he at home? → I don’t know ___ he is at home.', a: ['if', 'whether'], t: 'iq', why: 'Yes／No 問句 → if 或 whether。' },
  { src: '自編', q: 'I have an aunt. She is a nurse. → I have an aunt ___ is a nurse.', a: ['who', 'that'], t: 'rel', why: '人 → who（也可以用 that）。' },
  { src: '自編', q: 'This is the pen. I lost it yesterday. → This is the pen ___ I lost yesterday.', a: ['which', 'that'], t: 'rel', why: '東西 → which 或 that。' },
  { src: '自編', q: 'I was sick. I didn’t go to school. → I didn’t go to school ___ I was sick.', a: ['because'], t: 'adv', why: '生病是原因 → because。' },
  { src: '自編', q: 'He is very short. He can’t reach the shelf. → He is ___ short ___ reach the shelf.（兩格用空白隔開）', a: ['too to', 'too/to', 'too … to', 'too...to'], t: 'pat', why: 'too ＋ 形容詞 ＋ to V。' },
  { src: '自編', q: 'It took me 30 minutes to finish it. → I ___ 30 minutes finishing it.', a: ['spent'], t: 'pat', why: '人 spend 時間 V-ing；過去式 spent。' },
  { src: '自編', q: 'Amy is taller than any other girl in her class. → Amy is ___ girl in her class.', a: ['the tallest'], t: 'pat', why: '比其他人都高 ＝ 最高級 the tallest。' }
];

/* ===== 7. 講師場景 ===== */
var PANELS = {
  map: { title: '改寫與合併：三種工具', cols: [
    { h: '🔗 兩句合一句', c: 'secondary', rows: [['➕', 'and／but／so／or', ''], ['⏰', 'because／when／if', ''], ['👤', 'who／which／that', '']] },
    { h: '🔄 句型轉換', c: 'teal', rows: [['🔁', '主動 → 被動', ''], ['❓', '問句 → 間接問句', ''], ['⚖️', 'spend ↔ It takes', '']] },
    { h: '🧩 句子重組', c: 'purple', rows: [['🔍', '先找主詞、動詞', ''], ['🧱', '再接受詞、地點、時間', ''], ['✅', '最後檢查標點', '']] }] },
  sum: { title: '總整理：句子改寫與合併', cols: [
    { h: '① 找關係', c: 'secondary', rows: [['🔗', '相反 but、因果 so、原因 because', '']] },
    { h: '② 刪重複', c: 'teal', rows: [['✂️', '重複的主詞、it 要刪掉', '']] },
    { h: '③ 改語序', c: 'warning', rows: [['🔁', '間接問句：主詞 ＋ 動詞', '']] },
    { h: '④ 查時態', c: 'purple', rows: [['⏱️', '被動 be ＋ p.p.；If 用現在式', '']] }] }
};
function idx(L, id) { for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return 0; }
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var t = now - startAt, st;
  if (s.type === 'mo') { var d = s.g === 'tr' ? TRS[idx(TRS, s.k)] : CBS[idx(CBS, s.k)]; st = clamp(Math.floor((t - 900) / 2100) + 1, 0, 3); drawWMorph(ctx, w, h, d, sty(), st, startAt + 900 + (st - 1) * 2100, now); }
  else if (s.type === 'plan') { st = clamp(Math.floor((t - 700) / 2000) + 1, 0, 4); drawPlanMap(ctx, w, h, PLAN, st, easeOut(clamp((now - startAt - 700 - (st - 1) * 2000) / 800, 0, 1))); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 8. 分頁 ===== */
var cb = stepper(function () { return 3; }, function (s) { return s === 0 ? 1200 : 2200; });
cb.render = function () {
  buildChips('cbSel', CBS.map(function (d, i) { return { k: i, label: esc(d.lab) }; }), cb.i, function (i) { cb.pick(i); });
  $('cbNote').innerHTML = moNote(CBS[cb.i]);
  $('cbStepBtn').disabled = cb.step >= 3;
};
var cq = makeQuiz({
  p: 'wcq', items: CQ, n: 10, type: 'comb', pool: 'comb', name: '兩句合一句', title: '🔗 挑戰：選出正確的連接詞（每輪 10 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.o[0]); },
  qHtml: function (d) { return blankHtml(d.q); }, qText: function (d) { return d.q; },
  t: function (d) { return d.t; }, cat: function (d) { return 'cb:' + d.t; }, why: function (d) { return d.why; }, full: function (d) { return d.q.replace('___', d.o[0]); }
});
var tr = stepper(function () { return 3; }, function (s) { return s === 0 ? 1200 : 2200; });
tr.render = function () {
  buildChips('trSel', TRS.map(function (d, i) { return { k: i, label: esc(d.lab) }; }), tr.i, function (i) { tr.pick(i); });
  $('trNote').innerHTML = moNote(TRS[tr.i]);
  $('trStepBtn').disabled = tr.step >= 3;
};
var tq = makeQuiz({
  p: 'wtq', items: TQ, n: 10, type: 'trans', pool: 'trans', name: '句型轉換', title: '🔄 挑戰：選出改寫正確的句子（每輪 10 題）',
  opts: function (d) { return shuffle(d.o.slice()); }, ans: function (d, o) { return o.indexOf(d.o[0]); },
  qHtml: function (d) { var m = /^(.*?)（(.*)）$/.exec(d.q); return '<span class="en">' + esc(m[1]) + '</span><div style="color:' + C.muted + ';font-size:17px;margin-top:2px">' + esc(m[2]) + '</div>'; },
  qText: function (d) { return d.q; }, t: function (d) { return d.t; }, cat: function (d) { return 'tr:' + d.t; }, why: function (d) { return d.why; }, full: function (d) { return d.o[0]; }
});
var bo = makeBuild({
  p: 'wor', items: ORS, n: 8, type: 'order', pool: 'order', name: '句子重組', title: '🧩 挑戰：看中文，把字塊排成正確的英文句子（每輪 8 題）',
  chunks: function (d) { return d.ch; }, alts: function (d) { return d.alts; },
  qHtml: function (d) { return '<span style="font-size:22px">' + esc(d.zh) + '</span>'; }, qText: function (d) { return d.zh; },
  t: function (d) { return d.t; }, cat: function (d) { return 'or:' + d.t; }, why: function (d) { return d.why; }
});

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  CBS.concat(TRS).forEach(function (d) { d.src.forEach(function (s) { out.push(wPlain(s)); }); out.push(wPlain(d.out)); });
  CQ.forEach(function (d) { out.push(d.q.replace('___', d.o[0])); });
  TQ.forEach(function (d) { out.push(d.o[0]); });
  ORS.forEach(function (d) { out.push(wJoin(d.ch)); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
function mmPlan(P) {
  return P.br.map(function (b, i) { return { t: b.w + ' ' + b.q, c: PLAN_COLS[i], kids: [{ t: b.a, kids: [{ t: b.s, en: b.s }] }] }; });
}
CH.w01 = {
  tabs: [{ id: 'comb', label: '🔗 兩句合一句' }, { id: 'tf', label: '🔄 句型轉換' }, { id: 'order', label: '🧩 句子重組' }],
  mindmap: {
    title: '句子改寫與合併（題目：My Weekend）',
    root: { t: '題目：My Weekend　用 6W 想短句，再合併成好句子', kids: mmPlan(PLAN).concat([
      { t: '🔗 合併成好句子', c: 'primary', kids: [
        { t: 'who：說明是哪個人', en: 'My cousin Amy, who lives in Taipei, visited me last Saturday.' },
        { t: 'because：說明原因', en: 'We went to a night market in Tainan because she wanted to try local food.' },
        { t: 'when：同一個時間', en: 'When we got home, we were full and happy.' }] },
      { t: '🧰 改寫工具箱', c: 'teal', kids: [
        { t: '主動 → 被動：受詞 ＋ be ＋ p.p. ＋ by', en: 'The room was cleaned by Tom.' },
        { t: '間接問句：疑問詞 ＋ 主詞 ＋ 動詞', en: 'Do you know where Amy lives?' },
        { t: 'so … that ＝ too … to', en: 'The box is too heavy for me to carry.' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'although 和 but 不能一起用' }, { t: '合併後 she、it 要刪掉' }, { t: '間接問句不倒裝，也不用 do／does' }, { t: 'If 子句用現在式代替未來式' }] }
    ]) }
  },
  topicTitle: '各類改寫正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [], mcName: '改寫選擇題', fillName: '改寫填空', fillTitle: '改寫填空：照提示把句子改寫完整', fillHolder: '輸入空格裡的字（不用打整句）', loose: true },
  stat2: {
    title: '🧾 三種練習的正確率',
    groups: [
      { label: '🔗 選連接詞', cats: ['cb:conj', 'cb:adv', 'cb:rel', 'cb:pat'], color: function () { return C.secondary; } },
      { label: '🔄 句型轉換', cats: ['tr:pass', 'tr:iq', 'tr:pat', 'tr:rel', 'tr:adv'], color: function () { return C.teal; } },
      { label: '🧩 句子重組', cats: TOPIC_KEYS.map(function (k) { return 'or:' + k; }), color: function () { return C.purple; } }
    ]
  },
  recTypes: { comb: { label: '🔗 兩句合一句', c: '--secondary' }, trans: { label: '🔄 句型轉換', c: '--teal' }, order: { label: '🧩 句子重組', c: '--purple' } },
  pools: [{ id: 'comb', label: '合併錯題', cls: 'blue' }, { id: 'trans', label: '轉換錯題', cls: 'purple' }, { id: 'order', label: '重組錯題', cls: 'green' }],
  prLabel: '✍️ 寫作練習',
  prGo: '✍️ 去「寫作練習」做題目',
  demoTitle: '🧭 改寫示範：一步一步改',
  demoHint: '💡 改寫三步驟：① 先找兩句的關係或原句的主詞、動詞、受詞；② 刪掉重複的字、換上連接詞；③ 最後檢查語序、時態和標點。',
  prTips: '<b class="ttl">📌 段考常見的改寫題</b>' +
    '<div>① <span class="hl">主動變被動</span>：時態不變，be 動詞跟著時態走，動詞改成 p.p.。</div>' +
    '<div>② <span class="hlt">間接問句</span>：疑問詞 ＋ 主詞 ＋ 動詞；Yes／No 問句加 if。</div>' +
    '<div>③ <span class="hlg">兩句合一句</span>：who／which／that、because、although、so … that、too … to。</div>' +
    '<div style="color:var(--text-muted)">※ 會考英語沒有寫作題，這一章的題目都是自編練習，給段考與高中銜接用。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () { var c = { conj: 'secondary', adv: 'teal', rel: 'purple', pass: 'warning', iq: 'pink', pat: 'primary' }; Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; }); STY = null; },
  mount: function () { $('worCard').innerHTML = buildCardHtml('wor', '🧩 挑戰'); cb.render(); cq.start(); tr.render(); tq.start(); bo.start(); },
  onTab: function (id, now) { if (id === 'comb') cb.reset(now); if (id === 'tf') tr.reset(now); },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'comb') { cb.tick(now); c = fitCanvas('cvComb'); if (c) drawWMorph(c.ctx, c.w, c.h, CBS[cb.i], sty(), cb.step, cb.stepAt, now); }
    else if (tab === 'tf') { tr.tick(now); c = fitCanvas('cvTf'); if (c) drawWMorph(c.ctx, c.w, c.h, TRS[tr.i], sty(), tr.step, tr.stepAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'trans') { goTab('tf'); tq.start(items); scrollToId('wtqCard'); }
    else if (pool === 'order') { goTab('order'); bo.start(items); scrollToId('worCard'); }
    else { goTab('comb'); cq.start(items); scrollToId('wcqCard'); }
  }
};
return {
  cbPick: cb.pick, cbStep: cb.next, cbReplay: cb.replay, trPick: tr.pick, trStep: tr.next, trReplay: tr.replay,
  _: { CBS: CBS, TRS: TRS, ORS: ORS, CQ: CQ, TQ: TQ, MC: MC, FILL: FILL, PLAN: PLAN, PANELS: PANELS, cb: cb, tr: tr, cq: cq, tq: tq, bo: bo, sty: sty, idx: idx, allEn: allEn }
};
})();
