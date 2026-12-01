"""產生 G4 形容詞與副詞的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
FM = lambda i, m=1: {'type': 'form', 'i': i, 'm': m}
AP = lambda i: {'type': 'ap', 'i': i}
FQ = lambda k: {'type': 'freq', 'k': k}
CM = lambda a, b, adj='tall': {'type': 'cmp', 'a': a, 'b': b, 'adj': adj, 'sup': False}
SUP = lambda adj='tall': {'type': 'cmp', 'a': 0, 'b': 1, 'adj': adj, 'sup': True}
PN = lambda p: {'type': 'panel', 'p': p}
TOM, AMY, KEN, LISA = 0, 1, 2, 3

lesson = []
lesson.append({'title': '開場：什麼樣？怎麼樣？', 'scene': AP(0), 'lines': [
    L(z('嗨，歡迎來到第四課：形容詞與副詞。先記一句話：形容詞說明「什麼樣的人、事、物」，副詞說明「動作怎麼做」。')),
    L(z('聽這一句：'), e('The girl sang happily at the party.'), board=EX('The girl sang <b>happily</b> at the party.', '女孩在派對上開心地唱歌。')),
    L(z('happily 在說「怎麼唱」，修飾動詞 sang，所以用副詞。畫面上的箭頭，就是從空格指向它修飾的字。'),
      board=['N', '先問：它在修飾誰？名詞、主詞 → 形容詞；動詞 → 副詞']),
    L(z('這一課會學：形容詞和副詞的位置、頻率副詞、比較級和最高級的變化，還有會考最愛考的比較句型。'),
      board=['N', '學習路線：位置 → -ed／-ing → 頻率副詞 → 比較級變化 → 比較句型'])],
    'quiz': Q('The girl sang ___ at the party.', ['happy', 'happily', 'happiness'], 1, 'pos',
              [z('小問題：'), e('The girl sang, blank, at the party.'), z('空格要填哪一個？')],
              [z('空格修飾動詞 sang，說明怎麼唱，要用副詞 happily。')])})

lesson.append({'title': '形容詞的位置', 'scene': PN('pos'), 'lines': [
    L(z('形容詞最常放在兩個地方。第一個，放在名詞前面，修飾名詞。'), e('Kenting has beautiful beaches.'), cue=AP(10),
      board=EX('Kenting has <b>beautiful</b> beaches.', '墾丁有美麗的海灘。（名詞前面）')),
    L(z('第二個，放在連綴動詞後面，說明主詞。連綴動詞就是 be、look、feel、taste、sound、stay、get 這些字。'), cue=PN('link'),
      board=['F', '連綴動詞：be、look、feel、taste、sound、stay、get、become ＋ 形容詞']),
    L(z('她看起來很開心。looked 後面用形容詞 happy，不是 happily。'), e('She looked very happy at the party.'), cue=AP(1),
      board=['W', 'She looked very <s>happily</s> → <b>happy</b>.']),
    L(z('湯嚐起來很好喝，taste 後面也是形容詞。'), e('The soup tastes good.'), cue=AP(6), board=EX('The soup tastes <b>good</b>.', '這湯很好喝。（不說 tastes well）')),
    L(z('還有一個特別的位置：something、anything 這種字，形容詞要放在後面，像 something interesting。'),
      board=['N', 'something <b>interesting</b>（不說 interesting something）'])],
    'quiz': Q('The soup tastes ___.', ['good', 'well', 'nicely'], 0, 'pos',
              [z('小問題：'), e('The soup tastes, blank.'), z('空格要填哪一個？')],
              [z('taste 是連綴動詞，後面用形容詞 good。')])})

lesson.append({'title': '副詞的位置', 'scene': AP(3), 'lines': [
    L(z('副詞可以修飾動詞。小船怎麼移動？緩緩地，所以用副詞 gently。'), e('The boat moved gently in the calm water.'),
      board=EX('The boat moved <b>gently</b> in the calm water.', '小船在平靜的水面上緩緩前進。')),
    L(z('很多副詞是形容詞加 ly：careful 變 carefully，happy 把 y 改 i 變 happily，gentle 去 e 變 gently。'),
      board=['F', 'careful → carefully；happy → happily；gentle → gently']),
    L(z('修飾動詞時，副詞多半放在動詞後面；有受詞的話，就放在受詞後面。'), e('He plays the piano very well.'), cue=AP(7),
      board=EX('He plays the piano very <b>well</b>.', '他鋼琴彈得很好。（good 是形容詞，well 是副詞）')),
    L(z('副詞也能放在句首，用逗號隔開，修飾整個句子。'), e('Luckily, Jack knew many jokes.'), cue=AP(5),
      board=EX('<b>Luckily</b>, Jack knew many jokes.', '幸好，Jack 知道很多笑話。')),
    L(z('會考很愛考 so 加副詞加 that：她走路輕到你聽不到她。walks 是動詞，所以用副詞 lightly。'), cue=AP(4),
      board=['N', 'Sabine walks so <b>lightly</b> that … ── 106 年會考'])],
    'quiz': Q('Sabine walks so ___ in the apartment that sometimes you don’t even know she’s just passed by. You wonder if her feet ever touch the floor.',
              ['freely', 'lightly', 'shyly', 'slowly'], 1, 'pos',
              [z('小問題，這是一零六年的會考題。'), e('Sabine walks so, blank, in the apartment that sometimes you don’t even know she’s just passed by. You wonder if her feet ever touch the floor.')],
              [z('修飾動詞 walks 要用副詞。四個都是副詞，再看意思：你不知道她經過，好像腳沒碰到地，所以是走得很輕，lightly。')])})

lesson.append({'title': '-ed 和 -ing、hard 和 hardly', 'scene': PN('edIng'), 'lines': [
    L(z('有些形容詞是從動詞變來的，有 -ed 和 -ing 兩種。-ed 是人「感到」怎麼樣，-ing 是事物「令人」怎麼樣。'),
      board=['F', '人 → -ed（感到）；事物 → -ing（令人）']),
    L(z('電影令人覺得有趣，用 interesting。'), e('The movie is so interesting.'), cue=AP(11),
      board=EX('The movie is so <b>interesting</b>.', '這部電影好有趣。（事物 → -ing）')),
    L(z('學生「感到」有興趣，用 interested，後面常接 in。'), e('The students are interested in the movie.'), cue=AP(12),
      board=EX('The students are <b>interested</b> in the movie.', '學生們對這部電影很感興趣。（人 → -ed）')),
    L(z('再一組：Ben 覺得很累，用 tired；一趟讓人累的旅行，是 a tiring trip。'), e('Ben felt tired after the long trip.'), cue=AP(15),
      board=EX('Ben felt <b>tired</b> after the long trip.', '長途旅行之後，Ben 覺得好累。')),
    L(z('最後小心 hard 和 hardly。hard 本身就能當副詞，意思是努力地；hardly 意思完全不同，是「幾乎不」。'), cue=PN('hard'),
      board=['W', 'He works <b>hard</b>.（努力地）／I can <b>hardly</b> hear you.（幾乎聽不到）'])],
    'quiz': Q('The film is so ___ that all the students are ___ in it.', ['interested; interesting', 'interesting; interested', 'interesting; interesting', 'interested; interested'], 1, 'edIng',
              [z('小問題：'), e('The film is so, blank, that all the students are, blank, in it.'), z('兩個空格依序要填什麼？')],
              [z('電影令人感興趣，用 interesting；學生感到興趣，用 interested。')])})

lesson.append({'title': '頻率副詞', 'scene': FQ(0), 'lines': [
    L(z('頻率副詞說的是「多常做」。從百分之百到零：always、usually、often、sometimes、seldom、never。'),
      board=['F', 'always 100% → usually → often → sometimes → seldom → never 0%']),
    L(z('它的位置很固定：放在一般動詞前面。'), e('I always take a walk after lunch.'),
      board=EX('I <b>always</b> take a walk after lunch.', '我午餐後總是會去散步。（一般動詞前面）')),
    L(z('遇到 be 動詞或助動詞，就放在它們後面。'), e('He is sometimes late for school.'), cue=FQ(3),
      board=EX('He is <b>sometimes</b> late for school.', '他有時候上學會遲到。（be 動詞後面）')),
    L(z('never 和 seldom 本身就有否定意思，句子不用再加 not。'), cue=FQ(5), board=['W', 'He <s>doesn’t never</s> → He <b>never</b> eats breakfast.']),
    L(z('想問「多常」，用 How often。回答可以說 once a week、twice a week，一週一次、一週兩次。'),
      board=['N', '—How <b>often</b> do you go swimming? —Twice a week.'])],
    'quiz': Q('Ben is never late for school. He ___ gets up early.', ['always', 'seldom', 'never'], 0, 'freq',
              [z('小問題：'), e('Ben is never late for school. He, blank, gets up early.'), z('空格要填哪一個？')],
              [z('從不遲到，表示他總是早起，用 always，放在一般動詞 gets 前面。')])})

lesson.append({'title': '比較級和最高級的變化：規則', 'scene': FM(0), 'lines': [
    L(z('接下來是比較級和最高級。兩個比用比較級，三個以上比用最高級。大部分的字，直接加 er 和 est。'), e('tall, taller, tallest'),
      board=['F', '一般：tall → taller → tallest']),
    L(z('字尾是 e，只加 r 和 st。'), e('nice, nicer, nicest'), cue=FM(4), board=['F', 'e 結尾：nice → nicer → nicest']),
    L(z('短母音加一個子音結尾，要重複最後的子音。big 的 g 要多一個，變 bigger。'), e('big, bigger, biggest'), cue=FM(7),
      board=['F', '重複字尾：big → bigger；hot → hotter；thin → thinner']),
    L(z('子音加 y 結尾，把 y 改成 i，再加 er 或 est。'), e('easy, easier, easiest'), cue=FM(11), board=['F', 'y 改 i：easy → easier；happy → happier']),
    L(z('兩個音節以上的長字，還有 ly 結尾的副詞，前面加 more 和 most，字本身不變。'), e('beautiful, more beautiful, most beautiful'), cue=FM(16),
      board=['F', '長字、-ly：more beautiful、more carefully（early → earlier 例外）']),
    L(e('carefully, more carefully, most carefully'), cue=FM(19, 2))],
    'quiz': Q('big 的比較級是哪一個？', ['biger', 'bigger', 'more big'], 1, 'form',
              [z('小問題：big 的比較級是哪一個？')],
              [z('big 是短母音加一個子音結尾，要重複 g，再加 er，變成 bigger。')])})

lesson.append({'title': '不規則變化', 'scene': FM(21), 'lines': [
    L(z('有幾個常用字是不規則變化，一定要整組背起來。第一組，good 和 well。'), e('good, better, best'),
      board=['F', 'good／well → better → best']),
    L(z('第二組，bad。會考考過好幾次。'), e('bad, worse, worst'), cue=FM(23, 2), board=['F', 'bad → worse → worst']),
    L(z('第三組，many 和 much 都變成 more、most。'), e('many, more, most'), cue=FM(24), board=['F', 'many／much → more → most']),
    L(z('第四組，little 變成 less、least。'), e('little, less, least'), cue=FM(26), board=['F', 'little → less → least']),
    L(z('far 表示距離，變成 farther、farthest。'), e('far, farther, farthest'), cue=FM(27), board=['F', 'far → farther → farthest']),
    L(z('小心：不能說 more good 或 badder，這是最常見的錯誤。'), board=['W', '<s>more good</s> → better；<s>badder</s> → worse'])],
    'quiz': Q('Business at Jane’s shop has not been good these days. And the new supermarket across the street only makes things ___.',
              ['easier', 'worse', 'more boring', 'more convenient'], 1, 'irr',
              [z('小問題，一一二年的會考題。'), e('Business at Jane’s shop has not been good these days. And the new supermarket across the street only makes things, blank.')],
              [z('生意本來就不好，對面的新超市只會讓情況更糟。bad 的比較級是不規則的 worse。')])})

lesson.append({'title': '比較級 + than', 'scene': CM(KEN, TOM), 'lines': [
    L(z('現在來比一比。Ken 一百七十五公分，Tom 一百六十五公分。兩個人比，用比較級加 than。'), e('Ken is taller than Tom.'),
      board=EX('Ken is <b>taller than</b> Tom.', 'Ken 比 Tom 高。')),
    L(z('Ken 和 Amy 差了二十五公分，差很多，就在比較級前面加 much。'), e('Ken is much taller than Amy.'), cue=CM(KEN, AMY),
      board=EX('Ken is <b>much taller</b> than Amy.', 'Ken 比 Amy 高得多。')),
    L(z('也可以換個角度，用 short 來比：Amy 比 Tom 矮。'), e('Amy is shorter than Tom.'), cue=CM(AMY, TOM, 'short'),
      board=EX('Amy is <b>shorter</b> than Tom.', 'Amy 比 Tom 矮。')),
    L(z('會考常把比較級藏在 be 動詞後面。像火災之後，大家煮飯都更小心了：was 後面要用形容詞，又是跟以前比，所以用 more careful。'),
      board=['N', 'everyone was <b>more careful</b>（be 後面 → 形容詞；和以前比 → 比較級）'])],
    'quiz': Q('After the fire, everyone in the apartment was ___ when they cooked. They did not want any people to be hurt again.',
              ['more carefully', 'more careful', 'the most careful'], 1, 'pos',
              [z('小問題，一一零年會考補考的題目。'), e('After the fire, everyone in the apartment was, blank, when they cooked. They did not want any people to be hurt again.')],
              [z('be 動詞 was 後面要接形容詞，不能用副詞 carefully；又是和火災前相比更小心，所以用比較級 more careful。')])})

lesson.append({'title': 'as … as 和 not as … as', 'scene': CM(AMY, LISA), 'lines': [
    L(z('Amy 和 Lisa 都是一百五十公分，一樣高，就用 as 加原級加 as。'), e('Amy is as tall as Lisa.'),
      board=EX('Amy is <b>as tall as</b> Lisa.', 'Amy 和 Lisa 一樣高。')),
    L(z('注意，兩個 as 中間一定用原級，不能用比較級。'), board=['W', 'as <s>taller</s> as → as <b>tall</b> as']),
    L(z('前面加 not，意思變成「沒有那麼」。Tom 沒有 Ken 那麼高。'), e('Tom is not as tall as Ken.'), cue=CM(TOM, KEN),
      board=EX('Tom is <b>not as tall as</b> Ken.', 'Tom 沒有 Ken 那麼高。')),
    L(z('會考考過：刀子切不太動，它沒有以前那麼鋒利了。'), e('It’s not as sharp as before.'),
      board=EX('The knife doesn’t cut very well. It’s <b>not as sharp as</b> before.', '刀子切不太動，沒有以前那麼利了。── 113 年會考'))],
    'quiz': Q('This bag is as ___ as that one.', ['heavy', 'heavier', 'heaviest'], 0, 'asas',
              [z('小問題：'), e('This bag is as, blank, as that one.'), z('空格要填哪一個？')],
              [z('as 和 as 中間用原級 heavy。')])})

lesson.append({'title': '最高級', 'scene': SUP(), 'lines': [
    L(z('三個人以上比，用最高級，前面要加 the。四個人裡面，Ken 最高。'), e('Ken is the tallest of the four.'),
      board=EX('Ken is <b>the tallest</b> of the four.', 'Ken 是四個人裡面最高的。')),
    L(z('後面常接 of 加一群人，或 in 加一個範圍，像 in the class、in the world。'), cue=SUP('short'),
      board=['F', 'the + 最高級 + of 一群人／in 一個範圍']),
    L(z('one of the 加最高級，後面一定是複數名詞，意思是「最什麼的之一」。'), e('Taipei 101 is one of the tallest buildings in the world.'),
      board=EX('Taipei 101 is one of <b>the tallest buildings</b> in the world.', '台北一零一是世界上最高的建築之一。')),
    L(z('the least 是「最不」，後面接原級。會考考過：對 Mike 來說，價格是最不重要的。'),
      board=['N', 'the price is <b>the least</b> important thing ── 109 年會考'])],
    'quiz': Q('Bob is ___ of the boys in the family. He never does any housework. His brothers at least take out the garbage sometimes.',
              ['lazier', 'the lazier', 'the laziest'], 2, 'most',
              [z('小問題，一一一年的會考題。'), e('Bob is, blank, of the boys in the family. He never does any housework. His brothers at least take out the garbage sometimes.')],
              [z('of the boys 是跟家裡所有男孩比，三個以上，用 the 加最高級。lazy 把 y 改 i 加 est，變 the laziest。')])})

lesson.append({'title': '修飾比較級與特別句型', 'scene': PN('much'), 'lines': [
    L(z('想說「高得多」「甚至更」，在比較級前面加 much、even 或 a little。'), board=['F', 'much／even／a little ＋ 比較級']),
    L(z('但是 very 不能修飾比較級。看到前面有 much 或 even，後面一定是比較級。'), board=['W', '<s>very taller</s> → <b>much</b> taller']),
    L(z('會考考過：有了新公車路線，Fanny 上學方便多了。'), e('With the new bus line, it is much more convenient for Fanny to go to school.'),
      board=EX('… it is <b>much more convenient</b> for Fanny to go to school.', '有了新公車路線，Fanny 上學方便多了。── 107 年會考')),
    L(z('再來三個特別句型。比較級 and 比較級，是「越來越」。'), e('It is getting hotter and hotter.'), cue=PN('special'),
      board=EX('It is getting <b>hotter and hotter</b>.', '天氣越來越熱。')),
    L(z('the 比較級，the 比較級，是「越什麼，就越什麼」。'), e('The more you practice, the better you play.'),
      board=EX('<b>The more</b> you practice, <b>the better</b> you play.', '你練得越多，就彈得越好。')),
    L(z('比較級加 than any other 加單數名詞，意思等於最高級。'), e('Ken is taller than any other boy in his class.'),
      board=EX('Ken is taller than <b>any other boy</b> in his class.', 'Ken 比班上其他男生都高。'))],
    'quiz': Q('This year our city is ___ than it was ten years ago.', ['very cleaner', 'more cleaner', 'much cleaner'], 2, 'much',
              [z('小問題：'), e('This year our city is, blank, than it was ten years ago.'), z('空格要填哪一個？')],
              [z('有 than 用比較級；修飾比較級要用 much，very 不行；cleaner 已經是比較級，不能再加 more。')])})

lesson.append({'title': 'too、enough 與總整理', 'scene': PN('enough'), 'lines': [
    L(z('最後兩個常考句型。too 加形容詞加 to 原形動詞，是「太什麼而不能」。'), e('She is still too weak to go mountain climbing.'),
      board=EX('She is still <b>too weak to</b> go mountain climbing.', '她身體還太虛弱，不能去爬山。── 108 年會考')),
    L(z('enough 的位置要注意：修飾形容詞時放在後面，像 old enough；修飾名詞時放在前面，像 enough snacks。'),
      board=['F', '形容詞 + enough：old enough；enough + 名詞：enough snacks']),
    L(z('整理一下這一課。修飾名詞、放在連綴動詞後面，用形容詞；修飾動詞，用副詞。人感到用 -ed，事物令人用 -ing。'), cue=PN('sum'),
      board=['N', '形容詞：名詞前、連綴動詞後；副詞：修飾動詞']),
    L(z('比較題先找線索：than 用比較級，as as 中間用原級，the 加 of 或 in 用最高級，much 和 even 後面是比較級。'),
      board=['F', 'than → 比較級；as … as → 原級；the … of／in → 最高級'])],
    'quiz': Q('We don’t have ___ snacks for the party tomorrow. Could you get some more at the bakery after work?', ['total', 'enough', 'few', 'most'], 1, 'enough',
              [z('小問題，一一二年會考大陸考場的題目。'), e('We don’t have, blank, snacks for the party tomorrow. Could you get some more at the bakery after work?')],
              [z('後面請對方再多買一些，表示零食不夠。enough 修飾名詞時放在前面：enough snacks。')])})

demos = [
    {'src': '111 年會考', 'q': 'Bob is ___ of the boys in the family. He never does any housework. His brothers at least take out the garbage sometimes.', 'ans': 'the laziest', 'steps': [
        {'t': '線索 <b>of</b> the boys in the family → 和家裡「所有」男孩比，至少三個 → 最高級。', 'hl': ['of'],
         'say': [z('第一步，找線索。of the boys in the family，是和家裡所有男孩比，三個以上，要用最高級。')]},
        {'t': '最高級前面要加 <b>the</b> → lazier、the lazy、the lazier 都刪掉。', 'hl': [],
         'say': [z('第二步，最高級前面要加 the，所以 lazier、the lazy、the lazier 都刪掉。')]},
        {'t': 'lazy 是子音＋y → y 改 i 加 est → <b>the laziest</b>。後句說他從不做家事，語意也合。', 'hl': ['never'],
         'say': [z('lazy 把 y 改 i 加 est，答案是 the laziest。後面說他從來不做家事，意思也對得上。')]}]},
    {'src': '109 年會考', 'q': 'For Mike, the price is ___ important thing when he shops for jeans. He cares even more about the shape and the size of the pockets.', 'ans': 'the least', 'steps': [
        {'t': '後句：他「更在乎」形狀和口袋大小（cares <b>even</b> more）→ 價格對他「沒那麼重要」。', 'hl': ['even'],
         'say': [z('第一步，看後面那句。他更在乎牛仔褲的形狀和口袋大小，所以價格對他來說沒那麼重要。')]},
        {'t': 'the more、the most 是「更、最重要」，意思相反 → 刪掉。', 'hl': [],
         'say': [z('第二步，the more 和 the most 是「更重要、最重要」，意思相反，刪掉。')]},
        {'t': '空格後面是原級 important → 「最不重要」用 <b>the least</b> + 原級。', 'hl': ['important'],
         'say': [z('important 是原級，最不重要，用 the least 加原級，答案是 the least。')]}]},
    {'src': '107 年會考', 'q': 'With the new bus line, it is much more ___ for Fanny to go to school. It saves her a lot of time now.', 'ans': 'convenient', 'steps': [
        {'t': '<b>much</b> more ___ → much 修飾比較級，空格是多音節形容詞（more + 原級）。', 'hl': ['much'],
         'say': [z('第一步，much more 加空格，much 在修飾比較級，空格放一個長的形容詞。')]},
        {'t': '線索：新公車路線讓她「省下很多時間」（<b>saves</b> her a lot of time）。', 'hl': ['saves'],
         'say': [z('第二步，找意思的線索。後面說新路線替她省下很多時間。')]},
        {'t': '省時間 → 上學「方便多了」→ <b>convenient</b>。', 'hl': [],
         'say': [z('省時間，就是上學方便多了，答案是 convenient。')]}]},
    {'src': '108 年會考', 'q': 'Diane had a bad cold last week. She is still too ___ to go mountain climbing with you.', 'ans': 'weak', 'steps': [
        {'t': '句型 <b>too</b> + 形容詞 + <b>to</b> V：太…而不能…', 'hl': ['too'],
         'say': [z('第一步，看到 too 加形容詞加 to，意思是「太什麼而不能做」。')]},
        {'t': '原因：上週重感冒（a bad <b>cold</b>）→ 身體還沒恢復。', 'hl': ['cold'],
         'say': [z('第二步，找原因。她上週得了重感冒，身體還沒好。')]},
        {'t': '太「虛弱」而不能去爬山 → <b>weak</b>。', 'hl': [],
         'say': [z('身體太虛弱，不能跟你去爬山，答案是 weak。')]}]}]

data = {'finish': [z('恭喜你，形容詞與副詞全部學完了！可以到「比較級變身」自測，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
