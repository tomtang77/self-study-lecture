"""產生 W2 中翻英的 lesson.json（講稿、小問題、翻譯示範）。用法：python3 lesson.py"""
import json, os

def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
TS = lambda k: {'type': 'ts', 'k': k}
XT = lambda k: {'type': 'xt', 'k': k}
PLAN = {'type': 'plan'}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：中翻英不是逐字翻', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到寫作課第二章：中翻英。很多人翻譯時，一個中文字對一個英文字，結果寫出「中式英文」。')),
    L(z('這一章教你四個步驟：拆、翻、排、查。先把中文拆成幾塊，每一塊翻成英文，再照英文的順序排好，最後檢查。'), board=['F', '拆 → 翻 → 排 → 查']),
    L(z('還會整理最常見的中式英文，讓你寫作和翻譯題少被扣分。'))],
    'quiz': Q('中翻英的第一步是什麼？', ['把中文拆成幾塊', '直接逐字翻', '先查字典每個字'], 0, 'order',
              [z('小問題：中翻英的第一步是什麼？')],
              [z('第一步是拆，先把中文拆成幾塊。')])})

lesson.append({'title': '用 6W 導圖拆中文', 'scene': PLAN, 'lines': [
    L(z('拆中文的工具，就是思維導圖。把中文句子寫在中間：我昨天放學後和朋友在公園打籃球。')),
    L(z('再用 6W 問它：誰？我。做什麼？打籃球。和誰？和朋友。在哪裡？在公園。什麼時候？昨天放學後。'), board=['F', 'Who／What／With whom／Where／When']),
    L(z('每一塊先翻成英文，再編上英文的順序：一誰、二做什麼、三和誰、四哪裡、五什麼時候。')),
    L(z('照號碼排好，就是一句通順的英文。'), e('I played basketball with my friends in the park after school yesterday.'))],
    'quiz': Q('「在公園」在英文句子裡通常放哪裡？', ['動詞後面、時間前面', '句子最前面', '主詞前面'], 0, 'order',
              [z('小問題：在公園，在英文句子裡通常放哪裡？')],
              [z('英文的地點通常放在動詞後面、時間前面。')])})

lesson.append({'title': '英文語序：時間、地點放句尾', 'scene': TS('park'), 'lines': [
    L(z('看動畫：中文的順序是我、昨天放學後、在公園、和朋友、打籃球。時間和地點都在前面。')),
    L(z('英文要把動作提前：I played basketball，接著 with my friends、in the park，最後才是時間 after school yesterday。'), board=['F', '誰 → 做什麼 → 和誰 → 哪裡 → 何時']),
    L(z('還有，句子裡有「昨天」，動詞要用過去式 played。'), e('I played basketball with my friends in the park after school yesterday.'))],
    'quiz': Q('他下週要去日本。哪一句順序正確？', ['He will go to Japan next week.', 'He next week will go to Japan.', 'Next week he go to Japan will.'], 0, 'order',
              [z('小問題：他下週要去日本。哪一句順序正確？')],
              [z('時間 next week 放句尾，He will go to Japan next week.')])})

lesson.append({'title': '補上中文沒有的字', 'scene': TS('busy'), 'lines': [
    L(z('中文說「我很忙」，沒有「是」；但英文的形容詞前面一定要有 be 動詞：I am very busy today.'), e('I am very busy today.')),
    L(z('「公園裡有很多人」也不能說 The park has，要用 There are 加東西加地點。'), e('There are many people in the park.'), cue=TS('many')),
    L(z('天氣也一樣，「外面正在下雨」中文沒有主詞，英文要用 It：It is raining outside.'), cue=TS('rain'), board=['F', '補字：be 動詞、There is／are、It'])],
    'quiz': Q('我很累。', ['I am very tired.', 'I very tired.', 'I tired very.'], 0, 'verb',
              [z('小問題：我很累，英文怎麼說？')],
              [z('形容詞前面要有 be 動詞 am，I am very tired.')])})

lesson.append({'title': '看時間詞決定時態', 'scene': TS('book'), 'lines': [
    L(z('中文的動詞不會變，英文會。所以翻譯前，先找句子裡的時間詞。')),
    L(z('上個月，用過去式 gave；下週，用未來式 will go；每天，用現在式。'), cue=TS('japan'), board=['F', 'yesterday → 過去；every day → 現在；next week → 未來']),
    L(z('另外，「這本書是我姊姊送的」的「是…的」，是中文的強調，英文不用翻出來：My sister gave me this book last month.'), e('My sister gave me this book last month.'), cue=TS('book'))],
    'quiz': Q('我昨天去學校。', ['I went to school yesterday.', 'I go to school yesterday.', 'I goes to school yesterday.'], 0, 'tense',
              [z('小問題：我昨天去學校。')],
              [z('有 yesterday，用過去式 went。')])})

