/* ===== 1. 狀態與常量 ===== */
var dpr = window.devicePixelRatio || 1;
var C = {};
var activeTab = 0;
var TAB = { tutor: 0, tl: 1, vf: 2, lab: 3, pr: 4, rec: 5 };
/* 由 build.py 注入：講稿（含語音片段鍵與長度）、片語、解題示範、例句語音鍵 */
var BOOK = /*@LESSON@*/null;
var LESSON = BOOK.lesson, PHRASES = BOOK.phrases, DEMOS = BOOK.demos, EN_KEYS = BOOK.enKeys, DURS = BOOK.durs;
var AUDIO = null;

var TENSE_KEYS = ['ps', 'past', 'fut', 'pp', 'pastp', 'perf'];
var TENSES = {
  ps:    { name: '現在簡單式', en: 'Simple Present',      tag: '🔁 一再重複：習慣、事實',    struct: 'do／does（am／is／are）' },
  past:  { name: '過去簡單式', en: 'Simple Past',         tag: '✅ 過去的一個點，已經結束',  struct: 'did（was／were）' },
  fut:   { name: '未來式',     en: 'Simple Future',       tag: '🔮 現在之後的一個點',        struct: 'will do／be going to do' },
  pp:    { name: '現在進行式', en: 'Present Progressive', tag: '⏳ 說話這一刻正在進行',      struct: 'am／is／are doing' },
  pastp: { name: '過去進行式', en: 'Past Progressive',    tag: '⏪ 過去某一刻正在進行',      struct: 'was／were doing' },
  perf:  { name: '現在完成式', en: 'Present Perfect',     tag: '📏 從過去一路連到現在',      struct: 'have／has done' }
};
var FORMULAS = {
  ps:    { aff: 'S + 原形V（三單 V-s／V-es）', neg: "S + don't／doesn't + 原形V", q: 'Do／Does + S + 原形V ?' },
  past:  { aff: 'S + 過去式V', neg: "S + didn't + 原形V", q: 'Did + S + 原形V ?' },
  fut:   { aff: 'S + will + 原形V', neg: "S + won't + 原形V", q: 'Will + S + 原形V ?' },
  pp:    { aff: 'S + am／is／are + V-ing', neg: 'S + am／is／are + not + V-ing', q: 'Am／Is／Are + S + V-ing ?' },
  pastp: { aff: 'S + was／were + V-ing', neg: "S + wasn't／weren't + V-ing", q: 'Was／Were + S + V-ing ?' },
  perf:  { aff: 'S + have／has + p.p.', neg: "S + haven't／hasn't + p.p.", q: 'Have／Has + S + p.p. ?' }
};
var SIGNALS = {
  ps:    ['always', 'usually', 'often', 'sometimes', 'every day'],
  past:  ['yesterday', 'last week', 'two days ago', 'in 2020', 'just now'],
  fut:   ['tomorrow', 'next week', 'soon', 'in the future', 'in two days'],
  pp:    ['now', 'right now', 'at the moment', 'Look!', 'Listen!'],
  pastp: ['at that time', 'at eight last night', 'when …', 'while …'],
  perf:  ['already', 'yet', 'just', 'ever', 'never', 'for …', 'since …', 'so far']
};
var SUM_EX = {
  ps: "My uncle Jason is a firefighter.", past: "Last night, an old couple found a snake in their house.",
  fut: "In the future, our country will become better and better.", pp: "Look! The children are flying kites in the park.",
  pastp: "Molly's legs were shaking.", perf: "I have lived here for ten years."
};
var PITFALLS = [
  ['三單漏 -s', 'He often play football.', 'He often plays football.', '現在簡單式，主詞是第三人稱單數'],
  ['助動詞後用了過去式', "He didn't went there.", "He didn't go there.", 'did／does／will 後面接原形'],
  ['完成式配過去時間', 'I have seen him yesterday.', 'I saw him yesterday.', '有明確的過去時間，用過去簡單式'],
  ['時間／條件子句用 will', 'If it will rain, we will stay at home.', 'If it rains, we will stay at home.', '子句用現在式代替未來式'],
  ['狀態動詞用進行式', 'I am knowing the answer.', 'I know the answer.', 'know、like、want 一般不用進行式'],
  ['for 後面接時間點', 'I have lived here for 2020.', 'I have lived here since 2020.', 'for + 一段時間，since + 時間點'],
  ['短暫動作配 for', 'He has bought the bike for two years.', 'He has had the bike for two years.', '和 for／since 連用要換成能持續的動詞'],
  ['看到 for 就選完成式', 'She has studied every night for a week before the test last month.', 'She studied every night for a week before the test last month.', '那一週已經結束，用過去簡單式'],
  ['進行式漏 be 動詞', 'Look! The bus coming.', 'Look! The bus is coming.', '進行式一定是 be + V-ing']
];
var TIMEW = { ps: 'every day', past: 'yesterday', fut: 'tomorrow', pp: 'now', pastp: 'at eight last night' };
var SUBJ = {
  I:    { be: 'am',  was: 'was',  have: 'have', third: false, zh: '我' },
  you:  { be: 'are', was: 'were', have: 'have', third: false, zh: '你' },
  he:   { be: 'is',  was: 'was',  have: 'has',  third: true,  zh: '他' },
  she:  { be: 'is',  was: 'was',  have: 'has',  third: true,  zh: '她' },
  we:   { be: 'are', was: 'were', have: 'have', third: false, zh: '我們' },
  they: { be: 'are', was: 'were', have: 'have', third: false, zh: '他們' }
};
/* 動詞五種形式：[三單, V-ing, 過去式, 過去分詞] */
var VF = {
  play: ['plays', 'playing', 'played', 'played'],       study: ['studies', 'studying', 'studied', 'studied'],
  stay: ['stays', 'staying', 'stayed', 'stayed'],       cry: ['cries', 'crying', 'cried', 'cried'],
  watch: ['watches', 'watching', 'watched', 'watched'], fix: ['fixes', 'fixing', 'fixed', 'fixed'],
  finish: ['finishes', 'finishing', 'finished', 'finished'], go: ['goes', 'going', 'went', 'gone'],
  live: ['lives', 'living', 'lived', 'lived'],          like: ['likes', 'liking', 'liked', 'liked'],
  clean: ['cleans', 'cleaning', 'cleaned', 'cleaned'],  open: ['opens', 'opening', 'opened', 'opened'],
  visit: ['visits', 'visiting', 'visited', 'visited'],  stop: ['stops', 'stopping', 'stopped', 'stopped'],
  plan: ['plans', 'planning', 'planned', 'planned'],    swim: ['swims', 'swimming', 'swam', 'swum'],
  run: ['runs', 'running', 'ran', 'run'],               lie: ['lies', 'lying', 'lied', 'lied'],
  die: ['dies', 'dying', 'died', 'died'],               take: ['takes', 'taking', 'took', 'taken'],
  write: ['writes', 'writing', 'wrote', 'written'],     make: ['makes', 'making', 'made', 'made'],
  have: ['has', 'having', 'had', 'had'],                see: ['sees', 'seeing', 'saw', 'seen'],
  send: ['sends', 'sending', 'sent', 'sent'],           become: ['becomes', 'becoming', 'became', 'become'],
  eat: ['eats', 'eating', 'ate', 'eaten'],              buy: ['buys', 'buying', 'bought', 'bought'],
  read: ['reads', 'reading', 'read', 'read']
};
var VZH = {
  play: '玩', study: '讀書', stay: '停留', cry: '哭', watch: '看', fix: '修理', finish: '完成', go: '去', live: '住',
  like: '喜歡', clean: '打掃', open: '打開', visit: '拜訪', stop: '停止', plan: '計畫', swim: '游泳', run: '跑',
  lie: '說謊', die: '死', take: '拿', write: '寫', make: '做', have: '有', see: '看見', send: '寄', become: '變成',
  eat: '吃', buy: '買', read: '讀'
};
var STRESS = { visit: 'visit 重音在前（VI-sit），不重複 t', open: 'open 重音在前（O-pen），不重複 n' };
var KIND = {
  b:   { name: '原形',         short: 'V' },
  s:   { name: '第三人稱單數', short: 'V-s／V-es' },
  ed:  { name: '過去式',       short: 'V-ed' },
  pp:  { name: '過去分詞',     short: 'p.p.' },
  ing: { name: '現在分詞',     short: 'V-ing' }
};
var KIND_KEYS = ['b', 's', 'ed', 'pp', 'ing'];
var CAT_GROUPS = [
  { label: '三單 -s／-es／-ies', cats: ['s:s', 's:es', 's:ies', 's:irr'], kind: 's' },
  { label: '一般 -ed／-d、-ing', cats: ['ed:ed', 'ed:d', 'ing:ing'], kind: 'ed' },
  { label: '子音＋y → ied', cats: ['ed:ied'], kind: 'ed' },
  { label: '重複字尾子音', cats: ['ed:dbl', 'ing:dbl'], kind: 'ing' },
  { label: '去 e／ie 改 y 加 ing', cats: ['ing:drop', 'ing:ie'], kind: 'ing' },
  { label: '不規則過去式', cats: ['ed:irr'], kind: 'ed' },
  { label: '過去分詞', cats: ['pp:reg', 'pp:irr'], kind: 'pp' }
];
/* 時間軸造句用的動作 */
var TL = {
  play:  { obj: 'basketball', emoji: '🏀', zh: '打籃球' },
  study: { obj: 'English',    emoji: '📘', zh: '讀英文' },
  eat:   { obj: 'breakfast',  emoji: '🍳', zh: '吃早餐' },
  watch: { obj: 'TV',         emoji: '📺', zh: '看電視' },
  write: { obj: 'a letter',   emoji: '✉️', zh: '寫信' },
  clean: { obj: 'the room',   emoji: '🧹', zh: '打掃房間' },
  read:  { obj: 'a book',     emoji: '📖', zh: '看書' }
};

