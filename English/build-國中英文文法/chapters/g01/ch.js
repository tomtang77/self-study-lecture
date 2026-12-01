var G01 = (function () {
/* ===== 1. 句子成分與字卡 ===== */
var ROLES = {
  S:   { lb: '主詞',     key: 'secondary' },
  V:   { lb: '動詞',     key: 'primary', f: true },
  AUX: { lb: '助動詞',   key: 'primary' },
  O:   { lb: '受詞',     key: 'success' },
  IO:  { lb: '受詞（人）', key: 'success' },
  DO:  { lb: '受詞（物）', key: 'teal' },
  SC:  { lb: '主詞補語', key: 'purple' },
  OC:  { lb: '受詞補語', key: 'purple' },
  MA:  { lb: '修飾名詞', key: 'warning' },
  MD:  { lb: '修飾語',   key: 'pink' },
  W:   { lb: '疑問詞',   key: 'teal', f: true },
  TAG: { lb: '附加問句', key: 'pink', f: true },
  X:   { lb: '',         key: 'muted' }
};
function isMod(r) { return r === 'MA' || r === 'MD'; }
/* 'S:The baby|V:is sleeping|.:.'（自動編號）或 's:S:Tom|v:V:plays'（指定 id，同 id 的卡片會在變身動畫中移動） */
function P(s, withId) {
  return s.split('|').map(function (x, i) {
    var a = x.split(':');
    return withId ? { id: a[0], r: a[1], t: a.slice(2).join(':') } : { id: 'k' + i, r: a[0], t: a.slice(1).join(':') };
  });
}
function roleCol(r) { return C[ROLES[r].key]; }
function vt(toks, o) {
  o = o || {};
  return toks.map(function (k) {
    if (k.r === '.') return { id: k.id, t: k.t, c: null };
    var hide = o.reveal && !o.reveal(k.r);
    return { id: k.id, t: k.t, c: hide ? C.muted : roleCol(k.r), f: !hide && ROLES[k.r].f,
      lb: o.labels && !hide ? ROLES[k.r].lb : '', x: o.strike && isMod(k.r) };
  });
}
function plain(toks) { return toksText(toks.map(function (k) { return { t: k.t, c: k.r === '.' ? null : 1 }; })); }

var PAT_NAME = { SV: 'S + V', SVC: 'S + V + C', SVO: 'S + V + O', SVOO: 'S + V + O + O', SVOC: 'S + V + O + C', there: 'There + be + 名詞' };
var PAT_ZH = { SV: '主詞＋動詞', SVC: '主詞＋連綴動詞＋主詞補語', SVO: '主詞＋動詞＋受詞', SVOO: '主詞＋授與動詞＋人＋物', SVOC: '主詞＋動詞＋受詞＋受詞補語', there: '某處有某物' };
var PAT_KEYS = ['SV', 'SVC', 'SVO', 'SVOO', 'SVOC', 'there'];

var SENTS = [
  { s: 'S:My|MA:little|S:brother|MD:often|V:plays|O:basketball|MD:after school|.:.', zh: '我弟弟常常放學後打籃球。', pat: 'SVO' },
  { s: 'S:The baby|V:is sleeping|MD:quietly|MD:in the next room|.:.', zh: '寶寶正在隔壁房間安靜地睡覺。', pat: 'SV' },
  { s: 'S:The cake|MA:on the table|V:smells|MD:really|SC:good|.:.', zh: '桌上的蛋糕聞起來真香。', pat: 'SVC' },
  { s: 'S:Grandpa|V:bought|IO:me|DO:a new dictionary|MD:last week|.:.', zh: '爺爺上週買了一本新字典給我。', pat: 'SVOO' },
  { s: 'S:The|MA:good|S:news|V:made|O:everyone|MA:in our class|OC:happy|.:.', zh: '這個好消息讓我們班每個人都很開心。', pat: 'SVOC' },
  { s: 'MD:When the phone rang,|S:Mom|V:was cooking|O:dinner|MD:in the kitchen|.:.', zh: '電話響的時候，媽媽正在廚房煮晚餐。', pat: 'SVO' },
  { s: 'V:There are|MA:many|MA:delicious|S:snacks|MD:at the night market|.:.', zh: '夜市有很多好吃的小吃。', pat: 'there' },
  { s: 'S:The students|MA:in Class 801|V:became|SC:excited|MD:after the game|.:.', zh: '比賽結束後，801 班的學生變得很興奮。', pat: 'SVC' },
  { s: 'S:Ms. Lin|MD:usually|V:teaches|IO:us|DO:English|MD:on Mondays|.:.', zh: '林老師通常星期一教我們英文。', pat: 'SVOO' },
  { s: 'S:We|V:call|O:our cat|OC:Mimi|.:.', zh: '我們叫我們的貓「咪咪」。', pat: 'SVOC' },
  { s: 'S:The|MA:old|S:man|MA:in the blue coat|MD:often|V:walks|O:his dog|MD:in the park|MD:after dinner|.:.', zh: '穿藍外套的老先生常在晚餐後到公園遛狗。', pat: 'SVO' },
  { s: 'S:The sun|V:rises|MD:in the east|.:.', zh: '太陽從東方升起。', pat: 'SV' },
  { s: 'S:Your|MA:new|S:idea|V:sounds|SC:great|.:.', zh: '你的新點子聽起來很棒。', pat: 'SVC' },
  { s: 'MD:Every morning,|S:Dad|V:makes|IO:us|DO:sandwiches|MD:for breakfast|.:.', zh: '每天早上，爸爸幫我們做三明治當早餐。', pat: 'SVOO' }
];
var STEP_T = ['先讀一遍：這句在說什麼？', '① 先找動詞（句子的心臟）', '② 誰在做這個動作？→ 主詞', '③ 動詞後面還缺什麼？→ 受詞或補語',
  '④ 剩下的都是修飾語', '⑤ 劃掉修飾語', '⑥ 剩下的就是主幹'];
var REVEAL = [[], ['V'], ['V', 'S'], ['V', 'S', 'O', 'IO', 'DO', 'SC', 'OC']];
function partsState(i, st) {
  var toks = P(SENTS[i].s);
  st = clamp(st, 0, 6);
  if (st >= 6) toks = toks.filter(function (k) { return !isMod(k.r); });
  return vt(toks, { labels: true, strike: st === 5, reveal: st >= 4 ? null : function (r) { return REVEAL[st].indexOf(r) >= 0; } });
}
function coreText(i) { return cap(plain(P(SENTS[i].s).filter(function (k) { return !isMod(k.r); }))); }

/* ===== 2. 五大句型與 There is／are ===== */
var SLOT = {
  S: ['S 主詞', 'S'], V: ['V 動詞', 'V'], O: ['O 受詞', 'O'], IO: ['O 人', 'IO'], DO: ['O 物', 'DO'], SC: ['C 主詞補語', 'SC'], OC: ['C 受詞補語', 'OC'],
  TB: ['There + be', 'V'], N: ['名詞（真正的主詞）', 'S'], M: ['地點／時間', 'MD'], TF: ['to／for', 'X']
};
var PATS = {
  SV: { slots: ['S', 'V'], desc: '動詞後面不需要受詞（不及物動詞），意思就完整了；後面可以再加修飾語。', ex: [
    { s: 's:S:The bus|v:V:is coming|p:.:.', zh: '公車來了。' },
    { s: 's:S:The sun|v:V:rises|m:MD:in the east|p:.:.', zh: '太陽從東方升起。' },
    { s: 's:S:The baby|v:V:is sleeping|m:MD:in the next room|p:.:.', zh: '寶寶正在隔壁房間睡覺。' }] },
  SVC: { slots: ['S', 'V', 'SC'], desc: '連綴動詞（be、look、sound、smell、taste、feel、become、get、seem、turn）後面接主詞補語，補語常是形容詞或名詞，用來說明主詞的狀態。', ex: [
    { s: 's:S:The soup|v:V:tastes|c:SC:good|p:.:.', zh: '這湯喝起來很好喝。',
      alt: { label: '🔍 換成 is 測試', s: 's:S:The soup|v:V:is|c:SC:good|p:.:.', tag: '✓ 意思還通 → 連綴動詞', note: 'tastes 換成 is，意思還通（湯是好的）→ tastes 是連綴動詞，後面用形容詞 good，不用副詞 well。' } },
    { s: 's:S:Your idea|v:V:sounds|c:SC:great|p:.:.', zh: '你的點子聽起來很棒。',
      alt: { label: '🔍 換成 is 測試', s: 's:S:Your idea|v:V:is|c:SC:great|p:.:.', tag: '✓ 意思還通 → 連綴動詞', note: 'sounds 換成 is 意思還通 → 連綴動詞 + 形容詞 great。' } },
    { s: 's:S:Amy|v:V:became|c:SC:a doctor|p:.:.', zh: 'Amy 成為一名醫生。', alt: { label: '🔍 換成 was 測試', s: 's:S:Amy|v:V:was|c:SC:a doctor|p:.:.', tag: '✓ 意思還通 → 連綴動詞', note: 'became 換成 was 意思還通 → 連綴動詞；補語也可以是名詞 a doctor。' } },
    { s: 's:S:I|v:V:tasted|o:O:the soup|m:MD:carefully|p:.:.', zh: '我小心地嚐了一口湯。',
      alt: { label: '🔍 換成 was 測試', s: 's:S:I|v:V:was|o:O:the soup|m:MD:carefully|p:.:.', tag: '✗ 意思不通 → 一般動詞', bad: true, note: '換成 was 變成「我是湯」，意思不通 → 這裡的 tasted 是「嚐」的動作，是一般動詞（S + V + O），修飾它要用副詞 carefully。' } }] },
  SVO: { slots: ['S', 'V', 'O'], desc: '及物動詞後面一定要接受詞（動作的對象），受詞可以是名詞或代名詞受格。', ex: [
    { s: 's:S:John|v:V:opened|o:O:the door|p:.:.', zh: 'John 打開了門。' },
    { s: 's:S:I|v:V:like|o:O:bubble tea|p:.:.', zh: '我喜歡珍珠奶茶。' },
    { s: 's:S:My brother|v:V:plays|o:O:basketball|m:MD:after school|p:.:.', zh: '我弟弟放學後打籃球。' }] },
  SVOO: { slots: ['S', 'V', 'IO', 'DO'], desc: '授與動詞後面接兩個受詞：先「人」後「物」。如果把「物」放前面，「人」前面要加 to 或 for。', ex: [
    { s: 's:S:Grandpa|v:V:bought|i:IO:me|d:DO:a new dictionary|p:.:.', zh: '爺爺買了一本新字典給我。',
      alt: { label: '🔄 物放前面', s: 's:S:Grandpa|v:V:bought|d:DO:a new dictionary|x:X:for|i:IO:me|p:.:.', slots: ['S', 'V', 'DO', 'TF', 'IO'], tag: 'buy → for', note: 'buy 是「為某人買」→ 用 for。同一組：make、cook、get、find、draw。' } },
    { s: 'x0:X:Please|v:V:give|i:IO:Eric|d:DO:the letter|p:.:.', slots: ['V', 'IO', 'DO'], zh: '請把這封信交給 Eric。',
      alt: { label: '🔄 物放前面', s: 'x0:X:Please|v:V:give|d:DO:the letter|x:X:to|i:IO:Eric|p:.:.', slots: ['V', 'DO', 'TF', 'IO'], tag: 'give → to', note: 'give 是「交到某人手上」→ 用 to。同一組：show、send、pass、lend、teach、tell、write。' } },
    { s: 's:S:Lucy|v:V:showed|i:IO:us|d:DO:her new photos|p:.:.', zh: 'Lucy 給我們看她的新照片。',
      alt: { label: '🔄 物放前面', s: 's:S:Lucy|v:V:showed|d:DO:her new photos|x:X:to|i:IO:us|p:.:.', slots: ['S', 'V', 'DO', 'TF', 'IO'], tag: 'show → to', note: 'show 是「給某人看」→ 用 to。' } },
    { s: 's:S:Mom|v:V:made|i:IO:us|d:DO:a big cake|p:.:.', zh: '媽媽幫我們做了一個大蛋糕。',
      alt: { label: '🔄 物放前面', s: 's:S:Mom|v:V:made|d:DO:a big cake|x:X:for|i:IO:us|p:.:.', slots: ['S', 'V', 'DO', 'TF', 'IO'], tag: 'make → for', note: 'make 是「為某人做」→ 用 for。' } }] },
  SVOC: { slots: ['S', 'V', 'O', 'OC'], desc: '受詞後面再接受詞補語，說明受詞「變得怎樣」或「被叫做什麼」。拿掉補語，意思就不完整。常見動詞：make、keep、find、call、name。', ex: [
    { s: 's:S:The news|v:V:made|o:O:everyone|c:OC:happy|p:.:.', zh: '這個消息讓大家很開心。',
      alt: { label: '✂️ 拿掉補語看看', s: 's:S:The news|v:V:made|o:O:everyone|p:.:.', slots: ['S', 'V', 'O'], tag: '✗ 意思不完整', bad: true, note: '「這個消息做了大家」意思不通 → happy 是不能少的受詞補語。' } },
    { s: 's:S:We|v:V:call|o:O:our cat|c:OC:Mimi|p:.:.', zh: '我們叫我們的貓「咪咪」。',
      alt: { label: '✂️ 拿掉補語看看', s: 's:S:We|v:V:call|o:O:our cat|p:.:.', slots: ['S', 'V', 'O'], tag: '✗ 意思變了', bad: true, note: '拿掉 Mimi 變成「我們呼叫我們的貓」，意思變了 → Mimi 是受詞補語。' } },
    { s: 'x0:X:Please|v:V:keep|o:O:the classroom|c:OC:clean|p:.:.', slots: ['V', 'O', 'OC'], zh: '請保持教室乾淨。' },
    { s: 's:S:Most students|v:V:have found|o:O:online learning|c:OC:necessary|p:.:.', zh: '大部分學生覺得線上學習是必要的。' }] },
  there: { slots: ['TB', 'N', 'M'], desc: 'There is／are 表示「某處有某物」。be 動詞跟後面最近的名詞一致（就近原則）；there be 不能和 have 一起用。', ex: [
    { s: 'v:V:There is|n:S:a pen|x:X:and|b:S:two books|m:MD:on the desk|p:.:.', zh: '書桌上有一支筆和兩本書。',
      alt: { label: '🔄 兩個名詞換位置', s: 'v:V:There are|b:S:two books|x:X:and|n:S:a pen|m:MD:on the desk|p:.:.', tag: '最近的名詞是 two books → are', note: '最近的名詞從 a pen（單數）變成 two books（複數），be 動詞跟著從 is 改成 are。' } },
    { s: 'v:V:There are|n:S:many people|m:MD:at the night market|p:.:.', zh: '夜市裡有很多人。' },
    { s: 'v:V:There is|n:S:some milk|m:MD:in the bottle|p:.:.', zh: '瓶子裡有一些牛奶。', note: 'milk 不可數 → 用 is。' },
    { s: 'v:V:There was|n:S:a big typhoon|m:MD:last week|p:.:.', zh: '上週有一個強颱。', note: '過去的事 → There was／were。' },
    { s: 'v:V:There will be|n:S:a test|m:MD:tomorrow|p:.:.', zh: '明天有一個考試。', note: '未來 → There will be（be 用原形）。' }] }
};
function slotToks(list) {
  return list.map(function (k) { return { id: 'sl' + k, t: SLOT[k][0], c: roleCol(SLOT[k][1]), f: true }; });
}

/* ===== 3. 句子變身機（否定、問句、祈使、感嘆、附加問句） ===== */
var BASES = [
  { s: 's:S:Tom|v:V:plays|o:O:basketball|m:MD:after school|p:.:.', zh: 'Tom 放學後打籃球。', tr: [
    { k: 'neg', label: '否定句', s: 's:S:Tom|a:AUX:doesn’t|v:V:play|o:O:basketball|m:MD:after school|p:.:.', note: '一般動詞的否定：加 doesn’t（does not），動詞變回原形 plays → play。' },
    { k: 'yn', label: 'Yes/No 問句', s: 'a:AUX:Does|s:S:Tom|v:V:play|o:O:basketball|m:MD:after school|p:.:?', ans: 'Yes, he does. / No, he doesn’t.', note: '助動詞 Does 放句首，動詞變回原形。' },
    { k: 'wh', label: '問受詞 What', s: 'w:W:What|a:AUX:does|s:S:Tom|v:V:play|m:MD:after school|p:.:?', ans: 'He plays basketball.', note: '問受詞 basketball → 換成 What 放句首，後面接 Yes/No 問句的語序：does + 主詞 + 原形動詞。' },
    { k: 'whs', label: '問主詞 Who', s: 'w:W:Who|v:V:plays|o:O:basketball|m:MD:after school|p:.:?', ans: 'Tom does.', note: '問主詞 Tom → Who 直接取代主詞，後面語序不變，不加 does；Who 當主詞視為第三人稱單數 → plays。' },
    { k: 'tag', label: '附加問句', s: 's:S:Tom|v:V:plays|o:O:basketball|m:MD:after school|c:.:,|t:TAG:doesn’t he|p:.:?', ans: 'Yes, he does.', note: '前肯定、後否定；plays 是一般動詞的現在式 → 用 doesn’t；Tom 換成代名詞 he。' }] },
  { s: 's:S:Amy|v:V:is|d:MD:very|c:SC:helpful|p:.:.', zh: 'Amy 非常樂於助人。', tr: [
    { k: 'neg', label: '否定句', s: 's:S:Amy|v:V:isn’t|d:MD:very|c:SC:helpful|p:.:.', note: 'be 動詞的否定：直接在 is 後面加 not → isn’t，不用 doesn’t。' },
    { k: 'yn', label: 'Yes/No 問句', s: 'v:V:Is|s:S:Amy|d:MD:very|c:SC:helpful|p:.:?', ans: 'Yes, she is. / No, she isn’t.', note: 'be 動詞的問句：把 Is 搬到句首就好。' },
    { k: 'whs', label: '問主詞 Who', s: 'w:W:Who|v:V:is|d:MD:very|c:SC:helpful|p:.:?', ans: 'Amy is.', note: '問主詞 → Who 直接取代 Amy，語序不變。' },
    { k: 'exc', label: '感嘆句', s: 'w:W:How|c:SC:helpful|s:S:Amy|v:V:is|p:.:!', note: '中心詞 helpful 是形容詞 → How + 形容詞 + 主詞 + 動詞！very 要拿掉。' },
    { k: 'tag', label: '附加問句', s: 's:S:Amy|v:V:is|d:MD:very|c:SC:helpful|q:.:,|t:TAG:isn’t she|p:.:?', ans: 'Yes, she is.', note: '前肯定、後否定：is → isn’t；Amy → she。' }] },
  { s: 's:S:They|v:V:watched|o:O:a movie|m:MD:last night|p:.:.', zh: '他們昨晚看了一部電影。', tr: [
    { k: 'neg', label: '否定句', s: 's:S:They|a:AUX:didn’t|v:V:watch|o:O:a movie|m:MD:last night|p:.:.', note: '過去式的否定：didn’t + 原形，watched 變回 watch。' },
    { k: 'yn', label: 'Yes/No 問句', s: 'a:AUX:Did|s:S:they|v:V:watch|o:O:a movie|m:MD:last night|p:.:?', ans: 'Yes, they did. / No, they didn’t.', note: 'Did 放句首，動詞變回原形。' },
    { k: 'wh', label: '問受詞 What', s: 'w:W:What|a:AUX:did|s:S:they|v:V:watch|m:MD:last night|p:.:?', ans: 'They watched a movie.', note: '問受詞 a movie → What + did + 主詞 + 原形。' },
    { k: 'when', label: '問時間 When', s: 'w:W:When|a:AUX:did|s:S:they|v:V:watch|o:O:a movie|p:.:?', ans: 'Last night.', note: '問時間 last night → When + did + 主詞 + 原形。' },
    { k: 'tag', label: '附加問句', s: 's:S:They|v:V:watched|o:O:a movie|m:MD:last night|q:.:,|t:TAG:didn’t they|p:.:?', ans: 'Yes, they did.', note: 'watched 是過去式 → 附加問句用 didn’t。' }] },
  { s: 's:S:You|v:V:open|o:O:the window|p:.:.', zh: '你打開窗戶。', tr: [
    { k: 'imp', label: '祈使句', s: 'v:V:Open|o:O:the window|q:.:,|x:X:please|p:.:.', note: '祈使句：拿掉主詞 You，原形動詞放句首；加 please 比較有禮貌。' },
    { k: 'nimp', label: '否定祈使句', s: 'a:AUX:Don’t|v:V:open|o:O:the window|p:.:.', note: '否定祈使句：Don’t + 原形動詞（不能說 Not open…）。' },
    { k: 'and', label: '祈使句 + and', s: 'v:V:Open|o:O:the window|q:.:,|x:X:and|r:X:you’ll feel cooler|p:.:.', note: '祈使句 + and：「做…，就會…」；祈使句 + or：「做…，否則…」。' },
    { k: 'or', label: '祈使句 + or', s: 'v:V:Open|o:O:the window|q:.:,|x:X:or|r:X:it’ll get too hot|p:.:.', note: '祈使句 + or：「快打開窗戶，否則會太熱」。' },
    { k: 'yn', label: '請求 Can you', s: 'a:AUX:Can|s:S:you|v:V:open|o:O:the window|p:.:?', ans: 'Sure. / Sorry, I can’t.', note: '有禮貌地請別人做事：Can you + 原形動詞…？' }] },
  { s: 's:S:He|v:V:runs|d:MD:very|f:MD:fast|p:.:.', zh: '他跑得非常快。', tr: [
    { k: 'exc', label: '感嘆句', s: 'w:W:How|f:MD:fast|s:S:he|v:V:runs|p:.:!', note: '中心詞 fast 是副詞 → How + 副詞 + 主詞 + 動詞！感嘆句的主詞、動詞照原來的順序，不倒裝。' },
    { k: 'wh', label: '問句 How fast', s: 'w:W:How|f:MD:fast|a:AUX:does|s:S:he|v:V:run|p:.:?', note: '比一比：How fast does he run? 是問句（does + 主詞 + 原形）；How fast he runs! 是感嘆句（主詞 + 動詞照原順序）。' },
    { k: 'neg', label: '否定句', s: 's:S:He|a:AUX:doesn’t|v:V:run|d:MD:very|f:MD:fast|p:.:.', note: 'doesn’t + 原形 run。' },
    { k: 'yn', label: 'Yes/No 問句', s: 'a:AUX:Does|s:S:he|v:V:run|d:MD:very|f:MD:fast|p:.:?', ans: 'Yes, he does. / No, he doesn’t.', note: 'Does 放句首，動詞變回原形。' }] },
  { s: 's:S:It|v:V:is|n:SC:a lovely day|p:.:.', zh: '今天天氣真好。', tr: [
    { k: 'exc', label: '感嘆句', s: 'w:W:What|n:SC:a lovely day|s:S:it|v:V:is|p:.:!', note: '中心詞 day 是可數名詞 → What + a + 形容詞 + 名詞 + 主詞 + 動詞！' },
    { k: 'neg', label: '否定句', s: 's:S:It|v:V:isn’t|n:SC:a lovely day|p:.:.', note: 'is + not → isn’t。' },
    { k: 'yn', label: 'Yes/No 問句', s: 'v:V:Is|s:S:it|n:SC:a lovely day|p:.:?', ans: 'Yes, it is. / No, it isn’t.', note: 'Is 搬到句首。' },
    { k: 'tag', label: '附加問句', s: 's:S:It|v:V:is|n:SC:a lovely day|q:.:,|t:TAG:isn’t it|p:.:?', ans: 'Yes, it is.', note: '前肯定、後否定 → isn’t it?' }] },
  { s: 's:S:The weather|v:V:is|c:SC:fine|p:.:.', zh: '天氣很好。', tr: [
    { k: 'exc', label: '感嘆句', s: 'w:W:What|c:SC:fine|s:SC:weather|i:S:it|v:V:is|p:.:!', note: 'weather 是不可數名詞 → What + 形容詞 + 不可數名詞，不加 a（不能說 What a fine weather!）。同類：advice、news、information、music。' },
    { k: 'yn', label: 'Yes/No 問句', s: 'v:V:Is|s:S:the weather|c:SC:fine|p:.:?', ans: 'Yes, it is.', note: 'Is 搬到句首。' }] }
];
function baseName(i) { return plain(P(BASES[i].s, true)); }
function kindToks(bi, k) {
  var B = BASES[bi];
  if (!k || k === 'base') return P(B.s, true);
  var T = B.tr.filter(function (x) { return x.k === k; })[0];
  return P((T || B).s, true);
}
function kindTr(bi, k) { return BASES[bi].tr.filter(function (x) { return x.k === k; })[0] || null; }

/* ===== 4. 練習題庫 ===== */
var TOPICS = {
  parts: { name: '句子成分與主幹' },
  link:  { name: '連綴動詞＋形容詞' },
  svoo:  { name: '授與動詞 to／for' },
  svoc:  { name: '受詞補語' },
  there: { name: 'There is／are' },
  q:     { name: '問句與附加問句' },
  imp:   { name: '祈使句' },
  exc:   { name: '感嘆句 What／How' },
  pos:   { name: '看位置填詞性' }
};
var TOPIC_KEYS = ['parts', 'link', 'svoo', 'svoc', 'there', 'q', 'imp', 'exc', 'pos'];
var MC = [
  { src: "104 年會考", q: "Getting up early on a cold morning is not easy, ___?", o: ["are you", "do you", "does it", "is it"], a: 3, t: 'q', why: "主詞是動名詞片語 Getting up early…（一件事，視為單數，代名詞用 it），主要子句用 be 動詞且為否定，附加問句用肯定的 is it。" },
  { src: "115 年會考", q: "Having three cups of coffee a day can’t be bad for our health, ___?", o: ["can it", "can they", "is it", "are they"], a: 0, t: 'q', why: "附加問句沿用主要子句的助動詞 can，前否定後肯定；主詞是動名詞片語（一件事），代名詞用 it，不是看 cups 用 they。" },
  { src: "108 年會考", q: "There ___ more than twenty clubs in our school. Which one would you like to join?", o: ["has", "have", "is", "are"], a: 3, t: 'there', why: "There be 句型的動詞單複數由後面的真正主詞決定，more than twenty clubs 是複數，所以用 are；表示「某處有某物」不用 has/have。" },
  { src: "112 年會考", q: "If we play some interesting games in class, there ___ more fun in learning English.", o: ["are", "has", "will be", "will have"], a: 2, t: 'there', why: "「有」更多樂趣要用 there be，不能用 has/have；if 子句用現在式表條件，主要子句用未來式 there will be（fun 是不可數名詞）。" },
  { src: "114 年會考", q: "Jo won’t be happy if you’re late for his party tonight, so ___ sure that you arrive on time.", o: ["make", "makes", "to make", "is making"], a: 0, t: 'imp', why: "so 後面是給對方的指示，省略主詞 you 的祈使句要用原形動詞開頭：make sure…。" },
  { src: "106 年會考", q: "___ a map with you when you go to a place for the first time.", o: ["Have taken", "Take", "Taking", "To take"], a: 1, t: 'imp', why: "句子沒有主詞，是對聽話者下指示的祈使句，句首用原形動詞 Take。" },
  { src: "110 年會考", q: "If you’re interested in our business plan, ___ this number and ask for Ms. Lee. She’ll answer your questions.", o: ["calling", "call", "and call", "to call"], a: 1, t: 'imp', why: "if 子句後的主要子句是祈使句，用原形動詞 call，並和後面的 ask 用 and 對等連接；前面已有 if 子句，不能再多一個 and。" },
  { src: "112 年會考", q: "Don’t go away when you’re cooking, ___ the food might burn.", o: ["but", "if", "or", "so"], a: 2, t: 'imp', why: "「祈使句, or＋結果」表示「否則就會…」：不要離開，否則食物可能會燒焦。" },
  { src: "115 年會考", q: "After four hours of mountain climbing, Rosa’s legs got ___, so she took a rest on the top of the mountain.", o: ["dirty", "sick", "sore", "strong"], a: 2, t: 'link', why: "連綴動詞 get 後面接形容詞當主詞補語，依句意爬山四小時後腿「變得痠痛」，選 sore。" },
  { src: "115 年會考", q: "Adam slept ___ last night because he kept waking up from bad dreams.", o: ["deeply", "early", "terribly", "quickly"], a: 2, t: 'pos', why: "修飾動詞 slept 要用副詞；一直被惡夢驚醒，表示睡得「很糟」，選 terribly。" },
  { src: "109 年會考", q: "It’s great that we can buy train tickets over the phone without going out. It ___ us a lot of time.", o: ["lends", "prepares", "saves", "takes"], a: 2, t: 'svoo', why: "save＋人＋事物是「主詞＋動詞＋間接受詞＋直接受詞」句型，意思是「替某人省下…」；不用出門就能買票，所以是省時間，不是花時間（takes）。" },
  { src: '自編', q: 'The soup smells ___. Can I have some?', o: ['well', 'delicious', 'deliciously', 'badly'], a: 1, t: 'link', why: 'smell 是連綴動詞，後面接形容詞當主詞補語；「能給我一些嗎」→ 好聞 → delicious。' },
  { src: '自編', q: 'There ___ a pencil box and two rulers in my bag.', o: ['is', 'are', 'has', 'have'], a: 0, t: 'there', why: '就近原則：be 動詞跟最近的 a pencil box（單數）一致 → is；there be 不能和 have 合用。' },
  { src: '自編', q: '___ useful advice the teacher gave us!', o: ['What a', 'How', 'What', 'How a'], a: 2, t: 'exc', why: '中心詞 advice 是不可數名詞 → What + 形容詞 + 名詞，不加 a。' },
  { src: '自編', q: '—___ broke the window? —Tom did.', o: ['Who', 'Who did', 'Whom', 'What did'], a: 0, t: 'q', why: '疑問詞當主詞，直接接動詞 broke，不加 did；答句 Tom did. 回答「誰」。' },
  { src: '自編', q: 'Mom bought a new bike ___ my brother.', o: ['to', 'for', 'with', 'of'], a: 1, t: 'svoo', why: 'buy 是「為某人買」→ 物放前面時用 for。' },
  { src: '自編', q: 'Please pass the salt ___ me.', o: ['for', 'with', 'to', 'at'], a: 2, t: 'svoo', why: 'pass 是「傳給某人」→ 用 to。' },
  { src: '自編', q: 'The old man in the blue coat often walks his dog in the park. What is the main part of the sentence?', o: ['The old man walks.', 'The man in the blue coat walks.', 'The man walks his dog.', 'The man walks in the park.'], a: 2, t: 'parts', why: 'old、in the blue coat 修飾 man；often、in the park 是修飾語；walk 在這裡是「遛（狗）」，his dog 是受詞 → 主幹 The man walks his dog。' },
  { src: '自編', q: '___ quiet, please. The baby is sleeping.', o: ['Be', 'Are', 'Being', 'To be'], a: 0, t: 'imp', why: '祈使句用原形動詞開頭；quiet 是形容詞，前面要用 be 動詞原形 Be。' },
  { src: '自編', q: '___ late again, or the teacher will be angry.', o: ['Not be', 'Don’t', 'Don’t be', 'Aren’t'], a: 2, t: 'imp', why: '否定祈使句：Don’t + 原形；late 是形容詞 → Don’t be late。' },
  { src: '自編', q: 'Study hard, ___ you will pass the exam.', o: ['or', 'and', 'but', 'so'], a: 1, t: 'imp', why: '祈使句 + and：「用功讀書，就會考過」。' },
  { src: '自編', q: 'Hurry up, ___ you will miss the bus.', o: ['and', 'but', 'or', 'so'], a: 2, t: 'imp', why: '祈使句 + or：「快一點，否則會錯過公車」。' },
  { src: '自編', q: '___ fast the boy runs!', o: ['What', 'What a', 'How', 'How a'], a: 2, t: 'exc', why: '中心詞 fast 是副詞 → How + 副詞 + 主詞 + 動詞！' },
  { src: '自編', q: '___ interesting story it is!', o: ['What', 'What an', 'How', 'How an'], a: 1, t: 'exc', why: '中心詞 story 是可數單數名詞，interesting 母音開頭 → What an。' },
  { src: '自編', q: 'Your sister can play the piano, ___?', o: ['can she', 'can’t she', 'doesn’t she', 'isn’t she'], a: 1, t: 'q', why: '前肯定、後否定；前面用 can → 附加問句用 can’t she。' },
  { src: '自編', q: 'They didn’t go to the party last night, ___?', o: ['didn’t they', 'did they', 'weren’t they', 'do they'], a: 1, t: 'q', why: '前否定、後肯定；didn’t → did they。' },
  { src: '自編', q: '—___ do you like better, dogs or cats? —Cats.', o: ['What', 'Which', 'Who', 'How'], a: 1, t: 'q', why: '在給定的兩樣裡選一個 → Which…, A or B?' },
  { src: '自編', q: 'Where ___ your parents work?', o: ['is', 'are', 'do', 'does'], a: 2, t: 'q', why: 'Wh- 問句後接 Yes/No 問句語序；work 是一般動詞，主詞 your parents 複數 → do。' },
  { src: '自編', q: 'The good news made all of us ___.', o: ['happily', 'happy', 'happiness', 'to happy'], a: 1, t: 'svoc', why: 'make + 受詞 + 形容詞（受詞補語）：讓某人變得…。' },
  { src: '自編', q: 'Please keep the door ___. It’s cold outside.', o: ['close', 'closed', 'closing', 'to close'], a: 1, t: 'svoc', why: 'keep + 受詞 + 形容詞：讓門保持「關著的」狀態 → closed。' },
  { src: '自編', q: 'The girl sings ___, and her voice sounds ___.', o: ['beautiful; beautiful', 'beautifully; beautifully', 'beautifully; beautiful', 'beautiful; beautifully'], a: 2, t: 'pos', why: 'sings 是一般動詞，修飾它用副詞 beautifully；sounds 是連綴動詞，後面用形容詞 beautiful。' },
  { src: '自編', q: 'My grandma feels ___ today, so she stays in bed.', o: ['ill', 'illness', 'badly', 'sickly'], a: 0, t: 'link', why: 'feel 是連綴動詞 + 形容詞 → feels ill（覺得不舒服）。' },
  { src: '自編', q: 'There ___ some milk and two eggs in the fridge.', o: ['is', 'are', 'has', 'have'], a: 0, t: 'there', why: '就近原則：最近的 some milk 不可數 → is。' }
];
var FILL = [
  { src: '自編', q: 'The music sounds ___ (beauty).', a: ['beautiful'], t: 'link', why: 'sounds 是連綴動詞，後面用形容詞 beautiful。' },
  { src: '自編', q: 'The girl sings ___ (beautiful).', a: ['beautifully'], t: 'pos', why: 'sings 是一般動詞，修飾它用副詞 beautifully。' },
  { src: '自編', q: 'Mom made a birthday cake ___ me.（填介系詞）', a: ['for'], t: 'svoo', why: 'make 是「為某人做」→ for。' },
  { src: '自編', q: 'Lucy showed her new photos ___ us.（填介系詞）', a: ['to'], t: 'svoo', why: 'show 是「給某人看」→ to。' },
  { src: '自編', q: 'There ___ (be) a pen and two books on the desk.', a: ['is'], t: 'there', why: '就近原則：最近的 a pen 是單數 → is。' },
  { src: '自編', q: 'There ___ (be) two books and a pen on the desk.', a: ['are'], t: 'there', why: '就近原則：最近的 two books 是複數 → are。' },
  { src: '自編', q: '___ (be) quiet in the library, please.', a: ['be'], t: 'imp', why: '祈使句用原形開頭；quiet 是形容詞 → Be quiet。' },
  { src: '自編', q: '___ a wonderful idea it is!（填一個字）', a: ['what'], t: 'exc', why: '中心詞 idea 是名詞 → What a + 形容詞 + 名詞！' },
  { src: '自編', q: '___ carefully she checks her homework!（填一個字）', a: ['how'], t: 'exc', why: '中心詞 carefully 是副詞 → How！' },
  { src: '自編', q: '—___ do you like better, tea or coffee? —Tea.（填一個字）', a: ['which'], t: 'q', why: '在兩樣裡選 → Which。' },
  { src: '自編', q: '—___ broke the window? —Tom did.（填一個字）', a: ['who'], t: 'q', why: '問主詞「誰」→ Who，後面直接接動詞。' },
  { src: '自編', q: 'Your sister can swim, ___ she?（填一個字）', a: ['can’t', "can't", 'cannot'], t: 'q', why: '前肯定、後否定 → can’t she。' },
  { src: '自編', q: 'An emergency call ___ (sudden) came in—a fire in a house!', a: ['suddenly'], t: 'pos', why: '主詞 call、動詞 came in 都有了，空格修飾動作 → 副詞 suddenly。' },
  { src: '自編', q: 'Some animals are still ___ (act) enough to move around.', a: ['active'], t: 'pos', why: 'be 動詞 are 後面缺主詞補語 → 形容詞 active。' },
  { src: '自編', q: 'Please keep your room ___ (cleanly).', a: ['clean'], t: 'svoc', why: 'keep + 受詞 + 形容詞（受詞補語）→ clean。' },
  { src: '自編', q: 'The cake tastes ___ (well / good).', a: ['good'], t: 'link', why: 'taste 是連綴動詞 + 形容詞 good；well 當形容詞只指「身體健康」。' }
];
var CLOZE = {
  title: '短文填空：第一次逛士林夜市',
  direction: '用括號內提示的正確形式填空；沒有括號的空格，填一個最適合的字。先讀完全文，再一空一空判斷「這裡缺什麼成分」。',
  parts: ['Last Saturday, my cousin Ken showed me around Shilin Night Market. There ', 0, ' so many people there! The stinky tofu looked ', 1,
    ', but it tasted ', 2, '. Then Ken bought a cup of bubble tea ', 3, ' me. "', 4, ' a sweet drink it is!" I said. Ken smiled and asked, "', 5,
    ' do you like better, the tofu or the tea?" I answered ', 6, ', "Both!" Before we went home, Ken said, "', 7, ' again next week, and you\'ll find more good food!"'],
  blanks: [
    { v: 'be', a: ['were'], t: 'there', why: 'Last Saturday 是過去；最近的名詞 so many people 是複數 → There were。' },
    { v: 'terribly', a: ['terrible'], t: 'link', why: 'looked 是連綴動詞，後面用形容詞 terrible。' },
    { v: 'wonder', a: ['wonderful'], t: 'link', why: 'tasted 是連綴動詞，後面用形容詞 wonderful。' },
    { v: '', a: ['for'], t: 'svoo', why: 'buy 是「為某人買」→ bought … for me。' },
    { v: '', a: ['what'], t: 'exc', why: '中心詞 drink 是名詞 → What a + 形容詞 + 名詞！' },
    { v: '', a: ['which'], t: 'q', why: '在 the tofu 和 the tea 兩樣裡選 → Which。' },
    { v: 'quick', a: ['quickly'], t: 'pos', why: 'answered 是一般動詞，修飾它用副詞 quickly。' },
    { v: 'come', a: ['come'], t: 'imp', why: '祈使句 + and：原形動詞開頭 → Come again next week, and…' }
  ],
  note: '這篇考的是「看位置判斷該填什麼」：連綴動詞後面填形容詞、一般動詞旁邊填副詞、There + be 看最近的名詞、感嘆句看中心詞、祈使句用原形開頭。'
};

/* ===== 5. 繪圖 ===== */
function kOf(w, h) { return Math.min(w / 900, h / 420); }
function title(ctx, w, y, text, k, col) {
  fitFont(ctx, text, 24 * k + 4, w * 0.92, true);
  ctx.fillStyle = col || C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, y);
}
function sub(ctx, w, y, text, k) {
  fitFont(ctx, text, 15 * k + 4, w * 0.92, false);
  ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, y);
}
function drawPartsScene(ctx, w, h, i, st, startAt, now) {
  var k = kOf(w, h), a = clamp((now - startAt) / 750, 0, 1);
  var all = partsState(i, 0), f = cardFitBox(ctx, [all], 30 * k + 6, w * 0.92, h * 0.5, 3.3), lh = f * 3.3;
  title(ctx, w, h * 0.1, STEP_T[clamp(st, 0, 6)], k, st >= 6 ? C.success : C.text);
  sub(ctx, w, h * 0.2, SENTS[i].zh, k);
  drawMorph(ctx, st > 0 ? partsState(i, st - 1) : null, partsState(i, st), st > 0 ? a : clamp(a * 1.6, 0, 1), w / 2, h * 0.51, f, w * 0.92, lh);
  if (st >= 6) {
    var u = clamp((now - startAt - 500) / 500, 0, 1);
    if (u > 0) { ctx.save(); ctx.globalAlpha = u; pill(ctx, '句型：' + PAT_NAME[SENTS[i].pat] + '（' + PAT_ZH[SENTS[i].pat] + '）', w / 2, h * 0.86, C.success, 16 * k + 4, 8, w - 8); ctx.restore(); }
  } else if (st === 4 || st === 5) {
    drawLegendMods(ctx, w, h * 0.86, k);
  }
}
function drawLegendMods(ctx, w, y, k) {
  var fs = 13 * k + 4;
  pill(ctx, '橘色：修飾名詞（形容詞、介系詞片語）', w * 0.28, y, C.warning, fs, 8, w / 2 - 4);
  pill(ctx, '粉紅：修飾動詞或整句（時間、地點、方式）', w * 0.72, y, C.pink, fs, w / 2 + 4, w - 8);
}
function patToks(pk, ei, alt) {
  var E = PATS[pk].ex[ei], A = alt && E.alt;
  return vt(P(A ? A.s : E.s, true), { labels: true });
}
function patSlots(pk, ei, alt) {
  var E = PATS[pk].ex[ei], A = alt && E.alt;
  return slotToks((A && A.slots) || E.slots || PATS[pk].slots);
}
function drawPatScene(ctx, w, h, from, to, startAt, now) {
  var k = kOf(w, h), a = clamp((now - startAt) / 850, 0, 1);
  var pk = to.k, E = PATS[pk].ex[to.ex], A = to.alt && E.alt;
  title(ctx, w, h * 0.09, PAT_NAME[pk] + '　' + PAT_ZH[pk], k, C.text);
  var sameEx = from && from.k === to.k && from.ex === to.ex;
  var sf = cardFit(ctx, [patSlots(pk, to.ex, false), patSlots(pk, to.ex, true)], 17 * k + 4, w * 0.92, 1);
  drawMorph(ctx, from && from.k === pk ? patSlots(pk, from.ex, from.alt) : null, patSlots(pk, to.ex, to.alt), from && from.k === pk ? a : clamp(a * 1.6, 0, 1), w / 2, h * 0.25, sf, w * 0.92, sf * 2);
  var lists = [patToks(pk, to.ex, false)];
  if (E.alt) lists.push(patToks(pk, to.ex, true));
  var f = cardFitBox(ctx, lists, 30 * k + 6, w * 0.92, h * 0.38, 3.1);
  drawMorph(ctx, sameEx ? patToks(pk, from.ex, from.alt) : null, patToks(pk, to.ex, to.alt), sameEx ? a : clamp(a * 1.6, 0, 1), w / 2, h * 0.52, f, w * 0.92, f * 3.1);
  sub(ctx, w, h * 0.77, E.zh, k);
  if (A && A.tag && a > 0.6) {
    ctx.save(); ctx.globalAlpha = (a - 0.6) / 0.4;
    pill(ctx, A.tag, w / 2, h * 0.88, A.bad ? C.primary : C.success, 16 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
function drawKindScene(ctx, w, h, bi, fromK, toK, startAt, now) {
  var k = kOf(w, h), a = clamp((now - startAt) / 900, 0, 1), T = kindTr(bi, toK);
  title(ctx, w, h * 0.1, T ? T.label : '原句：' + BASES[bi].zh, k, T ? C.text : C.muted);
  var lists = [vt(kindToks(bi, 'base'), { labels: true })].concat(BASES[bi].tr.map(function (x) { return vt(kindToks(bi, x.k), { labels: true }); }));
  var f = cardFitBox(ctx, lists, 30 * k + 6, w * 0.92, h * 0.52, 3.2);
  var same = fromK !== undefined && fromK !== null;
  drawMorph(ctx, same ? vt(kindToks(bi, fromK), { labels: true }) : null, vt(kindToks(bi, toK), { labels: true }), same ? a : clamp(a * 1.6, 0, 1), w / 2, h * 0.47, f, w * 0.92, f * 3.2);
  if (T && T.ans && a > 0.7) {
    ctx.save(); ctx.globalAlpha = (a - 0.7) / 0.3;
    pill(ctx, '回答：' + T.ans, w / 2, h * 0.82, C.teal, 16 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
/* 兩句對照：rows = [{ s, tl, c }] */
function drawPair(ctx, w, h, s, startAt, now) {
  var k = kOf(w, h);
  title(ctx, w, h * 0.09, s.title, k);
  var lists = s.rows.map(function (r) { return vt(P(r.s, true), { labels: true }); });
  var n = s.rows.length, f = Math.min(cardFit(ctx, lists, 28 * k + 6, w * 0.9, 1), h * 0.62 / n / 3.6);
  s.rows.forEach(function (r, i) {
    var cy = h * (0.3 + 0.62 * (i + 0.5) / n - 0.08), u = clamp((now - startAt - i * 700) / 700, 0, 1);
    if (u <= 0) return;
    ctx.save(); ctx.globalAlpha = u;
    var tc = r.c ? C[r.c] : C.muted;
    fitFont(ctx, r.tl, 15 * k + 4, w * 0.9, true);
    ctx.fillStyle = tc; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(r.tl, w / 2, cy - f * 1.7);
    ctx.restore();
    drawMorph(ctx, null, lists[i], clamp(u * 1.6, 0, 1), w / 2, cy, f, w * 0.9, f * 3);
  });
}
/* 五大句型總覽 */
var PATS_EX = { SV: 'The bus is coming.', SVC: 'The soup tastes good.', SVO: 'John opened the door.', SVOO: 'Grandpa bought me a dictionary.', SVOC: 'The news made us happy.', there: 'There is a pen on the desk.' };
function drawPats(ctx, w, h, hl, startAt, now, ttl) {
  var k = kOf(w, h);
  title(ctx, w, h * 0.08, ttl || '五大句型 ＋ There is／are', k);
  var n = PAT_KEYS.length, top = h * 0.17, rh = (h * 0.8) / n;
  PAT_KEYS.forEach(function (pk, i) {
    var u = clamp((now - startAt - i * 220) / 500, 0, 1);
    if (u <= 0) return;
    var cy = top + rh * (i + 0.5), on = !hl || hl === pk || hl === 'all';
    ctx.save(); ctx.globalAlpha = u * (on ? 1 : 0.35);
    var slots = slotToks(PATS[pk].slots), sf = Math.min(cardFit(ctx, [slots], 13 * k + 4, w * 0.46, 1), rh * 0.36);
    var x = w * 0.03;
    slots.forEach(function (s) { x += wordCard(ctx, s.t, x, cy, sf, s.c, true) + sf * 0.35; });
    fitFont(ctx, PATS_EX[pk], 18 * k + 4, w * 0.44, false, true);
    ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(PATS_EX[pk], w * 0.54, cy);
    ctx.restore();
  });
}
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'parts') drawPartsScene(ctx, w, h, s.i, s.st, startAt, now);
  else if (s.type === 'pat') drawPatScene(ctx, w, h, s.alt ? { k: s.k, ex: s.ex || 0, alt: false } : null, { k: s.k, ex: s.ex || 0, alt: !!s.alt }, startAt, now);
  else if (s.type === 'kind') drawKindScene(ctx, w, h, s.b, s.from === undefined ? (s.tr ? 'base' : null) : s.from, s.tr || 'base', startAt, now);
  else if (s.type === 'pair') drawPair(ctx, w, h, s, startAt, now);
  else drawPats(ctx, w, h, s.hl, startAt, now, s.title);
}

/* ===== 6. 分頁：句子成分拆解 ===== */
var parts = { i: 0, st: 0, changeAt: 0, playing: false };
function partsRender() {
  fillSelect('ptSel', SENTS.map(function (x, i) { return (i + 1) + '. ' + plain(P(x.s)); }), parts.i);
  $('ptNote').innerHTML = partsNote();
  $('ptStepBtn').textContent = parts.st >= 6 ? '↺ 再拆一次' : parts.st === 0 ? '① 開始拆解' : '下一步 ➡';
  $('ptPlayBtn').textContent = parts.playing ? '⏸ 暫停' : '▶ 自動拆解';
  $('ptSay').innerHTML = sayBtn(enKey(plain(P(SENTS[parts.i].s)))) + '<span class="en">' + esc(plain(P(SENTS[parts.i].s))) + '</span>';
}
function partsNote() {
  var S = SENTS[parts.i], toks = P(S.s), st = parts.st;
  function words(rs) { return toks.filter(function (k) { return rs.indexOf(k.r) >= 0; }).map(function (k) { return '<b class="en">' + esc(k.t) + '</b>'; }).join('、'); }
  if (st === 0) return '按「開始拆解」，一步一步找出主詞、動詞、受詞或補語，再劃掉修飾語。';
  if (st === 1) return '動詞：' + words(['V']) + '。先找動詞，因為一個句子只有一個主要動詞，它是句子的心臟。';
  if (st === 2) return '主詞：' + words(['S']) + '（誰／什麼在做這個動作？）' + (S.pat === 'there' ? '　There is／are 句型裡，真正的主詞在 be 動詞後面。' : '');
  if (st === 3) {
    var oc = words(['O', 'IO', 'DO', 'SC', 'OC']);
    return oc ? '動詞後面的必要成分：' + oc + '。少了它們，句子的意思就不完整。' : '這個動詞後面不需要受詞或補語（不及物動詞），S + V 意思就完整了。';
  }
  if (st === 4) return '修飾語：' + (words(['MA', 'MD']) || '（沒有）') + '。它們是掛在主幹上的裝飾：修飾名詞的是橘色，修飾動詞或整句（時間、地點、方式、程度）的是粉紅色。';
  if (st === 5) return '劃掉所有修飾語，連子句（例如 When the phone rang）也一起劃掉。';
  return '主幹：<b class="en">' + esc(coreText(parts.i)) + '</b>　句型 <b>' + PAT_NAME[S.pat] + '</b>（' + PAT_ZH[S.pat] + '）';
}
function fillSelect(id, labels, cur) {
  var el = $(id);
  if (el.options.length !== labels.length) el.innerHTML = labels.map(function (l, i) { return '<option value="' + i + '">' + esc(l) + '</option>'; }).join('');
  el.value = String(cur);
}
function ptPick(v) { parts.i = +v; parts.st = 0; parts.playing = false; parts.changeAt = performance.now(); partsRender(); }
function kdPick(v) { kdSet(+v, 'base'); }
function ptStep() {
  parts.playing = false;
  parts.st = parts.st >= 6 ? 0 : parts.st + 1; parts.changeAt = performance.now(); partsRender();
}
function ptPlay() {
  parts.playing = !parts.playing;
  if (parts.playing && parts.st >= 6) { parts.st = 0; }
  parts.changeAt = performance.now(); partsRender();
}

/* --- 找主幹自測 --- */
var cq = { round: [], i: 0, score: 0, x: {}, pat: null, checked: false, rec: null, retry: false, done: false };
function cqStart(items) {
  cq.retry = !!items;
  cq.round = items ? items.map(function (d) { return d.i; }).slice(0, 8) : shuffle(SENTS.map(function (x, i) { return i; })).slice(0, 8);
  cq.i = 0; cq.score = 0; cq.done = false;
  cq.rec = newRec('core', cq.round.length, cq.retry);
  $('cqTitle').textContent = cq.retry ? '🔁 錯題重練：找主幹、判斷句型（' + cq.round.length + ' 題）' : '✂️ 自測：找主幹、判斷句型（每輪 8 題）';
  cqLoad();
}
function cqLoad() {
  cq.x = {}; cq.pat = null; cq.checked = false;
  cqDraw();
  $('cqFb').innerHTML = '';
  $('cqCheckBtn').disabled = false; $('cqNextBtn').disabled = true;
  $('cqNextBtn').textContent = cq.i === cq.round.length - 1 ? '完成這一輪 🏁' : '下一題 ➡';
  $('cqScore').textContent = '⭐ ' + cq.score + ' / ' + cq.i + '　第 ' + (cq.i + 1) + ' / ' + cq.round.length + ' 題';
}
function cqDraw() {
  var si = cq.round[cq.i], toks = P(SENTS[si].s);
  $('cqQ').innerHTML = '<div class="cq-hint">① 點一下要劃掉的修飾語（再點一次取消）　② 選句型　③ 核對</div><div class="chunks">' + toks.map(function (k, j) {
    if (k.r === '.') return '';
    var cls = 'chunk en' + (cq.x[j] ? ' x' : '');
    if (cq.checked) cls += isMod(k.r) === !!cq.x[j] ? ' good' : ' bad';
    return '<button class="' + cls + '"' + (cq.checked ? ' disabled' : '') + ' onclick="G01.cqToggle(' + j + ')">' + esc(k.t) + '</button>';
  }).join('') + '</div>';
  buildChips('cqPat', PAT_KEYS.map(function (pk) { return { k: pk, label: PAT_NAME[pk] }; }), cq.pat, function (pk) { if (!cq.checked) { cq.pat = pk; cqDraw(); } });
}
function cqToggle(j) { if (cq.checked) return; cq.x[j] = !cq.x[j]; cqDraw(); }
function cqCheck() {
  if (cq.checked || cq.done) return;
  if (!cq.pat) { $('cqFb').innerHTML = '<span class="ng">✏️ 先選一個句型再核對喔！</span>'; return; }
  var si = cq.round[cq.i], S = SENTS[si], toks = P(S.s);
  var okCore = toks.every(function (k, j) { return k.r === '.' || isMod(k.r) === !!cq.x[j]; }), okPat = cq.pat === S.pat, ok = okCore && okPat;
  var userCore = cap(plain(toks.filter(function (k, j) { return k.r === '.' || !cq.x[j]; })));
  cq.checked = true;
  if (ok) cq.score++;
  logItem(cq.rec, { key: CUR.id + ':core:' + si, pool: 'core', data: { i: si }, t: 'parts', q: '找主幹：' + plain(toks), user: userCore + '（' + PAT_NAME[cq.pat] + '）',
    correct: coreText(si) + '（' + PAT_NAME[S.pat] + '）', ok: ok, tip: S.zh + ' 修飾語：' + toks.filter(function (k) { return isMod(k.r); }).map(function (k) { return k.t; }).join('、') });
  cqDraw();
  $('cqFb').innerHTML = (ok ? '<span class="ok">✅ 完全正確！</span>' : '<span class="ng">❌ ' + (okCore ? '主幹對了，' : '主幹還不對，') + (okPat ? '句型對了。' : '句型應該是 ' + PAT_NAME[S.pat] + '。') + '</span>') +
    '<br>主幹：<b class="en">' + esc(coreText(si)) + '</b>　句型 <b>' + PAT_NAME[S.pat] + '</b>（' + PAT_ZH[S.pat] + '）<br>綠框是判斷正確的字塊，紅框是判斷錯的。上方動畫也切換到這一句，可以按「自動拆解」看一次。';
  parts.i = si; parts.st = 6; parts.changeAt = performance.now(); parts.playing = false; partsRender();
  $('cqCheckBtn').disabled = true; $('cqNextBtn').disabled = false;
  $('cqScore').textContent = '⭐ ' + cq.score + ' / ' + (cq.i + 1) + '　第 ' + (cq.i + 1) + ' / ' + cq.round.length + ' 題';
}
function cqNext() {
  if (!cq.checked) return;
  if (cq.i < cq.round.length - 1) { cq.i++; cqLoad(); return; }
  cq.done = true;
  var pct = Math.round(cq.score / cq.round.length * 100);
  $('cqQ').innerHTML = '<div class="final">🏁 這一輪完成：' + cq.score + ' / ' + cq.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>';
  $('cqPat').innerHTML = '';
  $('cqFb').innerHTML = '<div class="controls"><button class="btn green" onclick="G01.cqStart()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  $('cqCheckBtn').disabled = true; $('cqNextBtn').disabled = true;
}

/* ===== 7. 分頁：五大句型 ===== */
var pat = { k: 'SVC', ex: 0, alt: false, prev: null, changeAt: 0 };
function patSet(k, ex, alt) {
  pat.prev = { k: pat.k, ex: pat.ex, alt: pat.alt };
  pat.k = k; pat.ex = ex; pat.alt = alt; pat.changeAt = performance.now();
  patRender();
}
function patRender() {
  var Pt = PATS[pat.k], E = Pt.ex[pat.ex], A = pat.alt && E.alt;
  buildChips('patSel', PAT_KEYS.map(function (pk) { return { k: pk, label: PAT_NAME[pk] }; }), pat.k, function (pk) { patSet(pk, 0, false); });
  buildChips('patEx', Pt.ex.map(function (x, i) { return { k: i, label: '<span class="en">' + esc(plain(P(x.s, true))) + '</span>' }; }), pat.ex, function (i) { patSet(pat.k, i, false); });
  var s = plain(P(A ? A.s : E.s, true));
  $('patSay').innerHTML = sayBtn(enKey(s)) + '<span class="en">' + esc(s) + '</span>';
  $('patNote').innerHTML = '📐 ' + esc(Pt.desc) + (A ? '<br>👉 ' + esc(A.note) : E.note ? '<br>👉 ' + esc(E.note) : '');
  $('patAltBtn').style.display = E.alt ? '' : 'none';
  if (E.alt) $('patAltBtn').textContent = pat.alt ? '↺ 換回原句' : E.alt.label;
}
function patAlt() { patSet(pat.k, pat.ex, !pat.alt); }
function patTables() {
  $('patTable').innerHTML = '<tr><th>句型</th><th>結構</th><th>例句（點 🔊 聽）</th><th>說明</th></tr>' + PAT_KEYS.map(function (pk) {
    var e = plain(P(PATS[pk].ex[0].s, true));
    return '<tr><td><b>' + PAT_NAME[pk] + '</b></td><td>' + PAT_ZH[pk] + '</td><td class="en">' + sayBtn(enKey(e)) + esc(e) + '</td><td>' + esc(PATS[pk].desc) + '</td></tr>';
  }).join('');
  $('pitTable').innerHTML = '<tr><th>易錯點</th><th>錯</th><th>對</th><th>說明</th></tr>' + PITS.map(function (r) {
    return '<tr><td>' + r[0] + '</td><td class="en"><s>' + esc(r[1]) + '</s></td><td class="en">' + sayBtn(enKey(r[2])) + esc(r[2]) + '</td><td>' + r[3] + '</td></tr>';
  }).join('');
}
var PITS = [
  ['少了動詞', 'He very happy.', 'He is very happy.', '形容詞不能當動詞用，要加 be 動詞'],
  ['兩個動詞', 'He is go to school every day.', 'He goes to school every day.', '一個簡單句只有一個主要動詞'],
  ['連綴動詞接副詞', 'The food tastes well.', 'The food tastes good.', '連綴動詞後面用形容詞'],
  ['物放前面漏介系詞', 'Grandpa bought a new dictionary me.', 'Grandpa bought a new dictionary for me.', 'buy、make 用 for；give、send、show 用 to'],
  ['there be 和 have 混用', 'There have many books on the shelf.', 'There are many books on the shelf.', 'there be 表示「有、存在」，不能和 have 合用'],
  ['Wh- 問句語序', 'Where you live?', 'Where do you live?', '疑問詞後面要接 Yes/No 問句的語序'],
  ['問主詞多加 did', 'Who did call you?', 'Who called you?', '疑問詞當主詞，直接接動詞'],
  ['不可數名詞加 a', 'What a fine weather!', 'What fine weather!', 'weather 不可數，不加 a'],
  ['否定祈使句', 'Not say yes too early.', 'Don’t say yes too early.', '否定祈使句用 Don’t + 原形']
];

/* ===== 8. 分頁：句子變身機 ===== */
var kd = { b: 0, from: null, to: 'base', changeAt: 0 };
function kdSet(b, k) {
  kd.from = b === kd.b ? kd.to : null;
  kd.b = b; kd.to = k; kd.changeAt = performance.now();
  kdRender();
}
function kdRender() {
  var B = BASES[kd.b], T = kindTr(kd.b, kd.to);
  fillSelect('kdBase', BASES.map(function (x, i) { return (i + 1) + '. ' + baseName(i); }), kd.b);
  buildChips('kdTr', [{ k: 'base', label: '原句' }].concat(B.tr.map(function (x) { return { k: x.k, label: x.label }; })), kd.to, function (k) { kdSet(kd.b, k); });
  var s = plain(kindToks(kd.b, kd.to));
  $('kdSay').innerHTML = sayBtn(enKey(s)) + '<span class="en">' + esc(s) + '</span>';
  $('kdNote').innerHTML = T ? '👉 ' + esc(T.note) + (T.ans ? '<br>💬 回答：<span class="en">' + esc(T.ans) + '</span>' : '') : '📝 原句：' + esc(B.zh) + '。點下面的按鈕，看看句子怎麼變身。';
}
function kdTables() {
  $('kindTable').innerHTML = '<tr><th>種類</th><th>結構</th><th>例句（點 🔊 聽）</th><th>說明</th></tr>' + KIND_ROWS.map(function (r) {
    return '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td><td>' + r[3] + '</td></tr>';
  }).join('');
}
var KIND_ROWS = [
  ['直述句', '主詞 + 動詞 …', 'My uncle Jason is a firefighter.', '敘述事實或看法'],
  ['Yes/No 問句', 'be 動詞／助動詞 + 主詞 …？', 'Can I invent a magic mirror?', '用 Yes／No 回答'],
  ['Wh- 問句', '疑問詞 + Yes/No 問句語序？', 'Which seat do you like best?', '用具體內容回答，不用 Yes／No'],
  ['Wh- 問句（問主詞）', '疑問詞當主詞，直接接動詞', 'Who will be your new classmates?', '不加 do／does／did'],
  ['選擇問句', 'Yes/No 問句 + A or B？', 'Will you sit alone or in pairs?', '從兩個裡選一個回答'],
  ['附加問句', '直述句 + 簡短問句（前肯後否、前否後肯）', 'You like English, don’t you?', '照事實回答：Yes, I do.'],
  ['祈使句', '原形動詞開頭；否定用 Don’t', 'Be brave. / Don’t say yes too early.', '對「你」下指令、提出請求'],
  ['祈使句 + and／or', 'and「就會…」；or「否則…」', 'Study hard, and you will pass the exam.', '常考連接詞的選擇'],
  ['感嘆句', 'What (+ a／an) + 形容詞 + 名詞！／How + 形容詞／副詞！', 'What a lovely morning it is! / How fast he runs!', '拿掉句尾的主詞＋動詞，看中心詞']
];

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  SENTS.forEach(function (x) { out.push(plain(P(x.s))); });
  PAT_KEYS.forEach(function (pk) { PATS[pk].ex.forEach(function (e) { out.push(plain(P(e.s, true))); if (e.alt) out.push(plain(P(e.alt.s, true))); }); });
  BASES.forEach(function (B, i) { out.push(baseName(i)); B.tr.forEach(function (t) { out.push(plain(P(t.s, true))); }); });
  PITS.forEach(function (r) { out.push(r[2]); });
  KIND_ROWS.forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g01 = {
  tabs: [{ id: 'parts', label: '🧱 句子成分拆解' }, { id: 'pat', label: '🏗 五大句型' }, { id: 'kind', label: '🔄 句子變身機' }],
  mindmap: {
    title: '句子成分與五大句型',
    root: { t: '句子＝主幹＋修飾語', kids: [
      { t: '🧱 句子成分', kids: [{ t: 'S 主詞：做動作的人或東西' }, { t: 'V 動詞：做什麼、怎麼樣' }, { t: 'O 受詞：動作的對象' }, { t: 'C 補語：說明主詞或受詞的狀態' }, { t: '修飾語：可以劃掉的裝飾', en: 'My little brother often plays basketball after school.' }] },
      { t: '✂️ 找主幹', kids: [{ t: '① 先找動詞' }, { t: '② 再找主詞' }, { t: '③ 看動詞後面缺什麼' }, { t: '④ 劃掉修飾語和子句', en: 'Mom was cooking dinner.' }] },
      { t: '🏗 五大句型', kids: [{ t: 'S＋V', en: 'The bus is coming.' }, { t: 'S＋V＋C：連綴動詞＋形容詞', en: 'The soup tastes good.' }, { t: 'S＋V＋O', en: 'John opened the door.' }, { t: 'S＋V＋O＋O：先人後物', en: 'Grandpa bought me a new dictionary.' }, { t: 'S＋V＋O＋C：受詞補語', en: 'The news made us happy.' }] },
      { t: '🔄 句子的種類', kids: [{ t: 'Yes/No 問句：Do／Does／Did＋原形', en: 'Does Tom play basketball after school?' }, { t: '附加問句：前肯後否', en: 'Tom plays basketball after school, doesn’t he?' }, { t: '祈使句：原形開頭；否定 Don’t', en: 'Don’t open the window.' }, { t: '感嘆句：What＋名詞／How＋形容詞', en: 'What a lovely day it is!' }, { t: 'There is／are：看最近的名詞', en: 'There is a pen and two books on the desk.' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'tastes well ✗ → tastes good' }, { t: 'made us happily ✗ → made us happy' }, { t: 'There have ✗ → There are' }, { t: 'Who does play…? ✗ → Who plays…?' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '看位置填空', fillTitle: '看位置填空：用括號內提示的正確形式，或填一個最適合的字', fillHolder: '輸入答案' },
  recTypes: { core: { label: '✂️ 找主幹自測', c: '--teal' } },
  pools: [{ id: 'core', label: '找主幹錯題', cls: 'purple' }],
  demoTitle: '🧭 先判斷成分，再決定詞性：解題示範',
  demoHint: '💡 解題三步：① 找主詞和動詞，看主幹齊了沒；② 判斷空格缺什麼成分（主詞補語？受詞？修飾語？）；③ 依成分決定詞性：連綴動詞後用形容詞、修飾動詞用副詞、名詞前用形容詞。',
  prTips: '<b class="ttl">📌 會考句型常見考法</b>' +
    '<div>① <span class="hl">連綴動詞（look、sound、smell、taste、feel、become、get）後面用形容詞</span>，不用副詞。</div>' +
    '<div>② <span class="hlt">There is／are 看最近的名詞</span>；疑問詞當主詞時不加 do／does／did。</div>' +
    '<div>③ <span class="hlg">感嘆句看中心詞：名詞用 What，形容詞／副詞用 How</span>；祈使句 + and「就會」、+ or「否則」。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  setup: function () {
    TOPICS.parts.color = C.secondary; TOPICS.link.color = C.purple; TOPICS.svoo.color = C.success; TOPICS.svoc.color = C.teal;
    TOPICS.there.color = C.warning; TOPICS.q.color = C.primary; TOPICS.imp.color = C.pink; TOPICS.exc.color = C.purple; TOPICS.pos.color = C.teal;
  },
  mount: function () {
    parts.playing = false; parts.st = 0;
    partsRender(); cqStart();
    patRender(); patTables();
    kdRender(); kdTables();
  },
  onTab: function (id, now) {
    if (id === 'parts') parts.changeAt = now;
    if (id === 'pat') { pat.prev = null; pat.changeAt = now; }
    if (id === 'kind') { kd.from = null; kd.changeAt = now; }
  },
  leave: function () { parts.playing = false; },
  frame: function (tab, now) {
    var c;
    if (tab === 'parts') {
      if (parts.playing && now - parts.changeAt > (parts.st === 0 ? 1200 : 2300)) {
        if (parts.st >= 6) { parts.playing = false; } else { parts.st++; parts.changeAt = now; }
        partsRender();
      }
      c = fitCanvas('cvParts'); if (c) drawPartsScene(c.ctx, c.w, c.h, parts.i, parts.st, parts.changeAt, now);
    } else if (tab === 'pat') {
      c = fitCanvas('cvPat'); if (c) drawPatScene(c.ctx, c.w, c.h, pat.prev, pat, pat.changeAt, now);
    } else if (tab === 'kind') {
      c = fitCanvas('cvKind'); if (c) drawKindScene(c.ctx, c.w, c.h, kd.b, kd.from, kd.to, kd.changeAt, now);
    }
  },
  retry: function (pool, items) {
    goTab('parts');
    cqStart(items);
    scrollToId('cqCard');
  }
};
return {
  ptStep: ptStep, ptPlay: ptPlay, ptPick: ptPick, kdPick: kdPick, cqStart: cqStart, cqToggle: cqToggle, cqCheck: cqCheck, cqNext: cqNext, patAlt: patAlt,
  _: { SENTS: SENTS, PATS: PATS, BASES: BASES, MC: MC, FILL: FILL, CLOZE: CLOZE, P: P, plain: plain, coreText: coreText, parts: parts, cq: cq, pat: pat, kd: kd,
       kdSet: kdSet, patSet: patSet, allEn: allEn, isMod: isMod, drawPartsScene: drawPartsScene, drawPatScene: drawPatScene, drawKindScene: drawKindScene, drawPair: drawPair, drawPats: drawPats }
};
})();
