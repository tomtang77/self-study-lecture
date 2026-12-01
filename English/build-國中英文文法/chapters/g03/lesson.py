"""產生 G3 代名詞的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
CA = lambda i: {'type': 'case', 'i': i}
PRN = lambda col=None: {'type': 'pron', 'col': col}
OTH = lambda k: {'type': 'other', 'k': k}
RF = lambda i: {'type': 'ref', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：代名詞替名詞上場', 'scene': PRN(), 'lines': [
    L(z('嗨，歡迎來到第三課：代名詞。代名詞就是替名詞上場的字，像 I、he、it、they。有了它，句子才不用一直重複同一個名詞。')),
    L(z('先聽一句：'), e('Tom lost his key yesterday.'), board=EX('Tom lost <b>his</b> key yesterday.', 'Tom 昨天弄丟了他的鑰匙。')),
    L(z('his 是 he 的所有格，因為後面緊跟著名詞 key。會考考代名詞，最常考的就是：這個位置該用哪一種形式。'),
      board=['N', '看位置：當主詞？當受詞？名詞前面？後面沒有名詞？是同一個人？']),
    L(z('這一課會學：人稱代名詞的五種形式、反身代名詞、it 和 one、不定代名詞，還有 other 家族。'),
      board=['N', '學習路線：五種形式 → 反身代名詞 → it／one → 不定代名詞 → other 家族'])],
    'quiz': Q('Tom lost ___ key yesterday.', ['he', 'him', 'his'], 2, 'poss',
              [z('小問題：'), e('Tom lost, blank, key yesterday.'), z('空格要填哪一個？')],
              [z('空格後面緊跟名詞 key，要用所有格 his。')])})

lesson.append({'title': '主格與受格', 'scene': PRN(0), 'lines': [
    L(z('先看這張表。每個人稱代名詞都有五種形式，我們一欄一欄來看。第一欄是主格，當主詞用，放在動詞前面。'),
      board=['F', '主格：I、you、he、she、it、we、they → 當主詞']),
    L(z('像這一句，Mary 和我是好朋友。Mary and I 是主詞，所以用主格 I。'), e('Mary and I are good friends.'), cue=CA(8),
      board=EX('Mary and <b>I</b> are good friends.', 'Mary 和我是好朋友。')),
    L(z('第二欄是受格，放在動詞或介系詞後面，當受詞。'), cue=PRN(1), board=['F', '受格：me、you、him、her、it、us、them → 動詞、介系詞後面']),
    L(z('最常錯的是這一句：between 是介系詞，後面要用受格 me，不能說 between you and I。'), e('This is between you and me.'), cue=CA(3),
      board=['W', '<s>between you and I</s> → between you and <b>me</b>']),
    L(e('Grandma gave us all a warm hug.'), cue=CA(4), board=EX('Grandma gave <b>us</b> all a warm hug.', '奶奶給了我們大家一個溫暖的擁抱。（gave 後面 → 受格）'))],
    'quiz': Q('Please tell ___ the answer.', ['she', 'her', 'hers'], 1, 'case',
              [z('小問題：'), e('Please tell, blank, the answer.'), z('空格要填哪一個？')],
              [z('動詞 tell 後面當受詞，用受格 her。')])})

lesson.append({'title': '所有格與所有格代名詞', 'scene': PRN(2), 'lines': [
    L(z('第三欄是所有格，意思是「誰的」，後面一定要接名詞。'), board=['F', '所有格：my、your、his、her、its、our、their ＋ 名詞']),
    L(z('空格後面緊跟名詞 family，所以 he 要變成 his。'), e('Uncle Jason says the hardest part for him is being away from his family.'), cue=CA(0),
      board=EX('… being away from <b>his</b> family.', '對他來說最難的是離開家人。')),
    L(z('小心 its 和 it’s：its 是「它的」，後面接名詞；it’s 是 it is 的縮寫。'), cue=CA(2), board=['W', '<b>Its</b> tail is long.（牠的尾巴）／<b>It’s</b> a dog.（＝ It is）']),
    L(z('第四欄是所有格代名詞，像 mine、yours、hers，後面不接名詞，因為它本身就等於「所有格加名詞」。'), cue=PRN(3),
      board=['F', '所有格代名詞 ＝ 所有格 ＋ 名詞：mine ＝ my bike']),
    L(e('My bike is broken. Can I borrow yours?'), cue=CA(11), board=EX('My bike is broken. Can I borrow <b>yours</b>?', '我的腳踏車壞了，可以借你的嗎？（yours ＝ your bike）')),
    L(z('所有格代名詞當主詞的時候，動詞的單複數，看它代替的名詞。mine 如果是 my parents，動詞就用 are。'),
      board=['N', '… but mine <b>are</b> less so.（mine ＝ my parents）── 114 年會考'])],
    'quiz': Q('I want to find another dentist because ___ pulled out a good tooth last time I went to him.', ['I', 'me', 'mine', 'myself'], 2, 'poss',
              [z('小問題，這是一一三年的會考題。'), e('I want to find another dentist because, blank, pulled out a good tooth last time I went to him.')],
              [z('拔錯牙的是我的牙醫。mine 等於 my dentist，可以當 because 後面的主詞。')])})

lesson.append({'title': '反身代名詞', 'scene': PRN(4), 'lines': [
    L(z('第五欄是反身代名詞，字尾是 self 或 selves。主詞和受詞是同一個人的時候，就要用它。'),
      board=['F', '單數 -self：myself、yourself、himself、herself、itself<br>複數 -selves：ourselves、yourselves、themselves']),
    L(e('The little boy can dress himself now.'), cue=CA(16), board=EX('The little boy can dress <b>himself</b> now.', '小男孩現在會自己穿衣服了。')),
    L(z('反身代名詞也可以放在句尾，強調「親自」。'), e('Jack carried the cake himself.'), board=EX('Jack carried the cake <b>himself</b>.', 'Jack 親自把蛋糕搬過來。')),
    L(z('還有一些固定說法要背：enjoy oneself 玩得開心、help oneself to 隨便吃、by oneself 獨自、take care of oneself 照顧自己。'), cue=CA(17),
      board=['N', 'enjoy oneself、help oneself to、by oneself、take care of oneself、teach oneself']),
    L(e('I like to watch TV at home by myself.'), cue=CA(19), board=EX('I like to watch TV at home <b>by myself</b>.', '我喜歡一個人在家看電視。'))],
    'quiz': Q('My wife enjoys going to the movies with her friends, but I like to watch TV at home by ___.', ['I', 'me', 'myself', 'mine'], 2, 'refl',
              [z('小問題，一零九年的會考題。'), e('My wife enjoys going to the movies with her friends, but I like to watch TV at home by, blank.')],
              [z('by oneself 是「獨自」，主詞是 I，所以用 by myself。')])})

lesson.append({'title': 'it、one、that 差在哪？', 'scene': RF(4), 'lines': [
    L(z('接下來看 it 和 one。it 指的是「同一個」，就是前面提過的那一個。'), e('I lost my umbrella yesterday. My brother found it in the park.'),
      board=['F', 'it：同一個；one：同類的一個']),
    L(z('one 指的是「同類的一個」，不是同一個。傘弄丟了，再買一把新的，新傘和舊傘是同一類，但不是同一把。'), e('I lost my umbrella yesterday, so I bought a new one.'), cue=RF(3),
      board=EX('I lost my umbrella yesterday, so I bought a new <b>one</b>.', 'one ＝ umbrella（同類，不是同一把）')),
    L(z('會考考過這一題：去機場的公車一小時才一班，我們剛剛錯過了一班，這裡用 one。'), cue=RF(2),
      board=['N', 'Buses to the airport only come once every hour, and we just missed <b>one</b>.── 111 年會考']),
    L(z('that 用在比較，代替前面的 the 加名詞，避免重複。'), e('The weather in Tainan is warmer than that in Taipei.'), cue=RF(5),
      board=EX('The weather in Tainan is warmer than <b>that</b> in Taipei.', '台南的天氣比台北的溫暖。（that ＝ the weather）'))],
    'quiz': Q('Buses to the airport only come once every hour, and we just missed ___. Why don’t we take a taxi?', ['another', 'it', 'one', 'them'], 2, 'oneit',
              [z('小問題，一一一年的會考題。'), e('Buses to the airport only come once every hour, and we just missed, blank. Why don’t we take a taxi?')],
              [z('錯過的是「一班」公車，同一類，但不是特定的哪一班，所以用 one。')])})

lesson.append({'title': 'it 的用法：指一件事、虛主詞', 'scene': RF(0), 'lines': [
    L(z('it 除了指東西，也可以指前面說過的一整件事。'), e('Chris loves walking with Anna on snowy days, but Anna hates it very much.'),
      board=EX('… but Anna hates <b>it</b> very much.', 'it ＝ 在下雪天和 Anna 散步這件事')),
    L(z('it 還可以當虛主詞。說時間、天氣、距離，都用 it 當主詞。'), e('It was a lovely morning.'), cue=PN('itUse'),
      board=EX('<b>It</b> was a lovely morning.', '那是一個美好的早晨。')),
    L(z('如果主詞是一個很長的 to 加原形動詞，就先用 it 放在前面，把真正的主詞放到後面。'), e('It is important for us to protect the environment.'),
      board=EX('<b>It</b> is important for us <b>to protect the environment</b>.', '保護環境對我們來說很重要。（It ＝ to protect the environment）')),
    L(z('花了多少時間，用 It takes，加人，加時間，再加 to 原形動詞。'), e('It took me two hours to finish the report.'), cue=RF(9),
      board=['F', 'It takes + 人 + 時間 + to V'])],
    'quiz': Q('Chris loves walking with Anna on snowy days, but Anna hates ___ very much.', ['them', 'so', 'one', 'it'], 3, 'it',
              [z('小問題，一一三年的會考題。'), e('Chris loves walking with Anna on snowy days, but Anna hates, blank, very much.')],
              [z('Anna 討厭的，是前面說的「下雪天一起散步」這件事，代替一件事用 it。')])})

lesson.append({'title': '不定代名詞 some 和 any', 'scene': PN('some'), 'lines': [
    L(z('不定代名詞指的是「不特定」的人或東西。先看 some 和 any：some 用在肯定句，any 用在否定句和疑問句。'), board=['F', 'some：肯定句；any：否定句、疑問句']),
    L(e('I don’t have any brothers.'), board=EX('I don’t have <b>any</b> brothers.', '我沒有兄弟。')),
    L(z('特別的是：請別人吃喝東西，或拜託別人的時候，雖然是問句，還是用 some。'), e('Would you like some tea?'),
      board=EX('Would you like <b>some</b> tea?', '要不要喝點茶？（請別人 → some）')),
    L(z('if 當「是否」的時候，後面的子句也常用 any。'), board=['N', 'See if you can find <b>any</b> in there.── 110 年會考'])],
    'quiz': Q('Nora: Can I check your drawer for some tools we can use?\nMatt: Sure. Take a look. See if you can find ___ in there.', ['any', 'it', 'others', 'those'], 0, 'some',
              [z('小問題，一一零年的會考題。Nora 問：'), e('Can I check your drawer for some tools we can use?'), z('Matt 回答：'), e('Sure. Take a look. See if you can find, blank, in there.')],
              [z('在 if 子句裡，用 any 表示「任何工具」，代替前面不特定的 tools。')])})

lesson.append({'title': '兩者還是三者以上？', 'scene': PN('two'), 'lines': [
    L(z('再來，看人數。如果只有兩個：都是 both，任何一個是 either，都不是 neither。'), board=['F', '兩者：both 都、either 任一、neither 都不']),
    L(e('Both of my parents are teachers.'), board=EX('<b>Both</b> of my parents are teachers.', '我爸媽都是老師。')),
    L(z('三個以上：都是 all，任何一個是 any，都不是 none。'), board=['F', '三者以上：all 都、any 任一、none 都不']),
    L(e('None of the answers is right.'), board=EX('<b>None</b> of the answers is right.', '這些答案沒有一個是對的。')),
    L(z('會考題常常把人數藏在後面那句話裡，要讀完整句，才知道是兩個還是三個以上。'),
      board=['W', 'I’m the youngest of the three children → 姊姊有兩個 → <b>Both</b>'])],
    'quiz': Q('___ of my sisters are older than I am. I’m the youngest of the three children in my family.', ['Both', 'Few', 'Most', 'Some'], 0, 'two',
              [z('小問題，一零九年的會考題。'), e('Blank, of my sisters are older than I am. I’m the youngest of the three children in my family.')],
              [z('家裡三個小孩，我最小，所以姊姊有兩個。兩個都比我大，用 Both。')])})

lesson.append({'title': 'each、every 與複合不定代名詞', 'scene': PN('each'), 'lines': [
    L(z('each 是「每一個」，可以單獨用，後面也可以接 of them；every 也是「每一個」，但是後面一定要接名詞。'),
      board=['F', 'each of them／each student；every student（不說 every of them）']),
    L(z('each 當主詞的時候，動詞用單數。'), e('Each of them has a dictionary.'), board=EX('Each of them <b>has</b> a dictionary.', '他們每個人都有一本字典。')),
    L(z('each other 是「互相」。'), e('The two friends often help each other.'), board=EX('The two friends often help <b>each other</b>.', '這兩個朋友常常互相幫忙。')),
    L(z('something、anything、everyone、nobody 這類複合不定代名詞，形容詞要放在後面；當主詞的時候，動詞用單數。'),
      e('There is something interesting in today’s newspaper.'), board=['W', '<s>interesting something</s> → something interesting；Nobody <b>knows</b>.'])],
    'quiz': Q('Each of the students ___ a dictionary.', ['have', 'has', 'having'], 1, 'each',
              [z('小問題：'), e('Each of the students, blank, a dictionary.'), z('空格要填哪一個？')],
              [z('each 當主詞，動詞用單數 has。')])})

lesson.append({'title': 'other 家族（一）：the other、another', 'scene': OTH(0), 'lines': [
    L(z('最後是會考最愛考的 other 家族。先看兩個的情況：一個用 one，另一個用 the other。'), e('I have two pens. One is red, and the other is blue.'),
      board=['F', '兩個：one … the other …']),
    L(z('如果是三個：第一個 one，第二個 another，最後剩下的那一個，還是 the other。'), cue=OTH(1), board=['N', '三個：one … another … the other …']),
    L(z('another 是「再一個、另一個」，用在沒有固定範圍的時候，後面接單數名詞。'), e('This cake is delicious. Can I have another piece?'), cue=OTH(2),
      board=EX('This cake is delicious. Can I have <b>another</b> piece?', '這蛋糕好好吃，我可以再吃一塊嗎？')),
    L(z('判斷的重點：剩下的是不是「最後一個」？是的話用 the other；不是，或數量沒有限定，就用 another。'),
      board=['W', '剩最後一個 → the other；不限定的再一個 → another'])],
    'quiz': Q('Mr. and Mrs. Wu have three daughters. Two are in high school, and ___ is in elementary school.', ['each', 'the other', 'the one', 'the next'], 1, 'other',
              [z('小問題，一一四年的會考題。'), e('Mr. and Mrs. Wu have three daughters. Two are in high school, and, blank, is in elementary school.')],
              [z('三個女兒，已經說了兩個，剩下的最後一個，用 the other。')])})

lesson.append({'title': 'other 家族（二）：others、the others', 'scene': OTH(3), 'lines': [
    L(z('如果是好幾個：沒有固定範圍，「另一些」用 others。'), e('Some students play basketball, while others read.'), board=['F', 'some … others：另一些（不是全部）']),
    L(z('如果有固定範圍，「剩下的全部」用 the others。'), e('Some of us went home, and the others stayed at school.'), cue=OTH(4), board=['F', 'some … the others：其餘的全部']),
    L(z('other 也可以當形容詞，後面接複數名詞，意思是「其他的」。'), e('I want to visit some other countries.'), cue=OTH(5),
      board=EX('I want to visit some <b>other</b> countries.', '我想去其他一些國家看看。')),
    L(z('記法很簡單：有 the，就是範圍裡「剩下的」；有 s，就是「好幾個」。'),
      board=['N', 'the other 剩下一個；the others 剩下全部；others 另一些；another 再一個'])],
    'quiz': Q('Some people like coffee, while ___ like tea.', ['the other', 'others', 'another'], 1, 'other',
              [z('小問題：'), e('Some people like coffee, while, blank, like tea.'), z('空格要填哪一個？')],
              [z('沒有固定範圍，「另一些人」用 others。')])})

lesson.append({'title': '總整理', 'scene': PN('sum'), 'lines': [
    L(z('整理一下這一課。代名詞先看位置：主詞用主格，動詞、介系詞後面用受格，名詞前面用所有格，後面沒有名詞用所有格代名詞，同一個人用反身代名詞。'),
      board=['N', '看位置：主格、受格、所有格、所有格代名詞、反身代名詞']),
    L(z('it 指同一個或一件事，one 指同類的一個；花時間用 It takes 加人、加時間、再加 to 原形動詞。'), board=['N', 'it 同一個；one 同類；It takes … to V']),
    L(z('不定代名詞先看人數：兩者用 both、either、neither，三者以上用 all、any、none。'), board=['N', '兩者 both／either／neither；三者以上 all／any／none']),
    L(z('other 家族先看有沒有固定範圍，再看剩下幾個。'), board=['F', '先看範圍，再看剩下幾個'])],
    'quiz': Q('I guess the rainwater has come in from the kitchen. See? ___ of the windows are closed except the one in the kitchen.', ['All', 'Both', 'Most', 'Some'], 0, 'two',
              [z('小問題，一一四年的會考題。'), e('I guess the rainwater has come in from the kitchen. See? Blank, of the windows are closed except the one in the kitchen.')],
              [z('除了廚房那一扇，其他窗戶全部都關著。三個以上的「全部」用 All。')])})

demos = [
    {'src': '113 年會考', 'q': 'I want to find another dentist because ___ pulled out a good tooth last time I went to him.', 'ans': 'mine', 'steps': [
        {'t': '空格在 because 後面、動詞 <b>pulled</b> 前面 → 當主詞 → 受格 me、反身代名詞 myself 不能當主詞，刪掉。', 'hl': ['pulled'],
         'say': [z('第一步，空格在動詞 pulled 前面，當主詞。me 是受格，myself 不能單獨當主詞，先刪掉。')]},
        {'t': '拔掉一顆好牙的是誰？前面說想換一個 <b>dentist</b> → 是「我的牙醫」拔的，不是「我」。', 'hl': ['dentist'],
         'say': [z('第二步，是誰拔掉了好牙？前面說想換牙醫，所以是我的牙醫拔的，不是我自己。')]},
        {'t': '「我的牙醫」＝ my dentist ＝ <b>mine</b>（所有格代名詞可以當主詞）。', 'hl': [],
         'say': [z('我的牙醫，就是 my dentist，用所有格代名詞 mine。')]}]},
    {'src': '114 年會考', 'q': 'Jane’s parents are always happy to see their grandchildren, but mine ___ less so when I visit them with my kids.', 'ans': 'are', 'steps': [
        {'t': '主詞是 <b>mine</b>。它代替什麼？前面說 Jane’s <b>parents</b> → mine ＝ my parents。', 'hl': ['mine', 'parents'],
         'say': [z('第一步，主詞是 mine。前面說的是 Jane 的爸媽，所以 mine 等於 my parents。')]},
        {'t': 'less so ＝ less happy（沒那麼高興）→ 要用 be 動詞 → do、does 刪掉。', 'hl': ['happy'],
         'say': [z('第二步，less so 是沒那麼高興，要用 be 動詞，do 和 does 刪掉。')]},
        {'t': 'my parents 是複數 → <b>are</b>。', 'hl': [],
         'say': [z('my parents 是複數，所以用 are。')]}]},
    {'src': '109 年會考', 'q': 'Ms. Johnson has been taking phone calls since she entered the office this morning. Just when she thought she could finally leave work, ___ call came in.', 'ans': 'another', 'steps': [
        {'t': '從早上進辦公室就一直在接電話（<b>since</b> … this morning）→ 已經接了很多通。', 'hl': ['since'],
         'say': [z('第一步，她從早上進辦公室，就一直在接電話，已經接了很多通。')]},
        {'t': '不是「兩通中的另一通」，也沒有固定的數量 → the other 刪掉；each、the next 語意不合。', 'hl': [],
         'say': [z('第二步，這不是兩通裡的另一通，數量也沒有限定，所以 the other 刪掉。')]},
        {'t': '又來了「另一通」→ <b>another</b> + 單數名詞 call。', 'hl': ['call'],
         'say': [z('又來了另一通電話，用 another，後面接單數名詞 call。')]}]},
    {'src': '106 年會考', 'q': 'Jenny’s bag is very heavy because ___ filled with toy cars.', 'ans': 'it is', 'steps': [
        {'t': '空格後面是 <b>filled</b> with（裝滿）→ 是「什麼東西」裝滿了玩具車？→ Jenny 的包包。', 'hl': ['filled'],
         'say': [z('第一步，空格後面是 filled with，裝滿了。什麼東西裝滿玩具車？是 Jenny 的包包。')]},
        {'t': '包包（<b>bag</b>）是單數 → 用 it 代替；they are 刪掉。', 'hl': ['bag'],
         'say': [z('第二步，包包是單數，要用 it 代替，they are 刪掉。')]},
        {'t': 'there is／are 是「有」，後面不能接 filled → 答案 <b>it is</b>。', 'hl': [],
         'say': [z('there is 和 there are 是「有」，後面不能接 filled，所以答案是 it is。')]}]}]

data = {'finish': [z('恭喜你，代名詞全部學完了！可以到「代名詞變身」自測，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
