"""產生 T6 聽力的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py
會考原題的英文（對話、問句）從 ch.js 讀出來，講稿和練習題用的是同一份錄音。"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
JS = r"""
var fs = require('fs'), vm = require('vm'), path = require('path'), root = process.argv[1];
var core = ['10-util.js', '45-quiz.js', '47-exam.js'].map(function (f) { return fs.readFileSync(path.join(root, 'core', f), 'utf8'); }).join('\n');
var ctx = { window: {}, console: console, document: { getElementById: function () { return null; } }, getComputedStyle: function () { return { getPropertyValue: function () { return ''; } }; } };
vm.createContext(ctx);
vm.runInContext(core + '\n' + fs.readFileSync(path.join(root, 'chapters', 't06', 'ch.js'), 'utf8') + '\nvar OUT = { P1: T06._.P1, P2: T06._.P2, P3: T06._.P3 };', ctx);
process.stdout.write(JSON.stringify(ctx.OUT));
"""
D = json.loads(subprocess.run(['node', '-e', JS, ROOT], capture_output=True, text=True, check=True).stdout)

def find(part, y, n): return next(d for d in D[part] if d['y'] == y and d['n'] == n)
def z(t): return ['zh', t]
def v(who, t): return ['en', '♂ ' + t if who == 'm' else t]
def one(part, y, n): d = find(part, y, n); return v(d['v'], d['s'])
def talk(y, n, q=True):
    d = find('P3', y, n)
    return [v(l[0], l[1]) for l in d['L']] + ([['en', 'Question: ' + d['q']]] if q else [])
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
def opts(part, y, n): return find(part, y, n)['o']
PC = lambda i: {'type': 'pc', 'id': i}
BA = lambda i: {'type': 'ba', 'id': i}
LT = lambda i: {'type': 'lt', 'id': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：會考聽力的三個部分', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到題型課第六章：聽力。會考聽力有二十一題，分成三個部分，每題都是三選一，而且每題播兩次。')),
    L(z('第一部分辨識句意，聽一句話選圖；第二部分基本問答，聽一句話選回應；第三部分言談理解，聽一段對話或短文，回答最後的問題。'), board=['F', '辨識句意 1–3 ／ 基本問答 4–10 ／ 言談理解 11–21']),
    L(z('這一章用的都是一零七、一零八、一一零年的會考原題。語音照原文重新錄製，男生的句子用男聲。'))],
    'quiz': Q('會考聽力第三部分「言談理解」，問題（Question）什麼時候播？', ['對話開始之前', '對話播完之後', '題本上就印好了'], 1, 'detail',
              [z('小問題：會考聽力第三部分，問題什麼時候播？')],
              [z('問題在對話最後才播，題本只印選項，所以播放前要先看選項。')])})

lesson.append({'title': '辨識句意：先看圖找不同', 'scene': PC('107-1'), 'lines': [
    L(z('第一部分，一零七年第一題。三張圖都是狗和飛盤，先找不同：A 飛盤還在空中，B 咬在嘴裡在跑，C 咬在嘴裡但坐著。')),
    L(z('聽句子：'), one('P1', 107, 1)),
    L(z('兩個關鍵：running 在跑、in its mouth 咬在嘴裡。兩個條件都對的只有 B。'), board=['F', '先看圖找不同 → 聽關鍵字 → 條件全對'])],
    'quiz': Q('🔊 聽句子，哪一張圖符合？（108 年會考第 1 題）', ['兩人一起躲在外套底下', '兩人撐傘，而且出太陽', '兩人穿著雨衣'], 0, 'pic',
              [z('小問題，一零八年第一題。三張圖：A 兩個人躲在外套底下，B 撐傘，C 穿雨衣。聽句子：'), one('P1', 108, 1)],
              [z('under a coat，在外套底下，所以是 A。')])})

lesson.append({'title': '辨識句意：每個條件都要對', 'scene': PC('110-3'), 'lines': [
    L(z('一一零年第三題，三張圖都是男生在跳，差別在鞋子：A 兩腳都沒穿鞋，B 一隻有鞋、一隻沒有，C 兩隻都穿著。')),
    L(z('聽句子：'), one('P1', 110, 3)),
    L(z('hopping on one foot 是單腳跳，因為另一隻腳沒穿鞋，所以一隻有、一隻沒有，是 B。'), board=['F', 'hop on one foot ＝ 單腳跳'])],
    'quiz': Q('🔊 聽句子，哪一張圖符合？（108 年會考第 2 題）', ['小無尾熊抱在媽媽肚子前面', '小無尾熊趴在媽媽背上', '小無尾熊掛在媽媽下面'], 1, 'pic',
              [z('小問題，一零八年第二題。A 小無尾熊在媽媽肚子前面，B 在媽媽背上，C 掛在媽媽下面。聽句子：'), one('P1', 108, 2)],
              [z('on its mother’s back，在媽媽的背上，答案是 B。')])})

lesson.append({'title': '基本問答：先聽第一個字', 'scene': BA('107-6'), 'lines': [
    L(z('第二部分基本問答，只播一句話，題本只印三個回應。先聽第一個字，就知道要回答什麼。')),
    L(z('一零七年第六題：'), one('P2', 107, 6), board=['F', 'where → 回答地點']),
    L(z('問最近的超市在哪裡，要回答地點：這條街走下去就有一家。說自己常去哪一家、或新店下週才開，都沒回答問題。'), cue=PN('ba'))],
    'quiz': Q('🔊 聽一句話，選出最適合的回應。（108 年會考第 9 題）', opts('P2', 108, 9), 1, 'resp',
              [z('小問題，一零八年第九題。'), one('P2', 108, 9)],
              [z('問怎麼去，要指路：就在公園對面。說要花多久的是陷阱。')])})

lesson.append({'title': 'Yes/No 問句：不一定答 Yes 或 No', 'scene': BA('110-10'), 'lines': [
    L(z('Yes/No 問句，回答不一定是 Yes 或 No。一一零年第十題：'), one('P2', 110, 10)),
    L(z('Not so much，不太喜歡，就是最自然的回答。'), board=['F', 'Yes/No 問句 → Maybe not.／Not so much.']),
    L(z('選項 A 說 Yes, I will，時態不對：問的是昨晚，不能用 will 回答。'))],
    'quiz': Q('🔊 聽一句話，選出最適合的回應。（110 年會考第 4 題）', opts('P2', 110, 4), 1, 'resp',
              [z('小問題，一一零年第四題。'), one('P2', 110, 4)],
              [z('問 Lily 會不會來，回答大概不會：Maybe not。')])})

lesson.append({'title': '請求、提議、抱怨', 'scene': BA('110-5'), 'lines': [
    L(z('另一種是請求、提議或抱怨。一一零年第五題：'), one('P2', 110, 5)),
    L(z('客人說：我點的是中杯，不是大杯。這是抱怨，最好的回應是道歉，並且幫他換。'), board=['F', '抱怨 → 道歉＋解決']),
    L(z('一零七年第十題：Can I borrow you for a second? borrow you 不是借東西，是「耽誤你一下」。可以答應，也可以說 Sorry, I’m a little busy now。'), cue=BA('107-10'))],
    'quiz': Q('🔊 聽一句話，選出最適合的回應。（108 年會考第 8 題）', opts('P2', 108, 8), 0, 'resp',
              [z('小問題，一零八年第八題。'), one('P2', 108, 8)],
              [z('對方要幫你提袋子，最自然的回應是道謝。')])})

lesson.append({'title': '言談理解：先看選項猜題目', 'scene': LT('107-11'), 'lines': [
    L(z('第三部分言談理解，問題在最後才播。所以播放前先看選項：一零七年第十一題的選項是警察、店員、秘書，都是職業，就知道會問「某人是誰」。')),
    L(*talk(107, 11)),
    L(z('女生問需要幫忙嗎、拿褲子給他、請他試穿，所以她是店員。'), cue=PN('lt'), board=['F', '先看選項 → 猜會問什麼'])],
    'quiz': Q('🔊 聽對話回答。（108 年會考第 13 題）', opts('P3', 108, 13), 2, 'who',
              [z('小問題，一零八年第十三題。選項是廚師、推銷員、服務生。')] + talk(108, 13),
              [z('問要不要甜點、清桌子、拿菜單，他是餐廳的服務生。')])})

lesson.append({'title': '細節：誰想要？最後決定什麼？', 'scene': LT('108-12'), 'lines': [
    L(z('細節題常考數字、日期、時間。一零八年第十二題，選項是二月十三、十四、十五日。'), board=['F', '細節：誰想要？最後決定？']),
    L(*talk(108, 12)),
    L(z('十三、十四號是 Lucy 想要的；女生覺得星期六大家比較好來，也就是十五號。問題問的是女生，所以答案是十五號。'))],
    'quiz': Q('🔊 聽對話回答。（110 年會考第 17 題）', opts('P3', 110, 17), 2, 'detail',
              [z('小問題，一一零年第十七題。選項是明天、今天、等男生打電話之後。')] + talk(110, 17),
              [z('她問明天可以嗎，裁縫說不確定，做好會打電話，所以要等他打電話。')])})

lesson.append({'title': '陷阱：先說的不一定是答案', 'scene': LT('107-15'), 'lines': [
    L(z('一零七年第十五題，選項是湯麵、披薩、牛排。注意，三樣在對話裡都會聽到！')),
    L(*talk(107, 15)),
    L(z('牛排只得到 maybe，披薩被嫌 again，最後男生說湯麵，女生說 now you’ve read my mind，你懂我。先聽到的常常會被推翻，要聽最後的決定。'), board=['W', '選項都會聽到 → 聽最後的決定'])],
    'quiz': Q('🔊 聽對話回答。（110 年會考第 14 題）', opts('P3', 110, 14), 2, 'detail',
              [z('小問題，一一零年第十四題。選項是日本、爺爺家、寵物旅館。')] + talk(110, 14),
              [z('先說去爺爺家，但爺爺嫌麻煩，最後決定送去寵物旅館。')])})

lesson.append({'title': '推論：言外之意', 'scene': LT('108-18'), 'lines': [
    L(z('推論題常考一句話的言外之意。一零八年第十八題：'), *talk(108, 18)),
    L(z('missed the boat 字面上是錯過船，但這裡在說票快賣完了，意思是錯過機會。'), board=['F', 'missed the boat ＝ 錯過機會']),
    L(z('一一零年第十八題也一樣：They just didn’t speak to me。畫不會說話，意思是看不懂、沒有感覺。'), cue=LT('110-18'))],
    'quiz': Q('🔊 聽對話回答。（108 年會考第 20 題）', opts('P3', 108, 20), 0, 'infer',
              [z('小問題，一零八年第二十題。')] + talk(108, 20),
              [z('女生以為他會睡一整天，他說那本來是計畫，所以 the plan 就是睡一整天。')])})

lesson.append({'title': '推論：接下來會做什麼？', 'scene': LT('107-21'), 'lines': [
    L(z('另一種推論題問：接下來會做什麼？一零七年第二十一題：'), *talk(107, 21)),
    L(z('用中文寫信給奶奶很難，媽媽說奶奶現在看得懂英文，所以他接下來會改用英文寫。'), board=['F', '接下來做什麼 → 找「困難」和「解決辦法」']),
    L(z('這種題目，答案常常是對話裡「問題被解決」的那個辦法。'))],
    'quiz': Q('🔊 聽對話回答。（107 年會考第 18 題）', opts('P3', 107, 18), 2, 'infer',
              [z('小問題，一零七年第十八題。選項是換快車、下一站下車、繼續坐。')] + talk(107, 18),
              [z('這班比較慢，但一樣會停 West Station，他說那就沒關係，所以會繼續坐。')])})

lesson.append({'title': '總整理：會考聽力', 'scene': PN('sum'), 'lines': [
    L(z('整理一下。辨識句意：先看三張圖哪裡不同，條件要全部都對。')),
    L(z('基本問答：先聽第一個字，刪掉答非所問的。言談理解：先看選項猜題目，聽轉折和最後的決定。'), board=['F', '先看選項 → 抓關鍵字 → 聽最後的決定']),
    L(z('恭喜你學完聽力！到「會考聽力演練」，用一零七、一零八、一一零年的原題練習吧。'))],
    'quiz': Q('🔊 聽一句話，選出最適合的回應。（110 年會考第 9 題）', opts('P2', 110, 9), 0, 'resp',
              [z('最後一題，一一零年第九題。'), one('P2', 110, 9)],
              [z('Where 問地點，回答：我會在家。')])})

demos = [
    {'src': '110 年會考第 5 題', 'q': '🔊 Excuse me, I ordered a medium coffee, not a large one.　(A) Sorry. I’ll change it for you.　(B) Sorry. We don’t have any tea left.　(C) Sorry. You’re drinking too much.　A: ___', 'ans': 'Sorry. I’ll change it for you.', 'steps': [
        {'t': '聽句型：<b>I ordered a medium coffee, not a large one</b> → 拿錯了，是抱怨。', 'hl': ['not a large one'],
         'say': [z('第一步，聽句型：我點的是中杯，不是大杯，客人在抱怨拿錯了。')]},
        {'t': '刪答非所問：(B) 他點的是咖啡，不是 <b>tea</b> ✗；(C) <b>drinking too much</b> 不禮貌也沒解決 ✗', 'hl': ['tea', 'drinking too much'],
         'say': [z('第二步，刪掉答非所問的：他點的是咖啡不是茶；說他喝太多既不禮貌，也沒解決問題。')]},
        {'t': '道歉＋解決 → <b>Sorry. I’ll change it for you.</b>', 'hl': [],
         'say': [z('抱怨要道歉並解決，答案是 A。')]}]},
    {'src': '107 年會考第 13 題', 'q': '🔊 … I didn’t know spaghetti could be made sweet. / What? I put salt in. A lot, in fact. / … Let me try it. Oh no, it’s sweet.　Question: What mistake did the man make?　A: ___', 'ans': 'He used sugar in cooking the spaghetti.', 'steps': [
        {'t': '先看選項：煮太久、鹽太多、用了糖 → 會問「哪裡出錯」。', 'hl': [],
         'say': [z('第一步，先看選項：煮太久、放太多鹽、用了糖，題目一定是問哪裡出錯。')]},
        {'t': '關鍵句：<b>made sweet</b>、<b>I put salt in</b>、<b>it’s sweet</b>。', 'hl': ['made sweet', 'I put salt in', 'it’s sweet'],
         'say': [z('第二步，抓關鍵句：他以為放的是鹽，結果吃起來是甜的。')]},
        {'t': '以為是鹽，其實是糖 → <b>He used sugar in cooking the spaghetti.</b>', 'hl': [],
         'say': [z('他把糖當成鹽了，答案是 C。說鹽太多的選項，是用聽到的字設的陷阱。')]}]},
    {'src': '108 年會考第 18 題', 'q': '🔊 … they are going to stop selling the tickets in 10 minutes. / … there may not be any left. Honestly, I think you’ve already missed the boat.　Question: What does he mean?　A: ___', 'ans': 'She lost the chance to get a ticket.', 'steps': [
        {'t': '問的是一句話的意思：<b>missed the boat</b>。', 'hl': ['missed the boat'],
         'say': [z('第一步，題目問的是 missed the boat 這句話的意思。')]},
        {'t': '前後文：<b>stop selling the tickets in 10 minutes</b>、<b>may not be any left</b>。', 'hl': ['stop selling the tickets in 10 minutes', 'may not be any left'],
         'say': [z('第二步，看前後文：再十分鐘就停止售票，可能已經沒票了。')]},
        {'t': '不是真的船 → <b>She lost the chance to get a ticket.</b>', 'hl': [],
         'say': [z('這裡沒有船，意思是錯過買票的機會，答案是 C。')]}]},
    {'src': '110 年會考第 20 題', 'q': '🔊 First, you push the lid, and it will come up a little. / … Then turn it to the right and pull it up. / … Try turning it to the left.　Question: What is the way to open the bottle?　A: ___', 'ans': 'Push, turn and pull the lid.', 'steps': [
        {'t': '選項是同樣三個動作、不同順序 → 要聽 <b>First</b>、<b>Then</b>。', 'hl': ['First', 'Then'],
         'say': [z('第一步，三個選項都是壓、轉、拉，只是順序不同，所以要聽 First 和 Then。')]},
        {'t': '<b>push the lid</b> → <b>turn it</b>（往左才對）→ <b>pull it up</b>。', 'hl': ['push the lid', 'turn it', 'pull it up'],
         'say': [z('第二步，先壓，再轉，最後拉起來。往右轉打不開，改往左轉就開了，但順序不變。')]},
        {'t': '壓、轉、拉 → <b>Push, turn and pull the lid.</b>', 'hl': [],
         'say': [z('答案是 A：壓、轉、拉。')]}]}]

data = {'finish': [z('恭喜你學完聽力！可以到「辨識句意」、「基本問答」、「言談理解」多聽幾題，或到「會考聽力演練」做一整個部分。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
json.dump(data, open(os.path.join(HERE, 'lesson.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
