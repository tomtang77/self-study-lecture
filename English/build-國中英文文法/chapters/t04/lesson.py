"""產生 T4 閱讀理解：推論、指代與字義猜測的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
import json, os

def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
WD = lambda i: {'type': 'wd', 'i': i}
RF = lambda i: {'type': 'rf', 'i': i}
IF = lambda i: {'type': 'if', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：答案沒有直接寫的題目', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到題型課第四章。上一章的細節題，答案就在文章的某一句；這一章的三種題，答案都沒有直接寫出來。')),
    L(z('第一種是猜字義，題目問一個你沒學過的字是什麼意思；第二種是指代，問 it、this、that 指的是什麼；第三種是推論，題目常有 most likely。'), board=['F', '猜字義、指代、推論']),
    L(z('這三種題，都要從文章裡找線索。'))],
    'quiz': Q('會考問 What does it mean when someone is lousy at something? 這種題目要你做什麼？', ['從上下文猜出這個字的意思', '背出字典上的中文解釋', '說出這個字的詞性'], 0, 'word',
              [z('小問題：會考問'), e('What does it mean when someone is lousy at something?'), z('這種題目要你做什麼？')],
              [z('這個字通常超出國中範圍，考的是你會不會從上下文猜出意思。')])})

lesson.append({'title': '猜字義：後面有解釋', 'scene': WD(0), 'lines': [
    L(z('遇到不會的字，先別慌。會考出的生難字，後面常常就有解釋。')),
    L(z('at your disposal 是什麼意思？下一句說，客廳、廚房、書房、臥室，全都給你自己用。'), e('The living room, the kitchen, the study, and, of course, the bedrooms are all for your own use.')),
    L(z('所以 at your disposal，就是任你使用。看到冒號、破折號，或是緊接著的下一句，都要特別注意。'), board=['F', '冒號、破折號、下一句 → 常是解釋'])],
    'quiz': Q('Just last week I went there and found the A to Z of making chocolate cake—from choosing good chocolate to baking the cake to making sugar flowers on top. — What does it mean when you learn something from A to Z?',
              ['You can learn it at any time.', 'You learn it in a baking class.', 'You learn everything about it.', 'You spend all your life learning it.'], 2, 'word',
              [z('小問題，一一一年的會考題。'), e('Just last week I went there and found the A to Z of making chocolate cake, from choosing good chocolate to baking the cake to making sugar flowers on top.'), z('問題是：'), e('What does it mean when you learn something from A to Z?')],
              [z('破折號後面說明，從挑巧克力、烤蛋糕，一直到做糖花，每個步驟都學到了，所以是全部都學。')])})

lesson.append({'title': '猜字義：舉例說明', 'scene': WD(5), 'lines': [
    L(z('第二種線索是舉例。作者說了一個難字，接著舉好幾個例子。')),
    L(z('Libby 說在家族農場工作，意味著 making sacrifices。接著她說：我好想睡到中午、去參加夏令營，朋友也不再約我出去玩。'), e('I’d love to sleep until noon or go to summer camp like other kids.')),
    L(z('把這些例子歸納起來：為了工作，她放棄了這些想做的事。所以 making sacrifices 就是犧牲、放棄。'), board=['F', '把例子歸納起來 → 意思'])],
    'quiz': Q('The reason for their worry is the prevalence of English in Iceland. “I use English when I talk to my housework robot, use my phone, and watch movies,” said Helgi Atlason. — What does the prevalence of English mean?',
              ['That English is very common.', 'That English is not welcomed.', 'That English is easy and simple.', 'That English is not a national language.'], 0, 'word',
              [z('小問題，一一五年的會考題。'), e('The reason for their worry is the prevalence of English in Iceland. I use English when I talk to my housework robot, use my phone, and watch movies.'), z('問題是：'), e('What does the prevalence of English mean?')],
              [z('跟機器人說話、用手機、看電影都用英文，表示英文到處都是，非常普遍。')])})

lesson.append({'title': '猜字義：前後相反', 'scene': WD(7), 'lines': [
    L(z('第三種線索是 but、however。看到它們，就知道後面的意思和前面相反。')),
    L(z('很多人說，一起床就喝咖啡，是一天最好的開始。But 報告說 otherwise，接著說起床後是喝咖啡最糟的時間。'), e('But a report from Asap Science says otherwise.')),
    L(z('前面說最好，後面說最糟，所以 otherwise 就是不同的看法。'), board=['F', 'but、however → 前後相反'])],
    'quiz': Q('Some people in the country think they have become a problem. But Rohla and Kreytenberg would beg to differ: The refugees don’t have to be a problem. — What does it mean when people beg to differ?',
              ['They do not agree.', 'They look different.', 'They cannot speak for others.', 'They do not notice something.'], 0, 'word',
              [z('小問題，一一三年的會考題。'), e('Some people in the country think they have become a problem. But Rohla and Kreytenberg would beg to differ: The refugees don’t have to be a problem.'), z('問題是：'), e('What does it mean when people beg to differ?')],
              [z('有人說難民是問題，But 他們說不一定是問題，意見相反，所以是不同意。')])})

lesson.append({'title': '猜字義：看結果反推', 'scene': WD(9), 'lines': [
    L(z('第四種線索是結果。看這個字造成了什麼結果，倒回去推它的意思。')),
    L(z('一開始，生意 slack。結果呢？很少人停下來買，老闆說，連免費的都送不出去。'), e('I couldn’t even give away free food.')),
    L(z('這樣的結果，只能是生意很差。島上會變得 uninhabitable，結果是居民必須離開家園，也是同一招。'), cue=WD(10), board=['F', '看結果 → 倒推意思'])],
    'quiz': Q('I had a horrendous experience last Saturday. … He was the crazy killer! I was so afraid that I could not move at all. — How do people feel when they experience something horrendous?',
              ['Angry.', 'Sad.', 'Scared.', 'Tired.'], 2, 'word',
              [z('小問題，一零六年的會考題。'), e('He was the crazy killer! I was so afraid that I could not move at all.'), z('問題是：'), e('How do people feel when they experience something horrendous?')],
              [z('遇到殺人犯，怕到完全動不了，可怕的經歷讓人害怕，答案是 Scared。')])})

lesson.append({'title': '指代：往前找', 'scene': RF(0), 'lines': [
    L(z('接下來是指代題。題目問：文章裡的 it、them、this、that 指的是什麼？')),
    L(z('第一步，往前找。代名詞指的東西，通常就在前面一兩句。Bill 說：有一天我要把 them 分享給大家。'), e('One day, I will share them with people by drawing and writing books.')),
    L(z('往前看，有爸媽、寵物、那些故事。哪一個可以拿來分享，畫成圖、寫成書？'), board=['F', '代名詞 → 往前一兩句找'])],
    'quiz': Q('Mike: I didn’t pick up my soccer team’s sport shirts from the shop! And we’re having this big game tomorrow! Sarah: Too late. They’ve tried. It’s not open on the weekend. — What does It mean in the dialogue?',
              ['The shop.', 'The fan club.', 'The soccer game.', 'The soccer season.'], 0, 'ref',
              [z('小問題，一零八年的會考題。'), e('I didn’t pick up my soccer team’s sport shirts from the shop! It’s not open on the weekend.'), z('問題是：'), e('What does It mean in the dialogue?')],
              [z('週末不開門的只能是店，球衣和比賽都不會 open，所以 It 是 The shop。')])})

lesson.append({'title': '指代：代回去讀', 'scene': RF(2), 'lines': [
    L(z('第二步，把找到的答案代回去讀，意思通的才對。')),
    L(z('朋友說要殺了騎來的馬當午餐。Chang 問：沒有了 it，你要怎麼回家？'), e('But how are you going to go home without it?')),
    L(z('代回去：沒有了刀、沒有了午餐，都不影響回家；沒有了馬，才回不了家。'), board=['F', '代回去讀 → 意思通的才對'])],
    'quiz': Q('Ruth: I was thinking if Charlie could stay with you next week. Nate: You know I hate that stupid dog! Ruth: Please! You’re my last hope. Nate: I need to think about it. — What does it mean in the dialogue?',
              ['Taking care of Charlie.', 'Having dinner with Jessica.', 'Going to the football game.', 'Going to London for vacation.'], 0, 'ref',
              [z('小問題，一零六年的會考題。'), e('I was thinking if Charlie could stay with you next week. Please! You’re my last hope. I need to think about it.'), z('問題是：'), e('What does it mean in the dialogue?')],
              [z('Nate 要考慮的，是 Ruth 拜託他的事，下星期幫忙照顧狗 Charlie。')])})

lesson.append({'title': 'this、that 指一整件事', 'scene': RF(4), 'lines': [
    L(z('it、them 常指東西；this、that、this problem、do that，常常指前面的一整件事。')),
    L(z('前面說，醫生常常連續工作三十四個小時不睡覺。接著說：可惜這個問題已經存在很久了。'), e('Sadly this problem has been around for a long time.')),
    L(z('this problem 指的不是醫生，而是醫生工時太長這件事。選項會換個說法：Doctors’ long working hours。'), board=['F', 'this、that → 前面的一整件事'])],
    'quiz': Q('Is she Pierre’s piano teacher? Or his mother? Well, if you’re a Matisse fan, you’ll know this is in fact another painting by him. Interesting, right? Matisse likes to do that a lot. — What does do that mean in the reading?',
              ['Put his family in his paintings.', 'Paint to remember the good old days.', 'Use a lot of fun colors in his art works.', 'Put his earlier art work in a new painting.'], 3, 'ref',
              [z('小問題，一一零年的會考題。'), e('Well, if you’re a Matisse fan, you’ll know this is in fact another painting by him. Matisse likes to do that a lot.'), z('問題是：'), e('What does do that mean in the reading?')],
              [z('畫裡的女士其實是他的另一幅畫，所以 do that 是把自己以前的作品畫進新畫裡。')])})

lesson.append({'title': '範圍要剛好', 'scene': RF(7), 'lines': [
    L(z('指一整件事的時候，範圍要剛好，不能只抓一半。')),
    L(z('這種小鳥，會依不同的天氣，下大小不同的蛋。天氣熱，就下大蛋。接著說：不是每隻鳥媽媽都會這個技巧。'), e('However, not all mother birds are able to do this trick.')),
    L(z('this trick 是依天氣下大小不同的蛋。只說下大蛋，範圍太小；只說讓寶寶變強壯，那是結果，不是技巧。'), board=['F', '範圍剛好：不多也不少'])],
    'quiz': Q('Eric: But how will they know who to give? Anyone can ask for it, even if they’re not poor. … Eric: But will poor people go and ask for a free coffee? Won’t they worry about losing face? Josh: Why do you always say things like that? — What does things like that mean?',
              ['Problems about the free coffee plan.', 'Trouble for people who go to Flora Café.', 'Ways to make the free coffee plan successful.', 'Good things free coffee will bring to Flora Café.'], 0, 'ref',
              [z('小問題，一零七年的會考題。Eric 說：誰都可以拿，就算不窮也一樣；窮人會不會怕丟臉，不敢來拿？Josh 說：'), e('Why do you always say things like that?'), z('問題是：things like that 指什麼？')],
              [z('Eric 一直在挑免費咖啡計畫的毛病，things like that 指的就是這個計畫的問題。')])})

lesson.append({'title': '推論：把線索加起來', 'scene': IF(0), 'lines': [
    L(z('最後是推論題。題目常有 most likely，最有可能，答案不會一字不差寫在文章裡。')),
    L(z('老師在課堂上問了什麼問題？四個學生說：我想我可以學做生意、我猜我會學更多電腦、有一天我要寫書、有一天我要進國家隊。'), e('One day I’ll join the national team.')),
    L(z('一句話不夠，把幾個線索加起來：大家都在說以後要做什麼，老師問的就是你將來想做什麼。'), board=['F', '線索 ＋ 線索 → 最合理的答案'])],
    'quiz': Q('When it comes, Dad’s face falls. His coat and jeans jump off the clothesline into the pond. The tree leaves hop off and have a party on his new car. — How does Dad feel “when it comes”?',
              ['He is scared.', 'He is excited.', 'He is not happy.', 'He is not interested.'], 2, 'infer',
              [z('小問題，一零九年的會考題。'), e('When it comes, Dad’s face falls. His coat and jeans jump off the clothesline into the pond. The tree leaves hop off and have a party on his new car.'), z('問題是：'), e('How does Dad feel when it comes?')],
              [z('風把衣服吹進池塘、樹葉落滿新車，爸爸臉一沉，他不高興。')])})

lesson.append({'title': '推論：看法與立場', 'scene': IF(4), 'lines': [
    L(z('推論題也常問：某個人怎麼想？作者的立場是什麼？')),
    L(z('Yan 住大房子，請朋友吃飯卻只有一條小魚。朋友說：太暗了，我看不見你準備的其他好菜。'), e('I can’t see the other delicious dishes you’ve prepared for me.')),
    L(z('朋友是在用玩笑諷刺他。要注意：選項聽起來合理，但文章沒有線索，就不能選，不能憑自己的想像。'), board=['F', '要有線索，不能憑想像'])],
    'quiz': Q('But honestly no one knows if they could actually come back. … All we have got are only a few dead frog eggs. … Dr. Solomon Wang says it is “throwing good money after bad.” And he’s right. — What does Ellen Zimmer most likely think about bringing back extinct animals?',
              ['It is possible.', 'It is dangerous.', 'It is not possible.', 'It is not dangerous.'], 2, 'infer',
              [z('小問題，一一三年的會考題。Ellen 說：老實說，沒人知道牠們能不能真的復活；我們只得到幾顆死掉的蛙卵；王博士說這是白花錢，他說得對。'), z('問題是：Ellen 最可能怎麼看讓絕種動物復活這件事？')],
              [z('她一直舉出做不到的證據，還同意白花錢的說法，所以她認為不可能。')])})

lesson.append({'title': '總整理：答案沒寫出來，怎麼辦？', 'scene': PN('flow'), 'lines': [
    L(z('最後整理一下。猜字義，找四種線索：解釋、舉例、前後相反、看結果。')),
    L(z('指代題，往前找、代回去讀，範圍要剛好。推論題，把線索加起來，選有證據的答案。'), cue=PN('sum')),
    L(z('恭喜你學完推論、指代與字義猜測！到會考演練做完整的閱讀題組吧。'), board=['F', '找線索 → 代回去 → 加起來'])],
    'quiz': Q('A year later, the electricity workers asked for another pay rise. … People covered themselves in blankets all the time. Many people lost their jobs. For months, people were paying the price while the electricity workers were fighting for their wish. — What did people most likely think of the UK electricity workers?',
              ['They were not brave enough to fix their problems.', 'They worked like robots and never learned to change.', 'They were asking too much and did not know when to stop.', 'They did not care whether their job might hurt people’s health.'], 2, 'infer',
              [z('最後一題，一一四年的會考題。一年後，電力工人又要求加薪；大家只能裹著毯子取暖，很多人失業。'), e('For months, people were paying the price while the electricity workers were fighting for their wish.'), z('問題是：當時的人最可能怎麼看這些電力工人？')],
              [z('加薪一次還要再加，大家卻為此受苦，所以人們覺得他們要求太多、不知道適可而止。')])})

demos = [
    {'src': '110 年會考', 'q': 'In 1939, the government made Teachers’ Day a national holiday. However, it was on August 27, the day when Confucius’s birthday was celebrated. Not everyone hailed this decision: Teachers’ Day was never about Confucius.　Q: What does “not everyone hailed this decision” mean?　A: ___', 'ans': 'Not everyone welcomed the decision.', 'steps': [
        {'t': '生字 <b>hailed</b> 不認識沒關係，先找線索：冒號後面在說什麼？', 'hl': ['hailed'],
         'say': [z('第一步，hailed 不認識沒關係，看冒號後面。')]},
        {'t': '冒號後面：教師節 <b>never about Confucius</b> → 這是在說「反對的理由」。', 'hl': ['never about Confucius'],
         'say': [z('第二步，冒號後面說，教師節本來就和孔子無關，這是反對的理由。')]},
        {'t': '有人反對 → 不是每個人都贊成 → <b>Not everyone welcomed the decision.</b>', 'hl': [],
         'say': [z('有人反對，表示不是每個人都贊成，答案是 B。')]}]},
    {'src': '109 年會考', 'q': 'Well, they hope one day there will be a block with Taiwanese food in the city, just like there is a Chinatown, a Korea Town, and a Little Italy. And their bian-dang food truck might just help to make that happen.　Q: What does that mean in the news story?　A: ___', 'ans': 'A city block that sells Taiwanese food.', 'steps': [
        {'t': '指代題：<b>make that happen</b> 的 that 是什麼？往前找。', 'hl': ['make that happen'],
         'say': [z('第一步，that 指什麼？往前找。')]},
        {'t': '前一句是他們的希望：<b>a block with Taiwanese food</b> in the city。', 'hl': ['a block with Taiwanese food'],
         'say': [z('第二步，前一句說，他們希望城裡有一整條台灣美食街。')]},
        {'t': '代回去：便當車幫忙讓台灣美食街出現 ✓ → <b>A city block that sells Taiwanese food.</b>', 'hl': [],
         'say': [z('代回去，便當車幫忙讓台灣美食街出現，意思通，答案是 C。')]}]},
    {'src': '105 年會考', 'q': 'Ellie: I wouldn’t say a dead fish is really her idea of a nice dinner, and this restaurant sells seafood… Alec: Now you’re wrong about this one. She loved my mom’s fish balls.　Q: What does this one mean in the dialogue?　A: ___', 'ans': 'What food Olivia does not like to eat.', 'steps': [
        {'t': '指代題：Alec 說 <b>you’re wrong about this one</b>，他在反駁 Ellie 的哪一句？', 'hl': ['this one'],
         'say': [z('第一步，Alec 說你這點錯了，他在反駁哪一句？')]},
        {'t': 'Ellie 說 Olivia 不會覺得 <b>a dead fish</b> 是好晚餐；Alec 說她很愛 <b>fish balls</b>。', 'hl': ['a dead fish', 'fish balls'],
         'say': [z('第二步，Ellie 說 Olivia 不愛吃魚，Alec 說她很愛我媽做的魚丸。')]},
        {'t': '爭論的是「Olivia 不喜歡吃什麼」→ <b>What food Olivia does not like to eat.</b>', 'hl': [],
         'say': [z('兩人爭的是 Olivia 不喜歡吃什麼，答案是 D。')]}]},
    {'src': '107 年會考', 'q': 'Eric: But will poor people go and ask for a free coffee? Won’t they worry about losing face? Josh: Why do you always say things like that? Eric: Well, it may happen.　Q: What can we learn about Josh and Eric?　A: ___', 'ans': 'Josh was not able to change Eric’s mind about free coffee.', 'steps': [
        {'t': '推論題：題目問兩人的關係與想法，要收集線索。', 'hl': [],
         'say': [z('第一步，這是推論題，要收集線索。')]},
        {'t': 'Eric 一直提出疑問：<b>Won’t they worry</b>？Josh 反問他，他還是說 <b>it may happen</b>。', 'hl': ['Won’t they worry', 'it may happen'],
         'say': [z('第二步，Eric 一直在擔心，Josh 反問他，他還是說可能會發生。')]},
        {'t': '線索加起來：Eric 沒被說服 → <b>Josh was not able to change Eric’s mind about free coffee.</b>', 'hl': [],
         'say': [z('線索加起來，Eric 到最後都沒有被說服，答案是 A。')]}]}]

data = {'finish': [z('恭喜你學完推論、指代與字義猜測！可以到「猜字義」和「指代」多練幾題，或到「會考演練」做完整的閱讀題組。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
