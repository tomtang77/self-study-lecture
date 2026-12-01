"""產生 V2 詞性變化與字首字尾的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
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
FAM = lambda r: {'type': 'fam', 'r': r}
SLOT = lambda i: {'type': 'slot', 'i': i}
PRE = lambda w: {'type': 'pre', 'w': w}
PN = lambda p: {'type': 'panel', 'p': p}
POS4 = ['名詞', '動詞', '形容詞', '副詞']

lesson = []
lesson.append({'title': '開場：一個字，四種身分', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到單字課第二章：詞性變化。同一個字，常常有好幾種身分：succeed 是動詞，success 是名詞，successful 是形容詞，successfully 是副詞。')),
    L(z('同一橫排是同一家人：danger、dangerous、dangerously；care、careful、carefully。會考很多字彙題的答案，都是這種「變過身」的字。'), board=['F', '一個字族：動詞、名詞、形容詞、副詞']),
    L(z('這一章教你三件事：看字尾猜詞性、看位置決定要哪個詞性，還有字首怎麼把意思變相反。'), cue=PN('suf'))],
    'quiz': Q('successful 是什麼詞性？', ['形容詞', '名詞', '副詞'], 0, 'adj',
              [z('小問題：successful 是什麼詞性？')],
              [z('字尾 ful 是形容詞，successful，成功的。')])})

lesson.append({'title': '名詞字尾：-tion、-ment、-ness', 'scene': FAM('act'), 'lines': [
    L(z('先看名詞的字尾。act 是行動，加上 ion 變成 action，也是行動，但它是名詞。'), e('Now action must be taken to stop this.')),
    L(z('常見的名詞字尾：tion、sion、ment、ness。decide 變成 decision，excite 變成 excitement，kind 變成 kindness。'), cue=FAM('decide'),
      board=['F', '名詞字尾：-tion／-sion、-ment、-ness、-ence']),
    L(z('有些名詞變化比較特別，要直接記：choose 變成 choice，know 變成 knowledge。'), cue=FAM('know'))],
    'quiz': Q('kindness 是什麼詞性？', ['名詞', '形容詞', '副詞'], 0, 'n',
              [z('小問題：kindness 是什麼詞性？')],
              [z('字尾 ness 是名詞，kindness，仁慈、好意。Thank you for your kindness。')])})

lesson.append({'title': '人的字尾：-er、-ist', 'scene': FAM('sing'), 'lines': [
    L(z('名詞裡有一種特別的字尾，表示「做這件事的人」。sing 是唱歌，加上 er，singer 是歌手。'), e('Dennis enjoys singing in public.')),
    L(z('science 是科學，scientist 是科學家；help 是幫助，helper 是幫手。'), cue=FAM('science'), board=['F', '人：-er（singer、helper）、-ist（scientist）']),
    L(z('看到 a 或 the 後面要放「人」，就想想 er 或 ist。'))],
    'quiz': Q('My uncle works in a lab. He is a ___ (science).', ['scientist', 'scientific', 'science'], 0, 'n',
              [z('小問題。'), e('My uncle works in a lab. He is a, blank.'), z('括號裡是 science。')],
              [z('a 後面要放人，science 變成 scientist，科學家。')])})

lesson.append({'title': '形容詞字尾：-ful、-less', 'scene': FAM('care'), 'lines': [
    L(z('形容詞的字尾：ful 是「充滿」，less 是「沒有」。care 是小心，careful 是小心的，careless 是粗心的。'), e('Please drive carefully. The road is wet.')),
    L(z('help 也一樣：helpful 有幫助的，helpless 無助的。ful 和 less 的意思剛好相反。'), cue=FAM('help'), board=['F', '-ful 充滿…的；-less 沒有…的']),
    L(z('careful 再加上 ly，就變成副詞 carefully，小心地。'))],
    'quiz': Q('Don’t be so ___. You made the same mistake again!', ['careless', 'careful', 'carefully'], 0, 'adj',
              [z('小問題。'), e('Don’t be so, blank. You made the same mistake again!')],
              [z('be 後面放形容詞；又犯同樣的錯，是粗心的，careless。')])})

lesson.append({'title': '形容詞字尾：-ous、-y、-ic', 'scene': FAM('danger'), 'lines': [
    L(z('danger 是危險，加上 ous 變成 dangerous，危險的。一零九年的會考題：每年都有小孩在那片海灘溺死，那是一個很危險的地方。'), e('The beach near our town is a very dangerous place.')),
    L(z('名詞加上 y 也會變成形容詞：luck 是運氣，lucky 是幸運的。'), cue=FAM('luck'), board=['F', '-ous、-y、-ive、-ic → 形容詞']),
    L(z('science 加上 tific，scientific 是科學的。'))],
    'quiz': Q('After winning money in the card game, Jay felt very ___ (luck).', ['lucky', 'luckily', 'luck'], 0, 'adj',
              [z('小問題。'), e('After winning money in the card game, Jay felt very, blank.')],
              [z('felt very 後面放形容詞，luck 加 y，lucky。')])})

lesson.append({'title': '-ed 和 -ing 形容詞', 'scene': FAM('excite'), 'lines': [
    L(z('excite 是使人興奮。加上 ed，excited，是人「感到」興奮；加上 ing，exciting，是事情「令人」興奮。'), e('People got very excited when they watched Ms. Smith dancing at the party.')),
    L(z('人感到用 ed，事情令人用 ing：The game is exciting. We are excited.'), board=['F', '人感到 → -ed；事情令人 → -ing']),
    L(z('excitement 是名詞，興奮的心情。'))],
    'quiz': Q('The basketball game was so ___ that everyone stood up and shouted.', ['exciting', 'excited', 'excitement'], 0, 'adj',
              [z('小問題。'), e('The basketball game was so, blank, that everyone stood up and shouted.')],
              [z('主詞是比賽，事情令人興奮，用 exciting。')])})

lesson.append({'title': '副詞 -ly 和陷阱', 'scene': FAM('terrible'), 'lines': [
    L(z('副詞最常見的樣子：形容詞加上 ly。terrible 是糟糕的，terribly 是很糟地。一一五年的會考題：一直被惡夢吵醒，睡得很糟。'), e('Adam slept terribly last night because he kept waking up from bad dreams.')),
    L(z('y 結尾要改成 i 再加 ly：easy 變 easily，lucky 變 luckily。'), board=['F', '形容詞＋ly → 副詞；y 改 i：easily、luckily']),
    L(z('小心陷阱：friendly 是 friend 加 ly，但它是形容詞，友善的。lovely、lonely 也一樣。'), cue=FAM('friend'))],
    'quiz': Q('friendly 是什麼詞性？', ['形容詞', '副詞', '名詞'], 0, 'adj',
              [z('小問題：friendly 是什麼詞性？')],
              [z('friendly 是名詞 friend 加 ly，是形容詞，友善的。')])})

lesson.append({'title': '看位置：名詞放哪裡', 'scene': SLOT(4), 'lines': [
    L(z('會了字尾，接著學看位置。a 加上形容詞 hard，後面要放名詞：a hard choice，一個困難的選擇。'), e('That is a hard choice to make.')),
    L(z('名詞的位置：a、the、my 這些字後面，或形容詞後面；也可以當主詞。'), board=['F', 'a／the／所有格＋（形容詞）＋名詞；當主詞']),
    L(z('一零七年的會考題：要阻止工廠丟垃圾，必須採取行動。空格在動詞前面當主詞，所以放名詞 action。'), cue=SLOT(6))],
    'quiz': Q('Thank you for your ___ (kind).', ['kindness', 'kindly', 'kind'], 0, 'n',
              [z('小問題。'), e('Thank you for your, blank.'), z('括號裡是 kind。')],
              [z('所有格 your 後面放名詞，kind 加 ness，kindness。')])})

lesson.append({'title': '看位置：形容詞和副詞', 'scene': SLOT(0), 'lines': [
    L(z('very 加空格加名詞 place，空格在名詞前面，要放形容詞 dangerous。'), e('The beach near our town is a very dangerous place.')),
    L(z('修飾動詞的要放副詞：Adam slept 空格，修飾 slept，所以是 terribly。'), cue=SLOT(2), board=['F', 'be、very 後、名詞前 → 形容詞；修飾動詞 → 副詞']),
    L(z('be 動詞後面也放形容詞：He might be lucky a second time。'), cue=SLOT(9))],
    'quiz': Q('Please drive ___ (care). The road is wet.', ['carefully', 'careful', 'care'], 0, 'adv',
              [z('小問題。'), e('Please drive, blank. The road is wet.'), z('括號裡是 care。')],
              [z('修飾動詞 drive，要用副詞，carefully。')])})

lesson.append({'title': '字首 un-、dis-', 'scene': PRE('unhappy'), 'lines': [
    L(z('字首加在字的前面，會把意思變相反。happy 是快樂的，加上 un，unhappy 是不快樂的。'), e('Jill is unhappy that the city park is closed.')),
    L(z('un 最常見：unlucky、unkind、unable。dis 也是「不」，常加在動詞前面：dislike 不喜歡，disagree 不同意。'), cue=PRE('dislike'),
      board=['F', 'un-：unhappy、unlucky；dis-：dislike、disagree']),
    L(z('字首只改意思，不改詞性：happy 是形容詞，unhappy 也是形容詞。'))],
    'quiz': Q('「不喜歡」的英文是哪一個？', ['dislike', 'unlike', 'relike'], 0, 'pre',
              [z('小問題：不喜歡的英文是哪一個？')],
              [z('不喜歡是 dislike。Many children dislike vegetables。')])})

lesson.append({'title': '字首 im-、in-、re-', 'scene': PRE('impossible'), 'lines': [
    L(z('im 也是「不」，常加在 p 開頭的字前面：possible 可能的，impossible 不可能的；polite 有禮貌的，impolite 沒禮貌的。'), e('It’s impossible to finish all this work in one hour.')),
    L(z('in 也是「不」：incorrect 不正確的，inconvenient 不方便的。'), board=['F', 'im-（p 開頭）：impossible；in-：incorrect']),
    L(z('re 不是相反，而是「再一次」：reuse 再使用，rewrite 重寫。'), cue=PRE('reuse'))],
    'quiz': Q('possible → 「不可能的」要怎麼寫？', ['impossible', 'unpossible', 'dispossible'], 0, 'pre',
              [z('小問題：possible 要變成不可能的，怎麼寫？')],
              [z('p 開頭的字前面加 im，impossible。')])})

lesson.append({'title': '總整理：詞性變化', 'scene': PN('sum'), 'lines': [
    L(z('最後整理一下。遇到空格，第一步看位置，決定要名詞、動詞、形容詞還是副詞。')),
    L(z('第二步看字尾挑字：tion、ment、ness 是名詞，ful、ous、y 是形容詞，ly 通常是副詞。第三步看字首：un、dis、im 會把意思變相反。'), cue=PN('pos'),
      board=['F', '看位置 → 看字尾 → 看字首 → 代回去讀']),
    L(z('最後把答案代回去讀一遍。恭喜你學完詞性變化！'))],
    'quiz': Q('The new bus line saves Fanny a lot of time. It is very ___ for her.', ['convenient', 'convenience', 'conveniently'], 0, 'adj',
              [z('最後一題。'), e('The new bus line saves Fanny a lot of time. It is very, blank, for her.')],
              [z('is very 後面放形容詞，convenient，方便的。')])})

demos = [
    {'src': '107 年會考', 'q': 'You need not only good luck but also hard work to become a ___ baseball player.', 'ans': 'successful', 'steps': [
        {'t': '看位置：a ＋ ___ ＋ 名詞 <b>baseball player</b> → 要放形容詞。', 'hl': ['baseball', 'player'],
         'say': [z('第一步，看位置：a 加空格加名詞 baseball player，要放形容詞。')]},
        {'t': '四個選項 young、successful、happy、friendly 都是形容詞 → 再看意思：<b>good luck</b>、<b>hard work</b>。', 'hl': ['luck', 'work'],
         'say': [z('第二步，四個都是形容詞，要看意思：需要好運，也需要努力。')]},
        {'t': '要好運又要努力，才能成為「成功的」球員 → <b>successful</b>（success ＋ ful）。', 'hl': [],
         'say': [z('才能成為成功的棒球員，答案是 successful。')]}]},
    {'src': '115 年會考', 'q': 'Adam slept ___ last night because he kept waking up from bad dreams.', 'ans': 'terribly', 'steps': [
        {'t': '看位置：___ 修飾動詞 <b>slept</b> → 要放副詞（四個選項都是 -ly 或副詞）。', 'hl': ['slept'],
         'say': [z('第一步，空格修飾動詞 slept，要放副詞。')]},
        {'t': '看線索：kept <b>waking</b> up from <b>bad dreams</b> → 一直被惡夢吵醒。', 'hl': ['waking', 'dreams'],
         'say': [z('第二步，線索：一直被惡夢吵醒。')]},
        {'t': '睡得很糟 → <b>terribly</b>（terrible ＋ ly）；deeply 睡得很熟 ✗。', 'hl': [],
         'say': [z('睡得很糟，答案是 terribly。')]}]},
    {'src': '111 年會考', 'q': 'Kevin has only enough money for the bag or the shoes. That is a hard ___ to make because he likes them both.', 'ans': 'choice', 'steps': [
        {'t': '看位置：a ＋ 形容詞 <b>hard</b> ＋ ___ → 要放名詞。', 'hl': ['hard'],
         'say': [z('第一步，a 加形容詞 hard，後面要放名詞。')]},
        {'t': '看意思：錢只夠買 <b>the bag or the shoes</b>，兩個都喜歡。', 'hl': ['bag', 'shoes'],
         'say': [z('第二步，錢只夠買包包或鞋子，兩個都喜歡。')]},
        {'t': '很難做的「選擇」→ <b>choice</b>（動詞 choose 的名詞）。', 'hl': [],
         'say': [z('這是很難做的選擇，答案是 choice。')]}]},
    {'src': '107 年會考', 'q': 'The factory has been throwing trash into the river for years. Now ___ must be taken to stop this.', 'ans': 'action', 'steps': [
        {'t': '看位置：___ 放在動詞 <b>must be taken</b> 前面當主詞 → 要放名詞。', 'hl': ['must', 'taken'],
         'say': [z('第一步，空格在動詞前面當主詞，要放名詞。')]},
        {'t': '看意思：工廠多年來把垃圾丟進河裡，要 <b>stop</b> this（阻止）。', 'hl': ['stop'],
         'say': [z('第二步，工廠多年來亂丟垃圾，要阻止它。')]},
        {'t': '必須採取「行動」→ <b>action</b>（act ＋ ion），take action。', 'hl': [],
         'say': [z('必須採取行動，答案是 action。')]}]}]

data = {'finish': [z('恭喜你學完詞性變化！可以到「字族變身」多看幾個字族，或到「會考演練」做真題和字形填空。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
