"""產生 G7 被動語態的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
FL = lambda i: {'type': 'flip', 'i': i}
JG = lambda i: {'type': 'judge', 'i': i}
TF = lambda key, pl=False: {'type': 'tf', 'key': key, 'pl': pl}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：「被」做的那一方', 'scene': PN('when'), 'lines': [
    L(z('嗨，歡迎來到第七課：被動語態。中文說「歌被寫出來」「照片被拍」，英文也有一樣的說法，就是被動語態。')),
    L(z('比較這兩句。主動：王鑫寫了這首歌。'), e('Wang Xin wrote the song.'), board=EX('Wang Xin <b>wrote</b> the song.', '王鑫寫了這首歌。（主動）')),
    L(z('被動：這首歌是王鑫寫的。主詞變成「歌」，歌是被寫的那一方。'), e('The song was written by Wang Xin.'),
      board=EX('The song <b>was written</b> by Wang Xin.', '這首歌是王鑫寫的。（被動）')),
    L(z('被動語態的公式只有一個：be 動詞加過去分詞。這一課會學什麼時候用被動、怎麼改寫，還有各種時態的被動。'),
      board=['F', '被動 ＝ be ＋ 過去分詞（p.p.）'])],
    'quiz': Q('The song ___ by Wang Xin.', ['wrote', 'was written', 'writes'], 1, 'when',
              [z('小問題：'), e('The song, blank, by Wang Xin.'), z('空格要填哪一個？')],
              [z('歌是被寫的，要用被動，be 加過去分詞：was written。')])})

lesson.append({'title': '什麼時候用被動', 'scene': JG(0), 'lines': [
    L(z('怎麼判斷要不要用被動？把主詞和動詞連起來說一遍。「照片拍」說不通，「照片被拍」才說得通，就用被動。'),
      board=['F', '主詞＋動詞說一遍：「去做」→ 主動；「被做」→ 被動']),
    L(e('If such photos are taken in a fine mist, there seems to be magic in them.'),
      board=EX('If such photos <b>are taken</b> in a fine mist, …', '如果這種照片是在薄霧中拍的，看起來就像有魔法。')),
    L(z('再看這句：Jason 叔叔昨晚被派去幫忙。Jason 不是自己派自己，是被派去，所以用 was sent。'), e('Last night, Uncle Jason was sent to help an old couple.'), cue=JG(1),
      board=['N', 'Jason「派」✗　Jason「被派去」✓ → was sent']),
    L(z('對比一下：他們回來的時候。「他們回來」說得通，是自己做的，就用主動。'), e('When they returned, Uncle Jason told me they saved a pet.'), cue=JG(2),
      board=['N', '他們「回來」✓ → 主動 returned'])],
    'quiz': Q('The housework in Mr. and Mrs. Wang’s family ___ between them and their kids. Everyone’s got their own job to do.',
              ['is shared', 'are shared', 'shares', 'share'], 0, 'pres',
              [z('小問題，一一三年的會考題。'), e('The housework in Mr. and Mrs. Wang’s family, blank, between them and their kids. Everyone’s got their own job to do.')],
              [z('家事是被分擔的，用被動。housework 是不可數名詞，當單數，所以用 is shared。')])})

lesson.append({'title': '被動的公式：be + 過去分詞', 'scene': PN('formula'), 'lines': [
    L(z('被動語態的時態，表現在 be 動詞上。現在式用 am、is、are。'), e('The room is cleaned every day.'), cue=TF('pres'),
      board=EX('The room <b>is cleaned</b> every day.', '房間每天都會被打掃。')),
    L(z('過去式用 was、were。'), e('The room was cleaned yesterday.'), cue=TF('past'),
      board=EX('The room <b>was cleaned</b> yesterday.', '房間昨天被打掃了。')),
    L(z('未來式用 will be。'), e('The room will be cleaned tomorrow.'), cue=TF('fut'),
      board=EX('The room <b>will be cleaned</b> tomorrow.', '房間明天會被打掃。')),
    L(z('be 還要跟主詞的單複數一致：rooms 是複數，就用 are。'), e('The rooms are cleaned every day.'), cue=TF('pres', True),
      board=['F', '單數 is／was；複數 are／were；未來都是 will be']),
    L(z('頻率副詞 often、always 放在 be 動詞後面。會考考過：歌手們常常在這裡被看到。'),
      board=['N', 'Popular singers <b>are often seen</b> here. ── 107 年會考'])],
    'quiz': Q('Many famous people visit this restaurant. Popular singers like A-mei and Jay Chou ___ here with their friends.',
              ['to be often seen', 'often seen', 'are often seen', 'and are often seen'], 2, 'pres',
              [z('小問題，一零七年的會考題。'), e('Many famous people visit this restaurant. Popular singers like A-mei and Jay Chou, blank, here with their friends.')],
              [z('歌手是被看到的，句子又缺動詞，要用被動 are seen；頻率副詞 often 放在 be 動詞後面，答案是 are often seen。')])})

lesson.append({'title': '過去分詞怎麼變', 'scene': PN('pp'), 'lines': [
    L(z('被動一定要用過去分詞。規則動詞直接加 ed。'), e('clean, cleaned, cleaned'), board=['F', '規則：clean → cleaned；plant → planted']),
    L(z('不規則動詞要背，最常考的是 take、write、speak。'), e('take, took, taken'), board=['F', 'take → taken；write → written；speak → spoken']),
    L(e('write, wrote, written')),
    L(z('有些過去式和過去分詞一樣，像 send 變 sent，hold 變 held。'), e('hold, held, held'), board=['F', 'send → sent；hold → held；build → built']),
    L(z('還有三態同形的字：hit、hurt、put，三個都一樣。'), e('hit, hit, hit'), board=['N', 'hit、hurt、put：原形＝過去式＝過去分詞'])],
    'quiz': Q('write 的過去分詞是哪一個？', ['wrote', 'written', 'writed'], 1, 'flip',
              [z('小問題：write 的過去分詞是哪一個？')],
              [z('write、wrote、written，過去分詞是 written。')])})

lesson.append({'title': '主動變被動：三步驟', 'scene': FL(0), 'lines': [
    L(z('把主動句改成被動句，只要三步。第一步，把受詞 the song 搬到句首，當新的主詞。')),
    L(z('第二步，動詞改成 be 加過去分詞，時態跟原句一樣。wrote 是過去式，主詞 the song 是單數，所以是 was written。'),
      board=['F', '時態不變：wrote（過去式）→ was written']),
    L(z('第三步，原來的主詞放到 by 後面。'), e('The song was written by Wang Xin.'), board=EX('The song was written <b>by Wang Xin</b>.', '這首歌是王鑫寫的。')),
    L(z('再看一句：學生每天打掃教室。'), e('The students clean the classroom every day.'), cue=FL(1)),
    L(z('改成被動：教室每天由學生打掃。'), e('The classroom is cleaned by the students every day.'),
      board=EX('The classroom <b>is cleaned</b> by the students every day.', '教室每天由學生打掃。（clean 是現在式 → is cleaned）'))],
    'quiz': Q('My grandpa planted these trees. → These trees ___ by my grandpa.', ['was planted', 'were planted', 'planted'], 1, 'flip',
              [z('小問題：'), e('My grandpa planted these trees.'), z('改成被動：'), e('These trees, blank, by my grandpa.')],
              [z('planted 是過去式，新主詞 these trees 是複數，所以用 were planted。')])})

lesson.append({'title': '主動變被動：受格與省略', 'scene': FL(7), 'lines': [
    L(z('如果原來的主詞、受詞是代名詞，位置換了，形式也要換。me 搬到句首當主詞，要變成主格 I；she 放到 by 後面，要變成受格 her。'),
      board=['F', 'me → I（主格）；she → by her（受格）']),
    L(e('I was invited to the party by her.'), board=EX('<b>I</b> was invited to the party by <b>her</b>.', '我被她邀請去參加派對。')),
    L(z('如果是誰做的不重要，或是指一般人，像 people、they、we，by 那一段可以省略。'), cue=FL(4),
      board=['N', 'People speak English all over the world. → English <b>is spoken</b> all over the world.']),
    L(e('English is spoken all over the world.')),
    L(z('未來式也一樣：我們下週要舉辦演講比賽，改成被動，用 will be held，by us 省略。'), e('An English speech contest will be held next week.'), cue=FL(3),
      board=EX('An English speech contest <b>will be held</b> next week.', '下週將舉辦英語演講比賽。'))],
    'quiz': Q('She invited me to the party. → ___ was invited to the party by her.', ['Me', 'I', 'She'], 1, 'flip',
              [z('小問題：'), e('She invited me to the party.'), z('改成被動，空格要填什麼？'), e('Blank, was invited to the party by her.')],
              [z('受詞 me 搬到句首當主詞，要改成主格 I。')])})

lesson.append({'title': '過去式的被動', 'scene': FL(5), 'lines': [
    L(z('會考最常考過去式的被動。哆啦A夢討厭老鼠，因為牠的耳朵被老鼠咬過。耳朵是複數，所以用 were bitten。'),
      e('Doraemon’s ears were bitten by a mouse.'), board=EX('Doraemon’s ears <b>were bitten</b> by a mouse.', '哆啦A夢的耳朵被老鼠咬了。── 112 年會考')),
    L(z('小女孩回家路上被卡車撞到。hit 三態同形，was hit。'), e('The little girl was hit by a truck.'), cue=FL(6),
      board=EX('The little girl <b>was hit</b> by a truck.', '小女孩被卡車撞到了。── 106 年會考')),
    L(z('被動也可以放在關係子句裡。警察還沒找到在超市被帶走的小女孩。'), board=['N', 'the little girl who <b>was taken away</b> at a supermarket ── 111 年會考']),
    L(z('看到 by 加一個人或東西，通常就是被動的線索。'), board=['F', '線索：by ＋ 做動作的人或東西 → 被動'])],
    'quiz': Q('Doraemon, a blue Japanese robot cat, has hated mice since his ears ___ by a mouse.', ['bit', 'bite', 'were bitten', 'have bitten'], 2, 'past',
              [z('小問題，一一二年的會考題。'), e('Doraemon, a blue Japanese robot cat, has hated mice since his ears, blank, by a mouse.')],
              [z('耳朵是被老鼠咬的，用被動；since 後面是過去發生的事，用過去式；ears 是複數，答案是 were bitten。')])})

lesson.append({'title': '被動的否定與疑問', 'scene': PN('neg'), 'lines': [
    L(z('被動的否定句，在 be 後面加 not。'), e('The song was not written in 2020.'), board=EX('The song <b>was not</b> written in 2020.', '這首歌不是二零二零年寫的。')),
    L(z('是非問句，把 be 搬到主詞前面。'), e('Was the song written by Wang Xin?'), board=EX('<b>Was</b> the song written by Wang Xin?', '這首歌是王鑫寫的嗎？')),
    L(z('疑問詞問句：疑問詞，加 be，加主詞，再加過去分詞。'), e('Where were these photos taken?'),
      board=EX('Where <b>were</b> these photos <b>taken</b>?', '這些照片是在哪裡拍的？')),
    L(z('注意 be 還是要跟主詞一致：photos 是複數，問過去的事就用 were。'), board=['N', 'Where <b>were</b> these photos taken?（photos 複數、過去）'])],
    'quiz': Q('—Where ___ these photos ___? —In Yunnan, last summer.', ['did; take', 'were; taken', 'are; taken'], 1, 'past',
              [z('小問題：'), e('Where, blank, these photos, blank? In Yunnan, last summer.'), z('兩個空格依序填什麼？')],
              [z('照片是被拍的，用被動；last summer 是過去，photos 是複數，所以是 were taken。')])})

lesson.append({'title': '進行式、完成式、助動詞的被動', 'scene': PN('tenses'), 'lines': [
    L(z('其他時態也能被動，公式一樣：be 的部分照時態變，過去分詞不變。進行式用 is being 加過去分詞。'), e('The room is being cleaned now.'), cue=TF('prog'),
      board=EX('The room <b>is being cleaned</b> now.', '房間現在正在被打掃。')),
    L(z('完成式用 has been 加過去分詞。'), e('The room has already been cleaned.'), cue=TF('perf'),
      board=EX('The room <b>has already been cleaned</b>.', '房間已經打掃好了。')),
    L(z('助動詞的被動：助動詞加 be，再加過去分詞。'), e('The room must be cleaned today.'), cue=TF('modal'),
      board=EX('The room <b>must be cleaned</b> today.', '房間今天一定要打掃。')),
    L(z('會考考過：工廠多年來把垃圾丟進河裡，現在必須採取行動。take action 改成被動，就是 action must be taken。'), cue=FL(10),
      board=['N', 'Now <b>action must be taken</b> to stop this. ── 107 年會考'])],
    'quiz': Q('The bridge ___ now. You can’t walk on it.', ['is building', 'is being built', 'was built'], 1, 'perf',
              [z('小問題：'), e('The bridge, blank, now. You can’t walk on it.'), z('空格要填哪一個？')],
              [z('橋是被蓋的，又是現在正在進行，用進行式被動 is being built。')])})

lesson.append({'title': 'to be + p.p. 和 being + p.p.', 'scene': PN('nonfin'), 'lines': [
    L(z('有些動詞後面接不定詞 to V，像 like、want。如果意思是「被」做，就用 to be 加過去分詞。'),
      board=['F', 'like ＋ to V → 被動：like to be told']),
    L(z('會考考過：Alison 不喜歡被別人告訴她該做什麼。'), e('Alison doesn’t like to be told what to do.'),
      board=EX('Alison doesn’t like <b>to be told</b> what to do.', 'Alison 不喜歡被告知該做什麼。── 109 年會考')),
    L(z('動名詞也一樣，被動用 being 加過去分詞。我的狗喜歡被梳毛。'), e('My dog loves being brushed.'),
      board=EX('My dog Jimmy loves <b>being brushed</b> with a comb.', '我的狗 Jimmy 喜歡被梳毛。── 105 年會考')),
    L(z('判斷方法還是一樣：主詞是去做，還是被做。狗不是自己梳毛，是被梳，所以用被動。'), board=['N', '狗「梳」✗　狗「被梳」✓ → being brushed'])],
    'quiz': Q('Alison doesn’t like ___ what to do. She only does things she wants to do.', ['told', 'to tell', 'be told', 'to be told'], 3, 'nonfin',
              [z('小問題，一零九年的會考題。'), e('Alison doesn’t like, blank, what to do. She only does things she wants to do.')],
              [z('Alison 是被告知的那一方，like 後面接不定詞，被動就是 to be told。')])})

lesson.append({'title': '不及物動詞沒有被動', 'scene': JG(6), 'lines': [
    L(z('最後要小心：有些動詞後面不接受詞，叫不及物動詞，它們沒有被動。像 happen 發生、take place 舉行、fall 掉落、appear 出現。'), cue=PN('intrans'),
      board=['F', 'happen、take place、fall、appear、arrive：沒有被動']),
    L(z('車禍發生，不能說 was happened。'), e('A traffic accident happened on Zhongshan Road yesterday.'), cue=JG(6),
      board=['W', 'A traffic accident <s>was happened</s> → <b>happened</b> yesterday.']),
    L(z('會考考過：衣服被風吹走，然後掉進池塘。被吹走是被動 were blown，可是掉下去的 fall 不能被動，要用 and fell。'), cue=JG(13),
      board=['N', 'Some of the shirts were blown away <b>and fell</b> in the pond. ── 114 年會考'])],
    'quiz': Q('It was very windy this morning. Some of the shirts on the balcony were blown away ___ in the pond.', ['fell', 'and fell', 'fallen', 'and fallen'], 1, 'intrans',
              [z('小問題，一一四年的會考題。'), e('It was very windy this morning. Some of the shirts on the balcony were blown away, blank, in the pond.')],
              [z('兩個動作要用 and 連接；fall 是不及物動詞，不能被動，所以用主動過去式 and fell。')])})

lesson.append({'title': '特殊說法與總整理', 'scene': PN('special'), 'lines': [
    L(z('幾個常考的被動說法：be made of，看得出材料；be made from，看不出材料；be made in，在某個地方製造。'),
      board=['F', 'made of 看得出材料；made from 看不出材料；made in 某地']),
    L(z('會考考過：那個國家製造的手機很好，但是很貴。'), e('The cellphones that are made in that country are good but expensive.'),
      board=EX('The cellphones that <b>are made</b> in that country are good but expensive.', '那個國家製造的手機很好但很貴。── 110 年會考補考')),
    L(z('主動是 make 某人 do，改成被動要補回 to：He was made to clean the room。'), board=['W', 'He was made <s>clean</s> → He was made <b>to clean</b> the room.']),
    L(z('整理一下：先把主詞和動詞連起來說，決定主動或被動；再看時間線索決定 be 的時態；最後 be 要跟主詞的單複數一致。'), cue=PN('sum'),
      board=['N', '① 定語態 ② 定時態 ③ be 和主詞一致'])],
    'quiz': Q('The cellphones that ___ in that country are good but expensive.', ['make', 'are making', 'have made', 'are made'], 3, 'pres',
              [z('小問題，一一零年會考補考的題目。'), e('The cellphones that, blank, in that country are good but expensive.')],
              [z('手機是被製造的，用被動；cellphones 是複數，答案是 are made。')])})

demos = [
    {'src': '111 年會考', 'q': 'The police haven’t found the little girl who ___ at a supermarket. They’ll keep doing all they can to find her.', 'ans': 'was taken away', 'steps': [
        {'t': '空格的主詞是 who ＝ the little <b>girl</b>。小女孩「帶走」✗，小女孩「被帶走」✓ → 被動，主動的 took away、has taken away ✗。', 'hl': ['girl'],
         'say': [z('第一步，空格的主詞是 who，也就是那個小女孩。小女孩是被帶走的，要用被動。took away、has taken away 是主動，刪掉。')]},
        {'t': '被動要有 be + 過去分詞 → taken away 少了 be ✗。', 'hl': [],
         'say': [z('第二步，被動一定要有 be 加過去分詞，taken away 少了 be，也不對。')]},
        {'t': '事情已經發生、girl 單數 → <b>was taken away</b>。', 'hl': ['found'],
         'say': [z('事情已經發生了，小女孩是單數，答案是 was taken away。')]}]},
    {'src': '105 年會考', 'q': 'My dog Jimmy loves ___ with a comb. Every time I comb his hair, he will close his eyes and fall asleep.', 'ans': 'being brushed', 'steps': [
        {'t': '誰梳毛？後句 I <b>comb</b> his hair → 是「我」幫狗梳，狗是「被梳」的一方 → 被動，主動的 to brush、brushing ✗。', 'hl': ['comb'],
         'say': [z('第一步，後面說我幫牠梳毛，所以狗是被梳的那一方，要用被動。to brush 和 brushing 是主動，刪掉。')]},
        {'t': 'love 後面可以接 to V 或 V-ing；但 to be brushing 是「正在梳」，不是被動 ✗。', 'hl': ['loves'],
         'say': [z('第二步，to be brushing 是進行的意思，不是被動，也刪掉。')]},
        {'t': '動名詞的被動 = being + 過去分詞 → <b>being brushed</b>。', 'hl': [],
         'say': [z('動名詞的被動是 being 加過去分詞，答案是 being brushed。')]}]},
    {'src': '104 年會考', 'q': 'B&J Café ___ known as the tallest building in town. However, O&G Restaurant became the tallest building in 2010.', 'ans': 'had been', 'steps': [
        {'t': 'be <b>known</b> as：被稱為 → 被動，空格是 be 的部分。', 'hl': ['known'],
         'say': [z('第一步，be known as 是被稱為，被動，空格要填 be 的部分。')]},
        {'t': '時間線索：O&G 在 <b>2010</b> 年（過去）變成最高 → B&J 是在那「之前」一直被稱為最高。', 'hl': ['2010'],
         'say': [z('第二步，找時間線索。O&G 在二零一零年變成最高的建築，B&J 是在那之前一直被稱為最高。')]},
        {'t': '比過去更早的狀態 → 過去完成式 <b>had been</b> known as（has been、is 都是現在 ✗）。', 'hl': [],
         'say': [z('比過去更早的事，用過去完成式，答案是 had been。')]}]},
    {'src': '111 年會考補考', 'q': 'Nothing ___ in the fridge! Where have all the food and drinks gone?', 'ans': 'is left', 'steps': [
        {'t': '冰箱裡「沒有東西被留下」：東西是被留下的 → 被動，is leaving、has left 是主動 ✗。', 'hl': ['fridge'],
         'say': [z('第一步，冰箱裡沒有東西被留下來，東西是被留下的那一方，用被動。')]},
        {'t': '說的是「現在」冰箱的狀態（Where <b>have</b> … gone?）→ 現在式。', 'hl': ['gone'],
         'say': [z('第二步，說的是現在冰箱的狀態，用現在式。')]},
        {'t': 'Nothing 當主詞視為單數 → <b>is left</b>（剩下）。', 'hl': ['Nothing'],
         'say': [z('Nothing 當主詞當作單數，答案是 is left，意思是剩下。')]}]}]

data = {'finish': [z('恭喜你，被動語態全部學完了！可以到「主動變被動」做改寫練習，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
