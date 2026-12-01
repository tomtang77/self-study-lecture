"""產生 W3 短文寫作的 lesson.json（講稿、小問題、寫作示範）。用法：python3 lesson.py"""
import json, os

def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
PLAN = lambda k, s=0: {'type': 'plan', 'k': k, 'from': s}
BG = lambda k: {'type': 'burger', 'k': k}
PIC = lambda k: {'type': 'pic', 'k': k}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：短文寫作三步驟', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到寫作課最後一章：短文寫作。拿到題目不知道寫什麼？這一章教你三個步驟。')),
    L(z('第一步，用思維導圖構思；第二步，用漢堡結構搭骨架；第三步，寫完再檢查。'), board=['F', '構思 → 搭骨架 → 寫完檢查']),
    L(z('照這三步，就算只有十分鐘，也能寫出一段有條理的短文。'))],
    'quiz': Q('短文寫作的第一步是什麼？', ['用導圖構思', '直接寫結尾', '先背範文'], 0, 'plan',
              [z('小問題：短文寫作的第一步是什麼？')],
              [z('第一步是用思維導圖構思。')])})

lesson.append({'title': '6W 導圖：中間寫題目', 'scene': PLAN('friend'), 'lines': [
    L(z('題目是 My Best Friend，我最好的朋友。先把題目寫在導圖的中間。')),
    L(z('從題目長出六個問題：Who 是誰、What 她怎麼樣、When 什麼時候認識、Where 在哪裡相處、Why 為什麼喜歡她、How 我的感覺。'), board=['F', 'Who／What／When／Where／Why／How']),
    L(z('每個問題先用幾個字回答就好，像 Amy, my classmate；kind and funny。不用急著寫完整的句子。'))],
    'quiz': Q('6W 裡，問「為什麼」的是哪一個？', ['Why', 'When', 'Where'], 0, 'plan',
              [z('小問題：6W 裡，問為什麼的是哪一個？')],
              [z('Why 問原因；When 問時間，Where 問地點。')])})

lesson.append({'title': '答案長成句子', 'scene': PLAN('friend', 2), 'lines': [
    L(z('接著，把每個短答案長成一個完整的句子。Amy, my classmate，長成 My best friend is Amy, my classmate.'), e('My best friend is Amy, my classmate.')),
    L(z('kind and funny，長成 She is kind and funny. 記得句子要有主詞和動詞。'), e('She is kind and funny.')),
    L(z('六個答案，就長成六個句子。這些句子就是段落的材料。'), board=['F', '短答案 → 完整句子（主詞 ＋ 動詞）'])],
    'quiz': Q('把 kind and funny 長成句子，哪一句正確？', ['She is kind and funny.', 'She kind and funny.', 'Kind and funny she.'], 0, 'plan',
              [z('小問題：把 kind and funny 長成句子，哪一句正確？')],
              [z('句子要有動詞，形容詞前面要加 is。')])})

lesson.append({'title': '句子組成段落', 'scene': PLAN('summer', 2), 'lines': [
    L(z('再看一個題目：My Summer Vacation。六個問題都回答了，句子也長出來了。')),
    L(z('最後排好順序，加上連接詞：because 說原因，First、Then 說順序，When 說時間。'), board=['F', 'because、First、Then、When']),
    L(z('六個短句就變成一段通順的段落。'), e('First, we rode bikes along the beach. Then, we ate fresh seafood at a night market.'))],
    'quiz': Q('說明「先做什麼、再做什麼」，要用哪一組連接詞？', ['First、Then', 'However、But', 'Because、So'], 0, 'conn',
              [z('小問題：說明先做什麼、再做什麼，要用哪一組連接詞？')],
              [z('順序用 First、Then。')])})

lesson.append({'title': '漢堡結構：主題句', 'scene': BG('school'), 'lines': [
    L(z('有了材料，接著搭骨架。一段好的短文像漢堡：上面的麵包是主題句，說出整段要講什麼。'), e('I love my school for three reasons.')),
    L(z('中間的餡料是支持句：理由、步驟或例子；下面的麵包是結尾句，做總結。'), board=['F', '主題句 → 支持句 → 結尾句']),
    L(z('這個例子用 First、Second、Finally 說三個理由，最後用 That is why 收尾。'), e('That is why I enjoy going to school every day.'))],
    'quiz': Q('段落的第一句通常是什麼？', ['主題句', '結尾句', '例子'], 0, 'topic',
              [z('小問題：段落的第一句通常是什麼？')],
              [z('第一句是主題句，說出整段要講什麼。')])})

