"""產生 G2 名詞、冠詞、數詞的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
TI = lambda i, m='pl': {'type': 'tile', 'm': m, 'i': i}
AR = lambda i: {'type': 'art', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：名詞、冠詞、數詞是最「穩」的分數', 'scene': TI(1), 'lines': [
    L(z('嗨，歡迎來到第二課：名詞、冠詞、數詞。這一課的規則很明確，只要學會看空格前後的線索，就是最穩的分數。')),
    L(z('先聽一句：'), e('Each shift lasts twenty-four hours.'), board=EX('Each shift lasts twenty-four <b>hours</b>.', '每一班要值二十四小時。')),
    L(z('前面有數字 twenty-four，後面的 hour 就要加 s，變成複數。看到數字、many、a few 這些字，就要想到複數。'), board=['N', '看到數字、many、a few、all the → 名詞用複數']),
    L(z('這一課會學：名詞的複數規則、可數和不可數、所有格、冠詞 a、an、the，還有數詞。'), board=['N', '學習路線：複數 → 可數／不可數 → 數量詞 → 所有格 → 冠詞 → 數詞'])],
    'quiz': Q('I saw a big group of elephants eight ___ ago.', ['month', 'months', 'month’s'], 1, 'plural',
              [z('小問題：'), e('I saw a big group of elephants eight, blank, ago.'), z('空格要填哪一個？')],
              [z('前面有數字 eight，所以用複數 months。')])})

lesson.append({'title': '複數規則一：加 s、加 es', 'scene': TI(0), 'lines': [
    L(z('可數名詞兩個以上，要用複數。最常見的規則，是直接加 s。'), board=['F', '一般名詞 → 加 s：book → books、month → months']),
    L(z('字尾是 s、x、ch、sh 的，要加 es，因為這樣才好發音。'), cue=TI(7), board=['N', 's、x、ch、sh 結尾 → 加 es：bus → buses、box → boxes、watch → watches、dish → dishes']),
    L(e('There are three boxes on the desk.'), board=EX('There are three <b>boxes</b> on the desk.', '書桌上有三個盒子。')),
    L(z('字尾是 o 的比較特別：有生命的，像番茄、馬鈴薯、英雄，加 es；其他的，像照片、鋼琴、收音機，加 s。'), cue=TI(21),
      board=['N', 'o 結尾：tomatoes、potatoes、heroes 加 es；photos、pianos、radios 加 s']),
    L(e('We need some tomatoes and potatoes.'), board=EX('We need some <b>tomatoes</b> and <b>potatoes</b>.', '我們需要一些番茄和馬鈴薯。'))],
    'quiz': Q('box 的複數是哪一個？', ['boxs', 'boxes', 'boxies'], 1, 'plural',
              [z('小問題：box 的複數是哪一個？')], [z('box 的字尾是 x，要加 es，變成 boxes。')])})

lesson.append({'title': '複數規則二：y 和 f 的變化', 'scene': TI(10), 'lines': [
    L(z('字尾是 y 的，先看 y 前面那個字母。如果是子音，像 city，就去掉 y，加 ies。'), board=['N', '子音 + y → 去 y 加 ies：city → cities、family → families、story → stories']),
    L(z('如果 y 前面是母音，像 day、boy，直接加 s 就好。'), cue=TI(13), board=['N', '母音 + y → 直接加 s：day → days、boy → boys、toy → toys']),
    L(z('字尾是 f 或 fe 的，大多改成 v 再加 es，像 leaf 變 leaves，knife 變 knives。'), cue=TI(16), board=['N', 'f／fe → ves：leaf → leaves、knife → knives、wife → wives、life → lives']),
    L(z('例外是 roof，屋頂，直接加 s。'), cue=TI(20), board=['W', '例外：roof → <b>roofs</b>（不是 rooves）']),
    L(e('The autumn leaves are red and yellow.'), board=EX('The autumn <b>leaves</b> are red and yellow.', '秋天的葉子是紅色和黃色的。'))],
    'quiz': Q('family 的複數是哪一個？', ['familys', 'families', 'familyes'], 1, 'plural',
              [z('小問題：family 的複數是哪一個？')], [z('family 的 y 前面是子音 l，所以去掉 y 加 ies，變成 families。')])})

lesson.append({'title': '不規則變化與單複數同形', 'scene': TI(29), 'lines': [
    L(z('有些名詞的複數不照規則，要一個一個背起來。像 child，變成 children。'), board=['F', '不規則：man → men、woman → women、child → children、foot → feet、tooth → teeth、mouse → mice']),
    L(z('foot 變 feet，tooth 變 teeth，中間的 oo 變成 ee。'), cue=TI(30)),
    L(z('man 變 men，woman 變 women。合成的字也一樣，policeman 變 policemen。'), cue=TI(33)),
    L(z('還有一種是單複數同形，像 sheep、deer、fish，還有 Japanese、Chinese 這種國籍。'), cue=TI(34), board=['N', '單複數同形：sheep、deer、fish、Japanese、Chinese']),
    L(z('小心陷阱：German 不是 man 的變化，德國人的複數是 Germans。'), cue=TI(38), board=['W', '<s>Germen</s> → Germans']),
    L(e('The farmer has three children and ten sheep.'), board=EX('The farmer has three <b>children</b> and ten <b>sheep</b>.', '這位農夫有三個小孩和十隻羊。'))],
    'quiz': Q('The dentist checked all my ___.', ['tooth', 'tooths', 'teeth'], 2, 'plural',
              [z('小問題：'), e('The dentist checked all my, blank.'), z('空格要填哪一個？')], [z('all my 後面用複數；tooth 的複數是不規則變化 teeth。')])})

lesson.append({'title': '可數名詞與不可數名詞', 'scene': {'type': 'basket'}, 'lines': [
    L(z('名詞還分成可數和不可數。可數名詞可以一個一個數，前面可以加 a，也有複數；不可數名詞沒辦法一個一個數，不加 a，也不加 s。'),
      board=['F', '可數：a book、two books；不可數：water（不加 a、不加 s）']),
    L(z('像水、牛奶、麵包、米飯、茶，這些是物質，不可數。'), board=['N', '物質：water、milk、bread、rice、tea']),
    L(z('還有一些抽象的東西，中文好像可以數，英文卻是不可數：advice 建議、information 資訊、news 消息、homework 作業、knowledge 知識、furniture 家具。'),
      board=['W', 'advice、information、news、homework、housework、knowledge、furniture、money → 不可數']),
    L(z('不可數名詞當主詞的時候，動詞用單數。'), e('The news is exciting.'), board=EX('The news <b>is</b> exciting.', '這個消息令人興奮。（news 不可數 → is）'))],
    'quiz': Q('The housework in Mr. and Mrs. Wang’s family ___ between them and their kids. Everyone’s got their own job to do.', ['is shared', 'are shared', 'shares', 'share'], 0, 'count',
              [z('小問題，這是一一三年的會考題。'), e('The housework in Mr. and Mrs. Wang’s family, blank, between them and their kids. Everyone’s got their own job to do.')],
              [z('主詞 housework 是不可數名詞，動詞用單數；家事是被大家分擔，所以用被動語態 is shared。')])})

lesson.append({'title': '數量詞：many／much、a few／a little', 'scene': PN('qty'), 'lines': [
    L(z('表示數量的字，也要先分可數、不可數。many 和 a few 接可數的複數名詞；much 和 a little 接不可數名詞。'),
      board=['F', '可數複數：many、a few、few、a number of<br>不可數：much、a little、little']),
    L(z('有沒有 a，意思差很多：a few、a little 是「有一些」；few、little 沒有 a，意思是「很少，幾乎沒有」。'),
      board=['W', 'a few／a little：有一些；few／little：很少（帶否定意味）']),
    L(z('a lot of 和 some，可數、不可數都能用。'), cue=PN('qty2')),
    L(z('不可數名詞要數的時候，用量詞，例如 a piece of advice、a bottle of water。兩個以上，量詞加 s，名詞不變。'),
      board=['N', 'two <b>pieces</b> of bread（量詞變複數，bread 不加 s）']),
    L(e('Could you give me a piece of advice?'), board=EX('Could you give me <b>a piece of</b> advice?', '可以給我一個建議嗎？'))],
    'quiz': Q('Susan bought ___ bread in the supermarket, but she did not buy anything to drink.', ['many', 'some', 'any', 'one'], 1, 'quant',
              [z('小問題，一零五年的會考題。'), e('Susan bought, blank, bread in the supermarket, but she did not buy anything to drink.')],
              [z('bread 是不可數名詞，不能用 many 或 one；這是肯定句，表示一些，用 some。')])})

lesson.append({'title': '所有格：’s 和 of', 'scene': PN('poss'), 'lines': [
    L(z('所有格表示「誰的」。人和動物，通常在後面加一撇和 s。'), board=['F', '人、動物 → ’s；東西 → of']),
    L(e('Molly’s legs were shaking.'), board=EX('<b>Molly’s</b> legs were shaking.', 'Molly 的腿在發抖。')),
    L(z('如果是 s 結尾的複數名詞，只加一撇，例如 Teachers’ Day，教師節。不是 s 結尾的複數，像 children，還是加一撇 s：Children’s Day。'),
      board=['N', 'Teachers’ Day、the students’ desks ／ Children’s Day']),
    L(z('兩個人共有同一樣東西，只在最後一個人加；各自擁有，每個人都要加。'), board=['N', 'Lucy and Lily’s room（共用一間）／Lucy’s and Lily’s bikes（各自的）']),
    L(z('東西的所有格，通常用 of。'), e('The door of the room is open.'), board=EX('The door <b>of</b> the room is open.', '房間的門開著。'))],
    'quiz': Q('September 28 is ___ Day in Taiwan.', ['Teacher', 'Teacher’s', 'Teachers’'], 2, 'poss',
              [z('小問題：'), e('September 28 is, blank, Day in Taiwan.'), z('教師節的英文，空格要填哪一個？')],
              [z('教師節是所有老師的節日，teachers 是 s 結尾的複數，所有格只加一撇：Teachers’ Day。')])})

lesson.append({'title': '冠詞 a／an：聽第一個音', 'scene': AR(6), 'lines': [
    L(z('a 和 an 都是「一個」，差別在後面那個字的第一個音：母音開頭用 an，子音開頭用 a。注意，看的是音，不是字母。'), board=['F', 'a／an 看第一個「音」，不是看第一個字母']),
    L(z('hour 的 h 不發音，第一個音是母音，所以要說：'), e('an hour'), board=EX('<b>an</b> hour、<b>an</b> honest boy', 'h 不發音，第一個音是母音 → an')),
    L(z('反過來，university 雖然是 u 開頭，可是 u 讀成 [ju]，第一個音是子音，所以要說：'), e('a university'), cue=AR(10),
      board=EX('<b>a</b> university、<b>a</b> useful book', 'u 讀 [ju]，第一個音是子音 → a')),
    L(z('數字和字母也看讀音。8 讀 eight，是母音開頭；MRT 的 M 讀 em，也是母音開頭，所以都用 an。'), cue=AR(9), board=['N', 'an 8-year-old boy、an MRT station']),
    L(z('還有，a 或 an 看的是緊跟在後面的那個字。apple 前面用 an，可是加了 big，就變成 a big apple。'), cue=AR(18), board=['W', 'an apple → <b>a</b> big apple'])],
    'quiz': Q('My uncle is ___ engineer, and he works at ___ university in Taichung.', ['a; a', 'an; an', 'an; a', 'a; an'], 2, 'aan',
              [z('小問題：'), e('My uncle is, blank, engineer, and he works at, blank, university in Taichung.'), z('兩個空格依序要填什麼？')],
              [z('engineer 的第一個音是母音，用 an；university 的第一個音是子音，用 a。')])})

lesson.append({'title': 'the 的用法與不用冠詞', 'scene': PN('the'), 'lines': [
    L(z('the 是「特定的那一個」。前面提過的，或說話的雙方都知道是哪一個，就用 the。'), board=['F', 'the：特定的那一個']),
    L(e('I bought a book. The book is about cats.'), board=EX('I bought a book. <b>The</b> book is about cats.', '我買了一本書。那本書是關於貓的。')),
    L(z('世界上獨一無二的東西，像太陽、月亮、地球、天空，前面也用 the。'), e('The sun rises in the east.'), board=EX('<b>The</b> sun rises in <b>the</b> east.', '太陽從東方升起。')),
    L(z('序數詞和最高級前面用 the，例如 the first、the best。彈奏樂器也要用 the，例如 play the piano。'), board=['N', 'the first、the best、play the piano']),
    L(z('反過來，三餐、球類、學科前面不用冠詞：have breakfast、play basketball、study math。搭交通工具說 by bus，中間也不加冠詞。'),
      board=['W', '<s>play the basketball</s>、<s>by a bus</s> → play basketball、by bus']),
    L(e('After dinner, Tom often plays the piano.'), board=EX('After dinner, Tom often plays <b>the</b> piano.', '晚餐後，Tom 常常彈鋼琴。'))],
    'quiz': Q('After ___ dinner, Tom often plays ___ piano for half an hour.', ['the; /', '/; the', 'a; the', '/; /'], 1, 'the',
              [z('小問題：'), e('After, blank, dinner, Tom often plays, blank, piano for half an hour.'), z('兩個空格依序要填什麼？斜線表示不填。')],
              [z('三餐前面不用冠詞；樂器前面要用 the。')])})

lesson.append({'title': '基數與序數', 'scene': TI(4, 'ord'), 'lines': [
    L(z('數字分成基數和序數：基數說「多少個」，序數說「第幾個」。'), board=['F', '基數：one、two、three…；序數：first、second、third…']),
    L(z('第一、第二、第三要單獨記：first、second、third。'), cue=TI(0, 'ord')),
    L(z('其他大多直接加 th，像 fourth、sixth。可是有幾個要小心：five 變 fifth，twelve 變 twelfth，ve 要改成 f。'), cue=TI(4, 'ord'), board=['N', 'five → fifth、twelve → twelfth（ve → f）']),
    L(z('nine 去掉 e，變成 ninth；eight 字尾已經是 t，只加 h，變成 eighth。'), cue=TI(7, 'ord'), board=['W', '<s>nineth</s> → ninth、<s>eightth</s> → eighth']),
    L(z('ty 結尾的，改成 tie 再加 th：twenty 變 twentieth，ninety 變 ninetieth。'), cue=TI(10, 'ord')),
    L(z('日期、樓層、名次，都用序數。'), e('Our classroom is on the fifth floor.'), board=EX('Our classroom is on the <b>fifth</b> floor.', '我們的教室在五樓。'))],
    'quiz': Q('My birthday is on September ___.', ['nine', 'nineth', 'ninth'], 2, 'num',
              [z('小問題：'), e('My birthday is on September, blank.'), z('空格要填哪一個？')], [z('日期用序數；nine 去掉 e 加 th，是 ninth，沒有 nineth 這個字。')])})

lesson.append({'title': '數字的陷阱：hundred、a ten-minute walk', 'scene': PN('num'), 'lines': [
    L(z('會考常考的數字陷阱有三個。第一個：hundred、thousand 前面有具體數字時，不加 s，也不加 of，例如 two hundred students。'),
      board=['F', 'two hundred students（不加 s）／hundreds of students（好幾百）']),
    L(z('如果是「好幾百」，就用 hundreds of，加 s 也加 of。'), e('Hundreds of students visited the museum.'), board=EX('<b>Hundreds of</b> students visited the museum.', '好幾百個學生參觀了博物館。')),
    L(z('第二個：數字加名詞，中間用連字號連起來當形容詞的時候，名詞用單數。'), board=['N', 'a ten-minute walk、a 14-year-old boy（名詞不加 s）']),
    L(e('It’s a ten-minute walk from my home to school.'), board=EX('It’s a <b>ten-minute</b> walk from my home to school.', '從我家走到學校要十分鐘。')),
    L(z('第三個：a number of 是「許多」，後面接複數名詞，動詞用複數；the number of 是「…的數量」，主詞是 number，動詞用單數。'), cue=PN('number'),
      board=['W', 'A number of students <b>are</b>…／The number of students <b>is</b>…'])],
    'quiz': Q('It’s about ___ walk from my home to school.', ['ten minutes', 'a ten-minutes', 'a ten-minute'], 2, 'hyph',
              [z('小問題：'), e('It’s about, blank, walk from my home to school.'), z('空格要填哪一個？')],
              [z('數字加名詞用連字號連起來當形容詞，名詞用單數，前面加 a，所以是 a ten-minute walk。')])})

lesson.append({'title': '總整理', 'scene': PN('sum'), 'lines': [
    L(z('整理一下這一課。名詞先看可數還是不可數：可數的兩個以上要用複數，不規則的要背；不可數的不加 s、不加 a。'), board=['N', '名詞：可數 → 複數規則；不可數 → 不加 s、不加 a、用量詞']),
    L(z('冠詞：a 和 an 聽第一個音；特定的、唯一的、樂器用 the；三餐、球類、by bus 不用冠詞。'), board=['N', '冠詞：a／an 聽音；the 特定、唯一、樂器']),
    L(z('數詞：序數詞小心拼字；hundred 前面有數字不加 s；a ten-minute walk 名詞用單數。'), board=['N', '數詞：fifth、ninth、twelfth；two hundred；a ten-minute walk']),
    L(z('做題的時候，先看空格前後：前面有數字或 many，名詞用複數；空格後面是名詞，就想想缺不缺冠詞。'), board=['F', '先看空格前後的線索，再決定形式'])],
    'quiz': Q('___ other waiters in the restaurant have worked here longer than Clark; only Lois and Lana started working here before him.', ['All', 'Most', 'Some', 'Few'], 3, 'quant',
              [z('小問題，一零八年的會考題。'), e('Blank, other waiters in the restaurant have worked here longer than Clark; only Lois and Lana started working here before him.')],
              [z('後半句說，只有 Lois 和 Lana 比他早來，所以比 Clark 資深的服務生很少，用沒有 a 的 Few。')])})

demos = [
    {'src': '105 年會考', 'q': 'Susan bought ___ bread in the supermarket, but she did not buy anything to drink.', 'ans': 'some', 'steps': [
        {'t': '空格後面是 <b>bread</b>：麵包是不可數名詞 → many（接可數複數）、one（一個）先刪掉。', 'hl': ['bread'],
         'say': [z('第一步，空格後面是 bread，麵包是不可數名詞，所以 many 和 one 先刪掉。')]},
        {'t': '剩下 some 和 any：前半句 Susan <b>bought</b>… 是肯定句 → 肯定句用 some；any 多用在否定句和問句。', 'hl': ['bought'],
         'say': [z('第二步，剩下 some 和 any。前半句是肯定句，肯定句表示一些，用 some。')]},
        {'t': '後半句 she did not buy <b>anything</b> 是否定句才用 any 系列 → 答案 <b>some</b>。', 'hl': ['anything'],
         'say': [z('後半句是否定句，所以用 anything；前半句肯定，答案是 some。')]}]},
    {'src': '113 年會考', 'q': 'The housework in Mr. and Mrs. Wang’s family ___ between them and their kids. Everyone’s got their own job to do.', 'ans': 'is shared', 'steps': [
        {'t': '找主詞：<b>The housework</b>（in Mr. and Mrs. Wang’s family 是修飾語，先劃掉）。', 'hl': ['The housework'],
         'say': [z('第一步，找主詞。in Mr. and Mrs. Wang’s family 是修飾語，先劃掉，主詞是 the housework。')]},
        {'t': 'housework（家事）是不可數名詞 → 動詞用單數 → are shared、share 刪掉。', 'hl': [],
         'say': [z('第二步，housework 是不可數名詞，動詞要用單數，所以 are shared 和 share 刪掉。')]},
        {'t': '家事是「被」大家分擔 → 被動語態 <b>is shared</b>。（被動語態在 G7 詳細教）', 'hl': [],
         'say': [z('家事是被大家分擔的，要用被動語態，答案是 is shared。')]}]},
    {'src': '108 年會考', 'q': '___ other waiters in the restaurant have worked here longer than Clark; only Lois and Lana started working here before him.', 'ans': 'Few', 'steps': [
        {'t': '空格後面是 other <b>waiters</b>（可數複數），四個選項都能接，要看句意。', 'hl': ['waiters'],
         'say': [z('第一步，空格後面是 waiters，可數的複數名詞，四個選項都能接，所以要看句意。')]},
        {'t': '後半句：<b>only</b> Lois and Lana started working here before him → 只有兩個人比 Clark 早來。', 'hl': ['only'],
         'say': [z('第二步，看後半句：只有 Lois 和 Lana 比他早來上班。')]},
        {'t': '比他資深的服務生「很少」→ <b>Few</b>（沒有 a，表示很少、幾乎沒有）。', 'hl': [],
         'say': [z('所以比 Clark 資深的人很少，用沒有 a 的 Few。')]}]},
    {'src': '自編', 'q': 'It’s about ___ walk from my home to school.', 'ans': 'a ten-minute', 'steps': [
        {'t': '空格後面是單數名詞 <b>walk</b>（一段路程），前面需要冠詞 → a。', 'hl': ['walk'],
         'say': [z('第一步，空格後面是 walk，一段路程，是單數名詞，前面需要冠詞 a。')]},
        {'t': '「十分鐘的」修飾 walk → 數字和名詞用連字號連起來當形容詞：ten-minute。', 'hl': [],
         'say': [z('第二步，十分鐘的，用來修飾 walk，數字和名詞要用連字號連起來。')]},
        {'t': '當形容詞時名詞用單數（不是 minutes）→ <b>a ten-minute</b> walk。也可以說 ten minutes’ walk。', 'hl': [],
         'say': [z('當形容詞的時候，名詞用單數，所以是 a ten-minute walk。')]}]}]

data = {'finish': [z('恭喜你，名詞、冠詞、數詞全部學完了！可以到「複數與序數變身」自測，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
