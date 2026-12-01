"""產生 G1 句子成分與句型的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
import json, os
def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def EX(html, zh): return ['E', html, zh]
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
P = lambda i, st: {'type': 'parts', 'i': i, 'st': st}
PAT = lambda k, ex=0, alt=False: {'type': 'pat', 'k': k, 'ex': ex, 'alt': alt}
K = lambda b, tr=None, fr=None: dict({'type': 'kind', 'b': b}, **({'tr': tr} if tr else {}), **({'from': fr} if fr else {}))

lesson = []
lesson.append({'title': '開場：英文句子像一棟房子', 'scene': P(0, 0), 'lines': [
    L(z('嗨，歡迎來到國中英文文法的第一課：句子成分與句型。這一課是整個文法的地基，後面學的時態、被動語態、子句，全部都蓋在這上面。')),
    L(z('英文句子就像一棟房子。主詞和動詞是承重牆，少了任何一個，房子就會倒；受詞和補語是房間，有些句子一定要有；形容詞、副詞這些修飾語，就像掛在牆上的裝飾。'),
      board=['N', '句子像房子：主詞＋動詞是承重牆；受詞、補語是必要的房間；修飾語是裝飾。']),
    L(z('聽聽這一句：'), e('My little brother often plays basketball after school.'), board=EX('My <b>little</b> brother <b>often</b> plays basketball <b>after school</b>.', '我弟弟常常放學後打籃球。')),
    L(z('句子看起來很長，可是把裝飾拿掉以後，主幹其實很短。'), cue=P(0, 6)),
    L(e('My brother plays basketball.'), board=EX('My brother plays basketball.', '主幹：我弟弟打籃球。')),
    L(z('看懂長句，先找主幹；做會考的文法題，先問空格在句子裡扮演什麼角色。這一課會帶你認識句子成分、五大句型、句子的種類，最後學會看位置決定要填什麼詞。'),
      board=['N', '學習路線：句子成分 → 找主幹 → 五大句型 → 句子的種類 → 看位置填詞性'])],
    'quiz': Q('「My little brother often plays basketball after school.」的主幹是哪一個？',
              ['My brother plays.', 'My brother plays basketball.', 'My little brother plays after school.'], 1, 'parts',
              [z('小問題：'), e('My little brother often plays basketball after school.'), z('這句的主幹是哪一個？')],
              [z('little、often、after school 都是修飾語，劃掉以後剩下主詞 my brother、動詞 plays、受詞 basketball。')])})

lesson.append({'title': '五種句子成分', 'scene': P(0, 1), 'lines': [
    L(z('英文句子的成分有五種：主詞、動詞、受詞、補語和修飾語。我們在剛才那句裡，一個一個找出來。'), board=['F', '五種成分：主詞 S、動詞 V、受詞 O、補語 C、修飾語']),
    L(z('動詞是句子的心臟，說明主詞做什麼、怎麼樣。這句的動詞是 plays。'), board=['N', '動詞 V：說明主詞「做什麼、怎麼樣」']),
    L(z('主詞是做這個動作的人或東西，通常放在動詞前面。誰在打球？我弟弟，所以主詞是 my brother。'), cue=P(0, 2), board=['N', '主詞 S：做動作的人或東西，通常在動詞前面']),
    L(z('受詞是動作的對象。打什麼？打籃球，所以 basketball 是受詞。補語是用來說明主詞或受詞的狀態，等一下講句型的時候會看到。'), cue=P(0, 3),
      board=['N', '受詞 O：動作的對象；補語 C：說明主詞或受詞的狀態']),
    L(z('剩下的 little、often、after school，就是修飾語。修飾名詞的，像 little，畫成橘色；修飾動詞或整個句子，說明時間、地點、頻率的，畫成粉紅色。'), cue=P(0, 4),
      board=['N', '修飾語：修飾名詞（形容詞）；修飾動詞或整句（副詞、時間、地點）'])],
    'quiz': Q('「My little brother often plays basketball.」裡的 basketball 是什麼成分？', ['主詞', '受詞', '補語', '修飾語'], 1, 'parts',
              [z('小問題：'), e('My little brother often plays basketball.'), z('這句的 basketball 是什麼成分？')],
              [z('basketball 是「打」這個動作的對象，所以是受詞。')])})

lesson.append({'title': '找主幹：先找動詞，再劃掉修飾語', 'scene': P(5, 0), 'lines': [
    L(z('句子再長，找主幹的方法都一樣：先找動詞，再問「誰在做」找主詞，接著看動詞後面缺什麼，最後劃掉修飾語。'), board=['F', '找主幹：① 找動詞 ② 找主詞 ③ 看動詞後面缺什麼 ④ 劃掉修飾語']),
    L(e('When the phone rang, Mom was cooking dinner in the kitchen.'), board=EX('When the phone rang, Mom was cooking dinner in the kitchen.', '電話響的時候，媽媽正在廚房煮晚餐。')),
    L(z('這句有兩個動詞：rang 和 was cooking。可是 rang 在 When 帶出的子句裡，這個子句是用來說明時間的修飾語。所以主要動詞是 was cooking。'), cue=P(5, 1),
      board=['N', '子句（When…、If…、Because…）也是修飾語，先劃掉']),
    L(z('誰在煮？媽媽。煮什麼？晚餐。所以主詞是 Mom，受詞是 dinner。'), cue=P(5, 3)),
    L(z('When the phone rang 說時間，in the kitchen 說地點，都是修飾語，劃掉。'), cue=P(5, 5)),
    L(z('剩下的主幹是：'), e('Mom was cooking dinner.'), cue=P(5, 6), board=EX('Mom was cooking dinner.', '主幹：媽媽正在煮晚餐。（S + V + O）')),
    L(z('主詞加動詞加受詞，這就是句型 S 加 V 加 O。你可以到「句子成分拆解」分頁，自己拆拆看更多句子。'))],
    'quiz': Q('「The old man in the blue coat often walks his dog in the park.」的主幹是哪一個？',
              ['The old man walks.', 'The man in the blue coat walks.', 'The man walks his dog.', 'The man walks in the park.'], 2, 'parts',
              [z('小問題：'), e('The old man in the blue coat often walks his dog in the park.'), z('這句的主幹是哪一個？')],
              [z('old 和 in the blue coat 修飾 man，often 和 in the park 是修飾語。walk 在這裡是遛狗，his dog 是受詞，所以主幹是 The man walks his dog。')])})

lesson.append({'title': '五大句型總覽', 'scene': {'type': 'pats'}, 'lines': [
    L(z('找到主幹以後你會發現，英文的主幹只有五種排法，叫做五大句型。它們的差別，就在動詞後面接什麼。'), board=['F', '五大句型：差別在「動詞後面接什麼」']),
    L(z('第一種，S 加 V：動詞後面什麼都不用接，意思就完整了。例如：'), e('The bus is coming.'), cue={'type': 'pats', 'hl': 'SV'}, board=EX('The bus is coming.', 'S + V：公車來了。')),
    L(z('第二種，S 加 V 加 C：動詞後面接補語，說明主詞的狀態。例如：'), e('The soup tastes good.'), cue={'type': 'pats', 'hl': 'SVC'}, board=EX('The soup tastes <b>good</b>.', 'S + V + C：這湯很好喝。')),
    L(z('第三種，S 加 V 加 O：動詞後面接受詞。例如：'), e('John opened the door.'), cue={'type': 'pats', 'hl': 'SVO'}, board=EX('John opened <b>the door</b>.', 'S + V + O：John 打開了門。')),
    L(z('第四種，S 加 V 加 O 加 O：動詞後面接兩個受詞，先人後物。例如：'), e('Grandpa bought me a dictionary.'), cue={'type': 'pats', 'hl': 'SVOO'},
      board=EX('Grandpa bought <b>me</b> <b>a dictionary</b>.', 'S + V + O + O：爺爺買了一本字典給我。')),
    L(z('第五種，S 加 V 加 O 加 C：受詞後面再接補語，說明受詞變得怎樣。例如：'), e('The news made us happy.'), cue={'type': 'pats', 'hl': 'SVOC'},
      board=EX('The news made <b>us</b> <b>happy</b>.', 'S + V + O + C：這個消息讓我們很開心。')),
    L(z('另外還有一個特別的句型：There is、There are，表示某個地方有某樣東西。接下來，我們把最常考的幾種一個一個講清楚。'), cue={'type': 'pats', 'hl': 'there'})],
    'quiz': Q('「The news made us happy.」屬於哪一種句型？', ['S + V + C', 'S + V + O', 'S + V + O + O', 'S + V + O + C'], 3, 'svoc',
              [z('小問題：'), e('The news made us happy.'), z('這句屬於哪一種句型？')],
              [z('us 是受詞，happy 說明受詞變得開心，是受詞補語，所以是 S 加 V 加 O 加 C。')])})

lesson.append({'title': 'S + V + C：連綴動詞後面用形容詞', 'scene': PAT('SVC', 0), 'lines': [
    L(z('先看第二種句型，S 加 V 加 C。這裡的動詞叫做連綴動詞，它本身沒有動作，只是把主詞和後面的補語連在一起。'), board=['F', 'S + V + C：連綴動詞 + 主詞補語（形容詞、名詞）']),
    L(z('最常見的連綴動詞是 be 動詞，還有感官動詞 look、sound、smell、taste、feel，以及表示變化的 become、get、turn。'), board=['N', '連綴動詞：be、look、sound、smell、taste、feel、become、get、turn、seem']),
    L(e('The soup tastes good.'), board=EX('The soup tastes <b>good</b>.', '這湯喝起來很好喝。')),
    L(z('怎麼判斷是不是連綴動詞？把它換成 is 試試看。The soup is good，意思還通，所以 tastes 是連綴動詞，後面要用形容詞 good，不能用副詞 well。'), cue=PAT('SVC', 0, True),
      board=['W', '連綴動詞後面用形容詞：tastes <s>well</s> → tastes <b>good</b>']),
    L(z('可是同一個 taste，也可以是「嚐」這個動作。'), cue=PAT('SVC', 3)),
    L(e('I tasted the soup carefully.'), board=EX('I tasted the soup <b>carefully</b>.', '我小心地嚐了一口湯。')),
    L(z('換成 was，變成「我是湯」，意思不通。所以這裡的 tasted 是一般動詞，修飾它要用副詞 carefully。'), cue=PAT('SVC', 3, True),
      board=['N', '換成 is 測試：通 → 連綴動詞 + 形容詞；不通 → 一般動詞，用副詞修飾'])],
    'quiz': Q('The soup smells ___. Can I have some?', ['well', 'delicious', 'deliciously', 'badly'], 1, 'link',
              [z('小問題：'), e('The soup smells, blank. Can I have some?'), z('空格要填哪一個？')],
              [z('smell 是連綴動詞，後面要用形容詞；能給我一些嗎，表示很好聞，所以是 delicious。')])})

lesson.append({'title': 'S + V + O + O：授與動詞，to 還是 for？', 'scene': PAT('SVOO', 0), 'lines': [
    L(z('第四種句型，S 加 V 加 O 加 O，動詞後面接兩個受詞。這種動詞叫做授與動詞，意思是把東西給某人。'), board=['F', 'S + V + O（人）+ O（物）：先人後物']),
    L(e('Grandpa bought me a new dictionary.'), board=EX('Grandpa bought <b>me</b> <b>a new dictionary</b>.', '爺爺買了一本新字典給我。')),
    L(z('me 是人，叫做間接受詞；a new dictionary 是物，叫做直接受詞。順序是先人後物。')),
    L(z('如果想把物放前面，人的前面就要加一個介系詞。buy 是「為某人買」，所以用 for。'), cue=PAT('SVOO', 0, True)),
    L(e('Grandpa bought a new dictionary for me.'), board=EX('Grandpa bought a new dictionary <b>for</b> me.', '物放前面：buy … for 人')),
    L(z('give、show、send、pass、lend、teach、tell，這些是把東西交到對方手上，用 to；buy、make、cook、get，這些是替對方做事，用 for。'), cue=PAT('SVOO', 1, True),
      board=['N', 'to：give、show、send、pass、lend、teach、tell<br>for：buy、make、cook、get、find'])],
    'quiz': Q('Mom made a birthday cake ___ me.', ['to', 'for', 'with', 'of'], 1, 'svoo',
              [z('小問題：'), e('Mom made a birthday cake, blank, me.'), z('空格要填哪一個介系詞？')],
              [z('make 是替某人做，物放前面時，人的前面用 for。')])})

lesson.append({'title': 'S + V + O + C：受詞補語', 'scene': PAT('SVOC', 0), 'lines': [
    L(z('第五種句型，S 加 V 加 O 加 C。受詞後面還要再接一個補語，說明受詞變得怎樣，或被叫做什麼。'), board=['F', 'S + V + O + C：受詞補語說明受詞的狀態']),
    L(e('The news made everyone happy.'), board=EX('The news made everyone <b>happy</b>.', '這個消息讓大家很開心。')),
    L(z('如果拿掉 happy，變成「這個消息做了大家」，意思就不通了。所以 happy 是不能少的受詞補語。'), cue=PAT('SVOC', 0, True),
      board=['W', '受詞補語用形容詞，不用副詞：made us <s>happily</s> → made us <b>happy</b>']),
    L(z('常用這個句型的動詞有 make、keep、find、call、name。'), board=['N', 'make／keep／find + 受詞 + 形容詞；call／name + 受詞 + 名詞']),
    L(e('Please keep the classroom clean.'), cue=PAT('SVOC', 2), board=EX('Please keep the classroom <b>clean</b>.', '請保持教室乾淨。')),
    L(e('We call our cat Mimi.'), cue=PAT('SVOC', 1), board=EX('We call our cat <b>Mimi</b>.', '我們叫我們的貓「咪咪」。'))],
    'quiz': Q('Please keep the door ___. It’s cold outside.', ['close', 'closed', 'closing', 'closely'], 1, 'svoc',
              [z('小問題：'), e('Please keep the door, blank. It’s cold outside.'), z('空格要填哪一個？')],
              [z('keep 加受詞加形容詞，讓門保持關著的狀態，所以用 closed。')])})

lesson.append({'title': 'There is／are：看最近的名詞', 'scene': PAT('there', 0), 'lines': [
    L(z('接下來是 There is、There are，意思是「某個地方有某樣東西」。'), board=['F', 'There + be + 名詞 + 地點／時間：某處有某物']),
    L(e('There is a pen and two books on the desk.'), board=EX('There <b>is</b> a pen and two books on the desk.', '書桌上有一支筆和兩本書。')),
    L(z('be 動詞要用 is 還是 are？看後面最近的那個名詞。最近的是 a pen，單數，所以用 is。這叫做就近原則。'), board=['N', '就近原則：be 動詞跟最近的名詞一致']),
    L(z('如果把兩個名詞換位置，最近的變成 two books，是複數，be 動詞就要改成 are。'), cue=PAT('there', 0, True)),
    L(e('There are two books and a pen on the desk.'), board=EX('There <b>are</b> two books and a pen on the desk.', '最近的名詞是 two books → are')),
    L(z('不可數名詞，像 milk、water、money，要用 is。過去的事用 There was、There were；未來用 There will be。'), cue=PAT('there', 2),
      board=['N', '不可數 → is；過去 → was／were；未來 → will be']),
    L(z('還有一個常見的錯誤：There is、There are 本身就是「有」的意思，不能再和 have 一起用。'), board=['W', '<s>There have many books.</s> → There <b>are</b> many books.'])],
    'quiz': Q('There ___ more than twenty clubs in our school. Which one would you like to join?', ['has', 'have', 'is', 'are'], 3, 'there',
              [z('小問題，這是一零八年的會考題。'), e('There, blank, more than twenty clubs in our school. Which one would you like to join?')],
              [z('There is、There are 看後面最近的名詞。more than twenty clubs 是複數，所以用 are；there be 不能和 has、have 合用。')])})

lesson.append({'title': '問句：Yes/No 問句、Wh- 問句、問主詞', 'scene': K(0), 'lines': [
    L(z('學完句型，來看句子的種類。英文句子依照用途，分成直述句、問句、祈使句和感嘆句。先看問句是怎麼變出來的。'), board=['F', '句子的種類：直述句、問句、祈使句、感嘆句']),
    L(e('Tom plays basketball after school.'), board=EX('Tom plays basketball after school.', 'Tom 放學後打籃球。')),
    L(z('plays 是一般動詞，要變成問句，得請助動詞 Does 來幫忙。Does 放到句首，plays 變回原形 play。'), cue=K(0, 'yn', 'base'), board=['N', '一般動詞的問句：Do／Does／Did + 主詞 + 原形動詞？']),
    L(e('Does Tom play basketball after school?'), board=EX('<b>Does</b> Tom <b>play</b> basketball after school?', 'Tom 放學後打籃球嗎？')),
    L(z('如果想問他打什麼，就把 basketball 換成 What，放在最前面，後面接問句的語序。'), cue=K(0, 'wh', 'yn')),
    L(e('What does Tom play after school?'), board=EX('<b>What</b> does Tom play after school?', 'Tom 放學後打什麼？')),
    L(z('可是如果要問的是主詞，「誰」打籃球，就直接用 Who 取代 Tom，後面的語序不變，也不用加 does。'), cue=K(0, 'whs', 'base'),
      board=['W', '疑問詞當主詞：<s>Who does play…?</s> → <b>Who plays</b>…?']),
    L(e('Who plays basketball after school?'), board=EX('<b>Who</b> plays basketball after school?', '誰放學後打籃球？'))],
    'quiz': Q('—___ broke the window? —Tom did.', ['Who', 'Who did', 'Whom', 'What did'], 0, 'q',
              [z('小問題：'), e('Blank, broke the window? Tom did.'), z('空格要填哪一個？')],
              [z('問的是「誰」打破窗戶，疑問詞當主詞，直接接動詞 broke，不用加 did。')])})

lesson.append({'title': '附加問句、選擇問句、祈使句', 'scene': K(0, 'tag', 'base'), 'lines': [
    L(z('附加問句是在直述句後面加一個簡短的問句，用來確認。規則是：前面肯定，後面就否定；前面否定，後面就肯定。'), board=['F', '附加問句：前肯後否、前否後肯；主詞換成代名詞']),
    L(e('Tom plays basketball after school, doesn’t he?'), board=EX('Tom plays basketball after school, <b>doesn’t he</b>?', 'Tom 放學後打籃球，不是嗎？')),
    L(z('前面的 plays 是一般動詞的現在式，所以後面用 doesn’t；Tom 要換成代名詞 he。')),
    L(z('選擇問句是在問句後面加上 A or B，讓對方從兩個裡面選一個，所以不用 Yes 或 No 回答。'),
      cue={'type': 'pair', 'title': '選擇問句：A or B？', 'rows': [
          {'s': 'w:W:Which|a:AUX:do|s:S:you|v:V:like|m:MD:better|c:.:,|o:O:tea|x:X:or|o2:O:coffee|p:.:?', 'tl': '問句', 'c': 'secondary'},
          {'s': 'o:O:Tea|p:.:.', 'tl': '回答：直接選一個，不用 Yes／No', 'c': 'success'}]}),
    L(e('Which do you like better, tea or coffee?'), board=EX('Which do you like better, tea <b>or</b> coffee?', '你比較喜歡茶還是咖啡？')),
    L(z('祈使句是叫對方做事，省略主詞 You，直接用原形動詞開頭。'), cue=K(3, 'imp', 'base'), board=['N', '祈使句：原形動詞開頭；否定：Don’t + 原形']),
    L(e('Open the window, please.'), board=EX('<b>Open</b> the window, please.', '請打開窗戶。')),
    L(z('否定的祈使句，用 Don’t 加原形動詞。'), e('Don’t open the window.'), cue=K(3, 'nimp', 'imp'), board=EX('<b>Don’t open</b> the window.', '不要打開窗戶。')),
    L(z('祈使句後面接 and，意思是「這樣做，就會」；接 or，意思是「這樣做，否則」。會考很愛考這兩個連接詞。'), cue=K(3, 'and', 'base'),
      board=['N', '祈使句 + and「就會…」；祈使句 + or「否則…」'])],
    'quiz': Q('Don’t go away when you’re cooking, ___ the food might burn.', ['but', 'if', 'or', 'so'], 2, 'imp',
              [z('小問題，一一二年的會考題。'), e('Don’t go away when you’re cooking, blank, the food might burn.')],
              [z('前面是否定祈使句，叫你不要離開；後面是不照做的後果，食物可能會燒焦。祈使句加 or，表示「否則」。')])})

lesson.append({'title': '感嘆句：What 還是 How？', 'scene': K(5), 'lines': [
    L(z('感嘆句用來表達強烈的感覺，用 What 或 How 開頭。要選哪一個，看中心詞。'),
      board=['F', 'What + (a／an) + 形容詞 + 名詞 + 主詞 + 動詞！<br>How + 形容詞／副詞 + 主詞 + 動詞！']),
    L(z('先把句尾的主詞和動詞拿掉，看剩下的中心詞。a lovely day，中心詞 day 是名詞，所以用 What。'), cue=K(5, 'exc', 'base')),
    L(e('What a lovely day it is!'), board=EX('<b>What</b> a lovely <b>day</b> it is!', '今天天氣真好！（中心詞是名詞 → What）')),
    L(z('He runs very fast，中心詞 fast 是副詞，所以用 How。'), cue=K(4, 'exc', 'base')),
    L(e('How fast he runs!'), board=EX('<b>How fast</b> he runs!', '他跑得好快！（中心詞是副詞 → How）')),
    L(z('注意，感嘆句的主詞和動詞照原來的順序，不倒裝。如果寫成 How fast does he run，就變成問句了。'), cue=K(4, 'wh', 'exc'),
      board=['W', '感嘆句不倒裝：How fast he runs!（感嘆）≠ How fast does he run?（問句）']),
    L(z('還有一個陷阱：weather、advice、news、information 是不可數名詞，前面不能加 a。'), cue=K(6, 'exc', 'base'), board=['W', '<s>What a fine weather!</s> → What fine weather!']),
    L(e('What fine weather it is!'), board=EX('What fine weather it is!', '天氣真好！'))],
    'quiz': Q('___ useful advice the teacher gave us!', ['What a', 'How', 'What', 'How a'], 2, 'exc',
              [z('小問題：'), e('Blank, useful advice the teacher gave us!'), z('空格要填哪一個？')],
              [z('中心詞 advice 是名詞，用 What；advice 不可數，所以不加 a。')])})

lesson.append({'title': '看位置填詞性＋總整理', 'scene': {'type': 'pair', 'title': '同一個字根，位置不同，詞性就不同', 'rows': [
        {'s': 's:S:The music|v:V:sounds|c:SC:beautiful|p:.:.', 'tl': '連綴動詞後面 → 形容詞（主詞補語）', 'c': 'purple'},
        {'s': 's:S:The girl|v:V:sings|m:MD:beautifully|p:.:.', 'tl': '修飾一般動詞 → 副詞（修飾語）', 'c': 'pink'}]}, 'lines': [
    L(z('最後，把這一課用到會考的文法題上。很多題目都在考：空格要填形容詞還是副詞？答案就看空格在句子裡是什麼成分。'), board=['F', '先判斷成分，再決定詞性']),
    L(z('sounds 是連綴動詞，後面缺主詞補語，所以用形容詞 beautiful。'), e('The music sounds beautiful.'), board=EX('The music sounds <b>beautiful</b>.', '音樂聽起來很美。（形容詞）')),
    L(z('sings 是一般動詞，主詞和動詞都齊了，空格是在修飾動作，所以用副詞 beautifully。'), e('The girl sings beautifully.'), board=EX('The girl sings <b>beautifully</b>.', '女孩唱得很好聽。（副詞）')),
    L(z('名詞前面缺的是形容詞；修飾一般動詞、形容詞或整個句子的，用副詞。'), board=['N', '連綴動詞後、名詞前 → 形容詞；修飾一般動詞、形容詞、整句 → 副詞']),
    L(z('整理一下：找主幹先找動詞；五大句型看動詞後面接什麼；問句注意語序；感嘆句看中心詞；填空先判斷成分，再決定詞性。'),
      cue={'type': 'pats', 'hl': 'all', 'title': '總整理：五大句型 ＋ There is／are'}, board=['N', '總整理：找動詞 → 看句型 → 判斷成分 → 決定詞性'])],
    'quiz': Q('The girl sings ___, and her voice sounds ___.', ['beautiful; beautiful', 'beautifully; beautifully', 'beautifully; beautiful', 'beautiful; beautifully'], 2, 'pos',
              [z('小問題：'), e('The girl sings, blank, and her voice sounds, blank.'), z('兩個空格依序要填什麼？')],
              [z('sings 是一般動詞，用副詞 beautifully；sounds 是連綴動詞，用形容詞 beautiful。')])})

demos = [
 {'src': '108 年會考', 'q': 'There ___ more than twenty clubs in our school. Which one would you like to join?', 'ans': 'are', 'steps': [
   {'t': '看句型：句首是 <b>There</b>，空格是 be 動詞的位置 → There is／are 句型，表示「學校裡有…」。has、have 先刪掉：there be 不能和 have 一起用。', 'hl': ['There'],
    'say': [z('第一步，看句型。句首是 There，空格放 be 動詞，是 There is、There are 句型，表示學校裡有什麼。has 和 have 先刪掉，因為 there be 不能和 have 一起用。')]},
   {'t': '看最近的名詞：<b>clubs</b>（more than twenty clubs）是複數。', 'hl': ['clubs'], 'say': [z('第二步，看後面最近的名詞：clubs，二十多個社團，是複數。')]},
   {'t': '就近原則：複數 → <b>are</b>。', 'hl': [], 'say': [z('就近原則，名詞是複數，所以答案是 are。')]}]},
 {'src': '112 年會考', 'q': 'Don’t go away when you’re cooking, ___ the food might burn.', 'ans': 'or', 'steps': [
   {'t': '句首 <b>Don’t go</b> away：Don’t + 原形動詞，是否定祈使句（叫你不要離開）。', 'hl': ['Don’t go'], 'say': [z('第一步，句首是 Don’t 加原形動詞，這是否定祈使句，叫你煮東西時不要走開。')]},
   {'t': '後半句 the food might <b>burn</b>：食物可能會燒焦，是「不照做」的後果。', 'hl': ['burn'], 'say': [z('第二步，後半句說食物可能會燒焦，這是不照做的後果。')]},
   {'t': '祈使句 + <b>or</b>：「…，否則…」→ 答案 or。（祈使句 + and 是「就會…」，意思相反）', 'hl': [], 'say': [z('祈使句加 or，表示否則。所以答案是 or。如果是 and，意思會變成照做就會怎樣，在這裡不通。')]}]},
 {'src': '104 年會考', 'q': 'Getting up early on a cold morning is not easy, ___?', 'ans': 'is it', 'steps': [
   {'t': '附加問句：先找主要子句的動詞 → <b>is not</b>（be 動詞、否定）。', 'hl': ['is not'], 'say': [z('這是附加問句。先找主要子句的動詞：is not，是 be 動詞，而且是否定。')]},
   {'t': '前否定、後肯定 → 附加問句用 is。', 'hl': [], 'say': [z('前面否定，後面就要肯定，所以用 is。')]},
   {'t': '主詞 <b>Getting up early</b> 是「一件事」（動名詞片語），代名詞用 it → <b>is it</b>。', 'hl': ['Getting up early'], 'say': [z('主詞 Getting up early 是一件事，代名詞用 it，答案是 is it。')]}]},
 {'src': '110 年會考', 'q': 'If you’re interested in our business plan, ___ this number and ask for Ms. Lee. She’ll answer your questions.', 'ans': 'call', 'steps': [
   {'t': '先拆句子：<b>If</b> 帶出條件子句，逗號後面才是主要子句。', 'hl': ['If'], 'say': [z('第一步，先拆句子。If 帶出條件，逗號後面才是主要子句。')]},
   {'t': '主要子句沒有主詞，空格又和 <b>and ask</b> 對等 → 是祈使句，用原形動詞。', 'hl': ['and ask'], 'say': [z('第二步，主要子句沒有主詞，而且空格和 and ask 對等，所以是祈使句，要用原形動詞。')]},
   {'t': '原形 → <b>call</b>。and call 不對：前面已經有 If 子句，不能再用 and 連接。', 'hl': [], 'say': [z('答案是 call。and call 不對，因為前面是 If 子句，不能再用 and 接主要子句。')]}]}]
data = {'finish': [z('恭喜你，句子成分與句型全部學完了！接下來可以到「句子成分拆解」自己找主幹，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
json.dump(data, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