lesson.append({'title': '支持句：用連接詞串起來', 'scene': BG('sandwich'), 'lines': [
    L(z('寫步驟的時候，支持句用 First、Next、Then 串起來，讀的人就知道先後順序。'), e('First, put some ham on a piece of bread.')),
    L(z('連接詞後面通常加逗號：First 逗號、Then 逗號。'), board=['F', 'First, … Next, … Then, … Finally, …']),
    L(z('最後一句 Now your sandwich is ready to eat，就是結尾。'))],
    'quiz': Q('First, wash the rice. ___, put it in the rice cooker.', ['Then', 'However', 'For example'], 0, 'conn',
              [z('小問題。'), e('First, wash the rice. Blank, put it in the rice cooker.')],
              [z('下一個步驟，用 Then。')])})

lesson.append({'title': '轉折與舉例', 'scene': BG('phone'), 'lines': [
    L(z('講正反兩面時，用 However 表示轉折：手機很方便，然而有些學生整晚打電動。'), e('However, some students play games on their phones all night.')),
    L(z('要舉例子，用 For example；要再補充，用 In addition。'), e('For example, running makes our hearts stronger.'), cue=BG('exercise')),
    L(z('結論可以用 In short，或是 So。'), board=['F', '轉折 However；舉例 For example；補充 In addition；結論 In short'])],
    'quiz': Q('I like summer. ___, I don’t like the hot weather.', ['However', 'For example', 'So'], 0, 'conn',
              [z('小問題。'), e('I like summer. Blank, I don’t like the hot weather.')],
              [z('喜歡夏天卻不喜歡熱，是轉折，用 However。')])})

lesson.append({'title': '段落一致：不要離題', 'scene': PN('unity'), 'lines': [
    L(z('一段裡的每一句，都要和主題有關。題目是 My Weekend，寫星期六打掃、星期日爬山，都對。')),
    L(z('可是 My brother likes math，哥哥喜歡數學，和週末無關，就是離題，要刪掉。'), board=['F', '每一句都要回到主題']),
    L(z('寫完之後，一句一句問自己：這句和題目有關嗎？'))],
    'quiz': Q('題目是 My School Library，哪一句離題？', ['My dog is very cute.', 'The library has many books.', 'I often read there after lunch.'], 0, 'unity',
              [z('小問題：題目是 My School Library，哪一句離題？')],
              [z('狗和圖書館無關，是離題的句子。')])})

lesson.append({'title': '時態一致', 'scene': PLAN('dog', 3), 'lines': [
    L(z('寫經驗、寫故事，像難忘的一天，整段都用過去式：ran away、found、hugged。'), e('My dog Lucky ran away because someone left the door open.')),
    L(z('寫習慣、寫喜好，像我最好的朋友，用現在式：She is kind and funny.'), board=['F', '經驗、故事 → 過去式；習慣、介紹 → 現在式']),
    L(z('最常見的錯誤，是寫到一半忘了，又換回現在式。'))],
    'quiz': Q('Last Sunday, I ___ to the zoo.', ['went', 'go', 'goes'], 0, 'tense',
              [z('小問題。'), e('Last Sunday, I, blank, to the zoo.')],
              [z('Last Sunday 是過去，用 went。')])})

lesson.append({'title': '看圖寫作：一格一句', 'scene': PIC('late'), 'lines': [
    L(z('看圖寫作很常考。第一步，看懂每一格：誰、在做什麼。第一格，鬧鐘響了，Tom 還在睡：Tom got up late.'), e('Tom got up late this morning.')),
    L(z('第二格他在雨中跑向公車站，第三格公車開走了，第四格爸爸開車送他上學。一格寫一句。'), board=['F', '一格一句，故事用過去式']),
    L(z('最後加上 One rainy morning、However、Luckily，串成一段。'), e('However, the bus left before he got there.'))],
    'quiz': Q('看圖寫故事，動詞通常用什麼時態？', ['過去式', '未來式', '現在進行式'], 0, 'pic',
              [z('小問題：看圖寫故事，動詞通常用什麼時態？')],
              [z('故事是已經發生的事，用過去式。')])})

