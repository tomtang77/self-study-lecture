"""產生 T5 圖表與生活文本的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
import json, os

def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
DC = lambda i: {'type': 'dc', 'i': i}
CT = lambda i: {'type': 'ct', 'i': i}
MP = lambda i: {'type': 'mp', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：先看題目，再找資料', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到題型課第五章：圖表與生活文本。會考每年都有菜單、課表、廣告、地圖、長條圖這類題目。')),
    L(z('這種題目資料很多，但題目只問其中一兩樣。所以順序很重要：先看題目，圈出條件，再回去找那一兩樣資料。'), board=['F', '先看題目 → 圈條件 → 找資料']),
    L(z('這一章分三個部分：生活文本、圖表、地圖與路線。'))],
    'quiz': Q('看到一張很長的菜單或課表，第一步該做什麼？', ['先看題目，圈出要找的條件', '從第一行開始，把整張表讀完', '先看圖片，不看文字'], 0, 'cond',
              [z('小問題：看到一張很長的菜單或課表，第一步該做什麼？')],
              [z('先看題目、圈出條件，才知道要回去找哪一列，不用把整張表讀完。')])})

lesson.append({'title': '點菜單：條件一個都不能漏', 'scene': DC(0), 'lines': [
    L(z('先看一零四年的點菜單。題目說 Ginny 點了起司三明治、水果口味的奶昔、還有去冰的水果飲料。'), e('Ginny ordered a sandwich with cheese, a fruit milk shake, and a fruit drink without ice.')),
    L(z('三個條件，回到菜單一個一個對：起司三明治一百二十；奶昔有巧克力和香蕉，水果的是香蕉，一百一十；飲料要水果又要去冰，是柳橙汁，九十。'), board=['F', '圈條件 → 一列一列對']),
    L(z('葡萄汁也是水果，但沒有去冰，不是她點的。加起來，一百二十加一百一十加九十，等於三百二十。'))],
    'quiz': Q('Sunny Market: Collect 12 pictures, and you can get a Sunny Cup for free. Collect 6 pictures, and you can buy a Sunny Cup for $200. — Sammy has 7 Sunny Sun pictures. How can she get a Sunny Cup?',
              ['Use 6 pictures and pay $100.', 'Use 6 pictures and pay $200.', 'Use 7 pictures and get it for free.'], 1, 'calc',
              [z('小問題，一零九年的會考題。'), e('Collect 12 pictures, and you can get a Sunny Cup for free. Collect 6 pictures, and you can buy a Sunny Cup for 200 dollars.'), z('Sammy 有七張貼紙，她要怎麼拿到杯子？')],
              [z('七張不到十二張，不能免費換；滿六張可以用兩百元買杯子。')])})

lesson.append({'title': '時刻表：全部都要，就看最晚的', 'scene': DC(4), 'lines': [
    L(z('一一三年的麵包店，列出每種麵包幾點出爐。Kevin 要買白吐司、農場麵包、貝果和哈拉麵包，問最早幾點能全部買到。'), e('Which is the earliest possible time for him to get all these breads?')),
    L(z('四種麵包分別是十點半、十一點半、下午三點半、下午四點半。'), board=['F', '全部都要 → 看最晚的時間']),
    L(z('要全部都有，就要等最晚的四點半出爐。選項裡最早而且在四點半以後的，是五點。'))],
    'quiz': Q('French bread: 7:30am, white bread: 10:30am, bagels: 11:30am. — Kevin only wants French bread and bagels. Which is the earliest possible time for him to get both?',
              ['7:30am.', '10:00am.', '12:00pm.'], 2, 'calc',
              [z('小問題，改編自同一張表。法國麵包七點半、白吐司十點半、貝果十一點半出爐。'), e('Kevin only wants French bread and bagels. Which is the earliest possible time for him to get both?')],
              [z('兩樣都要，看比較晚的貝果十一點半，所以要十二點才能兩樣都買到。')])})

lesson.append({'title': '課表：一欄一欄刪', 'scene': DC(2), 'lines': [
    L(z('一零五年的暑期課表。Tina 說：有英文課、有美術課、下午上了兩小時體育，而且今天沒有電腦課。'), e('Luckily, there was no computer class today.')),
    L(z('四個條件，課表一天一欄往下看：星期一沒有美術課；星期二有電腦課；星期四下午只有一堂體育。'), board=['F', '課表：一欄一欄（一天一天）看']),
    L(z('只剩星期三：英文、美術、網球、游泳，四個條件全部符合。'))],
    'quiz': Q('Joy Time: 20% off, 2:00 - 4:00 pm and 9:30 - 11:30 pm. Open Tues. to Sun. — When will Ginny possibly go there during Joy Time?',
              ['2:30 p.m. on Monday.', '8:00 p.m. on Friday.', '10:00 p.m. on Thursday.'], 2, 'cond',
              [z('小問題，一零四年的會考題。Joy Time 是下午兩點到四點、晚上九點半到十一點半，而且只開星期二到星期日。'), e('When will Ginny possibly go there during Joy Time?')],
              [z('星期一不營業，晚上八點不在 Joy Time，星期四晚上十點才對。')])})

lesson.append({'title': '票價表與條件字', 'scene': DC(6), 'lines': [
    L(z('一一四年的城市卡。Stacy 星期五要去 Zone 1 的博物館，星期六要去 Zone 2 的白湖，問哪個買法最省。'), e('Which of the four choices will be best for her and cost her the least?')),
    L(z('先確定哪一天、去哪一區。平日卡只能星期一到五用，週末卡是週末和假日用。星期五買一日卡 Zone 1，二十元；星期六買週末卡 Zones 1-2，五十元。'), board=['F', '先確定：哪一天、哪一區']),
    L(z('合起來七十元，最省。生活文本裡，EXCEPT、only、not allowed、還有星號這些小字，常常就是答案。'), cue=PN('cond'), board=['F', 'EXCEPT／only／not allowed／*'])],
    'quiz': Q('Rules: 1. Pets are not allowed in any areas of the Marigolds’ Home. 2. Eating and drinking are not allowed inside the buildings, except in the café. — What breaks the rules?',
              ['Eating burgers in the Rose Garden.', 'Eating cake in the café.', 'Taking pet dogs for a walk on the playground.'], 2, 'cond',
              [z('小問題，一一五年的會考題。'), e('Pets are not allowed in any areas of the Marigolds’ Home. Eating and drinking are not allowed inside the buildings, except in the café.'), z('問題是：哪一個違反規定？')],
              [z('任何區域都不能帶寵物，帶狗去遊戲場違規；玫瑰園在戶外、咖啡廳本來就可以吃東西。')])})

lesson.append({'title': '長條圖：先看圖例', 'scene': CT(0), 'lines': [
    L(z('接下來是圖表。看圖表先看三樣：標題、圖例、座標軸。這四張小圖，每張都是老虎、貓、老鼠一秒甩幾下。')),
    L(z('文章說：越小的動物，要甩得越快才能把水甩乾。'), e('Smaller animals must shake faster than bigger animals to get water off.')),
    L(z('所以老鼠要最快、老虎要最慢。只有圖 B 是四、九、二十九，由慢到快剛好對。圖 D 剛好相反。'), board=['F', '標題 → 圖例 → 比高低'])],
    'quiz': Q('Picture B: tiger 4, cat 9, mouse 29 (shakes in a second). — In Picture B, which animal shakes the fastest?',
              ['The tiger.', 'The cat.', 'The mouse.'], 2, 'chart',
              [z('小問題：圖 B 裡，老虎一秒甩四下、貓九下、老鼠二十九下。'), e('In Picture B, which animal shakes the fastest?')],
              [z('老鼠二十九下最多，甩得最快。')])})

lesson.append({'title': '折線圖：看升降', 'scene': CT(1), 'lines': [
    L(z('一零八年的折線圖。橫軸是一天的時間，縱軸是皮質醇的數值。文章說：皮質醇正在下降的時候，最適合喝咖啡。'), e('When the cortisol levels are going down, the report says.')),
    L(z('圖上有 A、B、C、D 四個點。A 和 B 還在往上爬，C 是早上的最高點。'), board=['F', '折線圖：上升、最高點、下降']),
    L(z('只有 D，在中午的高峰之後一路往下降。所以答案是 D。'))],
    'quiz': Q('The cortisol levels rise after we wake up and climb to the highest in about an hour. Cortisol levels are usually highest between 8 a.m. and 9 a.m. — When are the cortisol levels the highest in the morning?',
              ['Around 6 a.m.', 'Around 8 a.m.', 'Around 11 a.m.'], 1, 'chart',
              [z('小問題，一零八年的文章說：'), e('Cortisol levels are usually highest between 8 a.m. and 9 a.m.'), z('早上皮質醇什麼時候最高？')],
              [z('文章和圖都顯示，早上八點到九點之間最高。')])})

lesson.append({'title': '資訊圖表：數一數再換算', 'scene': CT(2), 'lines': [
    L(z('一一一年的資訊圖表，列出各種食物藏了多少糖。先看圖例：一支湯匙，代表四公克的糖。')),
    L(z('米漿四百毫升是八匙，葡萄汁四百毫升是十二匙。八比十二少，所以米漿的糖比較少。'), e('400 ml of rice milk has less sugar than 400 ml of grape juice.')),
    L(z('另一個選項說，六十六公克的冰淇淋有四公克的糖，這是陷阱：圖上是四匙，四乘四是十六公克。'), board=['F', '圖示 × 單位 ＝ 數量'])],
    'quiz': Q('🥄 = 4 g of sugar. Cola (330 ml): 9 teaspoons. — How much sugar is there in the cola?',
              ['9 g.', '27 g.', '36 g.'], 2, 'chart',
              [z('小問題：一支湯匙代表四公克糖，可樂有九匙。'), e('How much sugar is there in the cola?')],
              [z('九匙乘四公克，等於三十六公克。')])})

lesson.append({'title': '兩個年份：一國一國比', 'scene': CT(3), 'lines': [
    L(z('一零六年的電影報導有兩張長條圖。Chart 2 是各國「本國電影」的比例，深色是一九八四年，淺色是二零零一年。')),
    L(z('一國一國看：法國四十五到四十二，義大利三十四到十九，西班牙、英國、德國也都變少。五個國家全部下降。'), e('In each of the five countries, the percentage of domestic movies has fallen.')),
    L(z('Chart 1 是美國電影的比例。比變化，要算差距：英國從八十一到七十四，只差七，是變化最小的。'), cue=CT(4), board=['F', '兩個年份：變多還是變少？差多少？'])],
    'quiz': Q('Chart 2 (% of domestic movies, 1984 → 2001): France 45 → 42, Italy 34 → 19, Spain 22 → 18, UK 17 → 5, Germany 17 → 16. — In which country did the percentage fall the most?',
              ['France.', 'Italy.', 'The UK.'], 1, 'chart',
              [z('小問題：本國電影的比例，法國四十五到四十二，義大利三十四到十九，西班牙二十二到十八，英國十七到五，德國十七到十六。'), e('In which country did the percentage fall the most?')],
              [z('義大利掉了十五，英國掉了十二，所以掉最多的是義大利。')])})

lesson.append({'title': '分區圖：在第幾區？', 'scene': MP(0), 'lines': [
    L(z('最後是地圖與路線。一一四年的城市卡附了一張分區圖：中間是 Zone 1，越往外數字越大。')),
    L(z('Stacy 有一張 Zones 1-2 的卡，只能到第一區和第二區。'), e('Stacy has a Card for Zones 1-2. Which two places can she visit with it?')),
    L(z('現代美術館和白湖都在 Zone 2，可以去；城堡在最外圈的 Zone 3，就不行。'), board=['F', '分區圖：先確定在第幾區'])],
    'quiz': Q('Zone 1: Main Station, History Museum. Zone 2: Museum of Modern Art, White Lake. Zone 3: White Lake Castle. — Which place is in Zone 3?',
              ['The White Lake Main Station.', 'White Lake.', 'The White Lake Castle.'], 2, 'map',
              [z('小問題：第一區有車站和歷史博物館，第二區有現代美術館和白湖，第三區有城堡。'), e('Which place is in Zone 3?')],
              [z('城堡在最外圈的第三區。')])})

lesson.append({'title': '街道圖：路名與站牌', 'scene': MP(1), 'lines': [
    L(z('一一三年的綠色節慶地圖。題目問農夫市集。先找到它：在 Garden Square，Lion Road 和 Hippo Road 中間。'), e('What can we learn about the farmers’ market from the map?')),
    L(z('Garden Square 旁邊就有地鐵站，貼著 Koala Street，所以離農夫市集最近的就是 Koala Street 站。'), board=['F', '街道圖：路名、街名、站牌號碼']),
    L(z('其他選項：花市隔著 Lion Road，不是緊鄰；節慶在 Satyr’s Park，是另一個街區；Puppy Street 那一站沒有一五七號公車。'))],
    'quiz': Q('Information: 2. You are welcome to take the Free Festival Bus at the Goat Street Station. 4. Fox Street is closed. 5. Garden Square won’t be open for car parking. — What is recommended to people who want to visit the festival?',
              ['Using the free festival bus service.', 'Entering Satyr’s Park from Fox Street.', 'Parking in Garden Square.'], 0, 'map',
              [z('小問題，一一三年的會考題。說明寫著：'), e('You are welcome to take the Free Festival Bus at the Goat Street Station. Fox Street is closed. Garden Square won’t be open for car parking.'), z('推薦大家怎麼去？')],
              [z('第二條歡迎搭免費節慶公車；Fox Street 封路，Garden Square 不能停車。')])})

lesson.append({'title': '路線圖：要不要轉車？', 'scene': MP(4), 'lines': [
    L(z('一零六年的公車路線圖。每一條線是一條公車路線，兩點之間有線，就不用轉車。'), e('Each line means a different bus line.')),
    L(z('從 Apple City 到 Grape Town，七月一日以後沒有直接的線。沿著線走：先到 Guava Town 或 Banana Town，再轉車到 Grape Town。'), board=['F', '有線 → 直達；沒線 → 找轉車站']),
    L(z('另一題問：改線以前有沒有車到 Orange Island？第三點說，Dashing 是全國第一家開這條線的，所以以前沒有。'), cue=MP(3))],
    'quiz': Q('From July 1, Apple City has bus lines to Lemon City, Berry City, and Mango Island, but not to Grape Town. — Which place can you NOT go to from Apple City without changing buses?',
              ['Lemon City.', 'Mango Island.', 'Grape Town.'], 2, 'map',
              [z('小問題：七月一日起，Apple City 有線到 Lemon City、Berry City、Mango Island，但沒有線到 Grape Town。'), e('Which place can you NOT go to from Apple City without changing buses?')],
              [z('Apple City 和 Grape Town 之間沒有線，一定要轉車。')])})

lesson.append({'title': '總整理：圖表與生活文本', 'scene': PN('sum'), 'lines': [
    L(z('整理一下。生活文本三步驟：圈出題目的條件，回到表格找那一列，再計算或一個一個刪。')),
    L(z('圖表先看標題、圖例、座標軸，再比高低、看升降。地圖先找起點和終點，看在第幾區、有沒有線相連。'), board=['F', '圈條件 → 找資料 → 算或刪']),
    L(z('恭喜你學完圖表與生活文本！到會考演練做完整的題組吧。'))],
    'quiz': Q('Baker’s Kitchen: Mon. to Fri., 7:30am to 9pm; Sat. & Sun., 7:30am to 8pm. All breads at half price after 8pm (after 7pm on Saturdays and Sundays). — What do we know about Baker’s Kitchen?',
              ['It is open five days a week.', 'Its breads are half price one hour before closing.', 'Its breads are half price all day on weekends.'], 1, 'cond',
              [z('最後一題，一一三年的會考題。平日開到晚上九點，週末開到八點；平日八點以後半價，週末七點以後半價。'), e('What do we know about Baker’s Kitchen?')],
              [z('平日九點關、八點起半價；週末八點關、七點起半價，都是打烊前一小時。')])})

demos = [
    {'src': '104 年會考', 'q': 'Open Hours: 11:30 am - 11:30 pm, Tues. to Sun.　Joy Time: 20% off, 2:00 - 4:00 pm, 9:30 - 11:30 pm　Q: Ginny wants to go to Howell’s Bowl again during Joy Time. When will she possibly go there?　A: ___', 'ans': '10:00 p.m. on Thursday.', 'steps': [
        {'t': '先圈條件：<b>during Joy Time</b>。', 'hl': ['during Joy Time'],
         'say': [z('第一步，圈出條件：要在 Joy Time 去。')]},
        {'t': 'Joy Time 有兩段：<b>2:00 - 4:00 pm</b> 和 <b>9:30 - 11:30 pm</b>；而且只開 <b>Tues. to Sun.</b>', 'hl': ['2:00 - 4:00 pm', '9:30 - 11:30 pm', 'Tues. to Sun.'],
         'say': [z('第二步，Joy Time 有兩段：下午兩點到四點、晚上九點半到十一點半，而且星期一不開。')]},
        {'t': '星期一 ✗、晚上八點 ✗、早上十一點 ✗ → <b>10:00 p.m. on Thursday.</b>', 'hl': [],
         'say': [z('一個一個刪，只剩星期四晚上十點，答案是 D。')]}]},
    {'src': '113 年會考', 'q': 'white bread 10:30am　bagels 11:30am　challah 3:30pm　farm bread 4:30pm　Q: Which is the earliest possible time for him to get all these breads for his family?　A: ___', 'ans': '5:00pm.', 'steps': [
        {'t': '關鍵字：<b>earliest</b>（最早）和 <b>all these breads</b>（全部）。', 'hl': ['earliest', 'all these breads'],
         'say': [z('第一步，關鍵字是最早，而且要全部買到。')]},
        {'t': '四種麵包裡，最晚出爐的是 <b>farm bread 4:30pm</b>。', 'hl': ['farm bread 4:30pm'],
         'say': [z('第二步，最晚出爐的是農場麵包，下午四點半。')]},
        {'t': '四點半以後才能全部買到 → 選項裡最早的是 <b>5:00pm.</b>', 'hl': [],
         'say': [z('四點半以後才買得齊，選項裡最早的是五點，答案是 C。')]}]},
    {'src': '106 年會考', 'q': 'Chart 2 (% of domestic movies, 1984 / 2001): France 45 / 42, Italy 34 / 19, Spain 22 / 18, UK 17 / 5, Germany 17 / 16　Q: From the charts, which is true?　A: ___', 'ans': 'In each of the five countries, the percentage (%) of domestic movies has fallen.', 'steps': [
        {'t': '先看圖例：Chart 2 是 <b>domestic movies</b>（本國電影），兩個年份比較。', 'hl': ['domestic movies'],
         'say': [z('第一步，看圖例：這張是本國電影的比例，比較兩個年份。')]},
        {'t': '一國一國看：<b>45 / 42</b>、<b>34 / 19</b>、22 / 18、<b>17 / 5</b>、<b>17 / 16</b>，全部變少。', 'hl': ['45 / 42', '34 / 19', '17 / 5', '17 / 16'],
         'say': [z('第二步，一國一國看，五個國家全部變少。')]},
        {'t': '五國都下降 ✓；降最少的是德國，不是英國 → <b>In each of the five countries, the percentage of domestic movies has fallen.</b>', 'hl': [],
         'say': [z('五個國家都下降，答案是 B。降最少的是德國，所以說英國降最少的選項是錯的。')]}]},
    {'src': '114 年會考', 'q': '1-day: Zone 1 $20, Zones 1-2 $40　Weekend: Zone 1 $30, Zones 1-2 $50　Q: She wants to visit the Museum of White Lake City History (Zone 1) on Friday and see White Lake (Zone 2) on Saturday. Which choice will cost her the least?　A: ___', 'ans': 'A 1-day Card for Zone 1 and a Weekend Card for Zones 1-2.', 'steps': [
        {'t': '圈條件：<b>on Friday</b> 去 Zone 1、<b>on Saturday</b> 去 Zone 2。', 'hl': ['on Friday', 'on Saturday'],
         'say': [z('第一步，圈條件：星期五去第一區，星期六去第二區。')]},
        {'t': '星期五用平日卡：<b>Zone 1 $20</b>；星期六用週末卡：<b>Zones 1-2 $50</b>。', 'hl': ['Zone 1 $20', 'Zones 1-2 $50'],
         'say': [z('第二步，星期五用一日卡第一區二十元，星期六用週末卡一二區五十元。')]},
        {'t': '$20 ＋ $50 ＝ $70，最省 → <b>A 1-day Card for Zone 1 and a Weekend Card for Zones 1-2.</b>', 'hl': [],
         'say': [z('加起來七十元最省，答案是 C。')]}]}]

data = {'finish': [z('恭喜你學完圖表與生活文本！可以到「生活文本」、「圖表」、「地圖與路線」多練幾題，或到「會考演練」做完整的題組。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
