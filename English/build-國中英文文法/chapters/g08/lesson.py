"""產生 G8 不定詞、動名詞與助動詞的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
SORT = lambda v: {'type': 'sort', 'v': v}
DIFF = lambda k, f: {'type': 'diff', 'k': k, 'f': f}
OBJ = lambda v, ing=False: {'type': 'obj', 'v': v, 'ing': ing}
MODAL = lambda k: {'type': 'modal', 'k': k}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：一個句子只有一個主要動詞', 'scene': PN('one'), 'lines': [
    L(z('嗨，歡迎來到第八課：不定詞、動名詞與助動詞。先記住一個關鍵：一個句子只有一個主要動詞。')),
    L(z('看這句：消防員必須保持強壯，去救人。主要動詞是 must stay，救人是另一個動作，就要變成不定詞 to save。'), e('They must stay strong to save people.'),
      board=EX('They <b>must stay</b> strong <b>to save</b> people.', '他們必須保持強壯，才能救人。')),
    L(z('反過來，如果句子還缺主要動詞，空格就不能填 to V 或 V-ing。'), board=['F', '先找主要動詞：已經有 → to V／V-ing／原形；還缺 → 會變化的動詞']),
    L(z('會考考過：新上市的藥已經救了好幾千條人命。主詞後面的 that just came out 只是修飾語，句子還缺主要動詞，所以用 has saved。'),
      board=['N', 'The new medicine that just came out … <b>has saved</b> thousands of lives. ── 112 年會考'])],
    'quiz': Q('The new medicine that just came out on the market ___ thousands of lives.', ['and saved', 'has saved', 'saving', 'to save'], 1, 'verb',
              [z('小問題，一一二年的會考題。'), e('The new medicine that just came out on the market, blank, thousands of lives.')],
              [z('句子還缺主要動詞，to save、saving 都不能當主要動詞，答案是 has saved。')])})

lesson.append({'title': '動詞 + to V', 'scene': SORT('decide'), 'lines': [
    L(z('有些動詞後面只能接不定詞 to V。這些動詞都有「打算去做、還沒做」的感覺：want 想要、hope 希望、decide 決定、plan 計畫。'),
      board=['F', 'want／hope／decide／plan／agree／learn ＋ to V']),
    L(e('Wang Xin decided to write a song at once.'), board=EX('Wang Xin <b>decided to write</b> a song at once.', '王鑫決定馬上寫一首歌。')),
    L(z('我想回家，也是 want to go。'), e('I want to go home now.'), cue=SORT('want')),
    L(z('注意：兩個不定詞用 and 連接時，第二個 to 可以省略。計畫去紐約旅行，並且拜訪朋友：to make a trip and visit friends。'),
      board=['N', 'Josh has planned <b>to make</b> a trip … and <b>visit</b> some friends. ── 109 年會考'])],
    'quiz': Q('Josh has planned to make a trip to New York and ___ some of his friends there.', ['visit', 'visits', 'visiting', 'visited'], 0, 'tov',
              [z('小問題，一零九年的會考題。'), e('Josh has planned to make a trip to New York and, blank, some of his friends there.')],
              [z('and 連接兩個不定詞，to make 和 to visit，第二個 to 省略，用原形 visit。')])})

lesson.append({'title': '動詞 + V-ing', 'scene': SORT('enjoy'), 'lines': [
    L(z('另一組動詞後面只能接動名詞 V-ing：enjoy 喜歡、finish 完成、mind 介意、practice 練習、keep 一直。'),
      board=['F', 'enjoy／finish／mind／practice／keep／avoid／give up ＋ V-ing']),
    L(e('Dennis enjoys singing in public.'), board=EX('Dennis <b>enjoys singing</b> in public.', 'Dennis 喜歡在大家面前唱歌。')),
    L(z('你寫完作業了嗎？finish 後面接 doing。'), e('Have you finished doing your homework?'), cue=SORT('finish')),
    L(z('like、start 比較特別，接 to V 或 V-ing 都可以，意思一樣。'), board=['N', 'I like <b>reading</b>. ＝ I like <b>to read</b>.'])],
    'quiz': Q('Cindy enjoys ___ her dad read stories to her before bed.', ['to listen to', 'listening to', 'listen to', 'listens to'], 1, 'ving',
              [z('小問題，一一四年的會考題。'), e('Cindy enjoys, blank, her dad read stories to her before bed.')],
              [z('enjoy 後面接動名詞，答案是 listening to。')])})

lesson.append({'title': 'stop to V 和 stop V-ing', 'scene': DIFF('stop', 'to'), 'lines': [
    L(z('有四個動詞，接 to V 和 V-ing 意思不一樣：stop、remember、forget、try。先看 stop。')),
    L(z('Tom 在看書，口渴了，停下來去喝水。喝水是停下來之後「要去做」的另一件事，用 to drink。'), e('Tom stopped to drink some water.'),
      board=EX('Tom stopped <b>to drink</b> some water.', '停下手邊的事，去喝水。')),
    L(z('醫生叫他不要再喝可樂。停止的就是喝可樂這件事本身，用 stop drinking。'), e('Tom stopped drinking cola.'), cue=DIFF('stop', 'ing'),
      board=EX('Tom stopped <b>drinking</b> cola.', '不再喝可樂了。')),
    L(z('記法：to V 是停下來之後要去做的事；V-ing 是被停掉的那件事。'), board=['F', 'stop to V 停下來去做；stop V-ing 停止做'])],
    'quiz': Q('On my way home, I stopped ___ some bread for breakfast.', ['to buy', 'buying', 'buy'], 0, 'diff',
              [z('小問題：'), e('On my way home, I stopped, blank, some bread for breakfast.'), z('空格要填哪一個？')],
              [z('停下腳步，去買麵包，是停下來之後要做的事，用 stop to buy。')])})

lesson.append({'title': 'remember、forget、try', 'scene': DIFF('remember', 'to'), 'lines': [
    L(z('remember to V 是記得「要去做」，事情還沒做。'), e('Remember to turn off the lights.'),
      board=EX('Remember <b>to turn off</b> the lights.', '記得要去關燈（還沒做）。')),
    L(z('remember V-ing 是記得「做過」，事情已經做了。'), e('I remember turning off the lights.'), cue=DIFF('remember', 'ing'),
      board=EX('I remember <b>turning off</b> the lights.', '我記得關過燈了（已經做了）。')),
    L(z('forget 也一樣：forget to V 是忘了要去做，forget V-ing 是忘了做過。'), board=['F', 'remember／forget ＋ to V：還沒做；＋ V-ing：做過了']),
    L(z('try to V 是努力去做到；try V-ing 是試試看用這個方法。'), e('Try to right the boat.'), cue=DIFF('try', 'to'),
      board=['N', 'Try <b>to right</b> the boat. 努力把船扶正；Try <b>drinking</b> warm milk. 試試看喝熱牛奶'])],
    'quiz': Q('I remember ___ the door, but now it is open!', ['to lock', 'locking', 'lock'], 1, 'diff',
              [z('小問題：'), e('I remember, blank, the door, but now it is open!'), z('空格要填哪一個？')],
              [z('我記得鎖過門，事情已經做了，用 remember locking。')])})

lesson.append({'title': '介系詞 + V-ing、V-ing 當主詞', 'scene': PN('prep'), 'lines': [
    L(z('介系詞後面如果要接動作，一定用 V-ing。謝謝你幫我：for 是介系詞，所以是 for helping。'), e('Thank you for helping me.'),
      board=EX('Thank you for <b>helping</b> me.', '謝謝你幫我。')),
    L(e('He left without saying goodbye.'), board=['W', 'Thank you for <s>help</s> me. → for <b>helping</b> me']),
    L(z('V-ing 也可以當主詞，表示「做某件事」。一件事當作單數，動詞用 is。'), e('Playing games on the cellphone is popular with high school students.'),
      board=EX('<b>Playing games</b> on the cellphone <b>is</b> popular.', '玩手機遊戲很受歡迎。── 108 年會考'))],
    'quiz': Q('Playing games on the cellphone ___ popular with high school students.', ['is', 'are', 'being', 'to be'], 0, 'verb',
              [z('小問題，一零八年的會考題。'), e('Playing games on the cellphone, blank, popular with high school students.')],
              [z('主詞是動名詞片語，玩遊戲這一件事，當單數；句子缺主要動詞，答案是 is。')])})

lesson.append({'title': 'to V 的常見句型', 'scene': PN('struct'), 'lines': [
    L(z('第一個句型：It takes 人 時間 to V，花某人多少時間去做某事。'), board=['F', 'It takes ＋ 人 ＋ 時間 ＋ to V']),
    L(e('It took me lots of time to prepare a big meal.'), board=EX('It took me lots of time <b>to prepare</b> a big meal.', '準備一大桌菜花了我很多時間。── 111 年會考')),
    L(z('第二個：疑問詞加 to V，例如 how to use 怎麼使用。'), e('I don’t know how to use this machine.')),
    L(z('第三個：too 形容詞 to V，太…而不能…。too 本身就有否定的意思，不要再加 not。'), e('He is too young to go to school.'),
      board=['N', 'He is too young <b>to go</b> to school.（不寫 not to go）'])],
    'quiz': Q('Although it took me lots of time ___ a big meal for ten people, I was happy that everyone enjoyed it.', ['prepare', 'to prepare', 'preparing', 'prepared'], 1, 'struct',
              [z('小問題，一一一年的會考題。'), e('Although it took me lots of time, blank, a big meal for ten people, I was happy that everyone enjoyed it.')],
              [z('It takes 人 時間 to V，答案是 to prepare。')])})

lesson.append({'title': 'ask／tell + 人 + to V', 'scene': OBJ('ask'), 'lines': [
    L(z('接下來看「動詞加人」後面接什麼。要求、告訴、希望別人去做，用 to V：ask、tell、want、encourage。'),
      board=['F', 'ask／tell／want／encourage ＋ 人 ＋ to V']),
    L(e('Please ask Sarah to put on a jacket.'), board=EX('Please ask Sarah <b>to put on</b> a jacket.', '請叫 Sarah 穿上外套。')),
    L(z('媽媽常叫我早點睡：tells me to go to bed early。'), e('My mom often tells me to go to bed early.'), cue=OBJ('tell'))],
    'quiz': Q('It is very cold outside. Please ask Sarah ___ a jacket before she goes out.', ['put on', 'putting on', 'puts on', 'to put on'], 3, 'ask',
              [z('小問題，一一二年會考大陸考場的題目。'), e('It is very cold outside. Please ask Sarah, blank, a jacket before she goes out.')],
              [z('ask 人 to V，答案是 to put on。')])})

lesson.append({'title': 'make／let／have + 人 + 原形', 'scene': OBJ('make'), 'lines': [
    L(z('「叫、讓」別人做的三個字：make、let、have，後面直接接原形，不加 to。'), board=['F', 'make／let／have ＋ 人 ＋ 原形（不加 to）']),
    L(e('The funny story made us laugh.'), board=EX('The funny story made us <b>laugh</b>.', '這個好笑的故事讓我們笑了。')),
    L(z('別讓孩子在這條街上騎腳踏車。'), e('Don’t let kids ride bicycles on this street.'), cue=OBJ('let'),
      board=['W', 'Let him <s>to go</s>. → Let him <b>go</b>.']),
    L(z('Nancy 總是叫弟弟幫她倒垃圾：has her brother do it。'), e('Nancy always has her brother do it for her.'), cue=OBJ('have'))],
    'quiz': Q('Don’t let kids ___ bicycles on this busy street; it’s very dangerous.', ['ride', 'to ride', 'riding', 'are riding'], 0, 'make',
              [z('小問題，一一一年會考補考的題目。'), e('Don’t let kids, blank, bicycles on this busy street; it’s very dangerous.')],
              [z('let 人加原形，答案是 ride。')])})

lesson.append({'title': '感官動詞：原形還是 V-ing', 'scene': OBJ('watch', True), 'lines': [
    L(z('看、聽的感官動詞：see、hear、watch，後面的人接原形或 V-ing 都可以，意思有一點不同。')),
    L(z('V-ing 是看到「正在進行」的那一刻。大家看著 Smith 女士正在跳舞。'), e('People watched Ms. Smith dancing at the party.'),
      board=EX('People watched Ms. Smith <b>dancing</b> at the party.', '大家看著 Smith 女士在跳舞。── 112 年會考')),
    L(z('原形是看到整個過程。我看到一個女人上了他的車，又把車開走。'), e('I saw a woman get in his car.'), cue=OBJ('see'),
      board=['N', 'saw a woman <b>get in</b> his car <b>and drive</b> away ── 111 年會考']),
    L(z('感官動詞後面不接 to V，這是最常見的陷阱。'), board=['F', 'see／hear／watch ＋ 人 ＋ 原形（全程）／V-ing（正在進行）；不接 to V'])],
    'quiz': Q('My cat got excited when it saw the boy ___ the birds.', ['catches', 'catching', 'to catch', 'caught'], 1, 'sense',
              [z('小問題，一零五年的會考題。'), e('My cat got excited when it saw the boy, blank, the birds.')],
              [z('看到男孩正在抓鳥，see 人 V-ing，答案是 catching。')])})

lesson.append({'title': '助動詞：義務', 'scene': MODAL('must'), 'lines': [
    L(z('最後是助動詞：can、may、must、should。不管主詞是誰，助動詞後面一律接原形。'), board=['F', '助動詞 ＋ 原形：不加 to、不加 -s、不用 V-ing']),
    L(z('must 是必須；have to 是不得不，常常是規定或情況逼的。會考考過：沒寫作業，所以不得不留下來，用 had to。'), cue=MODAL('haveto'),
      board=EX('I did not do my homework, so I <b>had to</b> stay after school.', '我沒寫作業，所以不得不留下來。── 111 年會考')),
    L(z('注意 mustn’t 和 needn’t：mustn’t 是禁止，絕對不可以；needn’t 是不必，做不做都可以。'), cue=MODAL('mustn'),
      board=['F', 'mustn’t 禁止；needn’t／don’t have to 不必']),
    L(z('所以 Must I 的否定回答，是 No, you needn’t，不是 mustn’t。'), e('No, you needn’t.'), cue=PN('mustI'))],
    'quiz': Q('I did not do my homework, so my teacher said I ___ stay after school to finish it.', ['failed to', 'had to', 'hoped to', 'used to'], 1, 'modal',
              [z('小問題，一一一年的會考題。'), e('I did not do my homework, so my teacher said I, blank, stay after school to finish it.')],
              [z('沒寫作業，所以必須留下來寫完，答案是 had to。')])})

lesson.append({'title': '助動詞：推測、used to 與總整理', 'scene': MODAL('mustbe'), 'lines': [
    L(z('助動詞也能表示推測。must be 是一定是，很有把握。'), e('It must be Lily’s bag. Her name is on it.'),
      board=EX('It <b>must be</b> Lily’s bag.', '那一定是 Lily 的包包。')),
    L(z('否定的推測用 can’t be，不可能是，不用 mustn’t。'), e('It can’t be Tom. He is in Japan now.'), cue=MODAL('cantbe'),
      board=['F', 'must be 一定是；may be 可能是；can’t be 不可能是']),
    L(z('used to 加原形，是以前常常做，現在不做了。'), e('In my school days, I used to listen to English radio programs.'), cue=MODAL('used')),
    L(z('整理一下：先找主要動詞；再看前面的字，決定接 to V、V-ing 還是原形。'), cue=PN('sum'),
      board=['N', 'to V：want、ask 人；V-ing：enjoy、介系詞；原形：make、let、助動詞'])],
    'quiz': Q('In my school days, I ___ to English radio programs every day. That was how I learned English at that time.', ['listen', 'have listened', 'used to listen', 'was listening'], 2, 'modal',
              [z('小問題，一零八年的會考題。'), e('In my school days, I, blank, to English radio programs every day. That was how I learned English at that time.')],
              [z('說的是過去求學時的習慣，現在不是了，用 used to listen。')])})

demos = [
    {'src': '107 年會考', 'q': 'It took the police lots of time ___ who entered Liu’s house and killed her one year ago.', 'ans': 'to find out', 'steps': [
        {'t': '句子的主要動詞是 <b>took</b>，空格不能再放會變化的動詞（found out ✗）。', 'hl': ['took'],
         'say': [z('第一步，先找主要動詞：took 已經是主要動詞了，空格不能再放 and found out 這種動詞。')]},
        {'t': '看到 It took + 人（the police）+ 時間（lots of <b>time</b>）→ 固定句型 It takes … to V。', 'hl': ['time'],
         'say': [z('第二步，It took 人，加時間，這是固定句型 It takes 人 時間 to V。')]},
        {'t': '花警方很多時間「去查出」凶手 → <b>to find out</b>（find out、finding out ✗）。', 'hl': [],
         'say': [z('花了警方很多時間去查出凶手，答案是 to find out。')]}]},
    {'src': '111 年會考', 'q': 'David looked out of the balcony window and saw a woman get in his car ___ away.', 'ans': 'and drive', 'steps': [
        {'t': 'saw a woman <b>get</b> in：see + 人 + 原形，看到整個過程。', 'hl': ['saw', 'get'],
         'say': [z('第一步，saw a woman get in，see 人加原形，看到她上車的整個過程。')]},
        {'t': '空格是她做的第二個動作「開走」，要和 get 用 and 連接（drive、drove 少了 and ✗）。', 'hl': [],
         'say': [z('第二步，空格是她的第二個動作，開走，要用 and 跟 get 連起來。')]},
        {'t': '和 get 一樣用原形 → <b>and drive</b>（and drove ✗）。', 'hl': [],
         'say': [z('跟 get 一樣用原形，答案是 and drive。')]}]},
    {'src': '106 年會考', 'q': 'All the excuses Nick made ___ a lot about how much he hates to do the job.', 'ans': 'say', 'steps': [
        {'t': '主詞是 All the <b>excuses</b>，Nick made 是修飾它的子句（Nick 找的藉口）。', 'hl': ['excuses'],
         'say': [z('第一步，主詞是 All the excuses，Nick made 是修飾藉口的子句，意思是 Nick 找的那些藉口。')]},
        {'t': '整句還缺主要動詞 → 空格要填會變化的動詞，saying、to say、which say ✗。', 'hl': ['made'],
         'say': [z('第二步，made 是子句裡的動詞，整個句子還缺主要動詞，saying、to say 都不行。')]},
        {'t': 'excuses 是複數、說的是現在的事 → <b>say</b>（藉口說明了很多）。', 'hl': [],
         'say': [z('excuses 是複數，答案是 say，這些藉口說明了很多事。')]}]},
    {'src': '109 年會考補考', 'q': 'Nancy does not like to spend time taking out the garbage. She always has her brother ___ it for her.', 'ans': 'do', 'steps': [
        {'t': '<b>has</b> her brother：have + 人，意思是「叫某人去做」。', 'hl': ['has'],
         'say': [z('第一步，has her brother，這裡的 have 是叫某人去做。')]},
        {'t': 'have／make／let + 人 + 原形，不加 to、不加 -s。', 'hl': [],
         'say': [z('第二步，have、make、let 加人，後面接原形，does、did、done 都不對。')]},
        {'t': '叫弟弟幫她倒垃圾 → <b>do</b>。', 'hl': ['garbage'],
         'say': [z('叫弟弟幫她倒垃圾，答案是 do。')]}]}]

data = {'finish': [z('恭喜你，不定詞、動名詞與助動詞全部學完了！可以到「to V 還是 V-ing」做分類挑戰，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