/* 會考演練題庫 */
var MC = [
  { src: '114 年會考', q: 'Before she ___ about it, you should tell Daphne you broke her favorite cup.', o: ['asks', 'will ask', 'asked', 'has asked'], a: 0, t: 'ps',
    why: 'Before 帶出時間副詞子句，用現在式代替未來式；she 是第三人稱單數 → asks。' },
  { src: '114 年會考', q: 'Christmas ___ and I want to visit my aunt abroad.', o: ['is coming', 'came', 'has come', 'was coming'], a: 0, t: 'pp',
    why: 'come 用現在進行式可以表示「快要到了」：Christmas is coming。' },
  { src: '111 年會考', q: 'Aunt Gina has lived in this town for more than sixty years, so she ___ it very well.', o: ['will know', 'knew', 'knows', 'was going to know'], a: 2, t: 'ps',
    why: '她「現在」很了解這個小鎮；know 是狀態動詞，說現在的狀態用現在簡單式 knows。' },
  { src: '111 年會考', q: 'Have you found a summer job yet? Mr. Firth ___ someone to take care of his kids during the vacation. Maybe you can talk to him.', o: ['has looked for', 'is looking for', 'looks for', 'was looking for'], a: 1, t: 'pp',
    why: 'Firth 先生「現在正在」找人，所以你可以去找他談：現在進行式 is looking for。' },
  { src: '111 年會考', q: 'Ariel ___ every night for a week before her Chinese test and got a very good grade.', o: ['studied', 'studies', 'has studied', 'was going to study'], a: 0, t: 'past',
    why: 'for 是陷阱：後面 got 是過去式，考試已經結束，那一週是過去一段結束的時間 → studied。' },
  { src: '110 年會考', q: "Listen! The baby ___ in the bedroom. Why don't you go in and take a look?", o: ['cried', 'cries', 'is crying', 'will cry'], a: 2, t: 'pp',
    why: 'Listen! 表示說話這一刻正在發生 → 現在進行式 is crying。' },
  { src: '110 年會考', q: 'Paul misses his parents a lot. He ___ them since he came to work in Taiwan a year ago.', o: ["didn't see", "doesn't see", "hasn't seen", "won't see"], a: 2, t: 'perf',
    why: 'since + 過去時間點，一直到現在都沒見到 → 現在完成式 hasn\'t seen。' },
  { src: '110 年會考', q: 'My sister is coming to my home today. She ___ with me for a week.', o: ['stays', 'stayed', 'has stayed', 'will stay'], a: 3, t: 'fut',
    why: '姊姊今天才來，住一週是還沒發生的事 → will stay。' },
  { src: '109 年會考', q: "For the past twenty years, my father ___ in a school library. But he'll leave the job next month.", o: ['worked', 'has worked', 'is working', 'works'], a: 1, t: 'perf',
    why: 'For the past twenty years 指「到現在為止的二十年」，而且他下個月才離職 → 現在完成式 has worked。' },
  { src: '108 年會考', q: 'In my school days, I ___ to English radio programs every day. That was how I learned English at that time.', o: ['listen', 'have listened', 'used to listen', 'was listening'], a: 2, t: 'past',
    why: '說的是以前求學時的習慣，現在不再這樣 → used to + 原形。' },
  { src: '107 年會考', q: 'When the baby cried, Mr. Wu ___ in the kitchen and did not hear it.', o: ['cooked', 'was cooking', 'has cooked', 'is going to cook'], a: 1, t: 'pastp',
    why: '寶寶哭是短動作；吳先生當時正在煮飯，是長動作 → 過去進行式 was cooking。' },
  { src: '107 年會考', q: "I don't have any money with me because I ___ my wallet this morning.", o: ['had lost', 'would lose', 'lost', 'was losing'], a: 2, t: 'past',
    why: '錢包是今天早上（已經過去的時間）掉的 → 過去簡單式 lost。' },
  { src: '107 年會考', q: 'Dad: Have you brushed your teeth yet?  Ann: No, but I ___ before I go to bed.', o: ["haven't", 'have', "won't", 'will'], a: 3, t: 'fut',
    why: '現在還沒刷，睡前才會刷 → 未來式 will；before I go to bed 子句用現在式。' },
  { src: '自編', q: 'Mr. Lee ___ to our school in 2020.', o: ['comes', 'came', 'has come', 'was coming'], a: 1, t: 'past',
    why: 'in 2020 是明確的過去時間 → 過去簡單式 came。' },
  { src: '自編', q: 'Mr. Lee ___ at our school since 2020.', o: ['works', 'worked', 'has worked', 'was working'], a: 2, t: 'perf',
    why: 'since 2020：從 2020 年一直到現在 → 現在完成式 has worked。' },
  { src: '自編', q: '—Have you finished your homework ___?  —Not yet.', o: ['already', 'yet', 'ago', 'just'], a: 1, t: 'perf',
    why: '現在完成式的疑問句、否定句句尾用 yet；already 用在肯定句；ago 只和過去簡單式連用。' },
  { src: '自編', q: 'My cousin ___ in the school band since he was eight.', o: ['plays', 'played', 'has played', 'was playing'], a: 2, t: 'perf',
    why: 'since 後面接子句 he was eight，從八歲一直到現在 → 主要子句用現在完成式 has played。' },
  { src: '自編', q: '—What were you doing at eight last night?  —I ___ a book in my room.', o: ['read', 'am reading', 'was reading', 'have read'], a: 2, t: 'pastp',
    why: 'at eight last night 是過去某一刻，問那一刻正在做什麼 → 過去進行式 was reading。' },
  { src: '自編', q: "Don't worry. I ___ you as soon as I get to the station.", o: ['call', 'called', 'will call', 'was calling'], a: 2, t: 'fut',
    why: 'as soon as 子句用現在式 get，主要子句用未來式 will call。' },
  { src: '自編', q: '—Have you ever been to Japan?  —Yes. I ___ there last summer.', o: ['go', 'went', 'have gone', 'will go'], a: 1, t: 'past',
    why: '回答具體哪一次，有 last summer 這個過去時間 → 過去簡單式 went。' },
  { src: '自編', q: 'While Mom ___ dinner, Dad was cleaning the living room.', o: ['cooks', 'was cooking', 'has cooked', 'is cooking'], a: 1, t: 'pastp',
    why: 'while 連接兩個同時進行的長動作，兩邊都用過去進行式 was cooking。' },
  { src: '自編', q: 'If it ___ tomorrow, we will stay at home.', o: ['rains', 'will rain', 'rained', 'is raining'], a: 0, t: 'ps',
    why: 'if 條件子句用現在式代替未來式；it 是第三人稱單數 → rains。' },
  { src: '自編', q: 'The earth ___ around the sun.', o: ['go', 'goes', 'went', 'is going'], a: 1, t: 'ps',
    why: '不變的事實用現在簡單式；the earth 是單數 → goes。' }
];
var FILL = [
  { src: '自編', q: 'Look! The children ___ (fly) kites in the park.', a: ['are flying'], t: 'pp', why: 'Look! 表示正在進行；children 是複數 → are flying。' },
  { src: '自編', q: 'I ___ (live) in Taichung since 2020.', a: ['have lived', 'have been living'], t: 'perf', why: 'since 2020：從過去持續到現在 → have lived。' },
  { src: '自編', q: 'When the phone rang, Mom ___ (cook) dinner in the kitchen.', a: ['was cooking'], t: 'pastp', why: '電話響是短動作；當時正在煮飯是長動作 → was cooking。' },
  { src: '自編', q: 'If it ___ (rain) tomorrow, we will stay at home and watch a movie.', a: ['rains'], t: 'ps', why: 'if 子句用現在式代替未來式；it 單數 → rains。' },
  { src: '自編', q: 'Tom ___ (not go) to school yesterday because he had a cold.', a: ["didn't go", 'did not go'], t: 'past', why: 'yesterday → 過去簡單式；否定用 didn\'t + 原形 go。' },
  { src: '自編', q: 'My grandpa ___ (have) this old bike for ten years.', a: ['has had'], t: 'perf', why: 'for ten years 持續到現在；have（擁有）能持續 → has had。' },
  { src: '自編', q: "—Where's your father? —He ___ (go) to Tainan. He'll be back next week.", a: ['has gone'], t: 'perf', why: '人不在這裡、下週才回來 → has gone to（去了還沒回來）。' },
  { src: '遼寧中考改寫', q: 'I remember that I ___ (see) a large herd of elephants crossing a river eight months ago.', a: ['saw'], t: 'past', why: 'eight months ago → 過去簡單式；see 的過去式是 saw。' },
  { src: '自編', q: 'In the future, our country ___ (become) better and better.', a: ['will become', 'is going to become'], t: 'fut', why: 'In the future → 未來式 will become。' },
  { src: '自編', q: 'My uncle Jason ___ (work) as a firefighter. Each shift lasts twenty-four hours.', a: ['works'], t: 'ps', why: '介紹一般情況用現在簡單式；主詞單數 → works。' },
  { src: '自編', q: 'Listen! Someone ___ (sing) in the next room.', a: ['is singing'], t: 'pp', why: 'Listen! 表示正在進行；someone 視為單數 → is singing。' },
  { src: '自編', q: 'She ___ (study) English every night for a week before the test last month.', a: ['studied'], t: 'past', why: 'last month 的考試已經結束，那一週是過去 → studied（for 是陷阱）。' },
  { src: '自編', q: "Molly's legs ___ (shake) when she walked onto the stage.", a: ['were shaking'], t: 'pastp', why: '走上台的那一刻，腿正在發抖 → 過去進行式；legs 複數 → were shaking。' },
  { src: '自編', q: 'We ___ (visit) the museum next Sunday.', a: ['will visit', 'are going to visit'], t: 'fut', why: 'next Sunday → 未來式 will visit（或 are going to visit）。' },
  { src: '自編', q: 'He ___ (already finish) his homework, so he can watch TV now.', a: ['has already finished'], t: 'perf', why: 'already 放在 has 和過去分詞中間 → has already finished。' },
  { src: '自編', q: 'For the past three years, Amy ___ (take) piano lessons every Saturday.', a: ['has taken', 'has been taking'], t: 'perf', why: 'For the past three years 指到現在為止 → 現在完成式 has taken。' }
];
var CLOZE = {
  title: '短文填空：草莓園校外教學',
  parts: ['Last Saturday, our class ', 0, ' a strawberry farm in Miaoli. When we arrived, the farmers ', 1, ' strawberries in the field. They ', 2,
    ' on this farm for more than twenty years, and they still love it. Mr. Wang, the oldest farmer, showed us how to plant strawberries. "Every plant ', 3,
    ' water and care," he said. Before we left, we ', 4, ' some small strawberry plants together. Next spring, we ', 5, ' back to see them.'],
  blanks: [
    { v: 'visit', a: ['visited'], t: 'past', why: 'Last Saturday → 過去簡單式；visit 重音在前，不重複 t → visited。' },
    { v: 'pick', a: ['were picking'], t: 'pastp', why: '我們到達的那一刻，農夫們正在採草莓 → 過去進行式；farmers 複數 → were picking。' },
    { v: 'work', a: ['have worked', 'have been working'], t: 'perf', why: 'for more than twenty years，到現在還在（they still love it）→ 現在完成式 have worked。' },
    { v: 'need', a: ['needs'], t: 'ps', why: '引號裡說的是一般的道理 → 現在簡單式；Every plant 單數 → needs。' },
    { v: 'plant', a: ['planted'], t: 'past', why: 'Before we left，講當天的事 → 過去簡單式 planted。' },
    { v: 'come', a: ['will come', 'are going to come'], t: 'fut', why: 'Next spring → 未來式 will come。' }
  ],
  note: '這篇的主要時態是過去簡單式，但第 3 空連到現在、第 4 空說一般道理、第 6 空說未來：不能看到故事就全部填過去式，要一句一句找時間線索。'
};
