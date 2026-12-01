"""產生 G12 主詞動詞一致與長句拆解的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
AGR = lambda i: {'type': 'agr', 'i': i}
SUBJ = lambda i: {'type': 'subj', 'i': i}
SPLIT = lambda i: {'type': 'split', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：主詞動詞一致三原則', 'scene': PN('rules'), 'lines': [
    L(z('嗨，歡迎來到最後一課：主詞動詞一致與長句拆解。主詞是單數，動詞用單數；主詞是複數，動詞用複數。')),
    L(z('判斷單數還是複數，有三個原則。第一，文法一致：看形式。第二，意義一致：看意思。第三，就近原則：看最靠近動詞的主詞。'),
      board=['F', '① 文法一致：看形式 ② 意義一致：看意思 ③ 就近原則：看最近的']),
    L(z('後半課要學：句子很長的時候，怎麼找出真正的主詞和主要動詞。'), board=['N', '長句：先括修飾語，再找主幹'])],
    'quiz': Q('My brother and I ___ in the same school.', ['are', 'am', 'is'], 0, 'and',
              [z('小問題：'), e('My brother and I, blank, in the same school.'), z('空格要填哪一個？')],
              [z('A and B 是兩個人，複數，用 are。')])})

lesson.append({'title': '文法一致：and、each、every、不定代名詞', 'scene': AGR(1), 'lines': [
    L(z('看形式：A and B 是兩個，複數。'), e('Tom and Amy are good friends.')),
    L(z('each、every 後面接單數名詞，動詞用單數。'), e('Each student has a locker.'), cue=AGR(2),
      board=EX('<b>Each</b> student <b>has</b> a locker.', 'each、every ＋ 單數名詞 → 單數')),
    L(z('everyone、nobody、nothing 這些不定代名詞，也都當單數。'), e('Everyone in my class likes Mr. Lin.'), cue=AGR(3),
      board=['F', 'everyone、someone、nobody、nothing、everything → 單數'])],
    'quiz': Q('Nothing ___ in the fridge! Where have all the food and drinks gone?', ['is left', 'is leaving', 'has left', 'to leave'], 0, 'pron',
              [z('小問題，一一一年會考補考的題目。'), e('Nothing, blank, in the fridge! Where have all the food and drinks gone?')],
              [z('Nothing 當單數；食物是被留下的，用被動，答案是 is left。')])})

lesson.append({'title': '動名詞當主詞 → 單數', 'scene': AGR(0), 'lines': [
    L(z('動名詞片語當主詞，說的是「一件事」，所以是單數。'), e('Playing games on the cellphone is popular with students.'),
      board=EX('<b>Playing</b> games on the cellphone <b>is</b> popular.', '主詞是 playing（玩這件事），不是 games')),
    L(z('不要被後面的複數名詞騙了：games 只是 playing 的受詞。')),
    L(z('不定詞片語當主詞也一樣，是單數。'), e('To learn English well is not easy.'), board=['F', '動名詞片語、不定詞片語當主詞 → 單數'])],
    'quiz': Q('Playing sports at least three times a week ___ good for your health.', ['is', 'are', 'has', 'have'], 0, 'ving',
              [z('小問題，一零五年的會考題。'), e('Playing sports at least three times a week, blank, good for your health.')],
              [z('主詞是動名詞片語 Playing sports，一件事，單數，答案是 is。')])})

lesson.append({'title': '附加問句也要找主詞', 'scene': PN('tag'), 'lines': [
    L(z('附加問句要用代名詞代替主詞。動名詞片語是一件事，所以用 it。')),
    L(z('會考考過：在冷天早起不容易，對吧？前面是 is not，附加問句就用 is it。'), e('Getting up early on a cold morning is not easy, is it?'),
      board=EX('Getting up early … <b>is not</b> easy, <b>is it</b>?', '104 年會考')),
    L(z('附加問句的助動詞跟著前面：前面否定，後面肯定。'), board=['F', '前面否定 → 後面肯定；主詞是一件事 → it'])],
    'quiz': Q('Having three cups of coffee a day can’t be bad for our health, ___?', ['can it', 'can they', 'is it', 'are they'], 0, 'ving',
              [z('小問題，一一五年的會考題。'), e('Having three cups of coffee a day can’t be bad for our health, blank?')],
              [z('主詞是動名詞片語，一件事，用 it；前面的助動詞是 can’t，答案是 can it。')])})

lesson.append({'title': '意義一致：看意思', 'scene': AGR(4), 'lines': [
    L(z('有些主詞形式是複數，意思卻是一個整體。十元是一筆錢，所以用單數。'), e('Ten dollars is not enough for lunch.'),
      board=EX('<b>Ten dollars is</b> not enough for lunch.', '金錢、時間、距離看成一個整體 → 單數')),
    L(z('反過來，police 看起來像單數，其實永遠當複數。'), e('The police are looking for the little girl.'), cue=AGR(10)),
    L(z('判斷方法：想一想，說的是一筆數量，還是一個一個的人或東西？'))],
    'quiz': Q('Three hours ___ a long time to wait.', ['is', 'are', 'were'], 0, 'mean',
              [z('小問題：'), e('Three hours, blank, a long time to wait.'), z('空格要填哪一個？')],
              [z('三小時是一段時間，看成一個整體，用 is。')])})

lesson.append({'title': 'a number of 和 the number of', 'scene': AGR(5), 'lines': [
    L(z('the number of 是「…的數目」，主詞是 number，所以單數。'), e('The number of students is growing.')),
    L(z('a number of 是「很多」，等於 many，後面的名詞才是主詞，所以複數。'), e('A number of students are waiting outside.'), cue=AGR(6),
      board=['F', 'the number of → 單數（數目）；a number of ＝ many → 複數'])],
    'quiz': Q('A number of people ___ at the station, but the number of buses ___ small.', ['are; is', 'is; are', 'are; are'], 0, 'mean',
              [z('小問題：'), e('A number of people, blank, at the station, but the number of buses, blank, small.')],
              [z('a number of 是很多，複數 are；the number of 是數目，單數 is。')])})

lesson.append({'title': '就近原則', 'scene': AGR(7), 'lines': [
    L(z('either or、neither nor、not only but also 連接兩個主詞時，動詞看最靠近它的那一個。'), e('Either Tom or his friends are coming.'),
      board=EX('Either Tom or <b>his friends are</b> coming.', '靠近動詞的是 his friends → 複數')),
    L(z('換個順序，Tom 靠近動詞，就變成單數。'), e('Neither his friends nor Tom is coming.'), cue=AGR(8)),
    L(z('記法：誰離動詞近，就聽誰的。'), board=['F', 'either A or B／neither A nor B → 動詞跟著 B'])],
    'quiz': Q('Neither Amy nor her brothers ___ at home.', ['are', 'is', 'am'], 0, 'near',
              [z('小問題：'), e('Neither Amy nor her brothers, blank, at home.'), z('空格要填哪一個？')],
              [z('就近原則，靠近動詞的是 her brothers，複數，用 are。')])})

lesson.append({'title': 'There be 句型', 'scene': AGR(9), 'lines': [
    L(z('There is、There are 的 be 動詞，要看後面的名詞。')),
    L(z('後面有好幾個名詞時，看最靠近的那一個：a book 單數，所以用 is。'), e('There is a book and two pens on the desk.'),
      board=EX('There <b>is a book</b> and two pens on the desk.', '就近原則：看 a book')),
    L(z('注意：表示「有」的時候，There 句型不用 has 或 have。'), board=['W', 'There <s>have</s> <b>are</b> two cats under the table.'])],
    'quiz': Q('There ___ more than twenty clubs in our school. Which one would you like to join?', ['has', 'have', 'is', 'are'], 3, 'there',
              [z('小問題，一零八年的會考題。'), e('There, blank, more than twenty clubs in our school. Which one would you like to join?')],
              [z('後面是 more than twenty clubs，複數，用 are；There 句型不用 has 或 have。')])})

lesson.append({'title': '找真正的主詞：介系詞片語', 'scene': SUBJ(10), 'lines': [
    L(z('主詞後面常常跟著修飾語，像 of、in、with 開頭的介系詞片語。先把它們括起來。')),
    L(z('這雙鞋的價格太高：主詞是 price，不是 shoes。'), e('The price of these shoes is too high.'),
      board=EX('The <b>price</b> (of these shoes) <b>is</b> too high.', '括號裡的只是修飾')),
    L(z('one of 加複數名詞，主詞是 one，用單數。'), e('One of my friends lives in Japan.'), cue=SUBJ(6))],
    'quiz': Q('The housework in Mr. and Mrs. Wang’s family ___ between them and their kids.', ['is shared', 'are shared', 'shares', 'share'], 0, 'long',
              [z('小問題，一一三年的會考題。'), e('The housework in Mr. and Mrs. Wang’s family, blank, between them and their kids.')],
              [z('真正的主詞是 housework，不可數，單數；家事是被分擔的，答案是 is shared。')])})

lesson.append({'title': '找真正的主詞：關係子句', 'scene': SUBJ(3), 'lines': [
    L(z('主詞後面也可能接關係子句。who answered the phone 是修飾，整句的主要動詞是 was。'), e('The girl who answered the phone was Candy.')),
    L(z('會考很常把空格放在主要動詞的位置：先括起子句，再找主詞。'), cue=SUBJ(11),
      board=EX('Students (who want to go on the school trip) <b>should ask</b> their parents first.', '113 年會考')),
    L(z('助動詞後面，一律接原形動詞。'), board=['F', 'can／should ＋ 原形動詞'])],
    'quiz': Q('Can anyone who knows the answer ___ it out loud?', ['say', 'says', 'saying', 'to say'], 0, 'long',
              [z('小問題，一零九年會考補考的題目。'), e('Can anyone who knows the answer, blank, it out loud?')],
              [z('把 who knows the answer 括起來：Can anyone 空格 it out loud，can 後面接原形，答案是 say。')])})

lesson.append({'title': '四步拆長句', 'scene': SPLIT(4), 'lines': [
    L(z('閱讀遇到長句，用四個步驟拆。第一步，找動詞：has hated 是主要動詞，were bitten 在子句裡。')),
    L(z('第二步，找連接詞：since 後面是子句。第三步，括出修飾語：逗號中間的 a blue Japanese robot cat 是同位語。'), cue=PN('steps')),
    L(z('第四步，留下主幹：Doraemon has hated mice，哆啦 A 夢討厭老鼠，再把其他部分加回去。'),
      board=EX('Doraemon (, a blue Japanese robot cat,) <b>has hated</b> mice since …', '主幹：Doraemon has hated mice.'))],
    'quiz': Q('The boy sitting next to Amy looks very tired. 這句的主要動詞是哪一個？', ['looks', 'sitting', 'tired'], 0, 'split',
              [z('小問題：'), e('The boy sitting next to Amy looks very tired.'), z('這句的主要動詞是哪一個？')],
              [z('sitting next to Amy 是修飾 the boy 的分詞片語，主要動詞是 looks。')])})

lesson.append({'title': '平行結構與總整理', 'scene': PN('parallel'), 'lines': [
    L(z('最後一個重點：平行結構。and、or 連接的東西，形式要一樣。'), e('I like to sing and dance.'),
      board=['W', 'I like to sing and <s>dancing</s> <b>dance</b>.']),
    L(z('不定詞後面用 and 連接時，第二個 to 常常省略，直接用原形。'), board=['F', 'to V … and (to) V']),
    L(z('總整理：三原則判斷單複數；長句先括修飾語、再找主幹；and 前後形式一樣。恭喜你，文法全部學完了！'), cue=PN('sum'))],
    'quiz': Q('Josh has planned to make a trip to New York and ___ some of his friends there.', ['visit', 'visits', 'visiting', 'visited'], 0, 'parallel',
              [z('小問題，一零九年的會考題。'), e('Josh has planned to make a trip to New York and, blank, some of his friends there.')],
              [z('and 連接 to make 和 to visit，第二個 to 省略，用原形 visit。')])})

demos = [
    {'src': '106 年會考', 'q': 'All the excuses Nick made ___ a lot about how much he hates to do the job.', 'ans': 'say', 'steps': [
        {'t': '<b>excuses</b> 後面直接接 Nick <b>made</b>（主詞 ＋ 動詞）→ 省略關係代名詞的子句，括起來。', 'hl': ['excuses', 'made'],
         'say': [z('第一步，excuses 後面直接接 Nick made，是省略關係代名詞的子句，先括起來。')]},
        {'t': '主幹：All the excuses ___ a lot → 空格是主要動詞。', 'hl': [],
         'say': [z('第二步，剩下 All the excuses 空格 a lot，空格是整句的主要動詞。')]},
        {'t': 'excuses 複數 → <b>say</b>（saying、to say 不是動詞；which say 多了關係詞 ✗）。', 'hl': [],
         'say': [z('主詞 excuses 是複數，答案是 say。')]}]},
    {'src': '108 年會考', 'q': 'Playing games on the cellphone ___ popular with high school students.', 'ans': 'is', 'steps': [
        {'t': '主詞是 <b>Playing</b> games on the cellphone：動名詞片語。', 'hl': ['Playing'],
         'say': [z('第一步，主詞是 Playing games on the cellphone，是動名詞片語。')]},
        {'t': '<b>games</b> 只是 playing 的受詞，不是主詞。', 'hl': ['games'],
         'say': [z('第二步，games 只是 playing 的受詞，不要被它騙了。')]},
        {'t': '動名詞片語當主詞 → 單數 <b>is</b>（are ✗；being、to be 不是動詞 ✗）。', 'hl': [],
         'say': [z('動名詞片語當主詞是單數，答案是 is。')]}]},
    {'src': '109 年會考補考', 'q': 'Writing stories ___ what my father liked to do best in his younger days.', 'ans': 'was', 'steps': [
        {'t': '主詞 <b>Writing</b> stories：動名詞片語 → 單數。', 'hl': ['Writing'],
         'say': [z('第一步，主詞 Writing stories 是動名詞片語，單數。')]},
        {'t': '時間線索：<b>liked</b>、in his <b>younger</b> days → 過去。', 'hl': ['liked', 'younger'],
         'say': [z('第二步，看時間：liked、in his younger days，說的是過去。')]},
        {'t': '單數 ＋ 過去 → <b>was</b>（were 複數 ✗；have been、has been 現在完成式 ✗）。', 'hl': [],
         'say': [z('單數加過去，答案是 was。')]}]},
    {'src': '自編', 'q': 'Neither the students nor the teacher ___ here yet.', 'ans': 'is', 'steps': [
        {'t': '<b>Neither</b> … nor …：連接兩個主詞 → 就近原則。', 'hl': ['Neither'],
         'say': [z('第一步，Neither nor 連接兩個主詞，用就近原則。')]},
        {'t': '最靠近動詞的是 the <b>teacher</b>（單數）。', 'hl': ['teacher'],
         'say': [z('第二步，最靠近動詞的是 the teacher，單數。')]},
        {'t': '→ <b>is</b>（are 是跟著 students ✗）。', 'hl': [],
         'say': [z('所以動詞用單數，答案是 is。')]}]}]

data = {'finish': [z('恭喜你，十二課文法全部學完了！可以到「四步拆長句」練習拆句子，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
