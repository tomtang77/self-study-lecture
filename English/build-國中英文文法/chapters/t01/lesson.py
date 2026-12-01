"""產生 T1 單題：字彙與文法的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
KIND = lambda i: {'type': 'kind', 'i': i}
CLUE = lambda i: {'type': 'clue', 'i': i}
ELIM = lambda i: {'type': 'elim', 'i': i}
PIC = lambda i: {'type': 'pic', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}
KINDS = ['考字義（字彙題）', '考文法（形式、時態、詞類）', '考搭配（片語、固定用法）']

lesson = []
lesson.append({'title': '開場：會考單題長什麼樣', 'scene': PN('map'), 'lines': [
    L(z('嗨，歡迎來到題型課第一章：單題。會考英語閱讀的第一部分是單題，大約二十題，每題一句或兩句話，四選一。')),
    L(z('單題可以分成三類：考字義的字彙題、考形式和時態的文法題，還有看圖題。'), board=['F', '字彙題、文法題、看圖題']),
    L(z('這一章教你四個步驟：先看選項、找線索、用刪去法、最後代回去讀一遍。'), board=['N', '看選項 → 找線索 → 刪去法 → 代回去讀'])],
    'quiz': Q('會考單題，拿到題目第一步先做什麼？', ['先看四個選項，判斷考什麼', '先把整句翻成中文', '直接選最長的選項'], 0, 'vocab',
              [z('小問題：會考單題，拿到題目第一步先做什麼？')],
              [z('先看四個選項，知道這題考什麼，才知道要找什麼線索。')])})

lesson.append({'title': '先看選項：這題考什麼？', 'scene': KIND(0), 'lines': [
    L(z('先不要讀題目，只看選項。busy、short、weak、young，四個都是形容詞，意思不同，這是字彙題。')),
    L(z('如果四個選項是同一個字的不同形式，像 listen、have listened、used to listen，這是文法題。'), cue=KIND(1),
      board=['F', '同一個字的不同形式 → 文法題']),
    L(z('如果選項是片語，像 popular with、proud of、sorry for，這是搭配題。'), cue=KIND(2))],
    'quiz': Q('(A) go (B) goes (C) went (D) going：只看選項，這題考什麼？', KINDS, 1, 'form',
              [z('小問題：選項是 go、goes、went、going，只看選項，這題考什麼？')],
              [z('四個都是 go 的不同形式，是文法題，要找時間線索或看句型。')])})

lesson.append({'title': '字彙題：回到句子找線索', 'scene': CLUE(0), 'lines': [
    L(z('字彙題的答案，一定藏在句子裡的線索。這題的線索是 bad cold，重感冒。')),
    L(z('上星期重感冒，現在還太虛弱，不能去爬山，所以答案是 weak。'), e('She is still too weak to go mountain climbing with you.'),
      board=EX('Diane had a <b>bad cold</b> last week. She is still too <b>weak</b> to go mountain climbing.', '線索 → 答案')),
    L(z('busy 很忙、short 很矮、young 很年輕，都和感冒沒有關係。'))],
    'quiz': Q('The beach near our town is a very ___ place. Every summer at least one kid dies there in the water.', ['dangerous', 'exciting', 'lonely', 'popular'], 0, 'vocab',
              [z('小問題，一零九年的會考題。'), e('The beach near our town is a very, blank, place. Every summer at least one kid dies there in the water.')],
              [z('線索在下一句：每年夏天都有小孩在那裡溺死，所以是 dangerous，危險的。')])})

lesson.append({'title': '線索常在下一句', 'scene': CLUE(1), 'lines': [
    L(z('會考很喜歡把線索放在第二句。第一句有空格，第二句在解釋。')),
    L(z('服務台的新人講電話像什麼？下一句說：他的聲音沒有起伏，聽不出開心還是難過，所以像機器人。'), e('There are no ups and downs in his voice.'),
      board=EX('… answers calls like a <b>robot</b>. There are <b>no ups and downs in his voice</b>…', '113 年會考')),
    L(z('線索也可能在空格前面：Peter 怕黑，所以睡覺也開著燈。'), cue=CLUE(2))],
    'quiz': Q('Mrs. Johnson can’t hear very well. If you need to talk to her, you must ___.', ['explain', 'hurry', 'listen', 'shout'], 3, 'vocab',
              [z('小問題，一一二年的會考題。'), e('Mrs. Johnson can’t hear very well. If you need to talk to her, you must, blank.')],
              [z('線索是 can’t hear very well，聽力不好，所以要大聲喊，shout。')])})

lesson.append({'title': '轉折線索：but 前後相反', 'scene': CLUE(5), 'lines': [
    L(z('看到 but、however、But now，前後的意思通常相反。')),
    L(z('「但是現在」比較容易跟人說話，所以以前呢？以前很害羞，shy。'), e('When I was a teenager, I was very shy.'),
      board=EX('I was very <b>shy</b>. <b>But now</b>, it’s easier for me to talk to people.', '114 年會考')),
    L(z('so、because 表示因果：前面是原因，後面是結果。'), board=['F', 'but → 相反；so、because → 因果'])],
    'quiz': Q('Jasmine planned to spend her summer in the country, but right after she got there, she started to ___ the noise in the city.', ['enjoy', 'mind', 'miss', 'notice'], 2, 'conj',
              [z('小問題，一一三年的會考題。'), e('Jasmine planned to spend her summer in the country, but right after she got there, she started to, blank, the noise in the city.')],
              [z('去了鄉下，但是一到那裡，反而開始想念城市的吵鬧，所以是 miss。')])})

lesson.append({'title': '搭配題：整組一起記', 'scene': PN('coll'), 'lines': [
    L(z('有些字一定和固定的字一起出現，這叫搭配。像 be proud of，以某人為榮；be worried about，擔心。')),
    L(z('動詞也有固定的用法：keep 一隻動物 as a pet，是養寵物。'), e('She even keeps a snake as a pet.')),
    L(z('背單字的時候，連後面的介系詞一起背，考試就不會選錯。'), board=['F', '背單字連搭配一起背：be proud of、take care of'])],
    'quiz': Q('It’s great that we can buy train tickets over the phone without going out. It ___ us a lot of time.', ['lends', 'prepares', 'saves', 'takes'], 2, 'coll',
              [z('小問題，一零九年的會考題。'), e('It’s great that we can buy train tickets over the phone without going out. It, blank, us a lot of time.')],
              [z('不用出門就能買票，幫我們省下很多時間，save 加人加時間，答案是 saves。')])})

lesson.append({'title': '時態題：找時間線索', 'scene': CLUE(7), 'lines': [
    L(z('文法題常考時態。看到 since 加上過去的時間點，就用現在完成式。'), e('He hasn’t seen them since he came to work in Taiwan a year ago.')),
    L(z('看到 now，現在、此刻，就用現在進行式。'), cue=CLUE(8), board=['F', 'since → 現在完成式；now → 現在進行式']),
    L(z('時間線索不一定是時間詞，也可能是一個動作，像叫你「聽！」或「看！」。'))],
    'quiz': Q('Listen! The baby ___ in the bedroom. Why don’t you go in and take a look?', ['cried', 'cries', 'is crying', 'will cry'], 2, 'tense',
              [z('小問題，一一零年的會考題。'), e('Listen! The baby, blank, in the bedroom. Why don’t you go in and take a look?')],
              [z('Listen! 叫你聽，表示此刻正在哭，用現在進行式 is crying。')])})

lesson.append({'title': '詞類與句型：看前後的字', 'scene': PN('form'), 'lines': [
    L(z('文法題也會考詞類和句型。先看空格前後是什麼字。')),
    L(z('Bob 是家裡男孩中最懶的：of the boys，一群人裡面，用最高級。'), cue=CLUE(10),
      board=EX('Bob is <b>the laziest</b> <b>of the boys</b> in the family.', 'of ＋ 一群 → 最高級')),
    L(z('代名詞和數量詞要先數一數有幾個，再看句子裡有沒有「除了」、「只有」這種限制。'), board=['F', '先數有幾個，再看有沒有 except、only'])],
    'quiz': Q('I guess the rainwater has come in from the kitchen. See? ___ of the windows are closed except the one in the kitchen.', ['All', 'Both', 'Most', 'Some'], 0, 'form',
              [z('小問題，一一四年的會考題。'), e('I guess the rainwater has come in from the kitchen. See? Blank, of the windows are closed except the one in the kitchen.')],
              [z('線索是 except the one in the kitchen，除了廚房那扇，其他全部都關著，所以是 All。')])})

lesson.append({'title': '刪去法', 'scene': ELIM(0), 'lines': [
    L(z('不確定答案的時候，用刪去法：先刪掉最確定是錯的。')),
    L(z('垃圾車翻了，街上滿是垃圾。dark 天黑、heavy 很重、poor 很窮，意思都不合，刪掉，剩下 dirty。'), e('Now the street is dirty with lots of garbage.')),
    L(z('文法題可以直接用規則刪：It takes 加時間加 to V，所以原形、V-ing、過去式都刪掉。'), cue=ELIM(1),
      board=['F', '刪的理由：意思不合、形式不對、時間不合、搭配不對'])],
    'quiz': Q('If you’re interested in our business plan, ___ this number and ask for Ms. Lee.', ['calling', 'call', 'and call', 'to call'], 1, 'form',
              [z('小問題，一一零年的會考題。'), e('If you’re interested in our business plan, blank, this number and ask for Ms. Lee.')],
              [z('If 子句後面接祈使句，用原形動詞；calling、and call、to call 都可以刪掉，答案是 call。')])})

lesson.append({'title': '看圖題', 'scene': PIC(0), 'lines': [
    L(z('會考第一題常是看圖題。先看圖，找出最顯眼的人、東西和動作，再看選項。')),
    L(z('門下面有一封信，所以是 an envelope。'), e('There is an envelope under the door.')),
    L(z('注意圖片裡「正在做」的動作：女生正在把蠟燭插到蛋糕上。'), cue=PIC(2), board=['N', '這個版本的圖改用示意圖呈現'])],
    'quiz': Q('Look at the picture（✈️ 飛在 🏠🏠🏠 上方）. A ___ is flying over the houses.', ['bird', 'butterfly', 'kite', 'plane'], 3, 'pic',
              [z('小問題，一一四年的會考題。看圖：房子上方飛著一架飛機。'), e('A, blank, is flying over the houses.')],
              [z('圖上飛的是飛機，答案是 plane。')])})

lesson.append({'title': '代名詞與數量：數一數', 'scene': CLUE(9), 'lines': [
    L(z('代名詞題要先數有幾個。吳家有三個女兒，兩個讀高中。')),
    L(z('三個裡面說了兩個，剩下的最後一個，用 the other。'), e('Two are in high school, and the other is in elementary school.'),
      board=['F', '兩個：one … the other；三個：one … another … the other']),
    L(z('如果是「另外一個，但還沒說完」，用 another。'))],
    'quiz': Q('You can’t push that door open with only one hand. It’s too heavy. You have to use ___!', ['all', 'another', 'both', 'one'], 2, 'form',
              [z('小問題，一一五年的會考題。'), e('You can’t push that door open with only one hand. It’s too heavy. You have to use, blank!')],
              [z('一隻手推不開，兩隻手都要用，答案是 both。')])})

lesson.append({'title': '總整理：單題四步驟', 'scene': PN('flow'), 'lines': [
    L(z('最後整理一下。第一步看選項，判斷考字彙、文法還是搭配。第二步找線索：下一句、but 和 so、時間詞。')),
    L(z('第三步用刪去法，第四步把答案代回句子讀一遍。'), cue=PN('sum')),
    L(z('每題不要超過一分鐘，把時間留給後面的題組。恭喜你學完單題！'), board=['F', '每題一分鐘內，時間留給題組'])],
    'quiz': Q('I can’t tell you what I think of the movie because I ___ it. I’ll probably watch it this Saturday.', ['am not seeing', 'don’t see', 'haven’t seen', 'won’t see'], 2, 'tense',
              [z('最後一題，一一三年的會考題。'), e('I can’t tell you what I think of the movie because I, blank, it. I’ll probably watch it this Saturday.')],
              [z('星期六才要看，表示到現在還沒看過，用現在完成式 haven’t seen。')])})

demos = [
    {'src': '108 年會考', 'q': 'Tom’s voice ___ when he talks about his neighbors. He speaks faster, his face becomes redder and you can almost see fire in his eyes.', 'ans': 'rises', 'steps': [
        {'t': '看選項：appears、drops、grows、rises 都是動詞、意思不同 → 字彙題。', 'hl': [],
         'say': [z('第一步，看選項：四個都是動詞、意思不同，是字彙題。')]},
        {'t': '線索在下一句：speaks <b>faster</b>、face becomes <b>redder</b>、see <b>fire</b> in his eyes → 他很生氣。', 'hl': ['faster', 'redder', 'fire'],
         'say': [z('第二步，線索在下一句：講話變快、臉變紅、眼睛冒火，表示他很生氣。')]},
        {'t': '生氣時聲音會提高 → <b>rises</b>（drops 變低 ✗；appears 出現、grows 長大，意思不合 ✗）。', 'hl': [],
         'say': [z('生氣的時候聲音會提高，答案是 rises。')]}]},
    {'src': '115 年會考', 'q': 'On windy days, the flowers in my garden ___ like shy children with their heads down.', 'ans': 'bow', 'steps': [
        {'t': '看選項：bow、fall、rise、smell 都是動詞 → 字彙題。', 'hl': [],
         'say': [z('第一步，四個都是動詞，是字彙題。')]},
        {'t': '線索：像 <b>shy</b> children with their <b>heads</b> down（害羞的小孩低著頭）。', 'hl': ['shy', 'heads'],
         'say': [z('第二步，線索是：像害羞的小孩低著頭。')]},
        {'t': '低頭 → <b>bow</b>（鞠躬、彎下）；fall 掉落、rise 升起、smell 聞起來 ✗。', 'hl': [],
         'say': [z('花在風中低下頭，像在鞠躬，答案是 bow。')]}]},
    {'src': '109 年會考', 'q': 'For Mike, the price is ___ important thing when he shops for jeans. He cares even more about the shape and the size of the pockets.', 'ans': 'the least', 'steps': [
        {'t': '看選項：the more、the most、the less、the least → 比較級、最高級（文法題）。', 'hl': [],
         'say': [z('第一步，選項是比較級和最高級，是文法題。')]},
        {'t': '線索在下一句：He cares <b>even more</b> about the shape and the size of the <b>pockets</b>.', 'hl': ['more', 'pockets'],
         'say': [z('第二步，線索在下一句：他更在乎口袋的形狀和大小。')]},
        {'t': '價格是「最不」重要的 → <b>the least</b>（the most 意思相反 ✗；the more、the less 用在兩者之間 ✗）。', 'hl': [],
         'say': [z('所以價格是最不重要的，答案是 the least。')]}]},
    {'src': '112 年會考', 'q': 'Business at Jane’s shop has not been good these days. And the new supermarket across the street only makes things ___.', 'ans': 'worse', 'steps': [
        {'t': '看選項：easier、worse、more boring、more convenient → 比較級，意思不同（字彙題）。', 'hl': [],
         'say': [z('第一步，四個都是比較級，意思不同。')]},
        {'t': '線索：生意 has <b>not</b> been good；對面開了新的 <b>supermarket</b>（搶客人）。', 'hl': ['not', 'supermarket'],
         'say': [z('第二步，線索：生意本來就不好，對面又開了新的超市。')]},
        {'t': '情況變得更糟 → <b>worse</b>（easier、more convenient 意思相反 ✗；more boring 不合 ✗）。', 'hl': [],
         'say': [z('新超市只會讓情況更糟，答案是 worse。')]}]}]

data = {'finish': [z('恭喜你學完單題！可以到「找線索」和「刪去法」多練幾題，或到「會考演練」做真題。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
