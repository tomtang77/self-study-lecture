"""產生 G10 副詞子句的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
FUT = lambda i: {'type': 'fut', 'i': i}
REL = lambda i: {'type': 'rel', 'i': i}
SO = lambda i: {'type': 'so', 'i': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：副詞子句說明「什麼時候、為什麼」', 'scene': PN('what'), 'lines': [
    L(z('嗨，歡迎來到第十課：副詞子句。上一課的名詞子句當受詞；這一課的副詞子句，是用來說明時間、條件、原因的。')),
    L(z('例如：我到家的時候，會打電話給你。「我到家的時候」說明時間，就是副詞子句。'), e('I will call you when I get home.'),
      board=EX('I will call you <b>when I get home</b>.', '我到家的時候會打電話給你。')),
    L(z('副詞子句可以放在句首，也可以放在句尾。放在句首時，後面要加逗號。'), e('If it rains, we will stay at home.'),
      board=['F', '連接詞 ＋ 子句, 主要子句。／主要子句 ＋ 連接詞 ＋ 子句。']),
    L(z('這一課有三個重點：主將從現、選對連接詞、還有 so that、too to 這些句型。'), board=['N', '① 主將從現 ② 連接詞 ③ 句型轉換'])],
    'quiz': Q('___ it rains tomorrow, we will stay at home.', ['If', 'That', 'What'], 0, 'cond',
              [z('小問題：'), e('Blank, it rains tomorrow, we will stay at home.'), z('空格要填哪一個？')],
              [z('「如果」明天下雨，是條件，用 If。')])})

lesson.append({'title': '主將從現', 'scene': FUT(0), 'lines': [
    L(z('看時間線：到家、打電話，兩件事都還沒發生，都是未來。')),
    L(z('但是英文的規則是：主要子句用未來式，時間子句用現在式代替未來式。這叫做「主將從現」。'),
      board=EX('I will call you when I <s>will get</s> <b>get</b> home.', '主要子句 will call；時間子句用現在式 get')),
    L(z('as soon as「一…就…」也一樣。'), e('I will text you as soon as I arrive.'), cue=FUT(4), board=['F', '主要子句：will ＋ V；時間、條件子句：現在式']),
    L(z('主詞是第三人稱單數時，別忘了動詞要加 s。'), board=['N', 'Tom will wait here until his mom <b>comes</b> back.'])],
    'quiz': Q('John will stay with his sister until he ___ an apartment.', ['will find', 'would find', 'finds', 'found'], 2, 'fut',
              [z('小問題，一一三年的會考題。'), e('John will stay with his sister until he, blank, an apartment.')],
              [z('主要子句 will stay 是未來，until 子句用現在式代替未來式，he 單數，答案是 finds。')])})

lesson.append({'title': 'until、before：還沒發生的事', 'scene': FUT(3), 'lines': [
    L(z('until 是「直到」。今晚我會一直待在辦公室，直到我做完工作。做完是未來的事，但子句用現在式 finish。'), e('Tonight I’ll stay at the office until I finish the work.'),
      board=EX('Tonight I’ll stay at the office until I <b>finish</b> the work.', '104 年會考')),
    L(z('主要子句不一定有 will。should、祈使句，說的也是還沒做的事，一樣適用。'), cue=FUT(2),
      board=EX('Before she <b>asks</b> about it, you should tell Daphne.', '在她問起之前，你應該先告訴 Daphne。── 114 年會考')),
    L(z('祈使句的例子：在我回來之前，請在這裡等。'), e('Please wait here until I come back.'))],
    'quiz': Q('John: Will you be at Linda’s party this Sunday?\nTony: Sure, if Linda ___ me. But I haven’t got any call yet.', ['will invite', 'had invited', 'has invited', 'invites'], 3, 'fut',
              [z('小問題，一一零年會考補考的題目。'), e('Will you be at Linda’s party this Sunday? Sure, if Linda, blank, me. But I haven’t got any call yet.')],
              [z('如果 Linda 邀請我，還沒發生；if 條件子句用現在式代替未來式，答案是 invites。')])})

lesson.append({'title': 'if 條件子句：will 放在主要子句', 'scene': FUT(1), 'lines': [
    L(z('if 當「如果」，也是主將從現。如果明天下雨，我們會待在家。'), e('If it rains tomorrow, we will stay at home.'),
      board=EX('If it <b>rains</b> tomorrow, we <b>will stay</b> at home.', '如果明天下雨，我們會待在家。')),
    L(z('注意分工：子句用現在式，主要子句才用 will。'), board=['F', 'If ＋ 現在式, 主要子句 will ＋ V']),
    L(z('after 也一樣：寫完功課之後，我會看電視。'), e('After I finish my homework, I will watch TV.'), cue=FUT(5))],
    'quiz': Q('If we play some interesting games in class, there ___ more fun in learning English.', ['are', 'has', 'will be', 'will have'], 2, 'fut',
              [z('小問題，一一二年的會考題。'), e('If we play some interesting games in class, there, blank, more fun in learning English.')],
              [z('if 子句已經用現在式 play，主要子句說將來的結果，用 there will be。')])})

lesson.append({'title': '對照：名詞子句照實際時間', 'scene': PN('ifdiff'), 'lines': [
    L(z('要小心：if 和 when 也可以引導名詞子句。if 當「是否」、when 當「何時」，放在 know、tell 後面當受詞。')),
    L(z('名詞子句不適用主將從現，明天的事照樣用 will。'), e('I don’t know if he will come tomorrow.'),
      board=EX('I don’t know if he <b>will come</b> tomorrow.', 'if = 是否（名詞子句）')),
    L(z('分辨方法：把子句拿掉，句子還完整嗎？「I don’t know」少了受詞，所以是名詞子句；「If he comes, I will tell him」拿掉 if 子句，句子還是完整，是副詞子句。'),
      board=['F', '是否、何時（當受詞）→ 照實際時間；如果、當…時 → 現在式代替未來式'])],
    'quiz': Q('Can you tell me when he ___ back? When he ___ back, I’ll give him the book.', ['will come; comes', 'comes; will come', 'comes; comes'], 0, 'fut',
              [z('小問題：'), e('Can you tell me when he, blank, back? When he, blank, back, I’ll give him the book.')],
              [z('第一個 when 是「何時」，當 tell me 的受詞，用 will come；第二個 when 是「當…時」，用現在式 comes。')])})

lesson.append({'title': '時間連接詞', 'scene': REL(3), 'lines': [
    L(z('接著看連接詞。表示時間的有：when 當…時、while 在…期間、before、after、until、as soon as。'), board=['F', 'when／while／before／after／until／as soon as']),
    L(z('電話響的時候，我正在看書。'), e('I was reading a book when the phone rang.')),
    L(z('while 常用在兩件事同時進行。'), e('My father was cooking while I was doing my homework.'), cue=REL(13)),
    L(z('until 是一個動作持續到某個時間點：一直做，做到那個時候為止。'), board=['F', 'until：一直…，直到某個時間點'])],
    'quiz': Q('The famous writer likes to write at this coffee shop. He comes in the early morning and stays here writing ___ it is closed.', ['after', 'because', 'until', 'when'], 2, 'time',
              [z('小問題，一一零年會考補考的題目。'), e('The famous writer likes to write at this coffee shop. He comes in the early morning and stays here writing, blank, it is closed.')],
              [z('從一大早一直寫，寫到店關門，持續的動作用 until。')])})

lesson.append({'title': 'when 子句裡的 does、did', 'scene': PN('dodid'), 'lines': [
    L(z('會考很愛考一種題型：when 子句裡用 does 或 did，代替前面說過的動詞。')),
    L(z('吳老師很少笑，但是當她笑的時候，整棟樓都聽得到。does 代替 laughs，說的是平常的習慣，用現在式。'),
      board=EX('Ms. Wu seldom laughs, but when she <b>does</b>, everyone can hear her.', '110 年會考')),
    L(z('如果前面說的是過去的事，就用 did。'), board=['F', '代替前面的動詞：現在 → does；過去 → did'])],
    'quiz': Q('No one thought James would appear at Katie’s party. So when he ___, everyone was surprised and could not believe their eyes.', ['would', 'was', 'had', 'did'], 3, 'time',
              [z('小問題，一零四年的會考題。'), e('No one thought James would appear at Katie’s party. So when he, blank, everyone was surprised and could not believe their eyes.')],
              [z('when 子句用 did 代替前面的 appear，說的是過去的事，答案是 did。')])})

lesson.append({'title': '條件：if、unless', 'scene': REL(4), 'lines': [
    L(z('表示條件的有 if「如果」和 unless「除非」。unless 等於 if not。'), board=['F', 'unless ＝ if … not']),
    L(z('除非你快一點，否則你會錯過公車。'), e('You will miss the bus unless you hurry.'),
      board=EX('You will miss the bus <b>unless</b> you hurry. ＝ … <b>if</b> you <b>don’t</b> hurry.', '除非你快一點，否則會錯過公車。')),
    L(z('unless 子句一樣是主將從現，用現在式 hurry。'))],
    'quiz': Q('___ you don’t have time for dinner tonight, perhaps we can just have a quick drink together.', ['Before', 'If', 'Until', 'When'], 1, 'cond',
              [z('小問題，一一一年會考補考的題目。'), e('Blank, you don’t have time for dinner tonight, perhaps we can just have a quick drink together.')],
              [z('「如果」你今晚沒空吃晚餐，我們也許就喝杯飲料，是條件，用 If。')])})

lesson.append({'title': '原因與讓步：because、since、although', 'scene': REL(6), 'lines': [
    L(z('表示原因用 because「因為」，或 since「既然」。'), e('We stayed at home because it was too cold.')),
    L(z('since 常放句首：既然你有空，何不跟我們一起來？'), e('Since you are free, why not come with us?'), cue=REL(8)),
    L(z('表示讓步用 although、though「雖然」：前後意思相反。'), cue=REL(5),
      board=EX('<b>Although</b> it was raining, we still went hiking.', '雖然下雨，我們還是去爬山。')),
    L(z('記住：although 不和 but 連用，because 不和 so 連用，兩個只能選一個。'), board=['W', '<s>Although</s> it was raining, <s>but</s> we went hiking.'])],
    'quiz': Q('Jimmy would not get up for breakfast, ___ his dad had already tried to pull him from his bed several times.', ['although', 'because', 'if', 'until'], 0, 'though',
              [z('小問題，一一零年的會考題。'), e('Jimmy would not get up for breakfast, blank, his dad had already tried to pull him from his bed several times.')],
              [z('爸爸試了好幾次，他還是不起床，前後意思相反，用 although。')])})

lesson.append({'title': '目的：so that', 'scene': REL(7), 'lines': [
    L(z('so that 表示「為了」，後面接一個子句，常搭配 can 或 could。'), e('Mom turned off the TV so that the baby could sleep well.'),
      board=EX('Mom turned off the TV <b>so that</b> the baby <b>could</b> sleep well.', '媽媽關掉電視，好讓寶寶睡好。')),
    L(z('說話大聲一點，好讓大家都聽得到。'), e('Speak louder so that everyone can hear you.'), cue=REL(10)),
    L(z('so that 也可以改寫成 in order to，後面直接接原形動詞。'), board=['F', 'so that ＋ 主詞 ＋ can／could ＋ V ＝ in order to ＋ V'])],
    'quiz': Q('I got up early ___ I could catch the first bus.', ['so that', 'because', 'although'], 0, 'purp',
              [z('小問題：'), e('I got up early, blank, I could catch the first bus.'), z('空格要填哪一個？')],
              [z('早起是「為了」趕上第一班公車，表示目的，用 so that。')])})

lesson.append({'title': 'so…that、such…that', 'scene': PN('so'), 'lines': [
    L(z('so that 分開用，變成 so 形容詞 that，意思是「太…以致於」。後面接結果。'), e('It is so hot today that we stay indoors.'),
      board=['F', 'so ＋ 形容詞／副詞 ＋ that ＋ 結果']),
    L(z('such 後面接名詞：such a 加形容詞加名詞。'), cue=SO(2),
      board=EX('It was <b>such</b> an interesting movie <b>that</b> we watched it twice.', 'so 接形容詞；such 接名詞')),
    L(z('複數名詞前面用 such，不加 a。'), e('They are such kind people that everyone likes them.'), cue=SO(5)),
    L(z('會考常看結果選字：結果是頭髮一直被吹起來，所以前面一定是風很強。'))],
    'quiz': Q('The ___ is so strong today that my hair keeps blowing in the air.', ['rain', 'snow', 'sun', 'wind'], 3, 'so',
              [z('小問題，一零七年的會考題。'), e('The, blank, is so strong today that my hair keeps blowing in the air.')],
              [z('結果是頭髮一直被吹起來，所以是風太強，答案是 wind。')])})

lesson.append({'title': 'too…to、enough to、not…until 與總整理', 'scene': SO(0), 'lines': [
    L(z('so 形容詞 that 加否定，可以改寫成 too 形容詞 to，「太…而不能」。'), e('The box is too heavy for me to carry.'),
      board=EX('The box is <b>too</b> heavy for me <b>to carry</b>.', '不寫 to carry it：主詞 the box 就是被搬的東西')),
    L(z('肯定的結果用 enough to：夠高，所以摸得到天花板。enough 放在形容詞後面。'), e('Tom is tall enough to touch the ceiling.'), cue=SO(1)),
    L(z('not until 是「直到…才」：他寫完功課才去睡覺。'), e('He didn’t go to bed until he finished his homework.'), cue=SO(4)),
    L(z('總整理：主將從現；看兩件事的關係選連接詞；so 接形容詞、such 接名詞、too to 是太…而不能。'), cue=PN('sum'),
      board=['N', '① 主將從現 ② 時間、條件、原因、讓步、目的 ③ so／such…that、too…to'])],
    'quiz': Q('Sabine walks so ___ in the apartment that sometimes you don’t even know she’s just passed by.', ['freely', 'lightly', 'shyly', 'slowly'], 1, 'so',
              [z('小問題，一零六年的會考題。'), e('Sabine walks so, blank, in the apartment that sometimes you don’t even know she’s just passed by.')],
              [z('so 副詞 that，看結果：你根本不知道她剛走過，表示她走路很輕，答案是 lightly。')])})

demos = [
    {'src': '104 年會考', 'q': 'Tonight I’ll stay at the office until I ___ the work.', 'ans': 'finish', 'steps': [
        {'t': '主要子句 <b>I’ll</b> stay：未來的事。', 'hl': ['I’ll'],
         'say': [z('第一步，主要子句 I’ll stay，說的是今晚，是未來的事。')]},
        {'t': '<b>until</b> 引導時間子句 → 主將從現。', 'hl': ['until'],
         'say': [z('第二步，until 引導時間子句，適用主將從現。')]},
        {'t': '子句用現在式代替未來式：<b>finish</b>（am finishing、finished、will finish ✗）。', 'hl': [],
         'say': [z('子句用現在式，主詞是 I，答案是 finish。')]}]},
    {'src': '110 年會考', 'q': 'Our teacher Ms. Wu seldom laughs, but when she ___, everyone in the same building can hear her.', 'ans': 'does', 'steps': [
        {'t': '前面說 Ms. Wu seldom <b>laughs</b>：一般現在式，說習慣。', 'hl': ['laughs'],
         'say': [z('第一步，前面說吳老師很少笑，laughs 是一般現在式，說的是習慣。')]},
        {'t': '<b>when</b> she ___：當她「笑」的時候，空格要代替 laughs。', 'hl': ['when'],
         'say': [z('第二步，when she 空格，意思是當她笑的時候，空格要代替前面的 laughs。')]},
        {'t': '現在式的一般動詞，用 <b>does</b> 代替（can、has、will ✗）。', 'hl': [],
         'say': [z('代替現在式的一般動詞，主詞 she 單數，用 does。')]}]},
    {'src': '114 年會考', 'q': 'Before she ___ about it, you should tell Daphne you broke her favorite cup.', 'ans': 'asks', 'steps': [
        {'t': '<b>Before</b> 引導時間子句：「在她問起之前」。', 'hl': ['Before'],
         'say': [z('第一步，Before 引導時間子句，在她問起之前。')]},
        {'t': '主要子句 you <b>should</b> tell：還沒做的事；她問起也還沒發生。', 'hl': ['should'],
         'say': [z('第二步，主要子句 you should tell，是還沒做的事；她問起也還沒發生。')]},
        {'t': '時間子句用現在式代替未來式，she 單數 → <b>asks</b>（asked、was asking、will ask ✗）。', 'hl': [],
         'say': [z('時間子句用現在式代替未來式，she 單數，答案是 asks。')]}]},
    {'src': '自編', 'q': 'The box is so heavy that I can’t carry it. = The box is ___ heavy for me to carry.', 'ans': 'too', 'steps': [
        {'t': '原句 <b>so</b> heavy that I <b>can’t</b> carry it：so…that ＋ 否定的結果。', 'hl': ['so', 'can’t'],
         'say': [z('第一步，原句是 so heavy that I can’t carry it，so that 加上否定的結果。')]},
        {'t': '改寫句有 for me <b>to</b> carry：後面接不定詞。', 'hl': ['to'],
         'say': [z('第二步，改寫的句子後面是 for me to carry，接不定詞。')]},
        {'t': 'too ＋ 形容詞 ＋ to V ＝ 太…而不能 → <b>too</b>（so、very、enough ✗）。', 'hl': [],
         'say': [z('太重而搬不動，用 too heavy to，答案是 too。')]}]}]

data = {'finish': [z('恭喜你，副詞子句全部學完了！可以到「主將從現」看時間線動畫，或到「會考演練」實際練習。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
