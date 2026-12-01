"""產生 W1 句子改寫與合併的 lesson.json（講稿、小問題、改寫示範）。用法：python3 lesson.py"""
import json, os

def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
CB = lambda k: {'type': 'mo', 'g': 'cb', 'k': k}
TR = lambda k: {'type': 'mo', 'g': 'tr', 'k': k}
PLAN = {'type': 'plan'}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：為什麼要改寫與合併', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到寫作課第一章：句子改寫與合併。會考英語沒有寫作，但段考常考改寫，上了高中更要會寫。')),
    L(z('這一章有三種工具：把兩個短句合成一句、把句型換一種說法，還有把字塊重組成句子。'), board=['F', '兩句合一句、句型轉換、句子重組']),
    L(z('學會了，你的句子就不會一直是 I like、I go 這種短句，讀起來會通順很多。'))],
    'quiz': Q('這一章的三種工具，不包括哪一個？', ['背整篇範文', '兩句合一句', '句型轉換'], 0, 'conj',
              [z('小問題：這一章的三種工具，不包括哪一個？')],
              [z('這一章練的是合併、轉換和重組，不是背範文。')])})

lesson.append({'title': '寫作從導圖開始：6W 想短句', 'scene': PLAN, 'lines': [
    L(z('寫東西之前，先畫一張思維導圖。中間寫題目，例如 My Weekend，我的週末。')),
    L(z('再從題目長出六個問題：Who 誰、What 做了什麼、When 什麼時候、Where 在哪裡、Why 為什麼、How 感覺如何。'), board=['F', 'Who／What／When／Where／Why／How']),
    L(z('每個問題先寫一個短答案，再長成一個短句。可是六個短句排在一起，讀起來很零碎。'), e('She visited me. She came last Saturday.')),
    L(z('這時候就用這一章的工具，把短句合併：用 who 說明是誰，用 because 說原因，用 when 說時間，就長成一段通順的段落。'))],
    'quiz': Q('導圖中間要寫什麼？', ['題目', '連接詞', '單字表'], 0, 'conj',
              [z('小問題：思維導圖的中間要寫什麼？')],
              [z('中間寫題目，再長出 Who、What、When、Where、Why、How 六個問題。')])})

lesson.append({'title': 'and、but、so、or', 'scene': CB('but'), 'lines': [
    L(z('先學最簡單的合併：對等連接詞。兩句意思相反，用 but：I like dogs, but my sister likes cats.'), e('I like dogs, but my sister likes cats.')),
    L(z('前面是原因、後面是結果，用 so；兩個選一個，用 or；再加上一樣，用 and。'), cue=CB('so'), board=['F', '相反 but、結果 so、二選一 or、再加上 and']),
    L(z('主詞和動詞重複的時候，只要寫一次：Ben can play the piano and the guitar.'), e('Ben can play the piano and the guitar.'), cue=CB('and'))],
    'quiz': Q('It rained hard, ___ we stayed home.', ['so', 'but', 'or'], 0, 'conj',
              [z('小問題。'), e('It rained hard, blank, we stayed home.')],
              [z('下大雨是原因，待在家是結果，用 so。')])})

lesson.append({'title': 'because、when、if', 'scene': CB('because'), 'lines': [
    L(z('接著是從屬連接詞。because 後面接原因：我上學遲到，因為錯過了公車。'), e('I was late for school because I missed the bus.')),
    L(z('when 表示同一個時間：When I got home, my mom was cooking dinner. When 子句放在前面，後面要加逗號。'), cue=CB('when'), board=['F', 'When 子句在前 → 加逗號']),
    L(z('if 是如果。注意：If 子句要用現在式代替未來式，It will be sunny 要改成 If it is sunny。'), e('If it is sunny tomorrow, we will go hiking.'), cue=CB('if'))],
    'quiz': Q('___ it rains tomorrow, we will stay home.', ['If', 'But', 'So'], 0, 'adv',
              [z('小問題。'), e('Blank, it rains tomorrow, we will stay home.')],
              [z('如果明天下雨，用 If，而且 If 子句用現在式 rains。')])})

lesson.append({'title': 'although、before', 'scene': CB('although'), 'lines': [
    L(z('although 是雖然。中文說「雖然…但是…」，英文只能用一個：用了 although，就不能再加 but。'), e('Although he was tired, he kept working.')),
    L(z('這是中式英文最常見的錯誤之一，寫作一定要小心。'), board=['F', '✗ Although …, but …']),
    L(z('before 表示先後：先洗手，再吃飯，Wash your hands before you eat. before 後面接後做的事。'), cue=CB('before'))],
    'quiz': Q('哪一句是正確的？', ['Although he was sick, he went to school.', 'Although he was sick, but he went to school.', 'He was sick, although he went to school.'], 0, 'adv',
              [z('小問題：哪一句是正確的？')],
              [z('although 和 but 不能一起用，第一句才正確。')])})