lesson.append({'title': '看圖寫作：串成故事', 'scene': PIC('help'), 'lines': [
    L(z('再看一組：一位老奶奶提著兩袋很重的東西，一個男孩問能不能幫忙。'), e('A boy asked if he could help her.')),
    L(z('他把袋子提到奶奶家，奶奶謝謝他，還送他餅乾。'), e('She thanked him and gave him some cookies.')),
    L(z('開頭用 One afternoon 交代時間，中間用 Then，結尾用 In the end，再加一句感想。'), board=['F', 'One afternoon → Then → In the end'])],
    'quiz': Q('看圖寫作的結尾，最好寫什麼？', ['結果或感想', '新的人物', '和圖無關的事'], 0, 'pic',
              [z('小問題：看圖寫作的結尾，最好寫什麼？')],
              [z('結尾寫結果或感想，像 The boy felt very happy.')])})

lesson.append({'title': '總整理：寫完檢查', 'scene': PN('check'), 'lines': [
    L(z('最後，寫完一定要檢查。內容：有沒有主題句和結尾句，每一句都和主題有關嗎？')),
    L(z('文法：時態一致、單複數正確。格式：句首大寫、I 大寫、句尾有標點。'), board=['F', '內容 → 文法 → 格式']),
    L(z('恭喜你學完三章寫作課！到「導圖構思」的「換你寫」動手寫一段，再跟範文比一比。'), cue=PN('sum'))],
    'quiz': Q('下面哪一項不是寫完要檢查的？', ['字寫得夠不夠漂亮', '時態一致', '有沒有離題'], 0, 'topic',
              [z('最後一題：下面哪一項不是寫完要檢查的？')],
              [z('要檢查的是時態、離題、大寫和標點。')])})

demos = [
    {'src': '自編', 'q': '題目：My Best Friend → 主題句：___', 'ans': 'My best friend is Amy, my classmate.', 'steps': [
        {'t': '先看題目：要寫「我最好的朋友」。', 'hl': ['Friend'],
         'say': [z('第一步，看題目，要寫我最好的朋友。')]},
        {'t': '主題句要直接說出整段要講什麼：最好的朋友是誰。', 'hl': [],
         'say': [z('第二步，主題句要直接說出整段要講什麼。')]},
        {'t': '主題句：My best friend is Amy, my classmate.', 'hl': [],
         'say': [e('My best friend is Amy, my classmate.')]}]},
    {'src': '自編', 'q': 'My Weekend：On Saturday, I cleaned my room. My brother likes math. On Sunday, I went hiking. → 離題句：___', 'ans': 'My brother likes math.', 'steps': [
        {'t': '主題是 <b>Weekend</b>：週末做了什麼。', 'hl': ['Weekend'],
         'say': [z('第一步，主題是週末做了什麼。')]},
        {'t': '星期六打掃、星期日爬山，都和週末有關。', 'hl': ['Saturday', 'Sunday'],
         'say': [z('第二步，星期六打掃、星期日爬山，都和週末有關。')]},
        {'t': '哥哥喜歡數學和週末無關 → 離題，刪掉。', 'hl': [],
         'say': [z('第三步，哥哥喜歡數學和週末無關，是離題句。')]}]},
    {'src': '自編', 'q': 'I wanted to go out. ___, it was raining.', 'ans': 'However', 'steps': [
        {'t': '前一句：想出去 <b>go out</b>。', 'hl': ['go out'],
         'say': [z('第一步，前一句說想出去。')]},
        {'t': '後一句：卻在下雨 <b>raining</b> → 意思相反。', 'hl': ['raining'],
         'say': [z('第二步，後一句卻在下雨，意思相反。')]},
        {'t': '轉折用 <b>However</b>，後面加逗號。', 'hl': [],
         'say': [z('轉折用 However。'), e('I wanted to go out. However, it was raining.')]}]},
    {'src': '自編', 'q': '看圖：⏰😴（鬧鐘響了，Tom 還在睡）→ ___', 'ans': 'Tom got up late this morning.', 'steps': [
        {'t': '看懂圖：鬧鐘響了，Tom 還在睡。', 'hl': [],
         'say': [z('第一步，看懂圖：鬧鐘響了，Tom 還在睡。')]},
        {'t': '誰？Tom。做什麼？起床晚了 got up late。故事 → 過去式。', 'hl': ['Tom'],
         'say': [z('第二步，誰？Tom；做什麼？起床晚了，故事用過去式。')]},
        {'t': 'Tom got up late this morning.', 'hl': [],
         'say': [e('Tom got up late this morning.')]}]}]

data = {'finish': [z('恭喜你學完短文寫作，三章寫作課全部完成！到「導圖構思」的「換你寫」動手寫一段，或到「寫作練習」做題目。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
