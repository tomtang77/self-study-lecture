/* ===== G6 動詞的時態 ===== */
var G06 = (function () {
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

function forms(b) { var f = VF[b]; return { b: b, s: f[0], ing: f[1], ed: f[2], pp: f[3] }; }
function classify(b, f, kind) {
  var last = b.slice(-1);
  var dbl = /[^aeiouwxy]/.test(last) && f === b + last + (kind === 'ing' ? 'ing' : 'ed');
  var note = STRESS[b] ? '（' + STRESS[b] + '）' : '';
  if (kind === 'pp') {
    var past = VF[b][2];
    if (f === past && classify(b, past, 'ed').type !== 'irr') return { rule: '規則動詞：過去分詞和過去式一樣（' + b + ' → ' + f + '）', type: 'reg' };
    return { rule: '不規則：' + b + ' – ' + past + ' – ' + f + '，三態成套背！', type: 'irr', irregular: true };
  }
  if (kind === 's') {
    if (/(s|x|sh|ch|o)$/.test(b) && f === b + 'es') return { rule: '字尾是 s、x、sh、ch、o → 加 es', type: 'es' };
    if (/[^aeiou]y$/.test(b) && f === b.slice(0, -1) + 'ies') return { rule: '子音 + y 結尾 → 改 y 為 i 再加 es', type: 'ies' };
    if (/[aeiou]y$/.test(b) && f === b + 's') return { rule: '母音 + y 結尾 → y 不變，直接加 s', type: 's' };
    if (f === b + 's') return { rule: '一般動詞 → 直接加 s', type: 's' };
  } else if (kind === 'ing') {
    if (/ie$/.test(b) && f === b.slice(0, -2) + 'ying') return { rule: '字尾是 ie → 改 ie 為 y 再加 ing', type: 'ie' };
    if (/[^e]e$/.test(b) && f === b.slice(0, -1) + 'ing') return { rule: '字尾是不發音的 e → 去 e 再加 ing', type: 'drop' };
    if (dbl) return { rule: '重音在最後、結尾「一個母音＋一個子音」→ 重複字尾子音再加 ing', type: 'dbl' };
    if (/y$/.test(b) && f === b + 'ing') return { rule: '字尾是 y → y 不變，直接加 ing', type: 'ing' };
    if (f === b + 'ing') return { rule: '一般動詞 → 直接加 ing' + note, type: 'ing' };
  } else if (kind === 'ed') {
    if (/e$/.test(b) && f === b + 'd') return { rule: '字尾是 e → 直接加 d', type: 'd' };
    if (/[^aeiou]y$/.test(b) && f === b.slice(0, -1) + 'ied') return { rule: '子音 + y 結尾 → 改 y 為 i 再加 ed', type: 'ied' };
    if (dbl) return { rule: '重音在最後、結尾「一個母音＋一個子音」→ 重複字尾子音再加 ed', type: 'dbl' };
    if (/[aeiou]y$/.test(b) && f === b + 'ed') return { rule: '母音 + y 結尾 → y 不變，直接加 ed', type: 'ed' };
    if (f === b + 'ed') return { rule: '一般動詞 → 直接加 ed' + note, type: 'ed' };
  }
  return { rule: '不規則變化：' + b + ' → ' + f + '，要背起來！', type: 'irr', irregular: true };
}
function sigHtml(tk) {
  return '<div class="sigs">🔎 時間線索：' + SIGNALS[tk].map(function (s) {
    return '<span class="sig" style="--c:' + TENSES[tk].color + '">' + s + '</span>';
  }).join('') + '</div>';
}

/* 單一時態的時間軸場景：o = { tense, a(0~1 出場進度), t(秒), emoji, title, formula, compact, zones, words, blank } */
function drawScene(ctx, x, y, w, h, o) {
  var k = Math.min(w / 900, h / 420), a = o.a == null ? 1 : o.a, t = o.t || 0;
  var fs = Math.max(12, 18 * k), lw = Math.max(2, 4 * k);
  var ay = y + h * 0.7, pad = w * 0.05, ax0 = x + pad, ax1 = x + w - pad;
  var nowX = x + w * 0.56, pastX = x + w * 0.2, futX = x + w * 0.84, zw = w * 0.07;
  var zTop = y + h * (o.compact ? 0.24 : 0.26), zBot = y + h * 0.94;
  var T = o.tense ? TENSES[o.tense] : null;

  if (o.compact) {
    rr(ctx, x + 3, y + 3, w - 6, h - 6, 12);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = T ? hexA(T.color, 0.7) : C.border; ctx.lineWidth = 2; ctx.stroke();
  }
  var zones = [[ax0, nowX - zw, C.past], [nowX - zw, nowX + zw, C.pp], [nowX + zw, ax1, C.fut]];
  for (var i = 0; i < 3; i++) {
    var al = o.zones != null ? clamp(o.zones * 3 - i, 0, 1) * 0.14 : 0.05;
    ctx.fillStyle = hexA(zones[i][2], al);
    ctx.fillRect(zones[i][0], zTop, zones[i][1] - zones[i][0], zBot - zTop);
  }
  ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.stroke();
  ctx.fillStyle = '#6b6f75'; ctx.beginPath();
  ctx.moveTo(ax1 + lw * 2, ay); ctx.lineTo(ax1 - lw * 3, ay - lw * 2.5); ctx.lineTo(ax1 - lw * 3, ay + lw * 2.5);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.setLineDash([6 * k + 2, 5 * k + 2]);
  ctx.strokeStyle = C.primary; ctx.lineWidth = Math.max(1.5, 2.5 * k);
  ctx.beginPath(); ctx.moveTo(nowX, zTop + 6); ctx.lineTo(nowX, ay + 10 * k); ctx.stroke(); ctx.restore();

  var ly = ay + Math.max(16, 34 * k);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(fs, true);
  ctx.fillStyle = C.past; ctx.fillText('過去 Past', pastX, ly);
  ctx.fillStyle = C.primary; ctx.fillText('現在 Now', nowX, ly);
  ctx.fillStyle = C.fut; ctx.fillText('未來 Future', futX, ly);

  if (o.title) {
    var ttl = typeof o.title === 'string' ? o.title : T.name;
    if (o.compact) {
      ctx.textAlign = 'center';
      fitFont(ctx, ttl, Math.max(13, 24 * k), w * 0.92, true);
      ctx.fillStyle = T ? T.color : C.text;
      ctx.fillText(ttl, x + w / 2, y + h * 0.13);
    } else {
      ctx.textAlign = 'left';
      fitFont(ctx, ttl, Math.max(16, 28 * k), w * 0.6, true);
      ctx.fillStyle = T ? T.color : C.text;
      ctx.fillText(ttl, ax0, y + h * 0.09);
      if (T) {
        var tw = ctx.measureText(ttl).width;
        ctx.font = font(Math.max(12, 18 * k), false, true); ctx.fillStyle = C.muted;
        ctx.fillText(T.en, ax0 + tw + 12, y + h * 0.09 + 2);
      }
      if (o.formula) {
        fitFont(ctx, '公式：' + o.formula, Math.max(13, 20 * k), w * 0.9, true);
        ctx.fillStyle = C.primary;
        ctx.fillText('公式：' + o.formula, ax0, y + h * 0.18);
      }
    }
  }

  if (!T) {
    if (o.words) {
      ctx.textAlign = 'center';
      fitFont(ctx, o.blank, Math.max(14, 28 * k), w * 0.8, true, true); ctx.fillStyle = C.text;
      ctx.fillText(o.blank, x + w / 2, y + h * 0.33);
      var pos = { past: pastX, now: nowX, fut: futX, perf: (pastX + nowX) / 2 };
      for (var j = 0; j < o.words.length; j++) {
        var wd = o.words[j], wa = clamp((o.zones || 0) * o.words.length - j, 0, 1), col = C[wd[2]];
        if (wa <= 0) continue;
        ctx.globalAlpha = wa;
        if (wd[1] === 'perf') drawBar(ctx, pastX, nowX, ay - h * 0.12, Math.max(10, 16 * k), col, wa, k);
        ctx.font = font(Math.max(14, 28 * k), true, true); ctx.fillStyle = col;
        ctx.fillText(wd[0], pos[wd[1]], y + h * (wd[1] === 'perf' ? 0.6 : 0.5) + (1 - wa) * 14);
      }
      ctx.globalAlpha = 1;
    }
    return;
  }

  var col = T.color, tagY = y + h * 0.33, tagFs = Math.max(12, 18 * k);
  var eSize = Math.max(18, 44 * k), bh = Math.max(20, 40 * k);
  if (o.tense === 'ps') {
    var n = 7, sx = ax0 + w * 0.06, step = (ax1 - ax0 - w * 0.12) / (n - 1);
    for (var d = 0; d < n - 1; d++) {
      var v2 = clamp(a * n - (d + 1), 0, 1);
      if (v2 <= 0) continue;
      ctx.save(); ctx.globalAlpha = v2 * 0.55; ctx.setLineDash([5, 5]);
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, 2.5 * k);
      ctx.beginPath(); ctx.moveTo(sx + d * step, ay - 6);
      ctx.quadraticCurveTo(sx + (d + 0.5) * step, ay - 60 * k, sx + (d + 1) * step, ay - 6);
      ctx.stroke(); ctx.restore();
    }
    for (var m = 0; m < n; m++) {
      var vis = clamp(a * n - m, 0, 1);
      if (vis <= 0) continue;
      ctx.beginPath(); ctx.arc(sx + m * step, ay, Math.max(4, 10 * k) * easeOutBack(vis), 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    if (o.emoji && a >= 1) {
      var seg = (t * 1.1) % (n - 1), i0 = Math.floor(seg), fr = seg - i0;
      drawEmoji(ctx, o.emoji, lerp(sx + i0 * step, sx + (i0 + 1) * step, fr), ay - eSize * 0.75 - Math.sin(fr * Math.PI) * 45 * k, eSize, 1);
    }
    pill(ctx, T.tag, nowX, tagY, col, tagFs, x + 6, x + w - 6);
  } else if (o.tense === 'pp' || o.tense === 'pastp') {
    var cx = o.tense === 'pp' ? nowX : pastX + w * 0.06;
    if (o.tense === 'pastp') {
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = hexA(col, 0.8); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, zTop + 10); ctx.lineTo(cx, ay + 8); ctx.stroke(); ctx.restore();
      ctx.font = font(Math.max(11, 15 * k), true); ctx.fillStyle = col; ctx.textAlign = 'center';
      ctx.fillText('過去某一刻', cx, ay + bh * 0.95);
    }
    drawBand(ctx, cx, ay, w * 0.15 * a, bh, col, t, k);
    if (o.emoji) drawEmoji(ctx, o.emoji, cx, ay - bh / 2 - eSize * 0.6 + Math.sin(t * 5) * 4 * k, eSize, Math.min(1, a * 1.6));
    pill(ctx, T.tag, cx, tagY, col, tagFs, x + 6, x + w - 6);
  } else if (o.tense === 'perf') {
    var xe = drawBar(ctx, pastX, nowX, ay, Math.max(14, 24 * k), col, a, k);
    if (o.emoji && a >= 1) {
      var u = (t * 0.35) % 1;
      drawEmoji(ctx, o.emoji, lerp(pastX, nowX, u), ay - eSize * 0.8, eSize, 1);
    } else if (o.emoji) drawEmoji(ctx, o.emoji, xe, ay - eSize * 0.8, eSize, a);
    pill(ctx, T.tag, (pastX + nowX) / 2, tagY, col, tagFs, x + 6, x + w - 6);
  } else {
    var isPast = o.tense === 'past', tx = isPast ? pastX : futX;
    var p = drawArc(ctx, nowX, tx, ay - lw, ay - h * 0.3, a, col, !isPast, Math.max(2, 3.5 * k));
    var rad = Math.max(7, 13 * k), ra = clamp(a * 2 - 1, 0, 1);
    if (ra > 0) {
      ctx.beginPath(); ctx.arc(tx, ay, rad * easeOutBack(ra), 0, Math.PI * 2);
      if (isPast) {
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = font(rad * 1.2, true); ctx.textAlign = 'center';
        ctx.fillText('✓', tx, ay + 1);
      } else {
        ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = Math.max(2, 3.5 * k); ctx.strokeStyle = col; ctx.stroke();
      }
    }
    if (o.emoji && p) drawEmoji(ctx, o.emoji, p.x, p.y - eSize * 0.7, eSize, isPast ? 1 : 0.55);
    pill(ctx, T.tag, tx, tagY, col, tagFs, x + 6, x + w - 6);
  }
}
/* 六種時態放在同一條時間軸：hl = 'all' 或某個時態鍵 */
function drawSix(ctx, w, h, hl, startAt, now, t) {
  var k = Math.min(w / 900, h / 420), narrow = w < 600;
  var lw = narrow ? w * 0.27 : w * 0.21, pad = w * 0.03;
  var x0 = lw + pad, x1 = w - pad * 1.5, top = h * 0.14, bot = h * 0.95, rh = (bot - top) / 6;
  var pastX = lerp(x0, x1, 0.2), nowX = lerp(x0, x1, 0.62), futX = lerp(x0, x1, 0.9);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = font(Math.max(12, 18 * k), true);
  ctx.fillStyle = C.past; ctx.fillText('過去', pastX, h * 0.06);
  ctx.fillStyle = C.primary; ctx.fillText('現在 now', nowX, h * 0.06);
  ctx.fillStyle = C.fut; ctx.fillText('未來', futX, h * 0.06);
  ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = hexA(C.primary, 0.7); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(nowX, h * 0.1); ctx.lineTo(nowX, bot); ctx.stroke(); ctx.restore();
  var order = ['ps', 'past', 'fut', 'pp', 'pastp', 'perf'];
  for (var i = 0; i < 6; i++) {
    var tk = order[i], T = TENSES[tk], col = T.color, cy = top + rh * (i + 0.5);
    var on = hl === 'all' || hl === tk, al = on ? 1 : 0.2;
    var a = easeOut(clamp((now - startAt - i * 140) / 900, 0, 1));
    ctx.globalAlpha = al;
    if (hl === tk) { rr(ctx, 4, cy - rh * 0.46, w - 8, rh * 0.92, 10); ctx.fillStyle = hexA(col, 0.08); ctx.fill(); }
    ctx.textAlign = 'left';
    fitFont(ctx, T.name, Math.max(12, 20 * k), lw - 10, true); ctx.fillStyle = col;
    ctx.fillText(T.name, 10, cy - (narrow ? 0 : rh * 0.15));
    if (!narrow) {
      fitFont(ctx, T.struct, Math.max(10, 14 * k), lw - 10, false, true); ctx.fillStyle = C.muted;
      ctx.fillText(T.struct, 10, cy + rh * 0.22);
    }
    ctx.strokeStyle = hexA('#6b6f75', 0.5); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
    var bh = Math.max(10, rh * 0.38), r = Math.max(4, rh * 0.15);
    if (tk === 'ps') {
      for (var m = 0; m < 7; m++) {
        var vis = clamp(a * 7 - m, 0, 1); if (vis <= 0) continue;
        ctx.beginPath(); ctx.arc(lerp(x0 + 10, x1 - 10, m / 6), cy, r * easeOutBack(vis), 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
      }
    } else if (tk === 'past' || tk === 'fut') {
      var px = tk === 'past' ? pastX : futX, ra = easeOutBack(a);
      ctx.beginPath(); ctx.arc(px, cy, r * 1.5 * ra, 0, Math.PI * 2);
      if (tk === 'past') { ctx.fillStyle = col; ctx.fill(); }
      else { ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); }
    } else if (tk === 'pp' || tk === 'pastp') {
      drawBand(ctx, tk === 'pp' ? nowX : pastX + (x1 - x0) * 0.04, cy, (x1 - x0) * 0.16 * a, bh, col, t, k);
    } else {
      drawBar(ctx, pastX, nowX, cy, bh * 0.8, col, a, k);
    }
    if (on && !narrow) {
      var sg = SIGNALS[tk].slice(0, 3).join(' · ');
      ctx.textAlign = 'right'; ctx.font = font(Math.max(10, 14 * k), false, true); ctx.fillStyle = col;
      ctx.fillText(sg, x1, cy - rh * 0.3);
    }
  }
  ctx.globalAlpha = 1;
}
var USE = {
  b: '接在助動詞 do／does／did／will、can 和 to 的後面', s: '現在簡單式，主詞是第三人稱單數',
  ed: '過去簡單式', pp: 'have／has + p.p.（完成式）、be + p.p.（被動）', ing: 'be 動詞 + V-ing（進行式）'
};
/* 動詞五種形式卡片 */
function drawForms(ctx, w, h, verb, hl, startAt, now) {
  var k = Math.min(w / 900, h / 420), f = forms(verb), narrow = w < 600;
  var cols = narrow ? 3 : 5, cw = narrow ? w * 0.29 : w * 0.17, ch = narrow ? h * 0.3 : h * 0.44, gap = narrow ? w * 0.03 : w * 0.02;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var ttl = '👕 ' + verb + '（' + VZH[verb] + '）的五套衣服';
  fitFont(ctx, ttl, Math.max(16, 26 * k), w * 0.9, true); ctx.fillStyle = C.text;
  ctx.fillText(ttl, w * 0.04, h * 0.09);
  var irrEd = classify(verb, f.ed, 'ed').irregular, irrPp = classify(verb, f.pp, 'pp').irregular;
  for (var i = 0; i < 5; i++) {
    var kd = KIND_KEYS[i], col = KIND[kd].color, row = narrow ? Math.floor(i / 3) : 0, ci = narrow ? i % 3 : i;
    var nInRow = narrow ? (row === 0 ? 3 : 2) : 5;
    var rowW = nInRow * cw + (nInRow - 1) * gap, x = (w - rowW) / 2 + ci * (cw + gap);
    var y = narrow ? h * 0.17 + row * (ch + h * 0.04) : h * 0.21;
    var a = easeOutBack(clamp((now - startAt - i * 180) / 600, 0, 1)), dim = hl && hl !== kd;
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1) * (dim ? 0.35 : 1);
    ctx.translate(x + cw / 2, y + ch / 2); var sc = (hl === kd ? 1.06 : 1) * (0.7 + 0.3 * a); ctx.scale(sc, sc);
    rr(ctx, -cw / 2, -ch / 2 + 4, cw, ch, 14); ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fill();
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 14); ctx.fillStyle = hl === kd ? hexA(col, 0.14) : '#fff'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = hl === kd ? 3 : 2; ctx.stroke();
    rr(ctx, -cw / 2, -ch / 2, cw, ch * 0.24, 14); ctx.fillStyle = col; ctx.fill();
    ctx.textAlign = 'center';
    fitFont(ctx, KIND[kd].name, Math.max(11, 17 * k), cw * 0.9, true); ctx.fillStyle = '#fff';
    ctx.fillText(KIND[kd].name, 0, -ch / 2 + ch * 0.12);
    var word = f[kd];
    fitFont(ctx, word, Math.max(14, 32 * k), cw * 0.86, true, true); ctx.fillStyle = C.text;
    ctx.fillText(word, 0, ch * 0.02);
    ctx.font = font(Math.max(10, 15 * k), false, true); ctx.fillStyle = C.muted;
    ctx.fillText(KIND[kd].short, 0, ch * 0.28);
    if ((kd === 'ed' && irrEd) || (kd === 'pp' && irrPp)) {
      ctx.font = font(Math.max(10, 13 * k), true); ctx.fillStyle = C.primary;
      ctx.fillText('不規則', 0, ch * 0.4);
    }
    ctx.restore();
  }
  var usage = hl ? KIND[hl].name + '：' + USE[hl] : (irrEd || irrPp ? '⚡ 不規則動詞：' + verb + ' – ' + f.ed + ' – ' + f.pp + '，三態成套背' : '規則動詞：過去式和過去分詞都是 ' + f.ed);
  var col2 = hl ? KIND[hl].color : (irrEd || irrPp ? C.primary : C.secondary);
  ctx.globalAlpha = clamp((now - startAt - 900) / 400, 0, 1);
  pill(ctx, usage, w / 2, h * (narrow ? 0.9 : 0.8), col2, Math.max(13, 20 * k), 6, w - 6);
  ctx.globalAlpha = 1;
}
/* 字母變身動畫：kd = s／ing／ed／pp */
function drawTfCore(ctx, w, h, verb, kd, changeAt, now) {
  var k = Math.min(w / 900, h / 420);
  var f = forms(verb), b = f.b, col = KIND[kd].color;
  var pad = w * 0.05;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var ttl = '✨ ' + b + ' 的' + KIND[kd].name + '（' + KIND[kd].short + '）';
  fitFont(ctx, ttl, Math.max(16, 28 * k), w * 0.9, true);
  ctx.fillStyle = col; ctx.fillText(ttl, pad, h * 0.1);
  var form = f[kd];
  var maxLen = Math.max(b.length, form.length);
  var tw = Math.min(w * 0.86 / Math.max(maxLen, 5), 84 * Math.max(k, 0.6));
  var ts = tw * 0.86, fsz = ts * 0.62, wy = h * 0.47, i, sx;
  var info = classify(b, form, kd), p = clamp((now - changeAt) / 1900, 0, 1);
  if (info.irregular || form === b) {
    if (form === b) {
      sx = w / 2 - b.length * tw / 2;
      var bounce = Math.sin(clamp(p / 0.5, 0, 1) * Math.PI) * 0.15;
      for (i = 0; i < b.length; i++) drawTile(ctx, sx + i * tw + tw / 2, wy - bounce * ts, ts, b[i], col, col, '#fff', 1, 1, fsz);
      if (p > 0.4) { ctx.globalAlpha = clamp((p - 0.4) / 0.2, 0, 1); pill(ctx, '🪞 長得一模一樣！', w / 2, h * 0.24, C.primary, Math.max(13, 20 * k), 6, w - 6); ctx.globalAlpha = 1; }
    } else if (p < 0.45) {
      var sy = Math.cos(p / 0.45 * Math.PI / 2);
      sx = w / 2 - b.length * tw / 2;
      for (i = 0; i < b.length; i++) drawTile(ctx, sx + i * tw + tw / 2, wy, ts, b[i], '#fff', '#cfd6e0', C.text, 1, sy, fsz);
    } else {
      var sy2 = Math.sin(clamp((p - 0.45) / 0.35, 0, 1) * Math.PI / 2);
      sx = w / 2 - form.length * tw / 2;
      for (i = 0; i < form.length; i++) drawTile(ctx, sx + i * tw + tw / 2, wy, ts, form[i], col, col, '#fff', 1, sy2, fsz);
    }
    if (form !== b && p > 0.5) {
      ctx.globalAlpha = clamp((p - 0.5) / 0.2, 0, 1);
      pill(ctx, '⚡ 不規則變化：整個字都變了！', w / 2, h * 0.24, C.primary, Math.max(13, 20 * k), 6, w - 6);
      ctx.globalAlpha = 1;
    }
  } else {
    var L = 0;
    while (L < b.length && L < form.length && b[L] === form[L]) L++;
    sx = w / 2 - form.length * tw / 2;
    for (i = 0; i < L; i++) drawTile(ctx, sx + i * tw + tw / 2, wy, ts, b[i], '#fff', '#cfd6e0', C.text, 1, 1, fsz);
    var pr = clamp(p / 0.3, 0, 1);
    if (pr < 1) {
      for (i = L; i < b.length; i++) {
        drawTile(ctx, sx + i * tw + tw / 2 + pr * 20 * k, wy + pr * pr * h * 0.35, ts, b[i], C.primary, C.primary, '#fff', 1 - pr, 1, fsz, pr * 0.8);
      }
    }
    var added = form.slice(L);
    for (var m = 0; m < added.length; m++) {
      var lt = clamp((p - 0.3 - m * 0.09) / 0.35, 0, 1);
      if (lt <= 0) continue;
      var e = easeOutBack(lt), tx = sx + (L + m) * tw + tw / 2, fx, fy;
      if (info.type === 'dbl' && m === 0) { fx = sx + (L - 1) * tw + tw / 2; fy = wy; }
      else { fx = tx + w * 0.12; fy = wy - h * 0.32; }
      drawTile(ctx, lerp(fx, tx, e), lerp(fy, wy, e), ts, added[m], col, col, '#fff', Math.min(1, lt * 2), 1, fsz);
    }
    if (info.type === 'dbl' && p > 0.55) {
      ctx.globalAlpha = clamp((p - 0.55) / 0.2, 0, 1);
      pill(ctx, '📋 重複最後一個子音 ' + b.slice(-1), sx + L * tw + tw / 2, h * 0.24, col, Math.max(13, 18 * k), 6, w - 6);
      ctx.globalAlpha = 1;
    }
  }
  if (p > 0.8) {
    ctx.globalAlpha = clamp((p - 0.8) / 0.2, 0, 1);
    ctx.textAlign = 'center';
    fitFont(ctx, info.rule, Math.max(14, 24 * k), w * 0.92, true);
    ctx.fillStyle = col; ctx.fillText(info.rule, w / 2, h * 0.76);
    ctx.font = font(Math.max(15, 28 * k), true, true); ctx.fillStyle = C.text;
    ctx.fillText(b + '   →   ' + form, w / 2, h * 0.89);
    ctx.globalAlpha = 1;
  }
}
/* when／while：長動作與短動作 */
function drawWW(ctx, w, h, mode, startAt, now, t) {
  var k = Math.min(w / 900, h / 420), el = now - startAt, pad = w * 0.08;
  var x0 = pad, x1 = w - pad, ay = h * 0.74, Cp = C.pastp, Cs = C.past;
  var xAt = function (hr) { return lerp(x0 + w * 0.04, x1 - w * 0.04, (hr - 7) / 2); };
  ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = Math.max(2, 3 * k); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, ay); ctx.lineTo(x1, ay); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [7, 8, 9].forEach(function (hr) {
    var x = xAt(hr);
    ctx.beginPath(); ctx.moveTo(x, ay - 7); ctx.lineTo(x, ay + 7); ctx.stroke();
    ctx.font = font(Math.max(12, 18 * k), true, true); ctx.fillStyle = C.muted;
    ctx.fillText(hr + ':00 pm', x, ay + Math.max(16, 28 * k));
  });
  ctx.textAlign = 'left';
  fitFont(ctx, mode === 'when' ? '長動作被短動作「插進來」：when' : '兩個長動作「同時進行」：while', Math.max(15, 26 * k), w * 0.9, true);
  ctx.fillStyle = C.text; ctx.fillText(mode === 'when' ? '長動作被短動作「插進來」：when' : '兩個長動作「同時進行」：while', w * 0.04, h * 0.09);
  var bh = Math.max(18, 34 * k), g1 = easeOut(clamp(el / 1300, 0, 1));
  var sentence, parts;
  if (mode === 'when') {
    var yb = ay - h * 0.2;
    drawBand(ctx, (xAt(7) + lerp(xAt(7), xAt(9), g1)) / 2, yb, lerp(0, xAt(9) - xAt(7), g1), bh, Cp, t, k);
    ctx.globalAlpha = g1; pill(ctx, 'I was reading　長動作・過去進行式', (xAt(7) + xAt(9)) / 2, yb - bh * 1.2, Cp, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    var g2 = clamp((el - 1500) / 600, 0, 1);
    if (g2 > 0) {
      var x8 = xAt(8), ytop = h * 0.2, yy = lerp(ytop, yb - bh / 2 - 4, easeOut(g2));
      ctx.strokeStyle = Cs; ctx.lineWidth = Math.max(3, 4 * k);
      ctx.beginPath(); ctx.moveTo(x8, ytop); ctx.lineTo(x8, yy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x8, yy + 6); ctx.lineTo(x8 - 9, yy - 8); ctx.lineTo(x8 + 9, yy - 8); ctx.closePath(); ctx.fillStyle = Cs; ctx.fill();
      ctx.globalAlpha = g2; pill(ctx, 'he came in　短動作・過去簡單式', x8 + w * 0.12, h * 0.2, Cs, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    }
    sentence = clamp((el - 2200) / 500, 0, 1);
    parts = [['I was reading', Cp], [' when ', C.text], ['he came in', Cs], ['.', C.text]];
  } else {
    var y1 = ay - h * 0.32, y2 = ay - h * 0.14, g3 = easeOut(clamp((el - 300) / 1300, 0, 1));
    drawBand(ctx, (xAt(7) + lerp(xAt(7), xAt(9), g1)) / 2, y1, lerp(0, xAt(9) - xAt(7), g1), bh, Cp, t, k);
    drawBand(ctx, (xAt(7) + lerp(xAt(7), xAt(9), g3)) / 2, y2, lerp(0, xAt(9) - xAt(7), g3), bh, Cs, t + 1, k);
    ctx.globalAlpha = g1; pill(ctx, 'I was cooking', xAt(7) + w * 0.1, y1 - bh * 1.05, Cp, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    ctx.globalAlpha = g3; pill(ctx, 'he was reading', xAt(9) - w * 0.1, y2 + bh * 1.05, Cs, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    sentence = clamp((el - 1900) / 500, 0, 1);
    parts = [['While ', C.text], ['I was cooking', Cp], [', ', C.text], ['he was reading', Cs], ['.', C.text]];
  }
  if (sentence > 0) {
    ctx.globalAlpha = sentence;
    var fsz = Math.max(14, 28 * k), full = parts.map(function (p) { return p[0]; }).join('');
    fsz = fitFont(ctx, full, fsz, w * 0.9, true, true);
    var tot = ctx.measureText(full).width, cx = w / 2 - tot / 2;
    ctx.textAlign = 'left';
    parts.forEach(function (p) { ctx.fillStyle = p[1]; ctx.fillText(p[0], cx, h * 0.18 + (mode === 'when' ? h * 0.72 : 0)); cx += ctx.measureText(p[0]).width; });
    ctx.globalAlpha = 1;
  }
}
/* for／since：拖曳開始年份；回傳年份座標供拖曳判斷 */
var FS_NOW = 2026, FS_MIN = 2016, FS_MAX = 2025;
function drawFS(ctx, w, h, year, startAt, now) {
  var k = Math.min(w / 900, h / 420), x0 = w * 0.06, x1 = w * 0.94, ay = h * 0.42, col = C.perf;
  var xOf = function (y) { return lerp(x0, x1, (y - FS_MIN) / (FS_NOW - FS_MIN)); };
  ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = Math.max(2, 3 * k);
  ctx.beginPath(); ctx.moveTo(x0, ay); ctx.lineTo(x1, ay); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (var y = FS_MIN; y <= FS_NOW; y++) {
    var x = xOf(y);
    ctx.beginPath(); ctx.moveTo(x, ay - 6); ctx.lineTo(x, ay + 6); ctx.stroke();
    if (w > 560 || y % 2 === 0) {
      ctx.font = font(Math.max(10, 15 * k), y === FS_NOW || y === year, true);
      ctx.fillStyle = y === FS_NOW ? C.primary : y === year ? col : C.muted;
      ctx.fillText(String(y), x, ay + Math.max(16, 26 * k));
    }
  }
  ctx.font = font(Math.max(11, 16 * k), true); ctx.fillStyle = C.primary;
  ctx.fillText('現在', xOf(FS_NOW), ay - Math.max(20, 34 * k));
  var g = easeOut(clamp((now - startAt) / 700, 0, 1)), xs = xOf(year), xe = lerp(xs, xOf(FS_NOW), g), bh = Math.max(12, 20 * k);
  rr(ctx, xs, ay - bh / 2, Math.max(2, xe - xs), bh, bh / 2); ctx.fillStyle = hexA(col, 0.3); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  var n = FS_NOW - year;
  if (g > 0.6) {
    ctx.globalAlpha = clamp((g - 0.6) / 0.4, 0, 1);
    ctx.strokeStyle = col; ctx.lineWidth = 2; var by = ay - bh * 1.4;
    ctx.beginPath(); ctx.moveTo(xs, by + 6); ctx.lineTo(xs, by); ctx.lineTo(xOf(FS_NOW), by); ctx.lineTo(xOf(FS_NOW), by + 6); ctx.stroke();
    pill(ctx, 'for ' + n + ' year' + (n > 1 ? 's' : '') + '（一段時間）', (xs + xOf(FS_NOW)) / 2, by - Math.max(14, 22 * k), col, Math.max(12, 18 * k), 6, w - 6);
    ctx.globalAlpha = 1;
  }
  ctx.beginPath(); ctx.arc(xs, ay, Math.max(10, 15 * k), 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  pill(ctx, 'since ' + year + '（時間點）', xs, ay + Math.max(44, 64 * k), col, Math.max(12, 18 * k), 6, w - 6);
  var lines = [
    [['We have lived in Taichung ', C.text], ['for ' + n + ' year' + (n > 1 ? 's' : ''), col], ['.', C.text]],
    [['We have lived in Taichung ', C.text], ['since ' + year, col], ['.', C.text]],
    [['We moved to Taichung ', C.text], [n + ' year' + (n > 1 ? 's' : '') + ' ago', C.past], ['.　（ago → 過去簡單式）', C.muted]]
  ];
  lines.forEach(function (parts, i) {
    var full = parts.map(function (p) { return p[0]; }).join('');
    var fz = fitFont(ctx, full, Math.max(13, 23 * k), w * 0.9, true, true), cx = w / 2 - ctx.measureText(full).width / 2;
    ctx.textAlign = 'left';
    parts.forEach(function (p) { ctx.fillStyle = p[1]; ctx.fillText(p[0], cx, h * (0.72 + i * 0.1)); cx += ctx.measureText(p[0]).width; });
  });
  return { xOf: xOf, ay: ay, x0: x0, x1: x1 };
}
/* 一個點（過去簡單式）還是一根長條（現在完成式） */
var PB_PAIRS = [
  { p: 'I saw him yesterday.', pl: 'yesterday', b: 'I have lived here for five years.', bl: 'for five years' },
  { p: 'I saw a large herd of elephants eight months ago.', pl: 'eight months ago', b: "I have photographed Africa's wild places for more than thirty years.", bl: 'for more than 30 years' },
  { p: 'Mr. Lee came to our school in 2020.', pl: 'in 2020', b: 'Mr. Lee has worked at our school since 2020.', bl: 'since 2020' }
];
function drawPB(ctx, w, h, hl, pair, startAt, now) {
  var k = Math.min(w / 900, h / 420), P = PB_PAIRS[pair || 0], x0 = w * 0.05, x1 = w * 0.95;
  var pastX = lerp(x0, x1, 0.3), nowX = lerp(x0, x1, 0.78), g = easeOut(clamp((now - startAt) / 1000, 0, 1));
  var rows = [
    { y: h * 0.3, col: C.past, name: '過去簡單式：一個點，事情已經結束', key: 'point', text: P.p, lab: P.pl },
    { y: h * 0.72, col: C.perf, name: '現在完成式：一根長條，從過去連到現在', key: 'bar', text: P.b, lab: P.bl }
  ];
  rows.forEach(function (r) {
    var on = hl === 'both' || hl === r.key;
    ctx.globalAlpha = on ? 1 : 0.25;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    fitFont(ctx, r.name, Math.max(13, 21 * k), w * 0.9, true); ctx.fillStyle = r.col;
    ctx.fillText(r.name, x0, r.y - h * 0.17);
    ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, r.y); ctx.lineTo(x1, r.y); ctx.stroke();
    ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = C.primary;
    ctx.beginPath(); ctx.moveTo(nowX, r.y - h * 0.08); ctx.lineTo(nowX, r.y + h * 0.05); ctx.stroke(); ctx.restore();
    ctx.font = font(Math.max(10, 14 * k), true); ctx.fillStyle = C.primary; ctx.textAlign = 'center';
    ctx.fillText('現在', nowX, r.y + h * 0.075);
    var bh = Math.max(12, 20 * k), ga = on ? g : 1;
    if (r.key === 'point') {
      ctx.beginPath(); ctx.arc(pastX, r.y, bh * 0.6 * easeOutBack(ga), 0, Math.PI * 2); ctx.fillStyle = r.col; ctx.fill();
      pill(ctx, r.lab, pastX, r.y - bh * 1.4, r.col, Math.max(11, 16 * k), 6, w - 6);
    } else {
      drawBar(ctx, pastX - w * 0.12, nowX, r.y, bh, r.col, ga, k);
      pill(ctx, r.lab, (pastX - w * 0.12 + nowX) / 2, r.y - bh * 1.4, r.col, Math.max(11, 16 * k), 6, w - 6);
    }
    ctx.textAlign = 'center';
    fitFont(ctx, r.text, Math.max(12, 20 * k), w * 0.9, true, true); ctx.fillStyle = C.text;
    ctx.fillText(r.text, w / 2, r.y + h * 0.13);
  });
  ctx.globalAlpha = 1;
}
function drawSum6(ctx, w, h, startAt, now, t) {
  var cols = w < 600 ? 2 : 3, rows = 6 / cols, bw = w / cols, bh = h / rows;
  for (var i = 0; i < 6; i++) {
    var la = easeOut(clamp(((now - startAt) - i * 300) / 1000, 0, 1));
    drawScene(ctx, (i % cols) * bw, Math.floor(i / cols) * bh, bw, bh, { tense: TENSE_KEYS[i], a: la, t: t, compact: true, title: true });
  }
}
/* 依場景描述繪製（講師頁共用） */
function drawSceneSpec(ctx, w, h, s, startAt, now, t) {
  var a = easeOut(clamp((now - startAt) / 1300, 0, 1));
  if (s.type === 'intro6') {
    drawScene(ctx, 0, 0, w, h, { tense: null, zones: a, t: t, title: '英文的動詞會「報時」', blank: 'I  ______  him.',
      words: [['saw', 'past', 'past'], ['will see', 'fut', 'fut'], ['have seen', 'perf', 'perf']] });
  } else if (s.type === 'forms') drawForms(ctx, w, h, s.verb, s.hl, startAt, now);
  else if (s.type === 'tf') drawTfCore(ctx, w, h, s.verb, s.kind, startAt, now);
  else if (s.type === 'six') drawSix(ctx, w, h, s.hl, startAt, now, t);
  else if (s.type === 'ww') drawWW(ctx, w, h, s.mode, startAt, now, t);
  else if (s.type === 'fs') drawFS(ctx, w, h, 2020, startAt, now);
  else if (s.type === 'pb') drawPB(ctx, w, h, s.hl, s.pair, startAt, now);
  else if (s.type === 'sum') drawSum6(ctx, w, h, startAt, now, t);
  else drawScene(ctx, 0, 0, w, h, { tense: s.tense, a: a, t: t, emoji: s.emoji, title: true, formula: s.formula || FORMULAS[s.tense].aff });
}

/* ===== 4. 各頁狀態 ===== */
var tl = { subj: 'he', verb: 'play', tense: 'ps', form: 'aff', changeAt: 0, playing: false, all: false, sixHl: 'all' };
var vf = { verb: 'take', kind: 'all', changeAt: 0, playing: false };
var lab = { mode: 'ww', ww: 'when', year: 2020, pair: 0, hl: 'both', changeAt: 0, geom: null, dragging: false };
var VF_ORDER = ['all', 's', 'ing', 'ed', 'pp'];

function drawTl(now, t) {
  var c = fitCanvas('cvTl'); if (!c) return;
  if (tl.all) { drawSix(c.ctx, c.w, c.h, tl.sixHl, tl.changeAt, now, t); return; }
  var a = easeOut(clamp((now - tl.changeAt) / 900, 0, 1));
  drawScene(c.ctx, 0, 0, c.w, c.h, { tense: tl.tense, a: a, t: t, emoji: TL[tl.verb].emoji, title: true, formula: FORMULAS[tl.tense][tl.form] });
}
function drawVf(now) {
  var c = fitCanvas('cvVf'); if (!c) return;
  if (vf.kind === 'all') drawForms(c.ctx, c.w, c.h, vf.verb, null, vf.changeAt, now);
  else drawTfCore(c.ctx, c.w, c.h, vf.verb, vf.kind, vf.changeAt, now);
}
function drawLab(now, t) {
  var c = fitCanvas('cvLab'); if (!c) return;
  if (lab.mode === 'ww') drawWW(c.ctx, c.w, c.h, lab.ww, lab.changeAt, now, t);
  else if (lab.mode === 'fs') lab.geom = drawFS(c.ctx, c.w, c.h, lab.year, lab.changeAt, now);
  else drawPB(c.ctx, c.w, c.h, lab.hl, lab.pair, lab.changeAt, now);
}

/* --- Tab 1：六大時態時間軸 --- */
function beNeg(be) { return be === 'am' ? 'am not' : be + "n't"; }
function buildParts(sk, vk, tk, form, goingTo) {
  var S = SUBJ[sk], f = forms(vk), P = [];
  function add(t, c) { P.push([t, c]); }
  var Sk = cap(sk);
  if (tk === 'ps') {
    if (form === 'aff') { add(Sk, 's'); add(S.third ? f.s : f.b, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add(S.third ? "doesn't" : "don't", 'v'); add(f.b, 'v'); }
    else { add(S.third ? 'Does' : 'Do', 'v'); add(sk, 's'); add(f.b, 'v'); }
  } else if (tk === 'pp' || tk === 'pastp') {
    var be = tk === 'pp' ? S.be : S.was;
    if (form === 'aff') { add(Sk, 's'); add(be, 'v'); add(f.ing, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add(beNeg(be), 'v'); add(f.ing, 'v'); }
    else { add(cap(be), 'v'); add(sk, 's'); add(f.ing, 'v'); }
  } else if (tk === 'past') {
    if (form === 'aff') { add(Sk, 's'); add(f.ed, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add("didn't", 'v'); add(f.b, 'v'); }
    else { add('Did', 'v'); add(sk, 's'); add(f.b, 'v'); }
  } else if (tk === 'perf') {
    if (form === 'aff') { add(Sk, 's'); add(S.have, 'v'); add('already', 't'); add(f.pp, 'v'); add(TL[vk].obj, 'r'); add('.', 'p'); }
    else if (form === 'neg') { add(Sk, 's'); add(S.have + "n't", 'v'); add(f.pp, 'v'); add(TL[vk].obj, 'r'); add('yet', 't'); add('.', 'p'); }
    else { add(cap(S.have), 'v'); add(sk, 's'); add(f.pp, 'v'); add(TL[vk].obj, 'r'); add('yet', 't'); add('?', 'p'); }
    return P;
  } else if (goingTo) {
    if (form === 'aff') { add(Sk, 's'); add(S.be + ' going to', 'v'); add(f.b, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add(beNeg(S.be) + ' going to', 'v'); add(f.b, 'v'); }
    else { add(cap(S.be), 'v'); add(sk, 's'); add('going to', 'v'); add(f.b, 'v'); }
  } else {
    if (form === 'aff') { add(Sk, 's'); add('will', 'v'); add(f.b, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add("won't", 'v'); add(f.b, 'v'); }
    else { add('Will', 'v'); add(sk, 's'); add(f.b, 'v'); }
  }
  add(TL[vk].obj, 'r'); add(TIMEW[tk], 't'); add(form === 'q' ? '?' : '.', 'p');
  return P;
}
function partsHtml(P) {
  var h = '';
  for (var i = 0; i < P.length; i++) {
    if (P[i][1] === 'p') { h += P[i][0]; continue; }
    h += (i > 0 ? ' ' : '') + '<span class="' + P[i][1] + '">' + P[i][0] + '</span>';
  }
  return h;
}
function tlRuleNote() {
  var sk = tl.subj, S = SUBJ[sk], f = forms(tl.verb), r;
  if (tl.tense === 'ps') {
    if (tl.form === 'aff') {
      if (S.third) { r = classify(f.b, f.s, 's'); return '主詞 <b>' + sk + '</b> 是第三人稱單數 → 動詞加 s／es：<b class="en">' + f.b + ' → ' + f.s + '</b>（' + r.rule + '）'; }
      return '主詞 <b>' + sk + '</b> 不是第三人稱單數 → 直接用原形動詞 <b class="en">' + f.b + '</b>';
    }
    return '否定句／疑問句借助動詞 <b>' + (S.third ? 'does' : 'do') + '</b>，後面的動詞要回到原形 <b class="en">' + f.b + '</b>' +
      (S.third ? '（不可寫成 ' + f.s + '）' : '');
  }
  if (tl.tense === 'pp' || tl.tense === 'pastp') {
    r = classify(f.b, f.ing, 'ing');
    var be = tl.tense === 'pp' ? S.be : S.was;
    return (tl.tense === 'pp' ? 'be 動詞' : 'was／were') + ' 跟著主詞變：<b>' + sk + ' → ' + be + '</b>；V-ing：<b class="en">' + f.b + ' → ' + f.ing + '</b>（' + r.rule + '）' +
      (tl.tense === 'pastp' ? '。常和 when、while 一起用。' : '');
  }
  if (tl.tense === 'past') {
    if (tl.form === 'aff') { r = classify(f.b, f.ed, 'ed'); return '過去式：<b class="en">' + f.b + ' → ' + f.ed + '</b>（' + r.rule + '）；過去式不分人稱，主詞是誰都一樣。'; }
    return "否定句／疑問句用 <b>did／didn't</b>，動詞回到原形 <b class=\"en\">" + f.b + '</b>（不可寫成 ' + f.ed + '）';
  }
  if (tl.tense === 'perf') {
    r = classify(f.b, f.pp, 'pp');
    return '主詞 <b>' + sk + '</b> → <b>' + S.have + '</b>；過去分詞：<b class="en">' + f.b + ' → ' + f.pp + '</b>（' + r.rule + '）' +
      (tl.form === 'aff' ? '。already 放在 have／has 和過去分詞中間。' : '。否定句、疑問句的句尾用 yet。');
  }
  return 'will 後面一律接原形動詞 <b class="en">' + f.b + '</b>，不管主詞是誰都一樣' + (tl.form === 'neg' ? "；won't ＝ will not" : '') + '。';
}
function tlRender() {
  buildChips('tlSubj', Object.keys(SUBJ).map(function (k) { return { k: k, label: '<span class="en">' + k + '</span> ' + SUBJ[k].zh }; }),
    tl.subj, function (k) { tl.subj = k; tlRender(); });
  buildChips('tlVerb', Object.keys(TL).map(function (k) { return { k: k, label: TL[k].emoji + ' <span class="en">' + k + '</span> ' + TL[k].zh }; }),
    tl.verb, function (k) { tl.verb = k; tlRender(); });
  buildChips('tlTense', TENSE_KEYS.map(function (k) { return { k: k, label: TENSES[k].name }; }),
    tl.tense, function (k) { setTense(k); }, function (k) { return TENSES[k].color; });
  buildChips('tlForm', [{ k: 'aff', label: '肯定句' }, { k: 'neg', label: '否定句' }, { k: 'q', label: '疑問句' }],
    tl.form, function (k) { tl.form = k; tlRender(); });
  var el = $('tlSentence');
  el.style.setProperty('--tc', TENSES[tl.tense].color);
  el.innerHTML = partsHtml(buildParts(tl.subj, tl.verb, tl.tense, tl.form, false));
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  $('tlAlt').innerHTML = tl.tense === 'fut' ? '📌 也可以說：' + partsHtml(buildParts(tl.subj, tl.verb, 'fut', tl.form, true)) : '';
  $('tlRule').innerHTML = '🔍 ' + tlRuleNote();
  $('tlSigs').innerHTML = sigHtml(tl.tense).replace('<div class="sigs">', '').replace(/<\/div>$/, '');
  $('tlAllBtn').textContent = tl.all ? '⏱ 回到單一時態' : '🗺 六種一起看';
}
function setTense(k) { tl.tense = k; tl.sixHl = k; tl.changeAt = performance.now(); tlRender(); }
function tlToggle() {
  tl.playing = !tl.playing;
  $('tlPlayBtn').textContent = tl.playing ? '⏸ 暫停' : '▶ 六種輪流示範';
  if (tl.playing) setTense(TENSE_KEYS[(TENSE_KEYS.indexOf(tl.tense) + 1) % 6]);
}
function tlToggleAll() {
  tl.all = !tl.all; tl.sixHl = 'all'; tl.changeAt = performance.now();
  tlRender();
}
function tlReset() {
  tl.subj = 'he'; tl.verb = 'play'; tl.form = 'aff'; tl.playing = false; tl.all = false;
  $('tlPlayBtn').textContent = '▶ 六種輪流示範';
  setTense('ps');
}
function hlVerb(s, tk) {
  var m = { ps: /\b(is|goes|feel)\b/, past: /\b(found)\b/, fut: /\b(will become)\b/, pp: /\b(are flying)\b/, pastp: /\b(were shaking)\b/, perf: /\b(have lived)\b/ }[tk];
  return esc(s).replace(m, '<b class="hl">$1</b>');
}
function renderTables() {
  $('sumTable').innerHTML = '<tr><th>時態</th><th>結構</th><th>用途</th><th>時間線索</th><th>例句</th></tr>' +
    TENSE_KEYS.map(function (k) {
      var T = TENSES[k];
      return '<tr><td class="tn" style="background:' + T.color + '">' + T.name + '</td><td class="en">' + T.struct + '</td><td>' + T.tag + '</td>' +
        '<td class="en">' + SIGNALS[k].join('、') + '</td><td class="en">' + sayBtn(enKey(SUM_EX[k])) + ' ' + hlVerb(SUM_EX[k], k) + '</td></tr>';
    }).join('');
  $('pitTable').innerHTML = '<tr><th>常見錯誤</th><th>❌ 錯誤</th><th>✅ 正確</th><th>說明</th></tr>' +
    PITFALLS.map(function (p) {
      return '<tr><td>' + p[0] + '</td><td class="en ng">' + esc(p[1]) + '</td><td class="en ok">' + esc(p[2]) + '</td><td>' + p[3] + '</td></tr>';
    }).join('');
}

/* --- Tab 2：動詞五種形式 --- */
function vfRender() {
  buildChips('vfVerbs', Object.keys(VF).map(function (k) { return { k: k, label: '<span class="en">' + k + '</span>' }; }),
    vf.verb, function (k) { vf.verb = k; vf.changeAt = performance.now(); vfRender(); });
  buildChips('vfKinds', [{ k: 'all', label: '👕 五套一起看' }].concat(['s', 'ing', 'ed', 'pp'].map(function (k) {
    return { k: k, label: KIND[k].name + '（<span class="en">' + KIND[k].short + '</span>）' };
  })), vf.kind, function (k) { vf.kind = k; vf.changeAt = performance.now(); vfRender(); }, function (k) { return k === 'all' ? C.secondary : KIND[k].color; });
  var f = forms(vf.verb), box = $('vfRule');
  if (vf.kind === 'all') {
    box.style.borderLeftColor = C.secondary;
    box.innerHTML = '👕 <b class="en">' + f.b + '</b>（' + VZH[f.b] + '）的五種形式：' + KIND_KEYS.map(function (k) {
      return KIND[k].name + ' <b class="en">' + f[k] + '</b>';
    }).join('、') + '。' + (classify(f.b, f.pp, 'pp').irregular ? '<br>⚡ 不規則動詞：<b class="en">' + f.b + ' – ' + f.ed + ' – ' + f.pp + '</b>，三態成套背。' : '');
    return;
  }
  var info = classify(f.b, f[vf.kind], vf.kind);
  box.style.borderLeftColor = KIND[vf.kind].color;
  box.innerHTML = '🔍 <b class="en">' + f.b + ' → ' + f[vf.kind] + '</b>　' + info.rule;
}
function vfAdvance() {
  var i = VF_ORDER.indexOf(vf.kind);
  if (i === VF_ORDER.length - 1) {
    var keys = Object.keys(VF);
    vf.verb = keys[(keys.indexOf(vf.verb) + 1) % keys.length];
    vf.kind = 'all';
  } else vf.kind = VF_ORDER[i + 1];
  vf.changeAt = performance.now();
  vfRender();
}
function vfToggle() {
  vf.playing = !vf.playing;
  $('vfPlayBtn').textContent = vf.playing ? '⏸ 暫停' : '▶ 依序變身';
  if (vf.playing) vfAdvance();
}
function vfReplay() { vf.changeAt = performance.now(); vfRender(); }
function vfRandom() {
  var keys = Object.keys(VF), k;
  do { k = keys[Math.floor(Math.random() * keys.length)]; } while (k === vf.verb);
  vf.verb = k; vf.changeAt = performance.now(); vfRender();
}

/* --- Tab 3：互動圖解 --- */
var LAB_MODES = [
  { k: 'ww', label: '🕗 when／while' },
  { k: 'fs', label: '📏 for／since（可拖曳）' },
  { k: 'pb', label: '📍 一個點，還是一根長條？' }
];
function labRender() {
  buildChips('labSel', LAB_MODES, lab.mode, function (k) { lab.mode = k; lab.changeAt = performance.now(); spStop(); labRender(); });
  $('cvLab').classList.toggle('drag', lab.mode === 'fs');
  var ctrl = $('labCtrls'), txt = $('labText'), hint = $('labHint');
  if (lab.mode === 'ww') {
    ctrl.innerHTML = '<div class="chips" id="labWW"></div><button class="btn blue" onclick="G06.labReplay()">🔁 再播一次</button>';
    buildChips('labWW', [{ k: 'when', label: 'when：被打斷' }, { k: 'while', label: 'while：同時進行' }], lab.ww,
      function (k) { lab.ww = k; lab.changeAt = performance.now(); labRender(); }, function () { return C.pastp; });
    var s = lab.ww === 'when' ? 'I was reading when he came in.' : 'While I was cooking, he was reading.';
    txt.style.borderLeftColor = C.pastp;
    txt.innerHTML = (lab.ww === 'when'
      ? '⏪ <b>長動作</b>（一直在進行）用<b style="color:' + C.pastp + '">過去進行式</b>；<b>插進來的短動作</b>用<b style="color:' + C.past + '">過去簡單式</b>，中間常用 <b class="en">when</b>。'
      : '⏪ <b>兩個長動作同時進行</b>，兩邊都用<b style="color:' + C.pastp + '">過去進行式</b>，中間常用 <b class="en">while</b>。') +
      '<br>' + sayBtn(enKey(s)) + ' <span class="en"><b>' + esc(s) + '</b></span>';
    hint.textContent = '💡 操作：點「when／while」切換情境，看長條（長動作）和箭頭（短動作）在時間軸上的位置；點 🔊 聽例句。';
  } else if (lab.mode === 'fs') {
    ctrl.innerHTML = '<button class="btn ghost" onclick="G06.labYear(-1)">◀ 早一年</button><button class="btn ghost" onclick="G06.labYear(1)">晚一年 ▶</button>';
    var n = FS_NOW - lab.year;
    txt.style.borderLeftColor = C.perf;
    txt.innerHTML = '📏 從 <b class="en">' + lab.year + '</b> 到現在（' + FS_NOW + '）：<b class="en">for ' + n + ' year' + (n > 1 ? 's' : '') + '</b> ＝ <b class="en">since ' + lab.year + '</b>。' +
      '<br><b class="en">for</b> + 一段時間，<b class="en">since</b> + 過去的時間點；說「' + n + ' 年前」用 <b class="en">' + n + ' year' + (n > 1 ? 's' : '') + ' ago</b>，要配<b style="color:' + C.past + '">過去簡單式</b>。';
    hint.textContent = '💡 操作：用滑鼠或手指拖曳時間軸上的圓點，改變開始的年份（也可以按「早一年／晚一年」），下面三句會跟著變。';
  } else {
    ctrl.innerHTML = '<div class="chips" id="labPair"></div><div class="chips" id="labHl"></div>';
    buildChips('labPair', PB_PAIRS.map(function (p, i) { return { k: i, label: '例句 ' + (i + 1) }; }), lab.pair,
      function (k) { lab.pair = k; lab.changeAt = performance.now(); labRender(); });
    buildChips('labHl', [{ k: 'point', label: '📍 看點' }, { k: 'bar', label: '📏 看長條' }, { k: 'both', label: '兩個一起比' }], lab.hl,
      function (k) { lab.hl = k; lab.changeAt = performance.now(); labRender(); }, function (k) { return k === 'point' ? C.past : k === 'bar' ? C.perf : C.secondary; });
    var P = PB_PAIRS[lab.pair];
    txt.style.borderLeftColor = C.perf;
    txt.innerHTML = '📍 <b style="color:' + C.past + '">過去簡單式</b>：' + sayBtn(enKey(P.p)) + ' <span class="en">' + esc(P.p) + '</span>（<b class="en">' + P.pl + '</b> 是過去的一個點）' +
      '<br>📏 <b style="color:' + C.perf + '">現在完成式</b>：' + sayBtn(enKey(P.b)) + ' <span class="en">' + esc(P.b) + '</span>（<b class="en">' + P.bl + '</b> 一直連到現在）';
    hint.textContent = '💡 判斷口訣：有 yesterday、ago、last、in + 過去年份 → 一個點，用過去簡單式；事情從過去持續到現在（for、since、so far）→ 一根長條，用現在完成式。';
  }
}
function labReplay() { lab.changeAt = performance.now(); }
function labYear(d) {
  lab.year = clamp(lab.year + d, FS_MIN, FS_MAX);
  lab.changeAt = performance.now() - 700;
  labRender();
}
function labPointer(e, type) {
  if (lab.mode !== 'fs' || !lab.geom) return;
  var r = $('cvLab').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = lab.geom;
  if (type === 'down') {
    if (Math.abs(y - g.ay) > r.height * 0.25) return;
    lab.dragging = true;
    try { $('cvLab').setPointerCapture(e.pointerId); } catch (err) {}
  }
  if (!lab.dragging) return;
  if (type === 'up') { lab.dragging = false; return; }
  e.preventDefault();
  var yr = Math.round(FS_MIN + (x - g.x0) / (g.x1 - g.x0) * (FS_NOW - FS_MIN));
  yr = clamp(yr, FS_MIN, FS_MAX);
  if (yr !== lab.year) { lab.year = yr; lab.changeAt = performance.now() - 700; labRender(); }
}

/* --- 五種形式自測（打字） --- */
var vq = { round: [], i: 0, score: 0, checked: false, rec: null, retry: false, done: false };
function vqMakeRound() {
  var verbs = shuffle(Object.keys(VF)), kinds = ['s', 'ing', 'ed', 'pp'], out = [];
  for (var i = 0; i < 12; i++) out.push({ b: verbs[i % verbs.length], kd: kinds[Math.floor(Math.random() * 4)] });
  return out;
}
function vqStart(items) {
  vq.retry = !!items;
  vq.round = items ? items.slice(0, 12) : vqMakeRound();
  vq.i = 0; vq.score = 0; vq.checked = false; vq.done = false;
  vq.rec = newRec('vf', vq.round.length, vq.retry);
  $('vfTitle').textContent = vq.retry ? '🔁 錯題重練：寫出指定的形式（' + vq.round.length + ' 題）' : '✍️ 自測：寫出指定的形式（每輪 12 題）';
  vqLoad();
}
function vqScore() { $('vfScore').textContent = '⭐ ' + vq.score + ' / ' + (vq.i + (vq.checked ? 1 : 0)) + '　第 ' + (vq.i + 1) + ' / ' + vq.round.length + ' 題'; }
function vqLoad() {
  var it = vq.round[vq.i];
  $('vfQ').innerHTML = '寫出 <span class="big en">' + it.b + '</span>（' + VZH[it.b] + '）的<b style="color:' + KIND[it.kd].color + '">' + KIND[it.kd].name + '</b>（<span class="en">' + KIND[it.kd].short + '</span>）';
  var inp = $('vfInput');
  inp.value = ''; inp.className = 'fill'; inp.disabled = false;
  $('vfFb').innerHTML = '';
  $('vfCheckBtn').disabled = false;
  $('vfNextBtn').disabled = true;
  $('vfNextBtn').textContent = vq.i === vq.round.length - 1 ? '完成這一輪 🏁' : '下一題 ➡';
  vq.checked = false;
  vqScore();
}
function vfCheck() {
  if (vq.checked || vq.done) return;
  var it = vq.round[vq.i], inp = $('vfInput'), user = normAns(inp.value);
  if (!user) { $('vfFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  var ans = forms(it.b)[it.kd], ok = user === ans, info = classify(it.b, ans, it.kd);
  vq.checked = true;
  if (ok) vq.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.disabled = true;
  logItem(vq.rec, { key: CUR.id + ':vf:' + it.b + ':' + it.kd, pool: 'vf', data: { b: it.b, kd: it.kd }, cat: it.kd + ':' + info.type, b: it.b, kd: it.kd,
    q: it.b + ' → ' + KIND[it.kd].name, user: inp.value.trim(), correct: ans, ok: ok, tip: info.rule });
  $('vfFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確答案是 <span class="en">' + ans + '</span>。</span> ') + esc(info.rule) + '（上方動畫示範給你看）';
  vf.verb = it.b; vf.kind = it.kd; vf.changeAt = performance.now(); vf.playing = false;
  $('vfPlayBtn').textContent = '▶ 依序變身';
  vfRender();
  $('vfCheckBtn').disabled = true;
  $('vfNextBtn').disabled = false;
  vqScore();
}
function vfNext() {
  if (!vq.checked) return;
  if (vq.i < vq.round.length - 1) { vq.i++; vqLoad(); $('vfInput').focus(); return; }
  vq.done = true;
  var pct = Math.round(vq.score / vq.round.length * 100);
  $('vfQ').innerHTML = '<div class="final">🏁 這一輪完成：' + vq.score + ' / ' + vq.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>';
  $('vfFb').innerHTML = '<div class="controls"><button class="btn green" onclick="G06.vqStart()">🔄 再來一輪</button>' +
    '<button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  $('vfInput').disabled = true;
  $('vfCheckBtn').disabled = true; $('vfNextBtn').disabled = true;
}


/* ===== 章節介面 ===== */
function boardHtml(b) {
  if (b[0] === 'S') return '<div class="b-item b-sig">' + sigHtml(b[1]) + '</div>';
  if (b[0] === 'T') {
    var T = TENSES[b[1]];
    return '<div class="b-item b-tense" style="--c:' + T.color + '"><span class="nm">' + T.name + '</span><span class="fm">' + esc(FORMULAS[b[1]].aff) + '</span>' +
      T.tag + '<br><span class="sg">🔎 ' + SIGNALS[b[1]].join(' · ') + '</span></div>';
  }
  return null;
}
CH.g06 = {
  tabs: [{ id: 'tl', label: '⏳ 六大時態時間軸' }, { id: 'vf', label: '✨ 動詞五種形式' }, { id: 'lab', label: '🧭 互動圖解' }],
  mindmap: {
    title: '動詞時態',
    root: { t: '動詞會「報時」', kids: [
      { t: '✨ 動詞五種形式', kids: [{ t: '原形：do、will、can、to 後面' }, { t: 'V-s：主詞是第三人稱單數' }, { t: 'V-ed：過去式' }, { t: 'p.p.：have＋p.p.、be＋p.p.' }, { t: 'V-ing：be＋V-ing' }, { t: '拼字：stopped、studied、lying' }] },
      { t: '⏳ 六種時態', kids: [{ t: '現在簡單式：習慣、事實', en: 'The earth goes around the sun.' }, { t: '過去簡單式：已經結束', en: 'Last night, an old couple found a snake in their house.' }, { t: '未來式：will／be going to', en: 'Look at the dark clouds. It is going to rain.' }, { t: '現在進行式：正在做', en: 'Look! The children are flying kites in the park.' }, { t: '過去進行式：長動作＋when 短動作', en: 'I was reading when he came in.' }, { t: '現在完成式：持續、經驗、完成', en: 'She has been to Japan twice.' }] },
      { t: '🧭 三問定時態', kids: [{ t: '① 有時間線索嗎？yesterday、since、Look!' }, { t: '② 在時間或條件子句裡？現在式代替未來式', en: 'If it rains tomorrow, we will stay at home.' }, { t: '③ 都沒有？看全文的主要時態' }, { t: '最後檢查：被動？人稱？拼字？' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'have seen him yesterday ✗ → saw' }, { t: 'has bought the bike for two years ✗ → has had' }, { t: 'have been to 去過；have gone to 去了' }, { t: 'didn’t went ✗ → didn’t go' }] }
    ] }
  },
  topicTitle: '各時態正確率',
  topics: TENSES,
  topicKeys: TENSE_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '動詞填空', fillTitle: '動詞填空：用括號內動詞的正確形式', fillHolder: '輸入動詞的正確形式' },
  stat2: {
    title: '✨ 五種形式自測：各拼字規則正確率',
    groups: CAT_GROUPS.map(function (g) { return { label: g.label, cats: g.cats, color: function () { return KIND[g.kind].color; } }; })
  },
  recTypes: { vf: { label: '✨ 五種形式自測', c: '--success' } },
  pools: [{ id: 'vf', label: '五種形式錯題', cls: 'purple' }],
  demoTitle: '🧭 三問定時態：會考真題解題示範',
  demoHint: "💡 三問：① 有時間線索嗎？② 空格在子句裡嗎（看主要子句）？③ 都沒有，就看全文主要時態。定好時態，再檢查被動、人稱單複數、拼字。",
  prTips: "<b class=\"ttl\">📌 會考時態常見考法</b>\n      <div>① <span class=\"hl\">for 是陷阱</span>：要看事情有沒有持續到現在；<span class=\"hlt\">for the past／over the past + 一段時間</span>才用現在完成式。</div>\n      <div>② <span class=\"hlt\">時間／條件副詞子句（if、when、before、until、as soon as）用現在式代替未來式</span>。</div>\n      <div>③ <span class=\"hlg\">過去進行式（was／were + V-ing）常和 when、while 一起考</span>；come、go 用進行式可表示即將發生。</div>",
  boardHtml: boardHtml,
  drawScene: drawSceneSpec,
  setup: function () {
    C.ps = C.success; C.past = C.secondary; C.fut = C.purple; C.pp = C.warning; C.pastp = C.teal; C.perf = C.pink;
    TENSE_KEYS.forEach(function (k) { TENSES[k].color = C[k]; });
    KIND.b.color = C.text; KIND.s.color = C.ps; KIND.ed.color = C.past; KIND.pp.color = C.perf; KIND.ing.color = C.pp;
  },
  mount: function () {
    tl.playing = false; vf.playing = false; tl.all = false;
    renderTables();
    tlRender();
    vfRender();
    vqStart();
    onEnter($('vfInput'), function () { if (vq.checked) vfNext(); else vfCheck(); });
    labRender();
    var cv = $('cvLab');
    cv.addEventListener('pointerdown', function (e) { labPointer(e, 'down'); });
    cv.addEventListener('pointermove', function (e) { labPointer(e, 'move'); });
    cv.addEventListener('pointerup', function (e) { labPointer(e, 'up'); });
    cv.addEventListener('pointercancel', function (e) { labPointer(e, 'up'); });
  },
  onTab: function (id, now) {
    if (id === 'tl') tl.changeAt = now;
    if (id === 'vf') vf.changeAt = now;
    if (id === 'lab') lab.changeAt = now;
  },
  leave: function () { tl.playing = false; vf.playing = false; },
  frame: function (tab, now, t) {
    if (tab === 'tl') {
      if (tl.playing && now - tl.changeAt > 3800) setTense(TENSE_KEYS[(TENSE_KEYS.indexOf(tl.tense) + 1) % 6]);
      drawTl(now, t);
    } else if (tab === 'vf') {
      if (vf.playing && now - vf.changeAt > 2900) vfAdvance();
      drawVf(now);
    } else if (tab === 'lab') drawLab(now, t);
  },
  retry: function (pool, items) {
    goTab('vf');
    vqStart(items);
    scrollToId('vfQuizCard');
  }
};
return {
  tlToggle: tlToggle, tlToggleAll: tlToggleAll, tlReset: tlReset, vfToggle: vfToggle, vfReplay: vfReplay, vfRandom: vfRandom,
  vfCheck: vfCheck, vfNext: vfNext, vqStart: vqStart, labReplay: labReplay, labYear: labYear,
  _: { tl: tl, vf: vf, lab: lab, vq: vq, buildParts: buildParts, partsHtml: partsHtml, classify: classify, forms: forms, labPointer: labPointer,
       drawSceneSpec: drawSceneSpec, drawWW: drawWW, drawFS: drawFS, drawPB: drawPB, drawForms: drawForms, drawTfCore: drawTfCore,
       setTense: setTense, VF: VF, KIND: KIND, CAT_GROUPS: CAT_GROUPS, MC: MC, FILL: FILL, CLOZE: CLOZE, SUBJ: SUBJ, TL: TL, SUM_EX: SUM_EX, PB_PAIRS: PB_PAIRS, FS_MIN: FS_MIN }
};
})();
