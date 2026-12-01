"""產生 V4 易混淆字的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
import json, os

def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
CMP = lambda k: {'type': 'cmp', 'k': k}
TWIN = lambda k: {'type': 'twin', 'k': k}
MULTI = lambda w: {'type': 'multi', 'w': w}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：三種易混淆字', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到單字課最後一章：易混淆字。有些字中文意思一樣，英文用法卻不同，像花費，有 spend、cost、take 三種說法。')),
    L(z('有些字拼字很像，像 quiet 安靜的和 quite 相當；還有一些熟悉的字有新的意思，像 save 不只是存錢。'), board=['F', '用法不同、拼字很像、一字多義']),
    L(z('會考很愛考這三種。這一章一組一組比給你看。'))],
    'quiz': Q('quiet 是什麼意思？', ['安靜的', '相當', '安全的'], 0, 'spell',
              [z('小問題：quiet 是什麼意思？')],
              [z('quiet 是安靜的，quite 才是相當。')])})

lesson.append({'title': 'spend、cost、take、pay', 'scene': CMP('cost'), 'lines': [
    L(z('先看「花費」。主詞是人，用 spend 時間加 V-ing；主詞是東西，用 cost。'), e('Charles spent a day in the department store looking for a hat.')),
    L(z('It 開頭，用 It takes 人 時間 to 動詞；付錢買東西，用 pay 錢 for 東西。'), board=['F', '人 spend；東西 cost；It takes；人 pay … for']),
    L(z('一零四年的會考題：Charles 花了一整天在百貨公司找帽子，主詞是人，後面是時間加 looking，所以用 spent。'))],
    'quiz': Q('This bike ___ me 3,000 dollars.', ['cost', 'spent', 'took'], 0, 'cost',
              [z('小問題。'), e('This bike, blank, me 3,000 dollars.')],
              [z('主詞是腳踏車，是東西，用 cost。')])})

lesson.append({'title': 'say、tell、speak、talk', 'scene': CMP('say'), 'lines': [
    L(z('接著是「說」。say 後面接說的話，tell 後面先接人再接事情。'), e('I can’t tell you what I think of the movie.')),
    L(z('speak 後面接語言，speak English；talk 後面要先加 to，talk to people。'), board=['F', 'say 話；tell 人 事；speak 語言；talk to 人']),
    L(z('記住：tell 後面直接接人，say 不行。'))],
    'quiz': Q('Can you ___ me the way to the station?', ['tell', 'say', 'speak'], 0, 'sense',
              [z('小問題。'), e('Can you, blank, me the way to the station?')],
              [z('後面直接接人 me，用 tell。')])})

lesson.append({'title': 'see、look、watch；hear、listen', 'scene': CMP('see'), 'lines': [
    L(z('「看」也有三個：see 是看見，眼睛看到了；look at 是注意去看；watch 是看會動的東西，像電視、比賽。'), e('Look at the picture.')),
    L(z('「聽」有兩個：hear 是聽見，listen to 是專心去聽。'), cue=CMP('hear'), board=['F', 'look at、listen to 要加介系詞']),
    L(z('look 和 listen 後面要先加 at 和 to，才能接東西。'))],
    'quiz': Q('I like to ___ to music before bed.', ['listen', 'hear', 'watch'], 0, 'sense',
              [z('小問題。'), e('I like to, blank, to music before bed.')],
              [z('後面有 to，用 listen to。')])})

lesson.append({'title': 'borrow、lend；lose、miss', 'scene': CMP('borrow'), 'lines': [
    L(z('「借」：borrow 是借入，從別人那裡借來；lend 是借出，借給別人。'), e('You were wise not to lend Amy money.')),
    L(z('看介系詞：borrow from，lend to。'), board=['F', 'borrow 東西 from 人；lend 東西 to 人']),
    L(z('「丟」和「錯過」也常搞混：東西不見用 lose，車子、課、機會沒趕上用 miss。'), cue=CMP('lose'))],
    'quiz': Q('Can I ___ your pen? I’ll give it back soon.', ['borrow', 'lend'], 0, 'verb',
              [z('小問題。'), e('Can I, blank, your pen? I’ll give it back soon.')],
              [z('我向你借，用 borrow。')])})

lesson.append({'title': 'raise、rise', 'scene': CMP('rise'), 'lines': [
    L(z('raise 和 rise 都有往上的意思。raise 是把東西舉起來，後面一定有受詞。'), e('Can you raise your feet a little off the floor?')),
    L(z('rise 是自己往上升，後面不接東西：太陽升起，the sun rises。'), board=['F', 'raise ＋ 東西；rise 自己上升']),
    L(z('一零八年的會考題：Tom 講到鄰居，聲音就升高，his voice rises。'))],
    'quiz': Q('If you know the answer, please ___ your hand.', ['raise', 'rise'], 0, 'verb',
              [z('小問題。'), e('If you know the answer, please, blank, your hand.')],
              [z('後面有受詞 your hand，用 raise。')])})

lesson.append({'title': 'already、yet、still', 'scene': CMP('yet'), 'lines': [
    L(z('already 是已經，用在肯定句；yet 用在否定句是還沒，用在問句是「了嗎」，通常放句尾。'), e('Have you got anything for Joe yet?')),
    L(z('still 是仍然、到現在還。'), board=['F', 'already 已經；yet 還沒、了嗎；still 仍然']),
    L(z('一一三年的會考題：冰箱修好了，如果它仍然很吵，就打電話給我，if it still does。'))],
    'quiz': Q('I haven’t finished my homework ___.', ['yet', 'already', 'still'], 0, 'func',
              [z('小問題。'), e('I haven’t finished my homework, blank.')],
              [z('否定句句尾，還沒，用 yet。')])})

lesson.append({'title': 'another、the other；few', 'scene': CMP('other'), 'lines': [
    L(z('another 是另一個，還有很多可以選；the other 是兩個中的另一個，或剩下的最後一個。'), e('My parents have different hobbies. One enjoys baking; the other enjoys taking pictures.')),
    L(z('一零五年的會考題：父母只有兩個人，一個喜歡烘焙，另一個喜歡拍照，用 the other。'), board=['F', '兩個：One … the other；很多：another']),
    L(z('數量也要小心：few 和 little 是幾乎沒有，a few 和 a little 是有一些。few 接可數，little 接不可數。'), cue=CMP('few'))],
    'quiz': Q('I have two cats. One is white, and ___ is black.', ['the other', 'another', 'others'], 0, 'func',
              [z('小問題。'), e('I have two cats. One is white, and, blank, is black.')],
              [z('只有兩隻，另一隻用 the other。')])})

lesson.append({'title': '拼字雙胞胎：quiet、weather', 'scene': TWIN('quiet'), 'lines': [
    L(z('接著看拼字很像的字。quiet 是安靜的，quite 是相當。紅色的字母就是差別：e 和 t 的位置不一樣。'), e('Please be quiet in the library.')),
    L(z('念念看：quiet 有兩個音節，qui-et；quite 只有一個音節，字尾的 e 不發音。'), board=['F', 'quiet 安靜的；quite 相當']),
    L(z('weather 是天氣，whether 是是否。whether 是 wh 開頭，和 what、when 一樣。'), cue=TWIN('weather'))],
    'quiz': Q('The math test was ___ easy.', ['quite', 'quiet'], 0, 'spell',
              [z('小問題。'), e('The math test was, blank, easy.')],
              [z('相當簡單，用 quite。')])})

lesson.append({'title': '拼字雙胞胎：though、polite', 'scene': TWIN('though'), 'lines': [
    L(z('though 是雖然，through 是穿過，thought 是 think 的過去式。三個字只差一個字母。'), e('I thought the girl was Kate, but it was her sister.')),
    L(z('polite 有禮貌的，popular 受歡迎的，都是 po 開頭，一零四和一零五年的會考都考過。'), cue=TWIN('polite'), board=['F', 'though 雖然；through 穿過；thought 想']),
    L(z('desert 是沙漠，dessert 是甜點，甜點多一個 s。'), cue=TWIN('desert'))],
    'quiz': Q('We had ice cream for ___.', ['dessert', 'desert'], 0, 'spell',
              [z('小問題。'), e('We had ice cream for, blank.')],
              [z('冰淇淋是甜點，dessert，有兩個 s。')])})

lesson.append({'title': '一字多義：save、keep', 'scene': MULTI('save'), 'lines': [
    L(z('最後看一字多義。save 不只是存錢：一零九年的會考題，電話買票省下很多時間，是節省；一一零年，想挽救媽媽留下的書店。'), e('It saves us a lot of time.')),
    L(z('keep 也有好幾個意思：一一五年的會考題，she even keeps a snake as a pet，是養一條蛇當寵物。'), cue=MULTI('keep'), board=['F', '熟字新意思：看上下文決定']),
    L(z('miss 可以是想念、錯過，也可以是缺課。看到熟悉的字，也要看上下文。'), cue=MULTI('miss'))],
    'quiz': Q('Tara even keeps a snake as a pet. 這裡的 keeps 是什麼意思？', ['養', '保持', '一直'], 0, 'multi',
              [z('小問題。'), e('Tara even keeps a snake as a pet.'), z('這裡的 keeps 是什麼意思？')],
              [z('當寵物，keep 是養。')])})

lesson.append({'title': '總整理：易混淆字', 'scene': PN('sum'), 'lines': [
    L(z('最後整理一下。第一看主詞：人用 spend，東西用 cost。第二看後面：有受詞用 raise，有 to 用 listen。')),
    L(z('第三看拼字，quiet 和 quite 差一個字母；第四看上下文，save、miss、keep 都有好幾個意思。'), board=['F', '看主詞 → 看後面 → 看拼字 → 看上下文']),
    L(z('恭喜你學完四章單字課！'))],
    'quiz': Q('Mom ___ 500 dollars for the shoes.', ['paid', 'spent', 'cost'], 0, 'cost',
              [z('最後一題。'), e('Mom, blank, 500 dollars for the shoes.')],
              [z('後面是 for the shoes，pay 錢 for 東西，用 paid。')])})

demos = [
    {'src': '104 年會考', 'q': 'Charles ___ a day in the department store looking for a hat for his wife.', 'ans': 'spent', 'steps': [
        {'t': '看主詞：<b>Charles</b> 是人；後面是時間 <b>a day</b> ＋ <b>looking</b>（V-ing）。', 'hl': ['Charles', 'looking'],
         'say': [z('第一步，主詞 Charles 是人，後面是一天，再加上 looking。')]},
        {'t': '人 ＋ spend ＋ 時間 ＋ V-ing；cost 的主詞要是東西，saw、made 意思不對。', 'hl': [],
         'say': [z('第二步，人加 spend 加時間加 V-ing；cost 的主詞要是東西。')]},
        {'t': '答案 <b>spent</b>：Charles 花了一整天找帽子。', 'hl': [],
         'say': [z('答案是 spent。')]}]},
    {'src': '105 年會考', 'q': 'My parents have different hobbies. One enjoys baking; ___ enjoys taking pictures.', 'ans': 'the other', 'steps': [
        {'t': '看數量：<b>parents</b> 父母只有兩個人。', 'hl': ['parents'],
         'say': [z('第一步，看數量：父母只有兩個人。')]},
        {'t': '兩個中，一個用 <b>One</b>，另一個用 <b>the other</b>；another 用在還有很多的時候。', 'hl': ['One'],
         'say': [z('第二步，兩個中，一個是 One，另一個是 the other。')]},
        {'t': '答案 <b>the other</b>：一個喜歡烘焙，另一個喜歡拍照。', 'hl': [],
         'say': [z('答案是 the other。')]}]},
    {'src': '109 年會考', 'q': 'Can you ___ your feet a little off the floor? I want to see if my keys are under the sofa.', 'ans': 'raise', 'steps': [
        {'t': '看後面：空格後面有受詞 <b>your feet</b>。', 'hl': ['feet'],
         'say': [z('第一步，空格後面有受詞 your feet。')]},
        {'t': '看上下文：想看鑰匙是不是在 <b>sofa</b> 下面 → 要把腳抬起來。', 'hl': ['keys', 'sofa'],
         'say': [z('第二步，想看鑰匙在不在沙發下面，要把腳抬起來。')]},
        {'t': '把東西抬高 → <b>raise</b>（rise 後面不能接東西）。', 'hl': [],
         'say': [z('把腳抬高，答案是 raise。')]}]},
    {'src': '115 年會考', 'q': 'Tara enjoys being with all kinds of animals; she even ___ a snake as a pet.', 'ans': 'keeps', 'steps': [
        {'t': '找線索：喜歡各種 <b>animals</b>，還把蛇當 <b>pet</b>（寵物）。', 'hl': ['animals', 'pet'],
         'say': [z('第一步，線索：喜歡各種動物，還把蛇當寵物。')]},
        {'t': '熟字新意思：<b>keep</b> 除了「保持」，還有「養（動物）」。', 'hl': [],
         'say': [z('第二步，keep 除了保持，也有養動物的意思。')]},
        {'t': '答案 <b>keeps</b>：她甚至養了一條蛇當寵物。', 'hl': [],
         'say': [z('答案是 keeps。')]}]}]

data = {'finish': [z('恭喜你學完易混淆字，四章單字課全部完成！可以到「用法比一比」「拼字雙胞胎」「一字多義」多練幾題，或到「會考演練」做真題。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
