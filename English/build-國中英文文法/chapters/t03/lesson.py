"""產生 T3 閱讀理解：主旨與細節的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
QT = lambda i: {'type': 'qt', 'i': i}
EV = lambda i: {'type': 'ev', 'i': i}
MN = lambda i: {'type': 'mn', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}
TYPES = ['主旨題', '細節題', '是非題']

lesson = []
lesson.append({'title': '開場：會考閱讀題組', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到題型課第三章：閱讀理解。會考英語閱讀的後半部是題組，一篇文章配兩到四題。')),
    L(z('題組最常考三種題型：問整篇在講什麼的主旨題、問某個細節的細節題，還有要逐一核對的是非題。'), board=['F', '主旨題、細節題、是非題']),
    L(z('這一章教你分辨題型、找證據，還有主旨題怎麼刪選項。'))],
    'quiz': Q('閱讀題組，建議先做什麼？', ['先快速看題目，知道要找什麼', '先把文章每個字都翻成中文', '直接看選項猜答案'], 0, 'detail',
              [z('小問題：閱讀題組，建議先做什麼？')],
              [z('先看題目，知道要找什麼，讀文章的時候才有方向。')])})

lesson.append({'title': '先看題目，再帶著問題讀', 'scene': PN('order'), 'lines': [
    L(z('會考的文章不短，如果從頭慢慢讀，很容易讀完就忘了。所以先看題目。')),
    L(z('看完題目，再帶著問題讀文章，讀到和題目有關的地方，就把它圈起來。'), board=['F', '先看題目 → 帶著問題讀']),
    L(z('答案一定在文章裡，找到證據句，再去比對選項。'))],
    'quiz': Q('看完題目、開始讀文章時，要做什麼？', ['帶著題目的關鍵字，找答案在哪一句', '每個生字都先查清楚', '只讀最後一段'], 0, 'detail',
              [z('小問題：看完題目、開始讀文章時，要做什麼？')],
              [z('帶著題目的關鍵字讀，找到答案所在的那一句。')])})

lesson.append({'title': '分辨題型', 'scene': QT(0), 'lines': [
    L(z('題目裡有 mostly about，主要在講什麼，這是主旨題，要看全篇。')),
    L(z('題目問 Why 或 How，後面接一件特定的事，例如 Philip 為什麼出門，這是細節題，回文章找那一句。'), cue=QT(4), board=['F', 'Why、How ＋ 特定的事 → 細節題']),
    L(z('還有一種題目沒有特定的關鍵字，要把四個選項逐一拿回文章核對，下一段會詳細說。'))],
    'quiz': Q('Which is true about Marie Colvin? 這題屬於哪一類？', TYPES, 2, 'tf',
              [z('小問題：這一題問'), e('Which is true about Marie Colvin?'), z('它屬於哪一類？')],
              [z('Which is true，哪一個是對的，要四個選項逐一核對，是是非題。')])})

lesson.append({'title': '細節題：圈關鍵字、找證據', 'scene': EV(0), 'lines': [
    L(z('細節題先圈出題目的關鍵字。Philip 為什麼出門？關鍵字是 go out。')),
    L(z('回文章找：Jason 肚子餓一直哭，Philip 不會煮飯，所以他決定帶 Jason 出去吃東西。'), e('So Philip decided to take Jason out for some food.')),
    L(z('找到證據句，答案就出來了：去幫弟弟買吃的。'), board=['F', '關鍵字 → 證據句 → 答案'])],
    'quiz': Q('“Rex is in the hospital. He was hit by a car last night,” my classmate told me. — What happened to Rex?', ['He got lost.', 'He got hurt.', 'He bit people.', 'He ate too much.'], 1, 'detail',
              [z('小問題，一一四年的會考題。'), e('Rex is in the hospital. He was hit by a car last night.'), z('問題是：'), e('What happened to Rex?')],
              [z('Rex 被車撞，住進醫院，換個說法就是受傷了，He got hurt。')])})

lesson.append({'title': '換句話說', 'scene': EV(1), 'lines': [
    L(z('會考的正確選項，很少一字不差地照抄文章，通常會換個說法。')),
    L(z('文章說：每天傍晚帶 Rex 去散步。選項說：讓牠運動。意思一樣，說法不同。'), e('We decided to take him for a walk every evening.')),
    L(z('反過來，一字不差照抄文章的選項，反而要小心，常常是陷阱。'), board=['F', '正確選項常是「換句話說」'])],
    'quiz': Q('Philip’s father kept shouting, “I didn’t do anything wrong!” But the police didn’t believe him until Philip ran to them and explained everything. — Why was Philip’s father angry?',
              ['He forgot his keys.', 'The woman was hiding from him.', 'The police didn’t believe what he said.', 'Philip and his brother went out at night.'], 2, 'detail',
              [z('小問題，一一三年的會考題。'), e('But the police didn’t believe him until Philip ran to them and explained everything.'), z('問題是：'), e('Why was Philip’s father angry?')],
              [z('爸爸一直喊說他沒做錯事，警察卻不相信他，所以他很生氣。')])})

lesson.append({'title': '是非題：逐一核對', 'scene': EV(5), 'lines': [
    L(z('是非題沒有明確的關鍵字，要把四個選項一個一個拿回文章核對。')),
    L(z('Colvin 在斯里蘭卡失去左眼，但這從沒讓她停下來，她還是去危險的地方採訪。'), e('But that never stopped her.')),
    L(z('核對的時候，文章沒說的、說反的、細節不對的，都刪掉。'), board=['F', '沒說的、說反的、細節錯的 → 刪'])],
    'quiz': Q('A wet dog can throw off half the water on its body by shaking. In one second, a rat can shake 18 times, a dog 6 times, and a bear 4 times. Bigger animals can get their bodies dry with fewer shakes. — What can we learn from the reading?',
              ['The animal’s tail can help it run more quickly and easily.', 'Some animals shake more than they need to get water off.', 'The idea of washing machines came from the shaking of dogs.', 'Larger animals get themselves drier at each shake than smaller animals.'], 3, 'tf',
              [z('小問題，一零七年的會考題。'), e('Bigger animals can get their bodies dry with fewer shakes.'), z('問題是：'), e('What can we learn from the reading?')],
              [z('大動物甩比較少次就乾了，表示每甩一次，甩掉的水比小動物多。')])})

lesson.append({'title': '主旨題：涵蓋全篇', 'scene': MN(0), 'lines': [
    L(z('主旨題要選能涵蓋整篇文章的選項。')),
    L(z('Colvin 的文章從大學立志、進報社、到各地採訪，一直寫到殉職，講的是她的整個工作生涯。'), e('What is the reading mostly about?')),
    L(z('只講到其中一段的選項，像她在耶魯念書、在 Homs 的經歷，都太窄了。'), board=['F', '只講到一段 → 太窄'])],
    'quiz': Q('First paragraph: At 5 o’clock every morning, 16-year-old Libby Larson is already up. She mops the floor, gets the mail and the newspapers, and gets ready for visitors to Rolling Acres. … It is one of Libby’s jobs to show kids how to feed the baby sheep. — What do we learn from the first paragraph?',
              ['What Libby does at Rolling Acres.', 'What visitors think of Rolling Acres.', 'Why Libby’s grandparents started Rolling Acres.', 'What the Larson family’s plans are for Rolling Acres.'], 0, 'main',
              [z('小問題，一一四年的會考題。第一段寫 Libby 每天五點起床、拖地、拿信、準備接待遊客，還要教小朋友餵小羊。'), e('What do we learn from the first paragraph?')],
              [z('第一段一直在說 Libby 在農場做的工作，所以是 What Libby does at Rolling Acres。')])})

lesson.append({'title': '故事題：看結局想道理', 'scene': MN(1), 'lines': [
    L(z('如果是故事，主旨常常是故事要告訴你的道理，要看結局。')),
    L(z('青蛙跳進冷水鍋，水慢慢變熱，牠覺得很舒服，最後睡著再也沒醒來。'), e('People are blind to problems that slowly get worse over time.')),
    L(z('道理就是：人常常看不見慢慢變糟的問題。故事沒提到的道理，再有道理也不能選。'), board=['F', '故事 → 看結局 → 想道理'])],
    'quiz': Q('Rex, a dog at the bakery next to our school, was hit by a car. We visited him in the hospital, and later took him for a walk every evening. Soon he could happily run and jump again. — Which is the best title for the story?',
              ['How Rex Got Better', 'Dogs in Our City', 'A Bakery Next to Our School', 'Rex Was Hit by a Car'], 0, 'main',
              [z('小問題，改寫自一一四年的會考題。Rex 被車撞，大家去醫院看牠，之後每天帶牠散步，牠又能跑能跳了。哪一個是最好的標題？')],
              [z('故事從受傷寫到康復，How Rex Got Better 涵蓋全篇；Dogs in Our City 太廣，被車撞只是開頭，太窄。')])})

lesson.append({'title': '作者為什麼這樣寫', 'scene': MN(4), 'lines': [
    L(z('有些題目問作者為什麼這樣寫，或作者怎麼想。')),
    L(z('作者把 Chen 比喻成書的醫生，把他的店比喻成衛生所，是為了說明 Chen 提供什麼樣的服務。'), e('To explain Chen’s services.')),
    L(z('作者的看法常藏在語氣裡，例如 sadly、what’s worse、nobody is sure 這類字。'), board=['F', '作者的語氣：sadly、what’s worse'])],
    'quiz': Q('It would cost hundreds of millions to move their village, and they have no idea where to get the money. — What does the writer think about the Inuit people in Kivalina?',
              ['Their way of living has been hurting the earth.', 'They might not be able to get enough money to move their village.', 'They should make the oil and power companies fix their problems.', 'There are better ways than to move their village to somewhere else.'], 1, 'purpose',
              [z('小問題，一零九年的會考題。'), e('It would cost hundreds of millions to move their village, and they have no idea where to get the money.'), z('問題是：作者怎麼看 Kivalina 的居民？')],
              [z('搬村要花好幾億，他們不知道錢從哪裡來，所以作者認為他們可能籌不到錢。')])})

lesson.append({'title': '選項用了文章的字，不代表對', 'scene': EV(7), 'lines': [
    L(z('有些錯誤選項會用文章裡的字，看起來很像對的，其實意思不一樣。')),
    L(z('文章說：現在已經沒有夠厚的冰，能保護他們不受狂風暴雨侵襲。表示以前的冰在壞天氣時保護過他們。'), e('There is no Arctic ice thick enough to keep them safe from terrible wind and rain.')),
    L(z('另一個選項說冰蓋住了 Kivalina 十平方公里，數字是文章裡的，但說的事情不對。'), board=['F', '數字、字眼對，意思不一定對'])],
    'quiz': Q('Froggie hopped into the same pot again. The water inside was cool. He looked around and thought, “There’s no water snake trying to eat me!” At that moment, Froggie knew it was his dream pond. — What do we know about Froggie?',
              ['He learned to share what he liked with others.', 'He thought what he had hoped for became real.', 'He once almost lost a dear friend to a water snake.', 'He wanted to go back to the same pot for a hot bath.'], 1, 'tf',
              [z('小問題，一零四年的會考題。青蛙又跳進同一個鍋子，水是涼的，牠覺得沒有水蛇，這就是牠夢想中的池塘。'), e('What do we know about Froggie?')],
              [z('牠以為找到了夢想中的池塘，也就是覺得願望實現了。牠是忘了來過，不是想回去泡澡。')])})

lesson.append({'title': '時間分配：先細節、後主旨', 'scene': PN('time'), 'lines': [
    L(z('一篇文章如果有細節題又有主旨題，建議先做細節題。')),
    L(z('細節題的答案，通常照著文章的順序出現；做完細節題，你也差不多讀懂全篇了。'), board=['F', '細節題答案多半照文章順序']),
    L(z('最後再做主旨題，用刪去法刪掉太窄、太廣、沒提到的選項。'))],
    'quiz': Q('一篇文章有細節題和主旨題，建議怎麼做？', ['先做細節題，主旨題最後做', '先做主旨題，細節題最後做', '兩種都先跳過'], 0, 'main',
              [z('小問題：一篇文章有細節題和主旨題，建議怎麼做？')],
              [z('先做細節題，讀懂全篇以後，再做主旨題。')])})

lesson.append({'title': '總整理：閱讀題組四步驟', 'scene': PN('flow'), 'lines': [
    L(z('最後整理一下。第一步看題目、分辨題型。第二步圈關鍵字，回文章找。')),
    L(z('第三步找到證據句。第四步比對選項，正確答案通常是證據句的換句話說。'), cue=PN('sum')),
    L(z('恭喜你學完主旨與細節！到會考演練做完整的閱讀題組吧。'), board=['F', '看題目 → 圈關鍵字 → 找證據 → 換句話說'])],
    'quiz': Q('The owner wanted to keep the old book because it was a gift from a teacher. When he got his book back, he felt he was brought back to the days with his teacher. — Why is Chen Bing-Hong’s job important in the example he gave?',
              ['It allows people to get books as gifts.', 'It saves people money on new books.', 'It gives people hope to follow their dreams.', 'It helps people think of special moments in the past.'], 3, 'detail',
              [z('最後一題，一一三年的會考題。書的主人拿回修好的書，覺得好像回到了和老師在一起的日子。'), e('Why is Chen Bing-Hong’s job important in the example he gave?')],
              [z('回到和老師在一起的日子，換句話說就是想起過去特別的時光。')])})

demos = [
    {'src': '107 年會考', 'q': 'If both choices sound terrible to you, here’s something new: holiday apartments. … The best thing is, a holiday apartment is not expensive. … If you travel with friends or your family, a holiday apartment will be your best choice!　Q: What is the reading mostly about?　A: ___', 'ans': 'Why one should choose a holiday apartment.', 'steps': [
        {'t': '看題目：mostly about → 主旨題，要看全篇。', 'hl': [],
         'say': [z('第一步，題目問 mostly about，是主旨題，要看全篇。')]},
        {'t': '全篇都在說度假公寓的好處：<b>something new</b>、<b>not expensive</b>，最後說它是 <b>best choice</b>。', 'hl': ['something new', 'not expensive', 'best choice'],
         'say': [z('第二步，文章一直在說度假公寓的好處：很新、不貴，最後說它是最好的選擇。')]},
        {'t': '作者在推薦你選度假公寓 → <b>Why one should choose a holiday apartment.</b>（去哪裡找、怎麼挑，文章都沒提到 ✗）', 'hl': [],
         'say': [z('作者在告訴你為什麼該選度假公寓，答案是 C。')]}]},
    {'src': '107 年會考', 'q': 'The price for a holiday apartment is for two people, and the apartment is often cheaper than a hotel room for two. You only need to pay a little more for a third or fourth person. If you travel with friends or your family, a holiday apartment will be your best choice!　Q: What can we learn about holiday apartments?　A: ___', 'ans': 'They are good for people who travel in a group of three or more.', 'steps': [
        {'t': '看題目：What can we learn → 是非題，四個選項要逐一核對。', 'hl': [],
         'say': [z('第一步，題目問我們可以知道什麼，要逐一核對選項。')]},
        {'t': '證據句：只要多付一點錢給 <b>third</b> or <b>fourth</b> person；和 <b>friends</b> or your family 出遊最適合。', 'hl': ['third', 'fourth', 'friends'],
         'say': [z('第二步，證據句說：第三、第四個人只要多付一點錢，和朋友家人出遊最適合。')]},
        {'t': '換句話說 → <b>good for people who travel in a group of three or more</b>（一日遊、交新朋友，文章沒說 ✗）。', 'hl': [],
         'say': [z('換句話說，就是適合三個人以上一起旅行的人。')]}]},
    {'src': '104 年會考', 'q': 'More time spent collecting water means less time for learning. … With less time spent at school, their chances of getting well-paid jobs are small, and they often have no voice in important matters, like who to marry.　Q: What do we know from the reading?　A: ___', 'ans': 'Girls who spend little time at school have a harder life when they grow up.', 'steps': [
        {'t': '看題目：What do we know → 是非題。', 'hl': [],
         'say': [z('第一步，What do we know，是是非題。')]},
        {'t': '證據：取水多 → <b>less time</b> for learning → 找不到 <b>well-paid</b> jobs、在重要的事上 <b>no voice</b>。', 'hl': ['less time', 'well-paid', 'voice'],
         'say': [z('第二步，花時間取水，上學的時間就少，長大後很難找到好工作，在重要的事情上也沒有發言權。')]},
        {'t': '換句話說 → <b>Girls who spend little time at school have a harder life when they grow up.</b>', 'hl': [],
         'say': [z('所以上學時間少的女孩，長大後生活比較辛苦。')]}]},
    {'src': '108 年會考', 'q': 'Animals have their special ways to deal with hard times in nature. … This small bird has eggs of different sizes in different kinds of weather. … The mother can save more energy to make larger eggs when the weather is bad.　Q: Which is the best title for this reading?　A: ___', 'ans': 'Mother Bird Fights Weather Changes.', 'steps': [
        {'t': '看題目：best title → 主旨題，標題要涵蓋全篇。', 'hl': [],
         'say': [z('第一步，best title，最好的標題，是主旨題。')]},
        {'t': '全篇關鍵：<b>hard times</b>、不同的 <b>weather</b> 下不同大小的蛋、<b>mother</b> 鳥。', 'hl': ['hard times', 'weather', 'mother'],
         'say': [z('第二步，文章一直出現：困難的時候、天氣、鳥媽媽。')]},
        {'t': '鳥媽媽對抗天氣變化 → <b>Mother Bird Fights Weather Changes.</b>（澳洲所有的鳥太廣 ✗；兄姊幫忙太窄 ✗）', 'hl': [],
         'say': [z('鳥媽媽用不同大小的蛋對抗天氣變化，答案是 B。')]}]}]

data = {'finish': [z('恭喜你學完主旨與細節！可以到「先看題目」和「找證據」多練幾題，或到「會考演練」做完整的閱讀題組。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