lesson.append({'title': '中英句型對照', 'scene': TS('spend'), 'lines': [
    L(z('有些中文說法，英文有固定的句型。「花時間做某事」用 spend 時間加 V-ing。'), e('I spend thirty minutes walking to school every day.')),
    L(z('「比…還…」用 be 動詞加比較級加 than：My brother is taller than me.'), e('My brother is taller than me.'), cue=TS('taller')),
    L(z('「晚餐吃什麼」用 have 什麼 for dinner。先想句型，再套進去。'), cue=TS('dinner'), board=['F', '花時間 spend；比較 than；晚餐 for dinner'])],
    'quiz': Q('我花了兩天看完這本書。', ['I spent two days reading this book.', 'I spent two days to read this book.', 'I cost two days reading this book.'], 0, 'pat',
              [z('小問題：我花了兩天看完這本書。')],
              [z('人 spend 時間加 V-ing，I spent two days reading this book.')])})

lesson.append({'title': '中式英文一：very like', 'scene': XT('like'), 'lines': [
    L(z('接著看中式英文。最有名的是 I very like it. very 不能放在動詞前面修飾 like。'), e('I like it very much.')),
    L(z('要說 I like it very much，very much 放句尾。'), board=['F', '✗ very like → ✓ like … very much']),
    L(z('另一個是 I very busy，忘了 be 動詞，要改成 I am very busy.'), e('I am very busy.'), cue=XT('busy'))],
    'quiz': Q('我很喜歡音樂。', ['I like music very much.', 'I very like music.', 'I like very music.'], 0, 'word',
              [z('小問題：我很喜歡音樂。')],
              [z('very much 放句尾，I like music very much.')])})

lesson.append({'title': '中式英文二：開燈、等公車、住在', 'scene': XT('light'), 'lines': [
    L(z('「開燈」不是 open the light，要用 turn on；關燈用 turn off。'), e('Please turn on the light.')),
    L(z('「等公車」wait 後面要加 for：I am waiting for the bus.'), e('I am waiting for the bus.'), cue=XT('wait')),
    L(z('「住台北」live 後面要加 in：I live in Taipei。這些都要整組記。'), cue=XT('live'), board=['F', 'turn on、wait for、live in'])],
    'quiz': Q('我在等公車。', ['I am waiting for the bus.', 'I am waiting the bus.', 'I am wait the bus.'], 0, 'word',
              [z('小問題：我在等公車。')],
              [z('wait 後面要加 for。')])})

lesson.append({'title': '中式英文三：boring、although … but', 'scene': XT('bored'), 'lines': [
    L(z('「我很無聊」不是 I am boring，那是「我是個無聊的人」。人覺得無聊用 bored。'), e('I am bored.')),
    L(z('「雖然…但是…」英文只能用一個：Although it rained, we still went. 不能再加 but。'), e('Although it rained, we still went.'), cue=XT('though')),
    L(z('「我和家人」要說 My family and I，I 放最後。'), cue=XT('family'), board=['F', 'bored／boring；although 不加 but；… and I'])],
    'quiz': Q('我對音樂很有興趣。', ['I am interested in music.', 'I am interesting in music.', 'I interested in music.'], 0, 'word',
              [z('小問題：我對音樂很有興趣。')],
              [z('人感到有興趣用 interested，還要有 be 動詞 am。')])})

lesson.append({'title': '名詞：中文沒有複數', 'scene': XT('clothes'), 'lines': [
    L(z('中文的「衣服」不分單複數，英文的 clothes 一定是複數，所以要說 These clothes are expensive.'), e('These clothes are expensive.')),
    L(z('兩個以上，名詞要加 s：I have two brothers.'), cue=XT('brothers'), board=['F', '兩個以上 → 加 s；clothes、pants、shoes 是複數']),
    L(z('pants、shoes、glasses 這類成對的東西，也都用複數。'))],
    'quiz': Q('這些鞋子很舒服。', ['These shoes are very comfortable.', 'This shoes is very comfortable.', 'These shoe is very comfortable.'], 0, 'noun',
              [z('小問題：這些鞋子很舒服。')],
              [z('shoes 是複數，用 These 和 are。')])})

