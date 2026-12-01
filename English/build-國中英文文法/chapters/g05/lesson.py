"""產生 G5 介系詞與連接詞的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
AO = lambda k, i=-1: {'type': 'aoi', 'k': k, 'i': i}
WH = lambda i: {'type': 'where', 'i': i}
CJ = lambda i: {'type': 'conj', 'i': i}
PR = lambda p, a, b: {'type': 'pair', 'p': p, 'a': a, 'b': b}
PN = lambda p: {'type': 'panel', 'p': p}
TOM, YOU, I = 0, 1, 2

lesson = []
lesson.append({'title': '開場：句子的關節', 'scene': PN('intro'), 'lines': [
    L(z('嗨，歡迎來到第五課：介系詞與連接詞。這兩種字很短，卻是句子的關節。')),
    L(z('介系詞放在名詞前面，說明時間、地點、方向，像 at seven、at school。'), board=['F', '介系詞 ＋ 名詞：at seven、in Taiwan、proud of them']),
    L(z('連接詞把兩個句子接起來，說明它們的關係，像 and、but、so。'), e('This dress is pretty, but it does not look good on me.'),
      board=EX('This dress is pretty, <b>but</b> it does not look good on me.', '這件洋裝很漂亮，但是我穿起來不好看。')),
    L(z('會考做題有個好方法：先看空格後面。後面是名詞，就填介系詞；後面是一個完整的句子，就填連接詞。'),
      board=['N', '空格後面是名詞 → 介系詞；是一個句子 → 連接詞'])],
    'quiz': Q('I usually get up ___ six thirty.', ['at', 'on', 'in'], 0, 'time',
              [z('小問題：'), e('I usually get up, blank, six thirty.'), z('空格要填哪一個？')],
              [z('六點半是鐘點，鐘點用 at。')])})

lesson.append({'title': '時間：at、on、in', 'scene': AO('t'), 'lines': [
    L(z('時間介系詞可以想成一個倒金字塔。最上面的 in，範圍最大：年、月、季節，還有上午、下午。'), cue=AO('t', 2),
      board=['F', 'in：年、月、季節、上午下午 → in 2025、in summer、in the morning']),
    L(e('in summer')),
    L(z('中間的 on，是具體的某一天：星期、日期、生日、聖誕節。'), cue=AO('t', 5), board=['F', 'on：星期、日期、特定的某一天 → on Monday、on May 1st']),
    L(z('小心：某一天的上午，也用 on。像 on Saturday morning、on a cold morning。'), cue=AO('t', 8),
      board=['W', '<s>in</s> a cold morning → <b>on</b> a cold morning']),
    L(z('最下面的 at，範圍最小：鐘點和時刻，還有固定說法 at night。'), cue=AO('t', 11), board=['F', 'at：鐘點、時刻 → at 7:30、at noon、at night'])],
    'quiz': Q('We have no classes ___ Saturday morning.', ['in', 'on', 'at'], 1, 'time',
              [z('小問題：'), e('We have no classes, blank, Saturday morning.'), z('空格要填哪一個？')],
              [z('星期六的上午，是特定某一天的上午，用 on。')])})

lesson.append({'title': '不用介詞與一段時間', 'scene': AO('t', 15), 'lines': [
    L(z('有些時間前面不用介詞：只要前面有 last、next、this、every，就直接說。'), e('I saw a great movie last night.'),
      board=EX('I saw a great movie <b>last night</b>.', '我昨晚看了一部很棒的電影。（不說 at last night）')),
    L(z('接下來是「一段時間」。for 加一段時間，since 加一個時間點，常和完成式一起用。'), cue=PN('timeMix'),
      board=['F', 'for ten years（一段時間）；since 2020（時間點）']),
    L(e('I have lived here since 2020.'), board=EX('I have lived here <b>since</b> 2020.', '我從二零二零年就住在這裡。')),
    L(z('in 加一段時間，用在未來，意思是「再過多久」；after 多用在過去，意思是「多久之後」。'), e('I will be back in ten minutes.'),
      board=EX('I will be back <b>in</b> ten minutes.', '我再過十分鐘就回來。')),
    L(z('during 是「在某段期間」，像 during the meal，吃飯的時候。'), board=['N', 'during the meal 用餐時；between meals 兩餐之間'])],
    'quiz': Q('Wait a minute. I will be back ___ ten minutes.', ['in', 'after', 'since'], 0, 'mix',
              [z('小問題：'), e('Wait a minute. I will be back, blank, ten minutes.'), z('空格要填哪一個？')],
              [z('未來的「再過十分鐘」，用 in 加一段時間。')])})

lesson.append({'title': '地點：at、on、in', 'scene': AO('p'), 'lines': [
    L(z('地點也是倒金字塔。in 是國家、城市這種大地點，或是在某個東西裡面。'), e('My grandparents live in Kaohsiung.'), cue=AO('p', 20),
      board=EX('My grandparents live <b>in</b> Kaohsiung.', '我的爺爺奶奶住在高雄。')),
    L(z('on 是在表面上，也用在樓層和路名。'), e('There is a picture on the wall.'), cue=AO('p', 24),
      board=EX('There is a picture <b>on</b> the wall.', '牆上有一幅畫。')),
    L(z('at 是一個點、一個小地點，像公車站、門口。'), e('Let’s meet at the bus stop.'), cue=AO('p', 28),
      board=EX('Let’s meet <b>at</b> the bus stop.', '我們在公車站碰面吧。')),
    L(z('還有幾個固定說法：at home、at school。go home 和 go there 前面不加介詞，因為 home 和 there 在這裡是副詞。'), cue=AO('p', 32),
      board=['W', 'go <s>to</s> home → go home；go <s>to</s> there → go there'])],
    'quiz': Q('There is a picture of my family ___ the wall.', ['in', 'on', 'at'], 1, 'place',
              [z('小問題：'), e('There is a picture of my family, blank, the wall.'), z('空格要填哪一個？')],
              [z('畫掛在牆的表面上，用 on。')])})

lesson.append({'title': '位置介系詞', 'scene': WH(0), 'lines': [
    L(z('來看貓咪的位置。貓在箱子裡面，用 in。'), e('The cat is in the box.')),
    L(z('在箱子上面，有碰到，用 on；在桌子下面，用 under。'), e('The cat is under the table.'), cue=WH(2), board=['F', 'on 上面（有碰到）；under 下面']),
    L(z('above 是在上方，但沒有碰到。會考考過：寺廟在海拔三千公尺，就是 above sea level，高於海平面。'), e('The bird is flying above the table.'), cue=WH(3),
      board=['N', 'at a height of 3,000m <b>above</b> sea level ── 113 年會考']),
    L(z('前後左右：behind 在後面，in front of 在前面，next to 在旁邊。'), e('The cat is in front of the box.'), cue=WH(6),
      board=['F', 'behind 後面；in front of 前面；next to 旁邊']),
    L(z('between 是兩者之間，among 是三者以上之中。'), e('The cat is between the two trees.'), cue=WH(7),
      board=['F', 'between 兩者之間；among 三者以上之中'])],
    'quiz': Q('The temple sits alone in the mountains at a height of 3,000m ___ sea level.', ['above', 'at', 'below', 'in'], 0, 'pos',
              [z('小問題，一一三年的會考題。'), e('The temple sits alone in the mountains at a height of three thousand meters, blank, sea level.')],
              [z('寺廟在山上，海拔三千公尺，就是比海平面高三千公尺，用 above。')])})

lesson.append({'title': '方向介系詞：across、through', 'scene': WH(9), 'lines': [
    L(z('會動的介系詞，要看路線。across 是從表面的這一邊到另一邊，像過馬路、過河。'), e('The cat is walking across the road.'),
      board=EX('The cat is walking <b>across</b> the road.', '貓正在過馬路。（從表面橫越）')),
    L(z('through 是從裡面穿過去，像穿過門、隧道、森林。'), e('The cat is walking through the tunnel.'), cue=WH(11),
      board=EX('The cat is walking <b>through</b> the tunnel.', '貓正穿過隧道。（從裡面穿過）')),
    L(z('along 是沿著走。'), e('The cat is walking along the road.'), cue=WH(10), board=['F', 'along：沿著（順著路的方向走）']),
    L(z('into 是進到裡面，out of 是從裡面出來，around 是繞著走。'), e('The cat is jumping into the box.'), cue=WH(12),
      board=['F', 'into 進入；out of 出來；around 環繞']),
    L(e('The cat is running around the tree.'), cue=WH(14))],
    'quiz': Q('It took Rudy and Julia some time to get their couch ___ the door of their new apartment.', ['across', 'by', 'in', 'through'], 3, 'pos',
              [z('小問題，一一一年會考補考的題目。'), e('It took Rudy and Julia some time to get their couch, blank, the door of their new apartment.')],
              [z('沙發要從門的裡面穿過去，才能搬進家，用 through；across 是從表面橫越，像過馬路。')])})

lesson.append({'title': '其他常考的介系詞', 'scene': PN('prepMix'), 'lines': [
    L(z('between 不只用在位置，也能用在時間。會考考過：Beverly 在兩餐之間吃很多零食，所以正餐吃不下。'),
      e('Beverly eats lots of snacks between meals.'), board=EX('Beverly eats lots of snacks <b>between</b> meals.', 'Beverly 在兩餐之間吃很多零食。── 110 年會考')),
    L(z('交通方式用 by，像 by bus、by train；用工具做事用 with，像 write with a pen；用某種語言用 in。'),
      board=['F', 'by bus（交通）；with a pen（工具）；in English（語言）']),
    L(z('except 是「除了」，表示不包括那個人。'), e('Everyone in the class enjoys playing chess except Bill.'),
      board=EX('Everyone enjoys playing chess <b>except</b> Bill.', '除了 Bill 以外，大家都喜歡下棋。── 108 年會考')),
    L(z('like 當介系詞，意思是「像」。'), board=['N', 'She sings like a bird.（她唱歌像小鳥一樣）'])],
    'quiz': Q('Everyone in the class enjoys playing chess ___ Bill; he thinks the game is boring.', ['except', 'for', 'like', 'of'], 0, 'mix',
              [z('小問題，一零八年的會考題。'), e('Everyone in the class enjoys playing chess, blank, Bill; he thinks the game is boring.')],
              [z('Bill 覺得下棋很無聊，所以全班除了 Bill 都喜歡，用 except。')])})

lesson.append({'title': '固定搭配', 'scene': PN('colloc'), 'lines': [
    L(z('有些介系詞要跟前面的字一起背，這叫固定搭配。最常考的是形容詞加介系詞。'), board=['F', 'be proud of、be careful about、be good at、be afraid of']),
    L(z('會考考過：校隊拿到全國冠軍，我們以他們為傲。'), e('We are so proud of them.'),
      board=EX('We are so <b>proud of</b> them.', '我們以他們為傲。── 113 年會考')),
    L(z('也考過：明星被記者緊盯著，所以對自己做的事很小心，be careful about。'),
      board=['N', 'The movie star is <b>careful about</b> what he does. ── 112 年會考']),
    L(z('動詞和名詞也有搭配：focus on、worry about、take care of，還有 relationship with、the way to。'),
      board=['F', 'focus on、worry about、take care of；relationship with、the way to']),
    L(z('記住：介系詞後面如果接動詞，要用 V-ing。'), e('Thank you for helping me.'),
      board=EX('Thank you for <b>helping</b> me.', '謝謝你幫我。（介系詞 for + V-ing）'))],
    'quiz': Q('Our school basketball team won the national game last night. We are so ___ them.', ['popular with', 'proud of', 'sorry for', 'worried about'], 1, 'colloc',
              [z('小問題，一一三年的會考題。'), e('Our school basketball team won the national game last night. We are so, blank, them.')],
              [z('校隊贏了全國比賽，我們以他們為傲，be proud of。')])})

lesson.append({'title': '對等連接詞：and、but、so', 'scene': CJ(0), 'lines': [
    L(z('接下來是連接詞。四個最常用的對等連接詞：and、but、or、so。'), cue=PN('conj4'), board=['F', 'and 順接；but 相反；or 選擇；so 結果']),
    L(z('前後意思相反，用 but。洋裝很漂亮，但是我穿不好看。'), e('This dress is pretty, but it does not look good on me.'), cue=CJ(0),
      board=['N', 'pretty ↔ not look good：前後相反 → but ── 104 年會考']),
    L(z('前面是原因，後面是結果，用 so。'), e('It rained all day, so we stayed at home.'), cue=CJ(7),
      board=EX('It rained all day, <b>so</b> we stayed at home.', '下了一整天的雨，所以我們待在家。')),
    L(z('順著說下去、再加一件事，用 and。'), e('I like apples, and my sister likes bananas.'), cue=CJ(15),
      board=EX('I like apples, <b>and</b> my sister likes bananas.', '我喜歡蘋果，我妹妹喜歡香蕉。'))],
    'quiz': Q('The movie starts at two o’clock, ___ let’s meet at the theater at one forty-five.', ['so', 'or', 'because'], 0, 'cause',
              [z('小問題，一一一年的會考題。'), e('The movie starts at two o’clock, blank, let’s meet at the theater at one forty-five.')],
              [z('電影兩點開始是原因，提早一點四十五分碰面是結果，用 so。because 後面要接原因，放這裡因果就顛倒了。')])})

lesson.append({'title': '祈使句 + and／or', 'scene': CJ(9), 'lines': [
    L(z('祈使句就是叫別人做事的句子。祈使句後面加 and，意思是「做到了，就會怎樣」。'), e('Work hard, and you will pass the exam.'),
      board=EX('Work hard, <b>and</b> you will pass the exam.', '努力用功，你就會通過考試。')),
    L(z('祈使句後面加 or，意思是「否則」。'), e('Hurry up, or you will be late.'), cue=CJ(8),
      board=EX('Hurry up, <b>or</b> you will be late.', '快一點，否則你會遲到。')),
    L(z('判斷方法：後面是好結果，多半用 and；後面是不好的結果、是警告，用 or。'), board=['N', '好結果 → and；不好的結果、警告 → or']),
    L(z('or 也可以是二選一：你要茶還是咖啡？'), e('Would you like tea or coffee?'), cue=CJ(10))],
    'quiz': Q('Don’t go away when you’re cooking, ___ the food might burn.', ['but', 'if', 'or', 'so'], 2, 'imp',
              [z('小問題，一一二年的會考題。'), e('Don’t go away when you’re cooking, blank, the food might burn.')],
              [z('前面是祈使句，叫你別走開；後面是不好的結果，食物會燒焦。祈使句加 or，意思是否則。')])})

lesson.append({'title': 'because、although：只留一個', 'scene': PN('onlyOne'), 'lines': [
    L(z('中文很習慣說「因為…所以…」「雖然…但是…」，但英文只能留一個連接詞。'),
      board=['W', '<s>Because</s> it rained, <s>so</s> we stayed home. → 只留一個']),
    L(z('because 後面接原因。'), e('I was late because I missed the bus.'), cue=CJ(13),
      board=EX('I was late <b>because</b> I missed the bus.', '我遲到了，因為我沒趕上公車。')),
    L(z('although 是「雖然」，前後意思相反，後面不能再加 but。'), e('Although he was very tired, he kept working.'), cue=CJ(12),
      board=EX('<b>Although</b> he was very tired, he kept working.', '雖然他很累，他還是繼續工作。')),
    L(z('會考考過：雖然機器早就用來採水果，草莓園卻到幾年前才開始用。前後相反，句首用 Although。'), cue=CJ(5),
      board=['N', '<b>Although</b> machines have been used …, they were not used … ── 114 年會考'])],
    'quiz': Q('___ machines have been used to pick fruits for a long time, they were not used on strawberry farms until several years ago.',
              ['Although', 'Because', 'Before', 'If'], 0, 'although',
              [z('小問題，一一四年的會考題。'), e('Blank, machines have been used to pick fruits for a long time, they were not used on strawberry farms until several years ago.')],
              [z('機器早就用來採水果，草莓園卻到幾年前才用，前後相反，用 Although。後面的句子不用再加 but。')])})

lesson.append({'title': '成對連接詞與總整理', 'scene': PR('both', TOM, I), 'lines': [
    L(z('最後是成對連接詞。both A and B，兩個都，當主詞時動詞用複數。'), e('Both Tom and I are good at math.'),
      board=EX('<b>Both</b> Tom <b>and</b> I <b>are</b> good at math.', 'Tom 和我都擅長數學。')),
    L(z('either or、neither nor、not only but also 有一個規則，叫就近原則：動詞跟著離它最近的主詞。'), e('Neither Tom nor I am good at math.'), cue=PR('neither', TOM, I),
      board=['F', '就近原則：Neither Tom nor <b>I am</b> …；Either you or <b>he is</b> …']),
    L(e('Either you or Tom is going to clean the room.'), cue=PR('either', YOU, TOM)),
    L(z('not A but B 是「不是 A，而是 B」。'), board=['N', 'It is not a hobby <b>but</b> a career.（不是嗜好，而是職業）']),
    L(z('整理一下：介系詞看時間地點、看搭配；連接詞看兩句的意思；因為所以、雖然但是，英文只留一個。'), cue=PN('sum'),
      board=['N', '介系詞：時間地點、方向、搭配；連接詞：順接、相反、因果、否則'])],
    'quiz': Q('Neither Tom nor I ___ good at math.', ['am', 'is', 'are'], 0, 'pair',
              [z('小問題：'), e('Neither Tom nor I, blank, good at math.'), z('空格要填哪一個？')],
              [z('neither nor 用就近原則，離動詞最近的主詞是 I，所以用 am。')])})

demos = [
    {'src': '110 年會考', 'q': 'Beverly eats lots of snacks ___ meals. That’s why she is often too full to eat anything at mealtimes.', 'ans': 'between', 'steps': [
        {'t': '空格後面是名詞 <b>meals</b> → 要填介系詞，四個選項都是介系詞，要看意思。', 'hl': ['meals'],
         'say': [z('第一步，空格後面是名詞 meals，要填介系詞。四個選項都是介系詞，所以要看意思。')]},
        {'t': '線索：正餐時間「吃不下」（too <b>full</b> to eat anything at mealtimes）→ 零食不是在用餐時吃的。', 'hl': ['full'],
         'say': [z('第二步，後面說她在正餐時間太飽、吃不下，可見零食不是吃飯時吃的，during 刪掉。')]},
        {'t': '在「兩餐之間」吃零食 → <b>between</b> meals。', 'hl': [],
         'say': [z('她是在兩餐之間吃零食，答案是 between。')]}]},
    {'src': '110 年會考', 'q': 'Jimmy would not get up for breakfast, ___ his dad had already tried to pull him from his bed several times.', 'ans': 'although', 'steps': [
        {'t': '空格後面是一個完整的句子（his dad had tried …）→ 要填連接詞。', 'hl': ['dad'],
         'say': [z('第一步，空格後面是一個完整的句子，要填連接詞。')]},
        {'t': '前句：Jimmy <b>不起床</b>；後句：爸爸已經試了好幾次拉他起來 → 前後相反。', 'hl': ['several'],
         'say': [z('第二步，看兩句的關係。Jimmy 不肯起床，可是爸爸已經拉了好幾次，前後意思相反。')]},
        {'t': '「雖然爸爸試了好幾次，他還是不起來」→ <b>although</b>。because、if、until 都不合意思。', 'hl': [],
         'say': [z('雖然爸爸試了好幾次，他還是不起來，答案是 although。')]}]},
    {'src': '107 年會考', 'q': 'I’ve wanted to read The Diary of a Young Girl for months, ___ today I finally borrowed the book from the library.', 'ans': 'and', 'steps': [
        {'t': '空格前後都是完整的句子 → 連接詞。', 'hl': [],
         'say': [z('第一步，空格前後都是完整的句子，要填連接詞。')]},
        {'t': '「想讀好幾個月」→「今天終於借到」：順著說下去，沒有相反，也不是因果。', 'hl': ['finally'],
         'say': [z('第二步，想讀好幾個月，今天終於借到，是順著說下去的兩件事。')]},
        {'t': '順接 → <b>and</b>。since、until 不能這樣接；so 會變成「因為想讀所以今天借到」，不自然。', 'hl': [],
         'say': [z('順著說兩件事，用 and。')]}]},
    {'src': '112 年會考（大陸考場）', 'q': 'The movie star is ___ what he does because he is closely watched by many reporters.', 'ans': 'careful about', 'steps': [
        {'t': '四個選項都是「形容詞 + 介系詞」的固定搭配，要看意思選。', 'hl': [],
         'say': [z('第一步，四個選項都是形容詞加介系詞的固定搭配，要看意思。')]},
        {'t': '原因：他被很多記者「緊盯著」（closely <b>watched</b> by many reporters）。', 'hl': ['watched'],
         'say': [z('第二步，找原因。因為他被很多記者緊盯著。')]},
        {'t': '所以他對自己做的事很「小心」→ be <b>careful about</b>。', 'hl': [],
         'say': [z('所以他對自己做的每件事都很小心，答案是 careful about。')]}]}]

data = {'finish': [z('恭喜你，介系詞與連接詞全部學完了！可以到「at、on、in」做分類挑戰，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
