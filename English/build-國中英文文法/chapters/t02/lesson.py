"""產生 T2 克漏字題組的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
CZ = lambda i: {'type': 'cz', 'i': i}
CONN = lambda i: {'type': 'conn', 'i': i}
ELIM = lambda i: {'type': 'elim', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：會考克漏字長什麼樣', 'scene': PN('what'), 'lines': [
    L(z('歡迎來到題型課第二章：克漏字。會考的克漏字是一篇短文，裡面挖了兩到四個空格，每個空格四選一。')),
    L(z('和單題不一樣的是：選項常常是片語，甚至是一整句話。'), board=['F', '選項常是片語或整句']),
    L(z('所以克漏字考的不是背單字，而是你有沒有讀懂前後文。'), board=['N', '考的是讀懂前後文'])],
    'quiz': Q('會考克漏字的選項，常常是什麼樣子？', ['片語或一整句話', '只有單字', '中文翻譯'], 0, 'whole',
              [z('小問題：會考克漏字的選項，常常是什麼樣子？')],
              [z('克漏字的選項常是片語或整句，要看前後文的意思來選。')])})

lesson.append({'title': '先讀完整篇，空格先跳過', 'scene': PN('read'), 'lines': [
    L(z('做克漏字，不要從第一格開始一格一格硬猜。先把整篇快速讀一遍，遇到空格先跳過。')),
    L(z('讀完整篇，你會知道這篇在講什麼、作者的語氣是開心還是擔心，這些都會幫你選答案。'), board=['F', '先讀全文，抓大意和語氣']),
    L(z('再回頭一空一空找線索，填好之後，整段再讀一遍。'))],
    'quiz': Q('做克漏字的第一步是什麼？', ['先把整篇快速讀一遍，抓住大意', '從第一格開始逐字翻譯', '先看最後一格的選項'], 0, 'whole',
              [z('小問題：做克漏字的第一步是什麼？')],
              [z('先讀完整篇，空格先跳過，抓住大意再回來作答。')])})

lesson.append({'title': '線索最常在後一句', 'scene': CZ(0), 'lines': [
    L(z('克漏字最常見的線索位置，是空格的後一句。前一句挖空，後一句解釋。')),
    L(z('阿姨說：這幾天天氣怎麼樣？下一句馬上說：像今天，早上晴天，中午卻下大雨。'), e('Like today, it was sunny in the morning, but rained heavily at noon.')),
    L(z('早上晴、中午雨，天氣變化很大，所以答案是 changed a lot。'),
      board=EX('The weather has <b>changed a lot</b> these days. Like today, it was <b>sunny</b> in the morning, but <b>rained</b> heavily at noon.', '104 年會考'))],
    'quiz': Q('A long commute not only eats up your time but also ___. Studies show that people who have a long commute get fat easily and often have neck or back problems.',
              ['costs you money', 'hurts your health', 'makes traffic terrible', 'kills the planet slowly'], 1, 'post',
              [z('小問題，一零九年的會考題。'), e('A long commute not only eats up your time but also, blank. Studies show that people who have a long commute get fat easily and often have neck or back problems.')],
              [z('線索在後一句：容易變胖、脖子背痛，表示傷害健康，hurts your health。')])})

lesson.append({'title': '線索也可能在前面', 'scene': CZ(4), 'lines': [
    L(z('線索也可能在前一句，尤其是空格這一句用 However、But 開頭的時候。')),
    L(z('前一句說：如果下雨，派對就搬進家裡。這一句用 However 轉折：但如果我們運氣好，沒下雨，就照樣在花園辦。'), e('However, if we’re lucky and it is fine, we’ll still have the party at the garden.')),
    L(z('下雨是倒楣，沒下雨就是運氣好，lucky。'), board=['F', 'However → 和前一句相反'])],
    'quiz': Q('“I boiled the seeds before I gave them out, so no plants could grow from them.” The king looked seriously at the children. “There is only one child who is ___ enough to be king.”',
              ['wise', 'strong', 'honest', 'popular'], 2, 'pre',
              [z('小問題，一一五年的會考題。國王把種子煮過才發下去，所以根本長不出植物。'), e('There is only one child who is, blank, enough to be king.')],
              [z('種子根本長不出來，只有帶空盆來的孩子說了實話，所以是 honest，誠實的。')])})

lesson.append({'title': '線索可能隔好幾句', 'scene': CZ(3), 'lines': [
    L(z('有時候線索離空格很遠，要往後讀好幾句才找得到。')),
    L(z('邀請信說：我們之前說派對在哪裡？接下來講搬家、新地點，最後才說：別去舊家旁邊的 Northbank Park。'), e('Please don’t go to Northbank Park next to our old house.')),
    L(z('所以之前說的地點，就是 Northbank Park。這就是為什麼一定要先讀完整篇。'), board=['F', '線索可能在好幾句之後'])],
    'quiz': Q('It hurts me to think that you’re going to ___. I know you’ve always wanted to be like those actresses with big eyes and slim legs, but in fact you are already beautiful.',
              ['change the way you are', 'give up being an actress', 'travel with a theater group', 'run away from your friends'], 0, 'post',
              [z('小問題，一零八年的會考題，這是一封信。'), e('It hurts me to think that you’re going to, blank. I know you’ve always wanted to be like those actresses with big eyes and slim legs, but in fact you are already beautiful.')],
              [z('後面說她一直想變得像女明星，但其實已經很美了，所以她想改變自己的樣子，change the way you are。')])})

lesson.append({'title': '整句選項：比意思', 'scene': ELIM(0), 'lines': [
    L(z('整句選項的文法通常都對，要比的是意思。先刪掉和前後文矛盾、和主題無關的。')),
    L(z('國王沒有孩子，要選一個孩子坐上王位。所以他說的不是送土地、也不是找花園工人，而是選出下一任國王。'), e('I will choose a person to be the next king.')),
    L(z('刪去的理由有三種：和前後文矛盾、和主題無關、細節和文章不合。'), board=['F', '刪：矛盾、離題、細節不合'])],
    'quiz': Q('I just love Josh Katz’s new book! It’s about ___ in different parts of the US. … The quiz asked what words people use for something.',
              ['what things are called', 'how sports are played', 'why different languages are spoken', 'what words are often spelled differently'], 0, 'whole',
              [z('小問題，一一二年的會考題，這是一篇書評。'), e('It’s about, blank, in different parts of the US. The quiz asked what words people use for something.')],
              [z('後文說這本書在問大家用什麼字叫一樣東西，例如運動鞋的不同說法，所以是 what things are called。')])})

lesson.append({'title': '轉折：前後相反', 'scene': CONN(2), 'lines': [
    L(z('克漏字很愛考連接詞。先判斷兩句的關係，再選字。')),
    L(z('Jasmine 本來想在鄉下過暑假，但一到那裡，就開始想念城市的吵鬧。前後相反，用 But。'), e('But right after she got there, she started to miss the noise in the city.')),
    L(z('句首的轉折詞後面要加逗號；but 放句首時，後面通常不加逗號。'), board=['F', '前後意思相反 → 用轉折詞'])],
    'quiz': Q('Wong gave his seed water every day. ___, nothing grew from it.', ['However', 'So', 'Because', 'For example'], 0, 'conn',
              [z('小問題，改寫自一一五年的會考題。'), e('Wong gave his seed water every day. Blank, nothing grew from it.')],
              [z('每天澆水，卻什麼都沒長出來，前後相反，用 However。')])})

lesson.append({'title': '因果：原因和結果', 'scene': CONN(3), 'lines': [
    L(z('前面是原因、後面是結果，用 So。電影兩點開演，所以我們一點四十五見。'), e('So, let’s meet at the theater at one forty-five.')),
    L(z('反過來，如果空格後面接的是原因，連接詞就要換一個。'), board=['F', '先分清楚：哪一句是原因、哪一句是結果']),
    L(z('分不清的時候，問自己：哪一句是「為什麼」，哪一句是「所以怎樣」。'))],
    'quiz': Q('Molly decided to close the bakery ___ her daughter was never interested in baking.', ['because', 'so', 'but', 'for example'], 0, 'conn',
              [z('小問題，改寫自一零五年的會考題。'), e('Molly decided to close the bakery, blank, her daughter was never interested in baking.')],
              [z('女兒對烘焙沒興趣，是 Molly 收店的原因，空格後面接原因，用 because。')])})

lesson.append({'title': '補充與舉例', 'scene': CONN(7), 'lines': [
    L(z('補充是「再加上一點」：睡得少，also 陪家人的時間也變少。'), e('You’ll also have less time for friends and family.')),
    L(z('舉例是先說一個大概念，再給具體的例子：運動鞋有不同的名稱，例如美國東北部叫 sneakers。'), cue=CONN(9), board=['F', '補充：also；舉例：For example']),
    L(z('會考也會用一整句話來表示補充或舉例，要看懂那句話的意思。'))],
    'quiz': Q('It’s easier for them to have heart problems too. ___. Studies find that these people get angry more often, feel less happy with their lives, and do less well at work.',
              ['And that’s why', 'But that’s not all', 'And here’s an example', 'But that can be stopped'], 1, 'conn',
              [z('小問題，一零九年的會考題。'), e('It’s easier for them to have heart problems too. Blank. Studies find that these people get angry more often, feel less happy with their lives, and do less well at work.')],
              [z('前面說身體問題，後面又加上心情和工作的問題，所以是「還不只這樣」，But that’s not all。')])})

lesson.append({'title': '故事裡的時態', 'scene': CZ(12), 'lines': [
    L(z('克漏字如果是故事，常常用過去式來講。這時候要注意時間的先後。')),
    L(z('Molly 想記住店「在那一刻」的樣子，故事是過去式，所以用 looked like。'), e('She wanted to remember what it looked like at the moment.')),
    L(z('比故事更早的事，用過去完成式；故事之後才要發生的事，用 would 或 was going to。'), board=['F', '更早：had p.p.；之後：would、was going to'])],
    'quiz': Q('Before it was a bakery, this place ___ a small coffee shop. Molly worked in the shop as a waitress.', ['used to be', 'would be', 'has been', 'is'], 0, 'tense',
              [z('小問題，一零五年的會考題。'), e('Before it was a bakery, this place, blank, a small coffee shop. Molly worked in the shop as a waitress.')],
              [z('在變成麵包店以前，這裡曾經是一間咖啡店，以前是、現在不是，用 used to be。')])})

lesson.append({'title': '細節不合也要刪', 'scene': ELIM(1), 'lines': [
    L(z('有些選項看起來很合理，但文章根本沒說，或是時間順序不對，也要刪掉。')),
    L(z('Sung 是第一個說種子發芽的人，接著越來越多孩子也這麼說，所以他是第一個分享好消息的人。'), e('He was the first one to share good news.')),
    L(z('帶盆子去見國王是後來的事，Wong 也每天照顧種子，所以另外兩個都不對。'), cue=ELIM(4), board=['F', '文章沒說的、順序不對的 → 刪'])],
    'quiz': Q('If the weather is nice, I’m going to take you to Smith Farm. … And ___. We can go shopping at Mimi’s Department Store; there we can walk around without getting wet.',
              ['we’ll agree with each other', 'don’t worry if it rains', 'we all love animals very much', 'don’t forget to check the weather'], 1, 'post',
              [z('小問題，一零四年的會考題，阿姨在信裡說晴天要帶你去農場。'), e('And, blank. We can go shopping at Mimi’s Department Store; there we can walk around without getting wet.')],
              [z('後面說去百貨公司不會淋濕，這是下雨的備案，所以是 don’t worry if it rains。')])})

lesson.append({'title': '總整理：克漏字四步驟', 'scene': PN('flow'), 'lines': [
    L(z('最後整理一下。第一步讀完整篇，空格先跳過。第二步找線索：後一句最常見，有時在前一句，有時隔好幾句。')),
    L(z('第三步比選項，刪掉矛盾的、離題的、文章沒說的。第四步填回去，整段讀一遍。'), cue=PN('sum')),
    L(z('恭喜你學完克漏字！到會考演練做做看完整的題組吧。'), board=['F', '讀全文 → 找線索 → 比選項 → 填回去讀'])],
    'quiz': Q('Then he noticed the snake he had just seen ___. Robert was too afraid to move away from the bench.',
              ['climbing up the bench', 'running after a woman', 'stopping beside his feet', 'falling down from a tree'], 0, 'post',
              [z('最後一題，一零七年的會考題。Robert 坐在公園的長椅上休息。'), e('Then he noticed the snake he had just seen, blank. Robert was too afraid to move away from the bench.')],
              [z('後一句說他嚇得不敢離開長椅，表示蛇正爬上長椅，climbing up the bench。')])})

demos = [
    {'src': '109 年會考', 'q': 'It’s easier for them to have heart problems too. ___. Studies find that these people get angry more often, feel less happy with their lives, and do less well at work.', 'ans': 'But that’s not all', 'steps': [
        {'t': '看選項：四個都是短句（And that’s why、But that’s not all…）→ 要看前後兩句的關係。', 'hl': [],
         'say': [z('第一步，四個選項都是短句，要判斷前後兩句是什麼關係。')]},
        {'t': '前一句講身體：<b>heart</b> problems；後一句講心情和工作：get <b>angry</b>、less <b>happy</b>、do less well at work。', 'hl': ['heart', 'angry', 'happy'],
         'say': [z('第二步，前一句講心臟問題，後一句講心情和工作的問題。')]},
        {'t': '前面說完身體，又加上別的問題 → 補充：<b>But that’s not all</b>（And that’s why 是結果 ✗；here’s an example 是舉例 ✗）。', 'hl': [],
         'say': [z('身體之外還有別的問題，是補充，所以答案是 But that’s not all。')]}]},
    {'src': '115 年會考', 'q': 'He gave it water every day and made sure there was sun to help it grow. ___. … But Wong still didn’t find anything in his.', 'ans': 'Months passed but nothing grew from it', 'steps': [
        {'t': '空格是一整句 → 前後文一起看。', 'hl': [],
         'say': [z('第一步，空格是一整句話，要把前後文一起看。')]},
        {'t': '前面：每天澆<b>water</b>、曬太陽；後面隔幾句：Wong still didn’t find <b>anything</b> in his（pot）。', 'hl': ['water', 'anything'],
         'say': [z('第二步，前面說他每天澆水，後面隔了幾句說：他的盆子裡還是什麼都沒有。')]},
        {'t': '一直沒長出來 → <b>Months passed but nothing grew from it</b>（長成大樹 ✗；盆子弄丟 ✗）。', 'hl': [],
         'say': [z('所以過了好幾個月，什麼都沒長出來。')]}]},
    {'src': '108 年會考', 'q': 'It worries me more that ___. But sadly, there’s no quick fix to this, not even with the doctor’s help. If you don’t try to like yourself first, no one else will.', 'ans': 'you don’t think you’re good enough', 'steps': [
        {'t': '這是一封勸朋友的信，作者在擔心一件事。', 'hl': ['worries'],
         'say': [z('第一步，作者在信裡說她更擔心一件事。')]},
        {'t': '線索在後面：沒有快速的解決方法、要先喜歡<b>yourself</b>。', 'hl': ['yourself', 'fix'],
         'say': [z('第二步，後面說：這沒辦法很快解決，你要先喜歡自己。')]},
        {'t': '擔心她不喜歡自己 → <b>you don’t think you’re good enough</b>（害羞、不想跟別人一樣，文章沒說 ✗）。', 'hl': [],
         'say': [z('所以作者擔心的是：她覺得自己不夠好。')]}]},
    {'src': '107 年會考', 'q': 'He stopped to look around, but didn’t see anything ___. Shortly after Robert saw it, it was gone.', 'ans': 'except a little snake', 'steps': [
        {'t': '看選項：like a snake、that could move、except a little snake、that could make noise。', 'hl': [],
         'say': [z('第一步，四個選項都是修飾 anything 的片語。')]},
        {'t': '線索在後一句：Robert <b>saw</b> it（他看到了「它」），而且後面說 the <b>snake</b> he had just seen。', 'hl': ['saw'],
         'say': [z('第二步，後一句說他看到了「它」，表示他其實看到了一樣東西。')]},
        {'t': '什麼都沒看到，除了一條小蛇 → <b>except a little snake</b>。', 'hl': [],
         'say': [z('除了一條小蛇以外，什麼都沒看到，答案是 except a little snake。')]}]}]

data = {'finish': [z('恭喜你學完克漏字！可以到「線索在哪」和「轉折與連接」多練幾題，或到「會考演練」做完整的題組。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