lesson.append({'title': 'who、which、that', 'scene': CB('who'), 'lines': [
    L(z('兩句講到同一個人或東西，可以用關係代名詞合併。I have a friend. She lives in Tainan. She 就是 a friend。'), e('I have a friend who lives in Tainan.')),
    L(z('把 She 換成 who，緊接在 a friend 後面。人用 who，東西用 which 或 that。'), board=['F', '人 → who；東西 → which／that']),
    L(z('東西的例子：This is the bike. My dad bought it for me. it 換成 that，搬到 the bike 後面，原本的 it 一定要刪掉。'), e('This is the bike that my dad bought for me.'), cue=CB('that'))],
    'quiz': Q('I have an aunt ___ is a nurse.', ['who', 'which', 'what'], 0, 'rel',
              [z('小問題。'), e('I have an aunt, blank, is a nurse.')],
              [z('aunt 是人，用 who。')])})

lesson.append({'title': '插在主詞後面；so … that、too … to', 'scene': CB('who2'), 'lines': [
    L(z('如果說明的是主詞，who 子句就插在主詞後面：The boy who is playing basketball is my brother.'), e('The boy who is playing basketball is my brother.')),
    L(z('程度也能合併：湯很燙，我沒辦法喝。把 very 換成 so，結果前面加 that。'), e('The soup was so hot that I couldn’t eat it.'), cue=CB('sothat')),
    L(z('另一種是 too 加形容詞加 to 加原形，意思是太…而不能：Grandpa is too old to drive.'), cue=CB('tooto'), board=['F', 'so … that ＋ 句子；too … to ＋ 原形'])],
    'quiz': Q('He is ___ young to drive a car.', ['too', 'so', 'very'], 0, 'pat',
              [z('小問題。'), e('He is, blank, young to drive a car.')],
              [z('後面是 to 加原形，用 too。')])})

lesson.append({'title': '主動變被動', 'scene': TR('p1'), 'lines': [
    L(z('接著是句型轉換。主動變被動分三步：受詞搬到最前面，動詞變成 be 動詞加過去分詞，原本的主詞變成 by 加人。'), e('The room was cleaned by Tom.')),
    L(z('be 動詞跟著原句的時態走：cleaned 是過去式，所以用 was cleaned。'), board=['F', '受詞 ＋ be ＋ p.p. ＋ by 原主詞']),
    L(z('現在式就用 is 或 are：Many people speak English，變成 English is spoken by many people。'), e('English is spoken by many people.'), cue=TR('p2'))],
    'quiz': Q('Ann wrote this letter. 改成被動是？', ['This letter was written by Ann.', 'This letter was wrote by Ann.', 'This letter is written by Ann.'], 0, 'pass',
              [z('小問題。'), e('Ann wrote this letter.'), z('改成被動是哪一句？')],
              [z('過去式用 was，write 的過去分詞是 written。')])})

lesson.append({'title': '被動：未來式、助動詞、省略 by', 'scene': TR('p3'), 'lines': [
    L(z('未來式的被動是 will be 加過去分詞：A cake will be made by my mom.'), e('A cake will be made by my mom.')),
    L(z('助動詞也一樣，must、can 後面接 be 加過去分詞：The work must be finished today.'), cue=TR('p5'), board=['F', 'will／must／can ＋ be ＋ p.p.']),
    L(z('如果不知道是誰做的，或做的人不重要，by 可以省略：My bike was stolen last night.'), e('My bike was stolen last night.'), cue=TR('p4'))],
    'quiz': Q('Ben will fix the bike. 改成被動是？', ['The bike will be fixed by Ben.', 'The bike will fixed by Ben.', 'The bike will be fix by Ben.'], 0, 'pass',
              [z('小問題。'), e('Ben will fix the bike.'), z('改成被動是哪一句？')],
              [z('未來式被動是 will be 加過去分詞 fixed。')])})

lesson.append({'title': '間接問句', 'scene': TR('iq1'), 'lines': [
    L(z('把一個問句放進另一個句子裡，叫做間接問句。重點是：問句要變回直述句的語序。'), e('Do you know where Amy lives?')),
    L(z('Where does Amy live? 放進 Do you know 後面：does 拿掉，動詞變回 lives，變成 where Amy lives。'), board=['F', '疑問詞 ＋ 主詞 ＋ 動詞']),
    L(z('What time is it? 放進 Can you tell me 後面，is 要搬到 it 後面：what time it is。'), e('Can you tell me what time it is?'), cue=TR('iq2'))],
    'quiz': Q('Do you know where ___?', ['the station is', 'is the station', 'does the station'], 0, 'iq',
              [z('小問題。'), e('Do you know where, blank?')],
              [z('間接問句不倒裝，where the station is。')])})

lesson.append({'title': 'Yes／No 間接問句；同義句型互換', 'scene': TR('iq4'), 'lines': [
    L(z('沒有疑問詞的問句，像 Is the store open? 放進句子裡要加 if，意思是「是否」。'), e('Please tell me if the store is open.')),
    L(z('最後是同義句型互換。人 spend 時間 V-ing，等於 It takes 人 時間 to V。'), e('It took me two hours to do my homework.'), cue=TR('take')),
    L(z('沒有人比 Ken 高，就是 Ken 最高：比較級可以換成最高級。'), cue=TR('most'), board=['F', 'spend ↔ It takes；比較級 ↔ 最高級'])],
    'quiz': Q('I don’t know ___ he is at home.', ['if', 'what', 'does'], 0, 'iq',
              [z('小問題。'), e('I don’t know, blank, he is at home.')],
              [z('Yes No 問句放進句子裡要加 if。')])})

