"""產生 G9 名詞子句的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
ORD = lambda i: {'type': 'order', 'i': i}
LEAD = lambda i: {'type': 'lead', 'i': i}
TNS = lambda i: {'type': 'tense', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：一個句子當受詞', 'scene': PN('what'), 'lines': [
    L(z('嗨，歡迎來到第九課：名詞子句。名詞子句就是把一個句子，放進另一個句子裡，當受詞用。')),
    L(z('Jason 叔叔告訴我一件事：他們救了一隻寵物。「他們救了寵物」這整句，就是 told me 的受詞。'), e('Uncle Jason told me they saved a family’s pet.'),
      board=EX('Uncle Jason told me <b>(that) they saved a family’s pet</b>.', 'Jason 叔叔告訴我，他們救了一家人的寵物。')),
    L(z('名詞子句常接在 know、think、tell、ask、wonder 這些動詞後面。'), board=['F', '主要子句（know／think／tell／ask）＋ 引導詞 ＋ 子句（主詞 ＋ 動詞）']),
    L(z('這一課要盯住三件事：引導詞怎麼選、語序怎麼排、時態怎麼配。'), board=['N', '① 引導詞 ② 語序 ③ 時態'])],
    'quiz': Q('Uncle Jason told me ___ they saved a family’s pet.', ['that', 'if', 'what'], 0, 'that',
              [z('小問題：'), e('Uncle Jason told me, blank, they saved a family’s pet.'), z('空格要填哪一個？')],
              [z('「他們救了寵物」是一個完整的直述句，用 that 引導，也可以省略。')])})

lesson.append({'title': '三種引導詞', 'scene': PN('lead'), 'lines': [
    L(z('引導詞怎麼選，看原本是什麼句子。原本是直述句，用 that，而且 that 常常省略。'), cue=LEAD(0), board=['F', '直述句 → that（可以省略）']),
    L(z('原本是 Yes/No 問句，用 if 或 whether，意思是「是否」。'), board=['F', 'Yes/No 問句 → if／whether（是否）']),
    L(z('原本是疑問詞問句，就用原來的疑問詞：who、what、when、where、why、how。'), board=['F', '疑問詞問句 → 原來的疑問詞']),
    L(z('會考考過：發現他的兒子在地震中過世，這是一個完整的直述句，用 that。'), board=['N', 'It broke Rex’s heart to find out <b>that</b> his dear son died in the earthquake.'])],
    'quiz': Q('It broke Rex’s heart to find out ___ his dear son died in the earthquake.', ['that', 'what', 'which', 'who'], 0, 'that',
              [z('小問題，一一二年會考大陸考場的題目。'), e('It broke Rex’s heart to find out, blank, his dear son died in the earthquake.')],
              [z('後面是一個完整的直述句，不缺主詞也不缺受詞，用 that。')])})

lesson.append({'title': 'if／whether：是否', 'scene': LEAD(1), 'lines': [
    L(z('奶奶問我：你能來唱這首歌嗎？這是 Yes/No 問句，放進句子裡就加 if。'), e('Grandma asked if I could come and sing the song.'),
      board=EX('Grandma asked <b>if</b> I could come and sing the song.', '奶奶問我能不能來唱這首歌。')),
    L(z('whether 和 if 意思一樣。我該不該帶傘？放進句子：I don’t know whether I should bring an umbrella。'), cue=LEAD(3),
      board=EX('I don’t know <b>whether</b> I should bring an umbrella.', '我不知道該不該帶傘。')),
    L(z('注意：if 和 whether 不能省略；後面有 or not 的時候，只能用 whether。'), board=['N', 'I’m not sure <b>whether</b> he is at home <b>or not</b>.'])],
    'quiz': Q('The weather is always changing, so I don’t know ___ I should bring an umbrella when I go out.', ['how', 'what', 'where', 'whether'], 3, 'if',
              [z('小問題，一零九年會考補考的題目。'), e('The weather is always changing, so I don’t know, blank, I should bring an umbrella when I go out.')],
              [z('原本是「我該帶傘嗎？」這種 Yes/No 問句，用 whether，是否。')])})

lesson.append({'title': '疑問詞子句', 'scene': LEAD(4), 'lines': [
    L(z('原本是疑問詞問句，就保留疑問詞。博物館在哪裡？放進句子：I wonder where the museum is。'), e('I wonder where the museum is.'),
      board=EX('I wonder <b>where</b> the museum is.', '我想知道博物館在哪裡。')),
    L(z('疑問詞要看上下文的意思來選。會考考過：Sally 和 Ray 常常吵架又不快樂，卻決定結婚，沒人知道「為什麼」。'), cue=LEAD(8),
      board=['N', 'No one knows <b>why</b>. They often fight with each other. ── 106 年會考']),
    L(z('理由用 why，時間用 when，地點用 where，方法用 how。'), board=['F', '理由 why；時間 when；地點 where；方法 how'])],
    'quiz': Q('We are surprised that Sally and Ray decided to get married. No one knows ___. They often fight with each other and are unhappy together.', ['why', 'where', 'when', 'how'], 0, 'wh',
              [z('小問題，一零六年的會考題。'), e('We are surprised that Sally and Ray decided to get married. No one knows, blank. They often fight with each other and are unhappy together.')],
              [z('他們常吵架又不快樂，沒人知道他們為什麼要結婚，答案是 why。')])})

lesson.append({'title': '看答句選疑問詞', 'scene': LEAD(5), 'lines': [
    L(z('對話題要看答句。問「你知道夏令營什麼時候開始嗎？」答句是下週一，是時間，所以用 when。'), e('Do you know when the summer camp will start?'),
      board=EX('—Do you know <b>when</b> the summer camp will start? —Next Monday.', '你知道夏令營什麼時候開始嗎？下週一。')),
    L(z('會考也考過一樣的方法：答句說「下週」，就是問時間。'), board=['N', '—Do you know <b>when</b> Grandma is going to visit us? —It’s next week. ── 107 年會考']),
    L(z('答句是方法、做法，就用 how；答句是理由，就用 why。'), board=['F', '先看答句：時間 → when；方法 → how；理由 → why'])],
    'quiz': Q('Alice: Do you know ___ Grandma is going to visit us?\nWilly: It’s next week. She told me on the phone.', ['where', 'when', 'whether', 'why'], 1, 'wh',
              [z('小問題，一零七年的會考題。'), e('Do you know, blank, Grandma is going to visit us? It’s next week. She told me on the phone.')],
              [z('答句是「下週」，問的是時間，答案是 when。')])})

lesson.append({'title': '語序：be 動詞搬到主詞後面', 'scene': ORD(1), 'lines': [
    L(z('名詞子句最重要的規則：一律用直述句語序，主詞在前、動詞在後。')),
    L(z('車站在哪裡？Where is the station。放進句子裡，is 要搬到主詞 the station 後面。'), e('Can you tell me where the station is?'),
      board=EX('Can you tell me where <b>the station is</b>?', '可以告訴我車站在哪裡嗎？')),
    L(z('助動詞 will 也一樣，搬到主詞後面。'), e('Do you know when the summer camp will start?'), cue=ORD(4),
      board=['W', 'Can you tell me where <s>is the station</s>? → where <b>the station is</b>']),
    L(z('句尾用問號還是句號，看主要子句：Can you tell me 是問句，所以句尾用問號。'), board=['N', '問號、句號跟著主要子句'])],
    'quiz': Q('Can you tell me ___?', ['where is the station', 'where the station is', 'the station is where'], 1, 'order',
              [z('小問題：'), e('Can you tell me, blank?'), z('哪一個語序正確？')],
              [z('名詞子句用直述句語序，where 加主詞 the station 加 is。')])})

lesson.append({'title': '語序：去掉 do、does、did', 'scene': ORD(0), 'lines': [
    L(z('問句裡有 do、does、did 的，放進句子要把它們去掉，動詞換回該有的形式。'), board=['F', '去掉 do／does／did，動詞換回該有的形式']),
    L(z('你怎麼安排午休？How do you manage your lunch breaks。去掉 do，變成 how you manage。'), e('Could you tell me how you manage your lunch breaks?'),
      board=EX('Could you tell me how <b>you manage</b> your lunch breaks?', '可以告訴我你怎麼安排午休嗎？')),
    L(z('如果是 does，主詞是單數，動詞要加 s。Alan 想知道老闆覺得他怎麼樣：how his boss feels about him。'), cue=ORD(9),
      board=EX('He wants to know how <b>his boss feels</b> about him.', '他想知道老闆對他的看法。── 115 年會考')),
    L(z('如果是 did，動詞要改成過去式。'), e('Tell me where you got this card.'), cue=ORD(11))],
    'quiz': Q('Alan works hard in his new job, and he wants to know ___ his boss feels about him.', ['how', 'that', 'whether', 'why'], 0, 'wh',
              [z('小問題，一一五年的會考題。'), e('Alan works hard in his new job, and he wants to know, blank, his boss feels about him.')],
              [z('feel about 問的是「覺得怎麼樣」，用 how；want to know 後面不接 that。')])})

lesson.append({'title': '疑問詞當主詞、how + 形容詞', 'scene': ORD(5), 'lines': [
    L(z('有一種情況語序不用改：疑問詞本身就是主詞。誰打電話給你？Who called you。who 就是主詞。'), e('Do you know who called you?'),
      board=EX('Do you know <b>who called</b> you?', '你知道是誰打電話給你嗎？')),
    L(z('how 後面接形容詞也很常考：how deep 有多深、how much 多少錢。後面一樣接主詞加動詞。'),
      board=EX('We don’t know <b>how deep it is</b>.', '我們不知道河有多深。── 111 年會考')),
    L(z('多少錢也一樣：how much the bag is。'), e('Could you tell me how much the bag is?'))],
    'quiz': Q('Do you know ___ yesterday?', ['who called me', 'who did call me', 'did who call me'], 0, 'order',
              [z('小問題：'), e('Do you know, blank, yesterday?'), z('哪一個正確？')],
              [z('who 本身就是主詞，語序不變，答案是 who called me。')])})

lesson.append({'title': 'Yes/No 問句放進句子', 'scene': ORD(2), 'lines': [
    L(z('Yes/No 問句放進句子，分兩步：先加 if，再改成直述句語序。')),
    L(z('奶奶問：Can you come？加 if，主詞在前；奶奶問的是「我」，所以 you 變 I；asked 是過去式，can 變 could。'), e('Grandma asked if I could come and sing the song.'),
      board=EX('Grandma asked if <b>I could</b> come and sing the song.', '人稱 you → I；can → could')),
    L(z('我不知道他明天會不會來：if he will come，will 搬到主詞後面。'), e('I don’t know if he will come tomorrow.'), cue=ORD(3),
      board=['W', 'I don’t know if <s>will he</s> come. → if <b>he will</b> come.'])],
    'quiz': Q('I wonder ___ tomorrow.', ['if will he come', 'if he will come', 'will he come'], 1, 'order',
              [z('小問題：'), e('I wonder, blank, tomorrow.'), z('哪一個正確？')],
              [z('加 if，再用直述句語序，主詞 he 在前，答案是 if he will come。')])})

lesson.append({'title': '時態一致：主要子句過去，子句也過去', 'scene': TNS(1), 'lines': [
    L(z('主要子句是現在式，子句照實際時間就好。主要子句是過去式，子句也要往過去退一格。')),
    L(z('他說他會來：said 是過去式，will 要變成 would。'), e('He said he would come.'),
      board=EX('He <b>said</b> he <b>would</b> come.', '他說他會來。（不寫 will）')),
    L(z('am、is 變 was，can 變 could。'), e('Tom said he was busy.'), cue=TNS(0), board=['F', 'is → was；will → would；can → could；現在式 → 過去式']),
    L(z('會考考過：我們當時很確定 Jerry 會做得很好。were sure 是過去式，所以用 would do。'), cue=TNS(5),
      board=['N', 'We <b>were</b> so sure that Jerry <b>would do</b> well on the difficult job. ── 109 年會考'])],
    'quiz': Q('We were so sure that Jerry ___ well on the difficult job. So when he failed, no one believed it.', ['had done', 'did', 'has done', 'would do'], 3, 'tense',
              [z('小問題，一零九年的會考題。'), e('We were so sure that Jerry, blank, well on the difficult job. So when he failed, no one believed it.')],
              [z('were sure 是過去式，當時認為他「將會」做好，過去的未來用 would do。')])})

lesson.append({'title': '例外：真理；if 是否 vs. 如果', 'scene': TNS(6), 'lines': [
    L(z('時態一致有一個例外：不變的真理，像地球繞太陽轉，就算主要子句是過去式，還是用現在式。'), e('The teacher said the earth goes around the sun.'),
      board=EX('The teacher said the earth <b>goes</b> around the sun.', '老師說地球繞著太陽轉。（真理用現在式）')),
    L(z('再比較兩個 if。if 當「是否」，是名詞子句，照實際時間，明天的事用 will。'), cue=PN('ifdiff'),
      board=EX('I don’t know if he <b>will come</b> tomorrow.', '我不知道他明天是否會來。')),
    L(z('if 當「如果」，是條件子句，要用現在式代替未來式，這是下一課的重點。'), e('If he comes, I will tell him.'),
      board=['F', 'if 是否 → 照實際時間（will）；if 如果 → 現在式代替未來式'])],
    'quiz': Q('I don’t know if it ___ tomorrow.', ['rains', 'will rain', 'rained'], 1, 'if',
              [z('小問題：'), e('I don’t know if it, blank, tomorrow.'), z('空格要填哪一個？')],
              [z('這裡的 if 是「是否」，是名詞子句，明天的事照實際時間用 will rain。')])})

lesson.append({'title': '寫作句型與總整理', 'scene': PN('write'), 'lines': [
    L(z('寫信、寫作文時，名詞子句讓句子更完整。表達看法：I believe that，表達希望：I hope that。'), e('I hope that my advice is helpful to you.'),
      board=EX('I hope <b>that</b> my advice is helpful to you.', '希望我的建議對你有幫助。')),
    L(z('客氣地問，用 Could you tell me，後面接名詞子句。'), e('Could you tell me when the match will be held?')),
    L(z('總整理：先看原句選引導詞；子句用直述句語序；主要子句過去式，子句也用過去的時態。'), cue=PN('sum'),
      board=['N', '① 引導詞 that／if／疑問詞 ② 主詞 ＋ 動詞 ③ 時態一致'])],
    'quiz': Q('Jill: Have you decided ___ you will celebrate your 30th birthday?\nSue: Yeah, I’m going to have a big barbecue party.', ['how', 'where', 'what', 'when'], 0, 'wh',
              [z('小問題，一零九年的會考題。'), e('Have you decided, blank, you will celebrate your 30th birthday? Yeah, I’m going to have a big barbecue party.')],
              [z('答句說要辦烤肉派對，是慶祝的「方式」，答案是 how。')])})

demos = [
    {'src': '112 年會考', 'q': 'Jerry wanted to know ___ he was kicked off the soccer team, but no one gave him a good reason.', 'ans': 'why', 'steps': [
        {'t': 'wanted to know + 名詞子句；子句 he was kicked off … 已經是直述句語序。', 'hl': ['know'],
         'say': [z('第一步，wanted to know 後面接名詞子句，he was kicked off the team 已經是主詞加動詞的直述句語序。')]},
        {'t': '看上下文：no one gave him a good <b>reason</b> → 他想知道的是「理由」。', 'hl': ['reason'],
         'say': [z('第二步，看後面：沒有人給他好的理由，所以他想知道的是理由。')]},
        {'t': '理由 → <b>why</b>（where 地點、when 時間、whether 是否 ✗）。', 'hl': [],
         'say': [z('理由用 why，答案是 why。')]}]},
    {'src': '113 年會考', 'q': 'I can’t tell you what I think of the movie because I ___ it. I’ll probably watch it this Saturday.', 'ans': 'haven’t seen', 'steps': [
        {'t': '<b>what</b> I think of the movie 是名詞子句（當 tell you 的受詞），語序是主詞 + 動詞。', 'hl': ['what'],
         'say': [z('第一步，what I think of the movie 是名詞子句，當 tell you 的受詞。')]},
        {'t': '空格在 because 後面；線索：I’ll probably <b>watch</b> it this Saturday → 現在還沒看過。', 'hl': ['watch'],
         'say': [z('第二步，空格在 because 後面。後面說這週六才會去看，表示到現在還沒看過。')]},
        {'t': '到目前為止還沒做 → 現在完成式 <b>haven’t seen</b>（am not seeing、don’t see、won’t see ✗）。', 'hl': [],
         'say': [z('到目前為止還沒看過，用現在完成式，答案是 haven’t seen。')]}]},
    {'src': '111 年會考', 'q': 'Don’t let the children swim in the river. We don’t know how ___ it is. It could be dangerous.', 'ans': 'deep', 'steps': [
        {'t': 'don’t know + <b>how</b> ___ it is：how + 形容詞 + 主詞 + 動詞（直述句語序）。', 'hl': ['how'],
         'say': [z('第一步，don’t know 後面是名詞子句：how 加形容詞，再加主詞 it 和動詞 is。')]},
        {'t': '主題是在 <b>river</b> 游泳，而且 could be <b>dangerous</b>。', 'hl': ['river', 'dangerous'],
         'say': [z('第二步，看上下文：在河裡游泳，可能很危險。')]},
        {'t': '不知道河「有多深」→ how <b>deep</b> it is（far 多遠、long 多長、thick 多厚 ✗）。', 'hl': [],
         'say': [z('不知道河有多深，所以危險，答案是 deep。')]}]},
    {'src': '112 年會考（大陸考場）', 'q': 'Vincent’s little sister loves milk. That’s ___ you can see it at all her meals.', 'ans': 'why', 'steps': [
        {'t': 'That’s ___ + 子句：That is 後面接名詞子句。', 'hl': ['That’s'],
         'say': [z('第一步，That’s 後面接一個名詞子句。')]},
        {'t': '前句是原因：妹妹愛喝牛奶（<b>loves</b> milk）；後句是結果：每餐都看得到牛奶。', 'hl': ['loves'],
         'say': [z('第二步，前面是原因，她很愛喝牛奶；後面是結果，每餐都有牛奶。')]},
        {'t': 'That’s why + 結果：「這就是為什麼」→ <b>why</b>（how、where、when ✗）。', 'hl': [],
         'say': [z('That’s why 加結果，意思是這就是為什麼，答案是 why。')]}]}]

data = {'finish': [z('恭喜你，名詞子句全部學完了！可以到「問句放進句子」看語序動畫，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
