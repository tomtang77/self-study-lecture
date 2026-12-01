#!/usr/bin/env python3
"""一次性：替 G1～G12、T1～T3 的 ch.js 插入總整理導圖（插在 tabs 那一行後面；已有 mindmap 就跳過）。"""
import os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def L(t, en=None):
    return "{ t: '%s'%s }" % (t, ", en: '%s'" % en if en else '')

def B(t, kids, c=None):
    return "{ t: '%s'%s, kids: [%s] }" % (t, ", c: '%s'" % c if c else '', ', '.join(kids))

TRAP = '⚠️ 常見陷阱'

MM = {
'g01': ('句子成分與五大句型', '句子＝主幹＋修飾語', [
  B('🧱 句子成分', [L('S 主詞：做動作的人或東西'), L('V 動詞：做什麼、怎麼樣'), L('O 受詞：動作的對象'), L('C 補語：說明主詞或受詞的狀態'),
    L('修飾語：可以劃掉的裝飾', 'My little brother often plays basketball after school.')]),
  B('✂️ 找主幹', [L('① 先找動詞'), L('② 再找主詞'), L('③ 看動詞後面缺什麼'), L('④ 劃掉修飾語和子句', 'Mom was cooking dinner.')]),
  B('🏗 五大句型', [L('S＋V', 'The bus is coming.'), L('S＋V＋C：連綴動詞＋形容詞', 'The soup tastes good.'), L('S＋V＋O', 'John opened the door.'),
    L('S＋V＋O＋O：先人後物', 'Grandpa bought me a new dictionary.'), L('S＋V＋O＋C：受詞補語', 'The news made us happy.')]),
  B('🔄 句子的種類', [L('Yes/No 問句：Do／Does／Did＋原形', 'Does Tom play basketball after school?'), L('附加問句：前肯後否', 'Tom plays basketball after school, doesn’t he?'),
    L('祈使句：原形開頭；否定 Don’t', 'Don’t open the window.'), L('感嘆句：What＋名詞／How＋形容詞', 'What a lovely day it is!'),
    L('There is／are：看最近的名詞', 'There is a pen and two books on the desk.')]),
  B(TRAP, [L('tastes well ✗ → tastes good'), L('made us happily ✗ → made us happy'), L('There have ✗ → There are'), L('Who does play…? ✗ → Who plays…?')])]),
'g02': ('名詞、冠詞與數詞', '名詞・冠詞・數詞', [
  B('🔤 複數變化', [L('加 s；s、x、ch、sh 結尾加 es', 'There are three boxes on the desk.'), L('子音＋y → ies；母音＋y → s'),
    L('f／fe → ves', 'The autumn leaves are red and yellow.'), L('不規則：men、children、feet、teeth', 'The farmer has three children and ten sheep.'), L('單複數同形：sheep、deer、fish')]),
  B('🧺 可數／不可數', [L('不可數：不加 a、不加 s'), L('advice、news、homework、money、furniture'), L('用量詞數：a piece of', 'Could you give me a piece of advice?'),
    L('可數：many、a few；不可數：much、a little'), L('a few 有一些；few 很少')]),
  B('👂 冠詞', [L('a／an 聽第一個「音」：an hour、a university'), L('the：特定的、唯一的', 'The sun rises in the east.'), L('樂器加 the；球類、交通不加', 'After dinner, Tom often plays the piano.')]),
  B('🔢 所有格與數詞', [L('人、動物用 ’s；東西用 of'), L('序數：fifth、ninth、twelfth', 'Our classroom is on the fifth floor.'),
    L('two hundred（不加 s）／hundreds of'), L('a ten-minute walk（不加 s）', 'It’s a ten-minute walk from my home to school.')]),
  B(TRAP, [L('The news are ✗ → is'), L('nineth ✗ → ninth'), L('a number of 複數；the number of 單數'), L('two breads ✗ → two pieces of bread')])]),
'g03': ('代名詞', '代名詞：先看位置，再看範圍', [
  B('🧩 五種形式', [L('主格：當主詞', 'Mary and I are good friends.'), L('受格：動詞、介系詞後面', 'Grandma gave us all a warm hug.'), L('所有格＋名詞：its ≠ it’s'),
    L('所有格代名詞＝所有格＋名詞', 'My bike is broken. Can I borrow yours?'), L('反身代名詞：自己', 'The little boy can dress himself now.')]),
  B('🔍 it／one／that', [L('it：同一個'), L('one：同類的另一個', 'I lost my umbrella yesterday, so I bought a new one.'),
    L('that：比較時代替前面的名詞', 'The weather in Tainan is warmer than that in Taipei.'), L('It is＋形容詞＋to V', 'It is important for us to protect the environment.')]),
  B('🔢 不定代名詞', [L('some 肯定句；any 否定、疑問句'), L('兩者：both、either、neither', 'Both of my parents are teachers.'), L('三者以上：all、any、none'),
    L('each＋單數動詞', 'Each of them has a dictionary.'), L('something＋形容詞')]),
  B('🍎 other 家族', [L('兩個：one … the other'), L('三個：one … another … the other'), L('another：不限定的再一個', 'Can I have another piece?'),
    L('others 另一些；the others 其餘全部')]),
  B(TRAP, [L('between you and I ✗ → me'), L('Its 和 It’s 搞混'), L('every of them ✗ → each of them'), L('interesting something ✗')])]),
'g04': ('形容詞、副詞與比較', '修飾誰？比什麼？', [
  B('🎯 形容詞還是副詞', [L('形容詞：名詞前、連綴動詞後', 'The soup tastes good.'), L('副詞：修飾動詞', 'The girl sang happily at the party.'),
    L('-ed 人感到；-ing 令人', 'The students are interested in the movie.'), L('hard 努力地；hardly 幾乎不'), L('頻率副詞：be 後、一般動詞前', 'I always take a walk after lunch.')]),
  B('📏 比較級變化', [L('一般：-er、-est'), L('重複字尾：bigger、hotter'), L('y 改 i：easier'), L('長字：more、most'), L('不規則：good → better → best；bad → worse → worst')]),
  B('🏆 比較句型', [L('比較級＋than', 'Ken is much taller than Amy.'), L('as＋原級＋as', 'Amy is as tall as Lisa.'), L('the＋最高級＋of／in', 'Ken is the tallest of the four.'),
    L('越來越…', 'It is getting hotter and hotter.'), L('越…就越…', 'The more you practice, the better you play.')]),
  B('🧮 too 與 enough', [L('too＋形容詞＋to V：太…而不能', 'She is still too weak to go mountain climbing.'), L('形容詞＋enough；enough＋名詞')]),
  B(TRAP, [L('very taller ✗ → much taller'), L('more good ✗ → better'), L('as taller as ✗ → as tall as'), L('looked happily ✗ → looked happy')])]),
'g05': ('介系詞與連接詞', '後面接名詞？還是接句子？', [
  B('🕐 時間', [L('at 鐘點；on 日期、星期；in 年月季節'), L('特定的某天早上用 on', 'We left on a cold morning.'), L('last、next、this 前面不加介系詞'),
    L('for 一段時間；since 時間點', 'I have lived here since 2020.')]),
  B('🐱 地點與方向', [L('at 小地點；in 大地方；on 表面', 'There is a picture on the wall.'), L('between 兩者；among 三者以上'),
    L('across 橫越；through 穿過', 'The cat is walking through the tunnel.'), L('go home、go there 不加 to')]),
  B('🧷 固定搭配', [L('be proud of、be good at、be afraid of', 'We are so proud of them.'), L('介系詞後面接 V-ing', 'Thank you for helping me.'), L('by bus、with a pen、in English')]),
  B('🔗 連接詞', [L('and 順接；but 相反；so 結果', 'It rained all day, so we stayed at home.'), L('祈使句＋and 好結果；＋or 警告', 'Hurry up, or you will be late.'),
    L('because、although 不和 so、but 同時用', 'Although he was very tired, he kept working.'), L('both A and B 複數；either／neither 看 B')]),
  B(TRAP, [L('in a cold morning ✗ → on'), L('Because…, so… ✗'), L('Although…, but… ✗'), L('go to home ✗ → go home')])]),
'g06': ('動詞時態', '動詞會「報時」', [
  B('✨ 動詞五種形式', [L('原形：do、will、can、to 後面'), L('V-s：主詞是第三人稱單數'), L('V-ed：過去式'), L('p.p.：have＋p.p.、be＋p.p.'), L('V-ing：be＋V-ing'),
    L('拼字：stopped、studied、lying')]),
  B('⏳ 六種時態', [L('現在簡單式：習慣、事實', 'The earth goes around the sun.'), L('過去簡單式：已經結束', 'Last night, an old couple found a snake in their house.'),
    L('未來式：will／be going to', 'Look at the dark clouds. It is going to rain.'), L('現在進行式：正在做', 'Look! The children are flying kites in the park.'),
    L('過去進行式：長動作＋when 短動作', 'I was reading when he came in.'), L('現在完成式：持續、經驗、完成', 'She has been to Japan twice.')]),
  B('🧭 三問定時態', [L('① 有時間線索嗎？yesterday、since、Look!'), L('② 在時間或條件子句裡？現在式代替未來式', 'If it rains tomorrow, we will stay at home.'),
    L('③ 都沒有？看全文的主要時態'), L('最後檢查：被動？人稱？拼字？')]),
  B(TRAP, [L('have seen him yesterday ✗ → saw'), L('has bought the bike for two years ✗ → has had'), L('have been to 去過；have gone to 去了'), L('didn’t went ✗ → didn’t go')])]),
'g07': ('被動語態', '被動＝be＋過去分詞', [
  B('⚖️ 主動還是被動', [L('主詞＋動詞說一遍：「被做」就用被動'), L('看到 by＋做動作的人 → 被動'), L('不及物動詞沒有被動', 'A traffic accident happened yesterday.')]),
  B('🔄 主動變被動', [L('① 受詞搬到前面當主詞'), L('② 動詞改 be＋p.p.，時態不變', 'The song was written by Wang Xin.'), L('③ 原來的主詞改 by＋受格'),
    L('by people 可以省略', 'English is spoken all over the world.')]),
  B('📋 各種時態的被動', [L('現在：is／are＋p.p.', 'The room is cleaned every day.'), L('過去：was／were＋p.p.'), L('未來：will be＋p.p.', 'An English speech contest will be held next week.'),
    L('進行：is being＋p.p.；完成：has been＋p.p.'), L('助動詞：must be＋p.p.'), L('being＋p.p.', 'My dog Jimmy loves being brushed with a comb.')]),
  B('🔁 過去分詞', [L('規則：clean → cleaned'), L('take → taken；write → written'), L('send → sent；build → built'), L('hit、hurt、put 三態同形')]),
  B(TRAP, [L('was happened ✗ → happened'), L('was made clean ✗ → was made to clean'), L('made of 看得出材料；made from 看不出'), L('疑問句：Where were these photos taken?')])]),
'g08': ('不定詞、動名詞與助動詞', '一句只有一個主要動詞', [
  B('🔀 to V 還是 V-ing', [L('want、hope、decide、plan＋to V', 'Wang Xin decided to write a song at once.'), L('enjoy、finish、mind、keep＋V-ing', 'Dennis enjoys singing in public.'),
    L('stop to V 停下來去做；stop V-ing 停止做'), L('remember to V 還沒做；remember V-ing 做過了', 'Remember to turn off the lights.'), L('介系詞後面接 V-ing')]),
  B('👀 受詞後面接什麼', [L('ask、tell、want＋人＋to V', 'Please ask Sarah to put on a jacket.'), L('make、let、have＋人＋原形', 'The funny story made us laugh.'),
    L('see、hear、watch＋人＋原形／V-ing'), L('It takes＋人＋時間＋to V')]),
  B('🔧 助動詞', [L('助動詞＋原形：不加 to、不加 -s'), L('must 必須；mustn’t 禁止'), L('don’t have to 不必'), L('must be 一定是；can’t be 不可能是', 'It must be Lily’s bag.'), L('used to＋原形：以前常常')]),
  B(TRAP, [L('Let him to go ✗ → Let him go'), L('for help me ✗ → for helping me'), L('enjoy to sing ✗ → enjoy singing'), L('can swims ✗ → can swim')])]),
'g09': ('名詞子句', '把問句放進句子裡', [
  B('🔑 選引導詞', [L('直述句 → that（可省略）', 'Uncle Jason told me that they saved a family’s pet.'), L('Yes/No 問句 → if／whether（是否）', 'I don’t know whether I should bring an umbrella.'),
    L('疑問詞問句 → 原來的疑問詞', 'I wonder where the museum is.'), L('看答句選：時間 when；地點 where；方法 how；理由 why')]),
  B('🔄 語序', [L('改成「主詞＋動詞」'), L('be 動詞搬到主詞後面', 'Can you tell me where the station is?'), L('去掉 do／does／did，動詞變回來', 'He wants to know how his boss feels about him.'),
    L('疑問詞當主詞：語序不變', 'Do you know who called you?')]),
  B('⏰ 時態一致', [L('主要子句過去 → 子句也過去', 'He said he would come.'), L('is → was；will → would；can → could'), L('例外：不變的真理', 'The teacher said the earth goes around the sun.'),
    L('if 是否：照實際時間；if 如果：現在代替未來')]),
  B(TRAP, [L('where is the station ✗ → where the station is'), L('if will he come ✗ → if he will come'), L('how did you manage ✗ → how you managed')])]),
'g10': ('副詞子句', '什麼時候？為什麼？結果如何？', [
  B('⏳ 主將從現', [L('主要子句 will；時間、條件子句用現在式', 'I will call you when I get home.'), L('until、before、as soon as 也一樣'),
    L('if 條件子句', 'If it rains tomorrow, we will stay at home.'), L('對照：名詞子句照實際時間', 'I don’t know if he will come tomorrow.')]),
  B('🔗 選連接詞', [L('時間：when、while、before、after、until'), L('條件：if；unless＝if … not', 'You will miss the bus unless you hurry.'), L('原因：because、since'),
    L('讓步：although（不加 but）', 'Although it was raining, we still went hiking.'), L('目的：so that＋can／could', 'Mom turned off the TV so that the baby could sleep well.')]),
  B('🔁 句型轉換', [L('so＋形容詞＋that；such＋名詞＋that', 'It was such an interesting movie that we watched it twice.'), L('too … to＝so … that … can’t', 'The box is too heavy for me to carry.'),
    L('enough to'), L('not … until：直到…才')]),
  B(TRAP, [L('when I will get home ✗ → when I get home'), L('Although…, but… ✗'), L('unless you don’t ✗（重複否定）'), L('when she does：does 代替前面的動詞')])]),
'g11': ('關係子句', '關係子句像形容詞', [
  B('🔗 合併句子', [L('① 找兩句相同的人或東西'), L('② 換成關係詞，接在先行詞後面', 'I have a dog which has long ears.'), L('主要動詞在關係子句後面')]),
  B('👤 選關係詞', [L('人：who／that'), L('事物、動物：which／that', 'This is the book that I bought yesterday.'), L('所有格：whose＋名詞', 'I have a friend whose father is a doctor.'),
    L('地點 where；時間 when', 'This is the park where we often play.'), L('只能用 that：最高級、the only、all')]),
  B('✂️ 省略與動詞', [L('受格關係代名詞可以省略', 'The book I bought yesterday is interesting.'), L('主格不能省'),
    L('子句動詞跟著先行詞', 'The cellphones that are made in that country are good but expensive.'), L('省略後，找主要動詞', 'All the excuses Nick made say a lot about him.')]),
  B(TRAP, [L('who she lives ✗：代名詞重複'), L('the book that I bought it ✗'), L('He is who broke the window ✗：缺先行詞'), L('子句缺受詞 → which，不是 where')])]),
'g12': ('主詞動詞一致與長句', '先括修飾語，再找主幹', [
  B('⚖️ 一致三原則', [L('文法一致：each、every、everyone → 單數', 'Each student has a locker.'), L('動名詞當主詞 → 單數', 'Playing games on the cellphone is popular.'),
    L('意義一致：錢、時間、距離 → 單數', 'Ten dollars is not enough for lunch.'), L('就近原則：either／neither／There be', 'Either Tom or his friends are coming.'),
    L('a number of 複數；the number of 單數')]),
  B('🔍 找真正的主詞', [L('括掉介系詞片語', 'The price of these shoes is too high.'), L('括掉關係子句', 'Students who want to go on the school trip should ask their parents first.'),
    L('括掉同位語：, a blue robot cat,'), L('附加問句：一件事 → it', 'Getting up early is not easy, is it?')]),
  B('✂️ 四步拆長句', [L('① 括修飾語'), L('② 找主詞'), L('③ 找主要動詞'), L('④ 檢查一致'), L('平行結構：and 前後同形式', 'I like to sing and dance.')]),
  B(TRAP, [L('There have ✗ → There are'), L('The price of these shoes are ✗ → is'), L('Everyone have ✗ → has'), L('to sing and dancing ✗ → dance')])]),
't01': ('會考單題', '單題：看選項 → 找線索 → 刪去法', [
  B('👀 先看選項，分三類', [L('字彙題：四個意思不同的字 → 找線索'), L('文法題：同一個字的不同形式 → 看結構'), L('搭配題：整組一起記'), L('看圖題：先看圖的細節')]),
  B('🔎 找線索', [L('線索常在下一句', 'Diane had a bad cold last week. She is still too weak to go mountain climbing.'),
    L('but 前後相反', 'I was very shy. But now, it’s easier for me to talk to people.'), L('so、because：因果'), L('since → 現在完成式；now → 進行式'), L('先數有幾個：the other、another')]),
  B('✂️ 刪去法', [L('意思不合'), L('形式不對'), L('時間不合'), L('搭配不對'), L('最後代回去讀一遍')]),
  B('⏱️ 時間分配', [L('每題一分鐘內'), L('時間留給後面的題組')]),
  B(TRAP, [L('只看空格前一個字'), L('選自己認識的字'), L('忘了數數量：one … the other')])]),
't02': ('會考克漏字', '克漏字：讀懂前後文', [
  B('🧭 四步驟', [L('① 先讀全文，空格跳過'), L('② 找線索'), L('③ 比選項'), L('④ 填回去讀一遍')]),
  B('🔍 線索在哪', [L('最常在後一句', 'Like today, it was sunny in the morning, but rained heavily at noon.'), L('也可能在前一句：However 前後相反'), L('可能隔好幾句')]),
  B('🔗 轉折與連接', [L('相反：but、however'), L('因果：so、because'), L('舉例：For example'), L('補充：also、besides'), L('故事時態：更早 had p.p.；之後 would')]),
  B('✂️ 整句選項比一比', [L('和前後文矛盾 → 刪'), L('離題 → 刪'), L('細節不合、順序不對 → 刪')]),
  B(TRAP, [L('只讀空格那一句'), L('被熟悉的字吸引'), L('沒填回去再讀一遍')])]),
't03': ('會考閱讀：主旨與細節', '閱讀題組：看題目 → 找證據', [
  B('🏷️ 先看題目分題型', [L('主旨題', 'What is the reading mainly about?'), L('細節題：Why、How＋特定的事'), L('是非題', 'Which is true about the writer?'),
    L('作者目的', 'Why does the writer mention this?')]),
  B('🔎 找證據', [L('圈關鍵字 → 證據句 → 答案'), L('正確選項常「換句話說」'), L('細節題答案多半照文章順序'), L('是非題：逐一核對每個選項')]),
  B('🎯 主旨題刪去法', [L('只講到一段 → 太窄'), L('超出文章 → 太廣'), L('意思不合、沒提到 → 刪'), L('故事題：看結局，想道理')]),
  B('⏱️ 時間分配', [L('先做細節題，最後做主旨題')]),
  B(TRAP, [L('選項用了文章的字，意思卻不對'), L('加入自己的常識'), L('是非題沒有逐一核對')])]),
}

for cid, (title, root, kids) in MM.items():
    p = os.path.join(ROOT, 'chapters', cid, 'ch.js')
    s = open(p, encoding='utf-8').read()
    if re.search(r'^\s*mindmap: \{', s, re.M):
        print(cid, 'skip'); continue
    m = re.search(r'^(\s*)tabs: \[.*\],\n', s, re.M)
    assert m, cid
    ind = m.group(1)
    js = "%smindmap: {\n%s  title: '%s',\n%s  root: { t: '%s', kids: [\n%s\n%s  ] }\n%s},\n" % (
        ind, ind, title, ind, root, ',\n'.join(ind + '    ' + k for k in kids), ind, ind)
    s = s[:m.end()] + js + s[m.end():]
    open(p, 'w', encoding='utf-8').write(s)
    print(cid, 'ok')