lesson.append({'title': '問句與間接問句', 'scene': XT('will'), 'lines': [
    L(z('中文問句只要加「嗎」，英文要把助動詞搬到主詞前面：Will he come tomorrow?'), e('Will he come tomorrow?')),
    L(z('但如果問句放在另一個句子裡，像「你知道公車站在哪裡嗎」，就要用直述句的順序：where the bus stop is。'), e('Do you know where the bus stop is?'), cue=TS('know')),
    L(z('中文的「在」，在這裡要翻成 be 動詞 is。'), board=['F', '問句：助動詞在前；間接問句：主詞 ＋ 動詞'])],
    'quiz': Q('你知道他住哪裡嗎？', ['Do you know where he lives?', 'Do you know where does he live?', 'Do you know where he live?'], 0, 'order',
              [z('小問題：你知道他住哪裡嗎？')],
              [z('間接問句不倒裝，where he lives。')])})

lesson.append({'title': '總整理：中翻英', 'scene': PN('sum'), 'lines': [
    L(z('最後整理。語序：誰、做什麼、和誰、哪裡、何時。補字：be 動詞、There is、It。')),
    L(z('時態：看時間詞決定。最後避開中式英文：very like、open the light、although 加 but。'), board=['F', '語序 → 補字 → 時態 → 避開中式英文']),
    L(z('接著到「語塊翻譯」排排看，小心陷阱字塊。'))],
    'quiz': Q('公園裡有很多人。', ['There are many people in the park.', 'The park has many people.', 'In the park have many people.'], 0, 'pat',
              [z('最後一題：公園裡有很多人。')],
              [z('某地有，用 There are 加東西加地點。')])})

demos = [
    {'src': '自編', 'q': '我昨天放學後在公園和朋友打籃球。→ ___', 'ans': 'I played basketball with my friends in the park after school yesterday.', 'steps': [
        {'t': '拆：我｜昨天放學後｜在公園｜和朋友｜打籃球。', 'hl': [],
         'say': [z('第一步，拆：我、昨天放學後、在公園、和朋友、打籃球。')]},
        {'t': '翻：I｜after school yesterday｜in the park｜with my friends｜played basketball（昨天 → 過去式）。', 'hl': [],
         'say': [z('第二步，每一塊翻成英文，有昨天，用過去式 played。')]},
        {'t': '排：誰 → 做什麼 → 和誰 → 哪裡 → 何時。', 'hl': [],
         'say': [z('第三步，照英文順序排好。'), e('I played basketball with my friends in the park after school yesterday.')]}]},
    {'src': '自編', 'q': '公園裡有很多人。→ ___', 'ans': 'There are many people in the park.', 'steps': [
        {'t': '「某地有…」不能用 The park has。', 'hl': [],
         'say': [z('第一步，某地有，不能說 The park has。')]},
        {'t': '句型：There is／are ＋ 東西 ＋ 地點；people 是複數 → There are。', 'hl': [],
         'say': [z('第二步，用 There are 加東西加地點，people 是複數。')]},
        {'t': 'There are many people in the park.', 'hl': [],
         'say': [e('There are many people in the park.')]}]},
    {'src': '自編', 'q': '我很喜歡看小說。→ ___', 'ans': 'I like reading novels very much.', 'steps': [
        {'t': '拆：我｜很｜喜歡｜看小說。', 'hl': [],
         'say': [z('第一步，拆成我、很、喜歡、看小說。')]},
        {'t': '「很喜歡」不能翻成 very like → like … very much。', 'hl': [],
         'say': [z('第二步，很喜歡不能說 very like，要用 like 什麼 very much。')]},
        {'t': 'very much 放句尾：I like reading novels very much.', 'hl': [],
         'say': [e('I like reading novels very much.')]}]},
    {'src': '自編', 'q': '你知道公車站在哪裡嗎？→ ___', 'ans': 'Do you know where the bus stop is?', 'steps': [
        {'t': '外面是問句「你知道…嗎」→ Do you know …?', 'hl': [],
         'say': [z('第一步，你知道嗎，是 Do you know。')]},
        {'t': '裡面的問句變直述句：where ＋ 主詞 the bus stop ＋ 動詞。', 'hl': [],
         'say': [z('第二步，裡面的問句用直述句順序，where 加主詞加動詞。')]},
        {'t': '「在」要補 be 動詞 is：Do you know where the bus stop is?', 'hl': [],
         'say': [z('第三步，在，要補上 be 動詞 is。'), e('Do you know where the bus stop is?')]}]}]

data = {'finish': [z('恭喜你學完中翻英！可以到「翻譯四步驟」「中式英文」「語塊翻譯」多練幾題，或到「寫作練習」做翻譯題。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
