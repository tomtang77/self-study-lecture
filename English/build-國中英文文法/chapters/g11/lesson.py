"""產生 G11 關係子句的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
CMB = lambda i: {'type': 'cmb', 'i': i}
PICK = lambda i: {'type': 'pick', 'i': i}
OMIT = lambda i: {'type': 'omit', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：關係子句像形容詞', 'scene': PN('what'), 'lines': [
    L(z('嗨，歡迎來到第十一課：關係子句。關係子句的作用像形容詞，用來說明「是哪一個人、哪一個東西」。')),
    L(z('形容詞放在名詞前面，例如 the tall girl；關係子句比較長，放在名詞後面。'), e('The girl who answered the phone was Candy.'),
      board=EX('the girl <b>who answered the phone</b>', '接電話的那個女孩')),
    L(z('被修飾的名詞叫做「先行詞」，who、which、that 這些字叫做「關係詞」。'), board=['F', '先行詞 ＋ 關係詞 ＋ 子句']),
    L(z('這一課要學：怎麼合併句子、怎麼選關係詞、什麼時候可以省略。'), board=['N', '① 合併句子 ② 選關係詞 ③ 省略與動詞'])],
    'quiz': Q('The girl ___ is singing is my sister.', ['who', 'which', 'where'], 0, 'who',
              [z('小問題：'), e('The girl, blank, is singing is my sister.'), z('空格要填哪一個？')],
              [z('先行詞 the girl 是人，用 who。')])})

lesson.append({'title': '兩步驟合併句子', 'scene': CMB(2), 'lines': [
    L(z('兩個句子怎麼合成一句？第一步，找出重複的人或物：It 就是 a dog。')),
    L(z('第二步，把 It 換成關係詞 which，整個子句接在 a dog 後面。'), e('I have a dog which has long ears.'),
      board=EX('I have a dog. <s>It</s> has long ears. → I have a dog <b>which</b> has long ears.', '我有一隻耳朵很長的狗。')),
    L(z('先行詞在句首的時候，子句會插在主詞和主要動詞中間。'), e('Do you know the woman who lives next door to Ken?'), cue=CMB(11),
      board=['F', '先行詞 ＋ 關係子句 ＋ 主要動詞 …']),
    L(z('記得：整句只有一個主要動詞，子句裡的動詞不算。'))],
    'quiz': Q('Students ___ to go on the school trip should ask their parents first.', ['who want', 'want', 'who they want', 'what they want'], 0, 'who',
              [z('小問題，一一三年的會考題。'), e('Students, blank, to go on the school trip should ask their parents first.')],
              [z('主要動詞是 should ask，所以空格是修飾 students 的子句；人用 who，who 已經是主詞，不能再加 they，答案是 who want。')])})

lesson.append({'title': 'who：先行詞是人', 'scene': PN('pick'), 'lines': [
    L(z('關係詞怎麼選？先看先行詞。先行詞是人，用 who；是事物或動物，用 which；兩種都可以用 that。'), board=['F', '人 → who／that；事物、動物 → which／that']),
    L(z('住在 Ken 隔壁的女士：先行詞 the woman 是人，所以用 who。'), e('The woman who lives next door to Ken is a stranger to him.'), cue=PICK(13)),
    L(z('who 在子句裡當主詞，後面直接接動詞；不要再多加 she。'), board=['W', 'the woman who <s>she</s> lives next door'])],
    'quiz': Q('I thought the girl ___ was Kate, but it was her sister, Candy.', ['answered the phone', 'she answered the phone', 'who answered the phone', 'and answered the phone'], 2, 'who',
              [z('小問題，一一五年的會考題。'), e('I thought the girl, blank, was Kate, but it was her sister, Candy.')],
              [z('主要動詞是 was，空格是修飾 the girl 的子句，人用 who，答案是 who answered the phone。')])})

lesson.append({'title': 'which：先行詞是事物、動物', 'scene': PICK(1), 'lines': [
    L(z('先行詞是動物或事物，用 which 或 that。'), e('I have a dog which has long ears.')),
    L(z('which 也可以在子句裡當受詞。我昨天買的書：it 換成 that，搬到子句最前面。'), cue=CMB(3),
      board=EX('This is the book <b>that</b> I bought yesterday.', '不寫 that I bought it：it 已經被 that 取代')),
    L(z('被取代的代名詞，不能再留在子句裡。'), board=['W', 'the book that I bought <s>it</s>'])],
    'quiz': Q('I have a cat ___ has blue eyes.', ['which', 'who', 'where'], 0, 'which',
              [z('小問題：'), e('I have a cat, blank, has blue eyes.'), z('空格要填哪一個？')],
              [z('先行詞 a cat 是動物，用 which。')])})

lesson.append({'title': 'whose：所有格', 'scene': CMB(5), 'lines': [
    L(z('如果第二句是 his、her、its 這種所有格，就換成 whose。'), e('I have a friend whose father is a doctor.'),
      board=EX('I have a friend. <s>His</s> father is a doctor. → a friend <b>whose</b> father …', '我有一個爸爸是醫生的朋友。')),
    L(z('whose 後面一定直接接名詞，意思是「…的」。事物也可以用 whose。'), e('The book whose cover is red is mine.'), cue=PICK(11),
      board=['F', 'whose ＋ 名詞（不再加 his、her）'])],
    'quiz': Q('Do you know the boy ___ bike was stolen?', ['whose', 'who', 'which'], 0, 'whose',
              [z('小問題：'), e('Do you know the boy, blank, bike was stolen?'), z('空格要填哪一個？')],
              [z('「男孩的」腳踏車，空格後面直接接名詞 bike，用 whose。')])})

lesson.append({'title': '關係子句一定要有先行詞', 'scene': PN('one'), 'lines': [
    L(z('關係子句是用來修飾名詞的，所以前面一定要有名詞當先行詞。')),
    L(z('「他就是打破窗戶的人」：is 後面先放名詞 the one，「那個人」，再接 who。'), e('He is the one who broke the window.'),
      board=EX('He is <b>the one who</b> broke the window.', 'the one ＝ 那個人')),
    L(z('不能直接寫 He is who broke the window。'), board=['W', 'He is <s>who</s> broke the window.'])],
    'quiz': Q('Scott wasn’t sure if the young woman before him was ___ pulled him out of a car on fire.', ['who', 'the one', 'the one she', 'the one who'], 3, 'who',
              [z('小問題，一一二年的會考題。'), e('Scott wasn’t sure if the young woman before him was, blank, pulled him out of a car on fire.')],
              [z('was 後面要先有名詞 the one，再用 who 引導子句說明，答案是 the one who。')])})

lesson.append({'title': '只能用 that 的情況', 'scene': PN('only'), 'lines': [
    L(z('有幾種先行詞，習慣上只用 that：有最高級或序數，像 the best、the first。'), e('This is the best movie that I have ever seen.'), cue=PICK(3)),
    L(z('先行詞是 all、anything、everything，或有 the only 的時候。'), board=['F', '最高級、序數、the only、all、anything → that']),
    L(z('還有先行詞同時有人和動物，像 the man and his dog，也只能用 that。'))],
    'quiz': Q('This is the most beautiful place ___ I have ever visited.', ['that', 'who', 'where'], 0, 'only',
              [z('小問題：'), e('This is the most beautiful place, blank, I have ever visited.'), z('空格要填哪一個？')],
              [z('先行詞有最高級 the most beautiful，而且 visited 後面缺受詞，不能用 where，答案是 that。')])})

lesson.append({'title': '關係副詞 where、when', 'scene': PICK(4), 'lines': [
    L(z('先行詞是地點，而且後面是完整的句子，用 where。'), e('This is the park where we often play.'),
      board=EX('This is the park <b>where</b> we often play.', 'we often play 是完整的句子')),
    L(z('先行詞是時間，用 when。'), e('I still remember the day when I met you.'), cue=CMB(10)),
    L(z('小心陷阱：如果子句缺受詞，就算先行詞是地點，也要用 which 或 that。'),
      board=['W', 'This is the house <s>where</s> <b>which</b> my grandpa built.（built 缺受詞）'])],
    'quiz': Q('Taipei is the city ___ I was born.', ['where', 'which', 'who'], 0, 'adv',
              [z('小問題：'), e('Taipei is the city, blank, I was born.'), z('空格要填哪一個？')],
              [z('先行詞 the city 是地點，I was born 是完整的句子，用 where。')])})

lesson.append({'title': '子句裡的動詞跟著先行詞', 'scene': PN('verb'), 'lines': [
    L(z('關係子句裡的動詞，單複數要跟著先行詞。the boy 單數，用 lives；the boys 複數，用 live。'), e('The boy who lives next door is my classmate.')),
    L(z('如果先行詞是「被」做的，子句要用被動。手機是被製造的，先行詞複數，所以是 are made。'), cue=CMB(7),
      board=EX('The cellphones that <b>are made</b> in that country are good but expensive.', '110 年會考補考')),
    L(z('判斷方法：把關係詞換回先行詞，讀讀看：手機製造？還是手機被製造？'), board=['F', '關係詞 ＝ 先行詞：單複數、主動被動都跟著它'])],
    'quiz': Q('The police haven’t found the little girl who ___ at a supermarket.', ['took away', 'taken away', 'has taken away', 'was taken away'], 3, 'verb',
              [z('小問題，一一一年的會考題。'), e('The police haven’t found the little girl who, blank, at a supermarket.')],
              [z('小女孩是被帶走的，子句用被動，先行詞單數，答案是 was taken away。')])})

lesson.append({'title': '省略關係代名詞', 'scene': OMIT(0), 'lines': [
    L(z('關係代名詞如果在子句裡當受詞，就可以省略。'), e('The book I bought yesterday is interesting.'),
      board=EX('The book (that) I bought yesterday is interesting.', 'that 後面有主詞 I → that 是受詞')),
    L(z('怎麼判斷？看關係代名詞後面：已經有主詞，它就是受詞，可以省略。'), board=['F', '關係代名詞 ＋ 主詞 ＋ 動詞 → 可以省略']),
    L(z('後面直接接動詞，它就是主詞，不能省略。'), cue=OMIT(1), board=['W', 'The girl <s>who</s> answered the phone …（不能省）'])],
    'quiz': Q('Fiona loves listening to her children sing songs ___ at school.', ['are learned', 'that learned', 'they learned', 'that they are learned'], 2, 'omit',
              [z('小問題，一一零年的會考題。'), e('Fiona loves listening to her children sing songs, blank, at school.')],
              [z('songs that they learned，that 當受詞被省略了，子句要有自己的主詞 they，答案是 they learned。')])})

lesson.append({'title': '省略之後，找主要動詞', 'scene': OMIT(4), 'lines': [
    L(z('省略之後，名詞後面直接接「主詞加動詞」，就是一個關係子句。'), e('The man you met yesterday is my uncle.')),
    L(z('會考很愛考：先把子句括起來，再找整句的主要動詞。'), cue=OMIT(6),
      board=EX('All the excuses (Nick made) <b>say</b> a lot about him.', '主詞 excuses 複數 → say')),
    L(z('子句裡如果有介系詞，像 be famous for、talk about，介系詞要留在後面。'), board=['F', 'the movie (that) he is famous <b>for</b>'])],
    'quiz': Q('Actor David Piper became tired of talking about the movie ___ after he was interviewed about it many times.', ['he is famous', 'that he is famous', 'that is famous for', 'he is famous for'], 3, 'omit',
              [z('小問題，一零四年的會考題。'), e('Actor David Piper became tired of talking about the movie, blank, after he was interviewed about it many times.')],
              [z('the movie that he is famous for，that 當 for 的受詞被省略了，for 要留著，答案是 he is famous for。')])})

lesson.append({'title': '總整理', 'scene': PN('sum'), 'lines': [
    L(z('總整理。選關係詞：人用 who、事物用 which、所有格用 whose；最高級等情況只能用 that。')),
    L(z('地點用 where、時間用 when，後面要是完整的句子。')),
    L(z('當受詞可以省略；子句裡的動詞，單複數和主被動都跟著先行詞。'), board=['N', '① who／which／whose／that ② where／when ③ 省略與動詞'])],
    'quiz': Q('The man is my uncle. You met him yesterday. → The man ___ yesterday is my uncle.', ['you met', 'you met him', 'who met'], 0, 'omit',
              [z('小問題：把兩句合成一句。'), e('The man, blank, yesterday is my uncle.'), z('空格要填哪一個？')],
              [z('him 被省略的關係代名詞取代，不能再留著；man 是被你遇到的人，答案是 you met。')])})

demos = [
    {'src': '106 年會考', 'q': 'All the excuses Nick made ___ a lot about how much he hates to do the job.', 'ans': 'say', 'steps': [
        {'t': '<b>excuses</b> 後面直接接 Nick <b>made</b>：省略關係代名詞的子句（the excuses that Nick made）。', 'hl': ['excuses', 'made'],
         'say': [z('第一步，excuses 後面直接接 Nick made，主詞加動詞，是省略了關係代名詞的子句。')]},
        {'t': '把子句括起來：All the excuses (Nick made) ___ a lot → 空格是整句的主要動詞。', 'hl': [],
         'say': [z('第二步，把子句括起來，空格就是整句的主要動詞。')]},
        {'t': '主詞 excuses 複數，現在式 → <b>say</b>（saying、which say、to say ✗）。', 'hl': [],
         'say': [z('主詞 excuses 是複數，用 say，答案是 say。')]}]},
    {'src': '110 年會考補考', 'q': 'The cellphones that ___ in that country are good but expensive.', 'ans': 'are made', 'steps': [
        {'t': '主要動詞是 <b>are</b> good；that ___ in that country 是修飾 cellphones 的子句。', 'hl': ['are'],
         'say': [z('第一步，整句的主要動詞是 are good，that 後面的空格在子句裡。')]},
        {'t': '把 that 換回先行詞：<b>cellphones</b> 是「被」製造的 → 被動。', 'hl': ['cellphones'],
         'say': [z('第二步，把 that 換回先行詞 cellphones，手機是被製造的，要用被動。')]},
        {'t': '先行詞複數 → <b>are made</b>（make、are making、have made 都是主動 ✗）。', 'hl': [],
         'say': [z('先行詞是複數，答案是 are made。')]}]},
    {'src': '自編', 'q': 'I have a friend ___ father is a doctor.', 'ans': 'whose', 'steps': [
        {'t': '先行詞是 <b>friend</b>（人）。', 'hl': ['friend'],
         'say': [z('第一步，先行詞是 friend，是人。')]},
        {'t': '空格後面直接接名詞 <b>father</b>：「朋友的」爸爸。', 'hl': ['father'],
         'say': [z('第二步，空格後面直接接名詞 father，意思是朋友的爸爸。')]},
        {'t': '所有格 → <b>whose</b>（who、which、that 後面不能直接接名詞 ✗）。', 'hl': [],
         'say': [z('表示所有格用 whose，答案是 whose。')]}]},
    {'src': '自編', 'q': 'This is the house ___ my grandpa built in 1990.', 'ans': 'which', 'steps': [
        {'t': '先行詞 <b>house</b> 是地點，很容易想選 where。', 'hl': ['house'],
         'say': [z('第一步，先行詞 house 看起來是地點，很容易想選 where。')]},
        {'t': '看子句：my grandpa <b>built</b> ___？built 後面缺受詞（蓋了什麼）。', 'hl': ['built'],
         'say': [z('第二步，看子句：爺爺蓋了什麼？built 後面缺受詞。')]},
        {'t': '缺受詞 → 用 <b>which</b>（或 that）；where 後面要是完整的句子 ✗。', 'hl': [],
         'say': [z('子句缺受詞，要用 which，答案是 which。')]}]}]

data = {'finish': [z('恭喜你，關係子句全部學完了！可以到「合併句子」看兩步驟動畫，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
