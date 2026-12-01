"""產生 V1 主題單字的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
CARDS = lambda th, *f: {'type': 'cards', 'th': th, 'f': list(f)}
ODD = lambda i: {'type': 'odd', 'i': i}
CTX = lambda i: {'type': 'ctx', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：單字要分主題記', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到單字課第一章：主題單字。會考的字彙題，四個選項常常是同一類的字，像四個都是身體部位，或四個都是天氣。')),
    L(z('所以背單字最好分主題：學校、人物、食物、交通、身體、天氣、心情，還有常考的動作。'), board=['F', '八個主題：學校、人物、食物、交通、身體、天氣、心情、動作']),
    L(z('每個字都配一張圖、一個發音，還有一句會考原題的例句。圖、音、句子一起記，最不容易忘。'), cue=PN('how'))],
    'quiz': Q('背單字比較好的方法是？', ['同主題的字放在一起，配圖和例句記', '照字母順序一個一個背', '只背中文意思'], 0, 'school',
              [z('小問題：背單字比較好的方法是哪一個？')],
              [z('同主題的字放在一起，配上圖和例句，記得最久。')])})

lesson.append({'title': '學校與學習', 'scene': CARDS('school', 0, 1, 2, 3), 'lines': [
    L(z('先看學校的主題。miss 除了「想念」，也可以是「錯過、缺課」。never misses classes，從不缺課。'), e('Mark studies very hard and never misses classes.')),
    L(z('uniform 是制服，grade 是成績，bottom 是底部。at the bottom of the class，就是全班最後幾名。'),
      board=EX('Joe is happy he is not at the <b>bottom</b> of the class now.', '115 年會考')),
    L(z('學校的字還有功課 homework、社團 club、圖書館 library。'), cue=CARDS('school', 5, 6, 7))],
    'quiz': Q('「成績」的英文是哪一個？', ['grade', 'uniform', 'club'], 0, 'school',
              [z('小問題：成績的英文是哪一個？')],
              [z('成績是 grade。His grades are better，就是他的成績比較好。')])})

lesson.append({'title': '人物與職業', 'scene': CARDS('people', 0, 1, 4, 5), 'lines': [
    L(z('人物的主題：stranger 是陌生人，neighbor 是鄰居。住在隔壁、卻從沒見過面的人，對你來說就是陌生人。'), e('The woman who lives next door to Ken is a stranger to him.')),
    L(z('職業的字，可以從「做什麼事」來猜：喜歡看別人吃他做的菜，是廚師 cook；電腦工程師是 computer engineer。'), board=['F', '職業：cook 廚師、engineer 工程師、waiter 服務生']),
    L(z('headache 本來是頭痛，也可以指「讓人頭痛的人」。'), e('To them, she is really a headache.'), cue=CARDS('people', 7))],
    'quiz': Q('They have never met and he doesn’t even know her name. 她對他來說是？', ['a stranger', 'a neighbor', 'a friend'], 0, 'people',
              [z('小問題。'), e('They have never met and he doesn’t even know her name.'), z('她對他來說是什麼人？')],
              [z('從沒見過、連名字都不知道，就是陌生人，a stranger。')])})

lesson.append({'title': '食物與廚房', 'scene': CARDS('food', 2, 4, 6, 7), 'lines': [
    L(z('廚房的主題：ready 是準備好的。爸爸正在煮，晚餐十分鐘後就好了。'), e('Dinner will be ready in ten minutes.')),
    L(z('sharp 是鋒利的：刀子切不好，就是不像以前那麼鋒利。'), board=EX('The knife doesn’t cut very well. It’s not as <b>sharp</b> as before.', '113 年會考')),
    L(z('meal 是一餐，snack 是點心、零食。between meals，就是兩餐之間。'), cue=CARDS('food', 0, 1))],
    'quiz': Q('Beverly eats lots of ___ between meals. That’s why she is often too full at mealtimes.', ['snacks', 'candles', 'baskets'], 0, 'food',
              [z('小問題，改寫自一一零年的會考題。'), e('Beverly eats lots of, blank, between meals.')],
              [z('兩餐之間吃很多零食，所以吃飯時太飽，答案是 snacks。')])})

lesson.append({'title': '交通與城市', 'scene': CARDS('town', 0, 1, 4, 5), 'lines': [
    L(z('交通的主題：traffic 是交通。路上有很多汽車和公車，交通很糟，就是 terrible traffic。'), e('You may have a long drive because of the terrible traffic.')),
    L(z('full 不只是吃飽。公車的位子都坐滿了，很多人站著，也是 full。'), board=['F', 'full：吃飽的；（公車）客滿的']),
    L(z('convenient 是方便的：新的公車路線讓她上學更方便。'), e('With the new bus line, it is much more convenient for Fanny to go to school.'))],
    'quiz': Q('All the seats were taken and a lot of students were standing. 公車怎麼了？', ['It was full.', 'It was fast.', 'It was dirty.'], 0, 'town',
              [z('小問題。'), e('All the seats were taken and a lot of students were standing.'), z('公車怎麼了？')],
              [z('位子都被坐走、很多人站著，公車客滿了，It was full。')])})

lesson.append({'title': '身體與健康', 'scene': CARDS('body', 3, 0, 4, 1), 'lines': [
    L(z('身體的主題：neck 是脖子。痛到連頭都不能轉，就是脖子痛。'), e('My neck hurts so much that I cannot even turn my head.')),
    L(z('sore 是痠痛的：爬了四個小時的山，腿會痠。weak 是虛弱的：重感冒剛好，身體還很虛弱。'), board=['F', 'sore 痠痛的；weak 虛弱的；a bad cold 重感冒']),
    L(z('洗碗的時候讓手不碰到水，要戴 gloves，手套。'), e('My mom puts the gloves on to keep her hands away from water.'))],
    'quiz': Q('「脖子」的英文是哪一個？', ['neck', 'knee', 'tooth'], 0, 'body',
              [z('小問題：脖子的英文是哪一個？')],
              [z('脖子是 neck；knee 是膝蓋，tooth 是牙齒。')])})

lesson.append({'title': '天氣與自然', 'scene': CARDS('nature', 0, 3, 4, 1), 'lines': [
    L(z('天氣的主題：wind 風、weather 天氣、typhoon 颱風。'), e('The wind is so strong today that my hair keeps blowing in the air.')),
    L(z('一一三年的會考題：想去爬山，可是颱風還沒走，天氣很糟，所以要等。'), e('It’s not a good idea to go mountain climbing in this bad weather.'), cue=CTX(0)),
    L(z('deep 是深的。how deep it is，就是有多深。'), board=['F', 'wind 風、weather 天氣、typhoon 颱風、deep 深的'])],
    'quiz': Q('Look! There is not a cloud in the sky. I think the chances of getting some rain today are really ___.', ['small', 'good', 'possible'], 0, 'nature',
              [z('小問題，一一五年的會考題。'), e('Look! There is not a cloud in the sky. I think the chances of getting some rain today are really, blank.')],
              [z('天空一朵雲都沒有，下雨的機會很小，答案是 small。')])})

lesson.append({'title': '個性與心情', 'scene': CARDS('feel', 0, 2, 4, 6), 'lines': [
    L(z('個性與心情：popular 是受歡迎的。各個年紀的人都喜歡他的故事，他就是受歡迎的作家。'), e('Mr. Jackson is a very popular writer; people of all ages enjoy his stories.')),
    L(z('shy 是害羞的，lucky 是幸運的，wise 是明智的：不借錢給從來不還錢的人，是明智的。'), board=EX('You were <b>wise</b> not to lend Amy money.', '111 年會考')),
    L(z('happy 前面加上 un，變成 unhappy，不開心的。字首的變化，下一章會教。'), cue=CARDS('feel', 5))],
    'quiz': Q('Amy never gives back what she borrows. You didn’t lend her money. You were ___.', ['wise', 'crazy', 'helpful'], 0, 'feel',
              [z('小問題，改寫自一一一年的會考題。'), e('Amy never gives back what she borrows. You didn’t lend her money. You were, blank.')],
              [z('她借了東西從來不還，你不借錢給她，是明智的，wise。')])})

lesson.append({'title': '常考動作', 'scene': CARDS('act', 0, 1, 2, 3), 'lines': [
    L(z('常考的動作：hide 是隱藏。什麼都告訴哥哥，就是從不隱瞞他。'), e('She never hides anything from him.')),
    L(z('raise 是舉起、抬起：raise your feet，把腳抬起來。pray 是祈禱。'), board=['F', 'hide 隱藏、raise 舉起、pray 祈禱、leave 離開']),
    L(z('leave 是離開，也可以是離職：明天是最後一天上班，大家都不知道他為什麼決定離職。'), e('Nobody knows why he decided to leave.'))],
    'quiz': Q('「把腳抬起來」的英文是？', ['raise your feet', 'hide your feet', 'pack your feet'], 0, 'act',
              [z('小問題：把腳抬起來的英文是哪一個？')],
              [z('raise 是抬起、舉起，raise your feet。')])})

lesson.append({'title': '歸類：找出不同類', 'scene': ODD(10), 'lines': [
    L(z('背完主題，來練歸類。wind、cloud、typhoon、snack，哪一個不同類？')),
    L(z('前三個都是天氣，snack 是點心，屬於食物。先找三個字的共同點，剩下的就是不同類。'), board=['F', '先找三個字的共同點，剩下的就是不同類']),
    L(z('會考的四個選項也常常是同一類，像四個都是身體部位，這時候就要靠句子裡的線索。'), cue=ODD(8))],
    'quiz': Q('neck、tooth、voice、club：哪一個不同類？', ['club', 'neck', 'tooth'], 0, 'body',
              [z('小問題：neck、tooth、voice、club，哪一個不同類？')],
              [z('neck、tooth、voice 都和身體有關，club 是社團，屬於學校。')])})

lesson.append({'title': '看情境猜字：線索指向主題', 'scene': CTX(1), 'lines': [
    L(z('會考字彙題怎麼用主題？先圈線索字。bad cold，重感冒，和身體有關。')),
    L(z('所以答案要在身體的主題裡找：重感冒剛好，身體還很虛弱，weak。'), e('She is still too weak to go mountain climbing with you.'), board=['F', '線索 → 主題 → 在主題裡找答案']),
    L(z('再看一題：蝴蝶、蜜蜂、昆蟲什麼都懂，就是很有知識，knowledge。'), cue=CTX(8))],
    'quiz': Q('Steven wants to be a ___, because he loves to watch people enjoy the food he prepares.', ['cook', 'doctor', 'driver'], 0, 'people',
              [z('小問題，一一零年的會考題。'), e('Steven wants to be a, blank, because he loves to watch people enjoy the food he prepares.')],
              [z('線索是 the food he prepares，喜歡看別人吃他做的菜，所以想當廚師，cook。')])})

lesson.append({'title': '總整理：主題單字', 'scene': PN('sum'), 'lines': [
    L(z('最後整理一下。背單字：圖像、發音、會考例句一起記，同主題的字放在一起。')),
    L(z('考試的時候，先圈線索字，想想它指向哪個主題，再在主題裡找答案，最後代回去讀一遍。'), board=['F', '圈線索 → 想主題 → 選字 → 代回去讀']),
    L(z('每天練一個主題，錯的字到學習紀錄重練。恭喜你學完主題單字！'))],
    'quiz': Q('會考字彙題，第一步先做什麼？', ['先圈空格前後的線索字', '先看哪個選項最長', '直接選認識的字'], 0, 'school',
              [z('最後一題：會考字彙題，第一步先做什麼？')],
              [z('先圈出空格前後的線索字，想想它們指向哪個主題。')])})

demos = [
    {'src': '114 年會考', 'q': 'You may have a long drive because of the terrible ___. There are usually a lot of cars and buses during this time.', 'ans': 'traffic', 'steps': [
        {'t': '看選項：experience、machine、service、traffic 都是名詞、意思不同 → 字彙題。', 'hl': [],
         'say': [z('第一步，看選項：四個都是名詞、意思不同，是字彙題。')]},
        {'t': '圈線索：a long <b>drive</b>、a lot of <b>cars</b> and <b>buses</b> → 主題是「交通」。', 'hl': ['drive', 'cars', 'buses'],
         'say': [z('第二步，圈線索：開很久的車、很多汽車和公車，主題是交通。')]},
        {'t': '在交通主題裡找：交通很糟 → <b>traffic</b>。', 'hl': [],
         'say': [z('交通很糟，所以要開很久，答案是 traffic。')]}]},
    {'src': '105 年會考', 'q': 'Carol sounded happy when we talked on the phone; I could feel joy in her ___.', 'ans': 'voice', 'steps': [
        {'t': '看選項：eyes、mail、smile、voice 都是名詞 → 字彙題。', 'hl': [],
         'say': [z('第一步，四個都是名詞，是字彙題。')]},
        {'t': '圈線索：<b>sounded</b> happy、talked on the <b>phone</b> → 講電話只「聽」得到。', 'hl': ['sounded', 'phone'],
         'say': [z('第二步，線索：聽起來很開心、在講電話，講電話只聽得到聲音。')]},
        {'t': '聽得到的是聲音 → <b>voice</b>（eyes、smile 電話裡看不到 ✗；mail 信件 ✗）。', 'hl': [],
         'say': [z('從聲音裡感覺到她的開心，答案是 voice。')]}]},
    {'src': '111 年會考', 'q': 'Don’t let the children swim in the river. We don’t know how ___ it is. It could be dangerous.', 'ans': 'deep', 'steps': [
        {'t': '看選項：deep、far、long、thick 都是形容詞 → 字彙題。', 'hl': [],
         'say': [z('第一步，四個都是形容詞，是字彙題。')]},
        {'t': '圈線索：<b>swim</b> in the <b>river</b>、<b>dangerous</b> → 主題是「河水、自然」。', 'hl': ['swim', 'river', 'dangerous'],
         'say': [z('第二步，線索：在河裡游泳、可能有危險，主題是河水。')]},
        {'t': '河水不知道多「深」→ <b>deep</b>。', 'hl': [],
         'say': [z('不知道河有多深，所以危險，答案是 deep。')]}]},
    {'src': '106 年會考', 'q': 'Amy’s father is very sick. The doctors can do nothing for him, so Amy went to the temple to ___ for him.', 'ans': 'pray', 'steps': [
        {'t': '看選項：care、count、look、pray 都是動詞 → 字彙題。', 'hl': [],
         'say': [z('第一步，四個都是動詞，是字彙題。')]},
        {'t': '圈線索：very <b>sick</b>、doctors can do <b>nothing</b>、went to the <b>temple</b>。', 'hl': ['sick', 'nothing', 'temple'],
         'say': [z('第二步，線索：病得很重、醫生也沒辦法、去了廟裡。')]},
        {'t': '在廟裡為爸爸做的事 → <b>pray</b> for him（祈禱）。', 'hl': [],
         'say': [z('到廟裡為爸爸祈禱，答案是 pray。')]}]}]

data = {'finish': [z('恭喜你學完主題單字！可以到「主題字卡」每天複習一個主題，或到「會考演練」做真題。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