lesson.append({'title': '總整理：句子改寫與合併', 'scene': PN('sum'), 'lines': [
    L(z('最後整理四個步驟。第一，找關係：相反、因果、時間，還是同一個人。第二，刪重複：he、she、it 要刪掉。')),
    L(z('第三，改語序：間接問句是主詞加動詞。第四，查時態：被動用 be 加過去分詞，If 子句用現在式。'), board=['F', '找關係 → 刪重複 → 改語序 → 查時態']),
    L(z('接著可以到「句子重組」排字塊，或到「寫作練習」做改寫題。'))],
    'quiz': Q('I lost the umbrella. Mom gave it to me. 用 which 合併，要刪掉哪個字？', ['it', 'Mom', 'gave'], 0, 'rel',
              [z('最後一題。'), e('I lost the umbrella. Mom gave it to me.'), z('用 which 合併，要刪掉哪個字？')],
              [z('it 就是 the umbrella，已經換成 which，所以 it 要刪掉。')])})

demos = [
    {'src': '自編', 'q': 'Tom cleaned the room.（改成被動）→ ___', 'ans': 'The room was cleaned by Tom.', 'steps': [
        {'t': '找出主詞 <b>Tom</b>、動詞 <b>cleaned</b>（過去式）、受詞 <b>the room</b>。', 'hl': ['Tom', 'cleaned', 'room'],
         'say': [z('第一步，找出主詞 Tom、動詞 cleaned、受詞 the room。')]},
        {'t': '受詞 the room 搬到最前面；過去式 → <b>was</b> ＋ p.p.（cleaned）。', 'hl': [],
         'say': [z('第二步，受詞搬到最前面，過去式用 was 加過去分詞。')]},
        {'t': '原主詞變成 <b>by Tom</b>：The room was cleaned by Tom.', 'hl': [],
         'say': [z('第三步，原本的主詞變成 by Tom。'), e('The room was cleaned by Tom.')]}]},
    {'src': '自編', 'q': 'I have a friend. She lives in Tainan.（用 who 合併）→ ___', 'ans': 'I have a friend who lives in Tainan.', 'steps': [
        {'t': '找同一個人：<b>She</b> 就是 <b>friend</b>。', 'hl': ['friend', 'She'],
         'say': [z('第一步，找同一個人：She 就是 a friend。')]},
        {'t': '人 → 把 She 換成 <b>who</b>，接在 a friend 後面。', 'hl': [],
         'say': [z('第二步，人用 who，把 She 換成 who，接在 a friend 後面。')]},
        {'t': '合成：I have a friend who lives in Tainan.（She 不能留下）', 'hl': [],
         'say': [z('第三步，合成一句，She 不能留下。'), e('I have a friend who lives in Tainan.')]}]},
    {'src': '自編', 'q': 'Where does Amy live?（放進 Do you know …?）→ ___', 'ans': 'Do you know where Amy lives?', 'steps': [
        {'t': '原句是問句：<b>does</b> 是助動詞，<b>live</b> 是原形。', 'hl': ['does', 'live'],
         'say': [z('第一步，原句是問句，does 是助動詞，live 是原形。')]},
        {'t': '放進句子要變回直述句：拿掉 does，動詞變回 <b>lives</b>。', 'hl': [],
         'say': [z('第二步，變回直述句語序，拿掉 does，動詞變回 lives。')]},
        {'t': '疑問詞 ＋ 主詞 ＋ 動詞：Do you know where Amy lives?', 'hl': [],
         'say': [z('第三步，疑問詞加主詞加動詞。'), e('Do you know where Amy lives?')]}]},
    {'src': '自編', 'q': 'The box is so heavy that I can’t carry it.（用 too … to 改寫）→ ___', 'ans': 'The box is too heavy for me to carry.', 'steps': [
        {'t': '<b>so</b> … <b>that</b> … can’t ＝ 太…而不能 → 可以換成 too … to。', 'hl': ['so', 'that'],
         'say': [z('第一步，so that 加 can’t，意思是太重而搬不動，可以換成 too to。')]},
        {'t': 'so 換成 too；I can’t 換成 for me to；後面接原形 carry。', 'hl': [],
         'say': [z('第二步，so 換成 too，I can’t 換成 for me to，後面接原形。')]},
        {'t': 'it 要刪掉：The box is too heavy for me to carry.', 'hl': [],
         'say': [z('第三步，句尾的 it 要刪掉。'), e('The box is too heavy for me to carry.')]}]}]

data = {'finish': [z('恭喜你學完句子改寫與合併！可以到「兩句合一句」「句型轉換」「句子重組」多練幾題，或到「寫作練習」做改寫題。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
