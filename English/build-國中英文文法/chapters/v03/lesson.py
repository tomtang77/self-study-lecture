"""產生 V3 片語的 lesson.json（講稿、小問題、解題示範）。用法：python3 lesson.py"""
import json, os

def z(t): return ['zh', t]
def e(t): return ['en', t]
def L(*say, board=None, cue=None):
    d = {'say': list(say)}
    if board: d['board'] = board
    if cue: d['cue'] = cue
    return d
def Q(q, opts, ans, t, sayQ, why): return {'q': q, 'opts': opts, 'ans': ans, 't': t, 'sayQ': sayQ, 'why': why}
PV = lambda v, p: {'type': 'pv', 'v': v, 'p': p}
PR = lambda h: {'type': 'pr', 'h': h}
FX = lambda i: {'type': 'fx', 'id': i}
PN = lambda p: {'type': 'panel', 'p': p}

lesson = []
lesson.append({'title': '開場：片語要整組記', 'scene': PN('map'), 'lines': [
    L(z('歡迎來到單字課第三章：片語。片語是幾個字合在一起，變成一個新的意思。')),
    L(z('像 give up，give 是給，up 是向上，但 give up 合起來是「放棄」，不能一個字一個字翻。'), board=['F', '片語：幾個字合成一個意思，要整組記']),
    L(z('這一章分三類：動詞加小副詞，像 turn back；形容詞加介系詞，像 proud of；還有固定句型，像 It takes 什麼時間 to 做什麼。'))],
    'quiz': Q('give up 是什麼意思？', ['放棄', '給上去', '舉起來'], 0, 'pv',
              [z('小問題：give up 是什麼意思？')],
              [z('give up 是放棄，要整組記。')])})

lesson.append({'title': '動詞片語：turn back', 'scene': PV('turn', 'back'), 'lines': [
    L(z('先看動詞加小副詞。turn 是轉，back 是回去，turn back 就是「掉頭、折返」。'), e('Now we have to turn back and take another road.')),
    L(z('一零五年的會考題：我早就說這條路走錯了，你就是不聽，現在只好掉頭換另一條路。'), board=['F', 'turn back 掉頭；give back 歸還']),
    L(z('back 都有「回來」的感覺：give back 是還回去。She never gives back what she borrows，她借了東西從來不還。'), cue=PV('give', 'back'))],
    'quiz': Q('She never gives ___ what she borrows.（歸還）', ['back', 'up', 'out'], 0, 'pv',
              [z('小問題。'), e('She never gives, blank, what she borrows.'), z('意思是歸還。')],
              [z('歸還是 give back。')])})

lesson.append({'title': 'up：起床、放棄', 'scene': PV('get', 'up'), 'lines': [
    L(z('up 有「向上」的意思：get up 起床，wake up 醒來。'), e('Getting up early on a cold morning is not easy.')),
    L(z('up 也有「做到底、整個」的感覺：give up 是放棄，整個不做了。'), cue=PV('give', 'up'), board=['F', 'up：get up、wake up、give up']),
    L(z('一一二年的會考題：我游了好幾年泳，因為課業太重就放棄了，I gave it up。it 夾在 gave 和 up 中間。'))],
    'quiz': Q('Don’t give ___! You can do it.', ['up', 'back', 'on'], 0, 'pv',
              [z('小問題。'), e('Don’t give, blank! You can do it.')],
              [z('不要放棄，give up。')])})

lesson.append({'title': 'out：查出、出來', 'scene': PV('find', 'out'), 'lines': [
    L(z('out 是「出來、找出」。find 是找到，find out 是查出真相。'), e('It took the police lots of time to find out who entered Liu’s house.')),
    L(z('come out 是出來，太陽露臉；take out 是拿出去，take out the garbage 倒垃圾。'), cue=PV('come', 'out'), board=['F', 'out：find out、come out、take out']),
    L(z('pick out 是挑出來，pull out 是拔出來，都是把東西「弄出來」。'), cue=PV('take', 'out'))],
    'quiz': Q('I hope the sun will come ___ soon.', ['out', 'up', 'back'], 0, 'pv',
              [z('小問題。'), e('I hope the sun will come, blank, soon.')],
              [z('太陽出來，come out。')])})

lesson.append({'title': 'on、off：開著、關掉', 'scene': PV('turn', 'off'), 'lines': [
    L(z('on 和 off 像開關：turn off 是關掉，turn on 是打開。'), e('Josh turned off the screen and sat back.')),
    L(z('一一一年的會考題：Peter 怕黑，睡覺時連燈都開著，leaves the lights on。受詞 the lights 夾在中間。'), cue=PV('leave', 'on'), board=['F', 'on：開著、穿上；off：關掉、脫掉']),
    L(z('on 也有「穿上、接上」的意思：try on 是試穿。'), cue=PV('try', 'on'))],
    'quiz': Q('Peter is afraid of the dark. He leaves the lights ___ when sleeping.', ['on', 'off', 'out'], 0, 'pv',
              [z('小問題。'), e('Peter is afraid of the dark. He leaves the lights, blank, when sleeping.')],
              [z('怕黑，所以燈開著，on。')])})

lesson.append({'title': '小副詞的方向感', 'scene': PN('part'), 'lines': [
    L(z('整理一下小副詞的方向感：up 向上、做到底；out 出來、找出；back 回來；away 離開；on 開著、穿上；off 關掉。')),
    L(z('away 是離開、不見：颱風走了是 the typhoon goes away，衣服被吹走是 blown away。'), cue=PV('blow', 'away'), board=['F', 'away：go away、blow away']),
    L(z('over 是翻過來：垃圾車撞到樹翻覆了，turned over。'), cue=PV('turn', 'over'))],
    'quiz': Q('We should wait until the typhoon goes ___.', ['away', 'up', 'on'], 0, 'pv',
              [z('小問題。'), e('We should wait until the typhoon goes, blank.')],
              [z('颱風離開，go away。')])})

lesson.append({'title': '形容詞＋介系詞：of', 'scene': PR('be proud'), 'lines': [
    L(z('接著看介系詞搭配。有些形容詞後面固定接某個介系詞，像磁鐵吸在一起。'), e('We are so proud of them.')),
    L(z('一一三年的會考題：校隊拿下全國冠軍，我們以他們為榮，be proud of。'), board=['F', 'of：proud of、afraid of、tired of']),
    L(z('afraid of 害怕，tired of 厭倦，都接 of。'), cue=PR('be afraid'))],
    'quiz': Q('Peter is afraid ___ the dark.', ['of', 'in', 'with'], 0, 'prep',
              [z('小問題。'), e('Peter is afraid, blank, the dark.')],
              [z('be afraid of，害怕。')])})

lesson.append({'title': 'in、for、with', 'scene': PR('be interested'), 'lines': [
    L(z('interested 接 in，對什麼有興趣。'), e('If you’re interested in our business plan, call this number.')),
    L(z('for 的有：good for 對什麼有益，famous for 因為什麼有名，ready for 準備好。'), cue=PR('be good'), board=['F', 'in：interested in；for：good for、famous for']),
    L(z('with 的有：popular with 受誰歡迎，covered with 被蓋滿，filled with 裝滿。'), cue=PR('be popular'))],
    'quiz': Q('Playing games on the cellphone is popular ___ high school students.', ['with', 'of', 'in'], 0, 'prep',
              [z('小問題。'), e('Playing games on the cellphone is popular, blank, high school students.')],
              [z('受誰歡迎，popular with。')])})

lesson.append({'title': '動詞＋介系詞', 'scene': PR('wait'), 'lines': [
    L(z('有些動詞也要接固定的介系詞。wait for 等待，一零六年的會考題：我的孩子在學校等我。'), e('My kids are waiting for me at school.')),
    L(z('look for 尋找，listen to 聽，bow to 向誰鞠躬。'), cue=PR('look'), board=['F', 'wait for、look for、listen to']),
    L(z('listen 後面一定要先加 to，才能接要聽的東西：listen to English radio programs。'), cue=PR('listen'))],
    'quiz': Q('Mr. Firth is looking ___ someone to take care of his kids.', ['for', 'to', 'with'], 0, 'prep',
              [z('小問題。'), e('Mr. Firth is looking, blank, someone to take care of his kids.')],
              [z('尋找，look for。')])})

lesson.append({'title': '句型：too…to、so…that', 'scene': FX('too'), 'lines': [
    L(z('最後看固定句型。實心方塊是固定要寫的字，虛線方塊是自己換的部分。too 加形容詞加 to 動詞，是「太什麼而不能」。'), e('She is still too weak to go mountain climbing with you.')),
    L(z('so 加形容詞加 that 加句子，是「如此什麼，所以」。'), cue=FX('so'), board=['F', 'too ＋ 形容詞 ＋ to V；so ＋ 形容詞 ＋ that ＋ 句子']),
    L(z('not only A but also B，不但 A 而且 B。'), cue=FX('notonly'))],
    'quiz': Q('She was ___ tired to walk any farther.', ['too', 'so', 'very'], 0, 'fx',
              [z('小問題。'), e('She was, blank, tired to walk any farther.')],
              [z('後面有 to walk，太累而走不動，用 too。')])})

lesson.append({'title': '句型：It takes、used to', 'scene': FX('take'), 'lines': [
    L(z('會考很愛考 It takes 人 時間 to 動詞：某人花多少時間做某事。'), e('It took me lots of time to prepare a big meal for ten people.')),
    L(z('主詞是人的時候，用 spend 時間加 V-ing：Charles spent a day looking for a hat。'), cue=FX('spend'), board=['F', 'It takes 人 時間 to V；人 spend 時間 V-ing']),
    L(z('used to 加原形動詞，是以前常常做、現在不做了。have to 是必須。'), cue=FX('used'))],
    'quiz': Q('It took me two hours ___ my homework.', ['to finish', 'finishing', 'finish'], 0, 'fx',
              [z('小問題。'), e('It took me two hours, blank, my homework.')],
              [z('It takes 人 時間 to V，to finish。')])})

lesson.append({'title': '總整理：片語', 'scene': PN('sum'), 'lines': [
    L(z('最後整理一下。第一，片語要整組記，give up 不是給上。第二，形容詞和動詞要連介系詞一起背。')),
    L(z('第三，看到 It took me、too、used 這些字，就想到整個句型。還有幾個常考的介系詞片語：at least 至少、by myself 獨自、in the end 最後。'), cue=FX('least'),
      board=['F', '整組記 → 看搭配 → 套句型 → 代回讀']),
    L(z('最後把答案代回句子讀一遍。恭喜你學完片語！'))],
    'quiz': Q('I like to watch TV at home by ___.', ['myself', 'me', 'I'], 0, 'pp',
              [z('最後一題。'), e('I like to watch TV at home by, blank.')],
              [z('獨自是 by myself。')])})

demos = [
    {'src': '105 年會考', 'q': 'I told you this road went the wrong way, but you just wouldn’t listen. Now we have to ___ and take another road.', 'ans': 'turn back', 'steps': [
        {'t': '找線索：這條路走錯了 <b>wrong way</b>，要換 <b>another road</b>。', 'hl': ['wrong', 'another'],
         'say': [z('第一步，找線索：路走錯了，要換另一條路。')]},
        {'t': '四個都是動詞片語：go ahead 往前走、move away 搬走、pass by 經過、turn back 掉頭。', 'hl': [],
         'say': [z('第二步，整組想意思：往前走、搬走、經過、掉頭。')]},
        {'t': '走錯路要換路 → 先掉頭 <b>turn back</b>（back：回去）。', 'hl': [],
         'say': [z('走錯路要先掉頭，答案是 turn back。')]}]},
    {'src': '113 年會考', 'q': 'Our school basketball team won the national game last night. We are so ___ them.', 'ans': 'proud of', 'steps': [
        {'t': '找線索：校隊 <b>won</b> the national game → 好消息。', 'hl': ['won'],
         'say': [z('第一步，線索：校隊拿下全國冠軍，是好消息。')]},
        {'t': '選項：popular with 受歡迎、proud of 以…為榮、sorry for 為…難過、worried about 擔心。', 'hl': [],
         'say': [z('第二步，整組想意思：受歡迎、以他們為榮、難過、擔心。')]},
        {'t': '贏了冠軍 → 以他們為榮 <b>be proud of</b>。', 'hl': [],
         'say': [z('贏了冠軍，我們以他們為榮，答案是 proud of。')]}]},
    {'src': '111 年會考', 'q': 'Although it took me lots of time ___ a big meal for ten people, I was happy that everyone enjoyed it.', 'ans': 'to prepare', 'steps': [
        {'t': '看到 <b>it took me lots of time</b> → 想到句型 It takes 人 時間 to V。', 'hl': ['took', 'time'],
         'say': [z('第一步，看到 it took me lots of time，就想到 It takes 人 時間 to V。')]},
        {'t': '句型後面固定接 <b>to ＋ 原形動詞</b>。', 'hl': [],
         'say': [z('第二步，句型後面要接 to 加原形動詞。')]},
        {'t': '答案 <b>to prepare</b>：花了我很多時間準備十人份的大餐。', 'hl': [],
         'say': [z('答案是 to prepare。')]}]},
    {'src': '115 年會考', 'q': 'Little Eric chose the doll ___ big brown eyes because it was the cutest in the store.', 'ans': 'with', 'steps': [
        {'t': '空格後面是 <b>big brown eyes</b>：娃娃的外表特徵。', 'hl': ['brown', 'eyes'],
         'say': [z('第一步，空格後面是棕色的大眼睛，是娃娃的外表。')]},
        {'t': '「有著…的」用 <b>with</b>：a girl with long hair 長頭髮的女孩。', 'hl': [],
         'say': [z('第二步，有著什麼的，用 with，例如 a girl with long hair。')]},
        {'t': 'the doll <b>with</b> big brown eyes：有棕色大眼睛的娃娃。', 'hl': [],
         'say': [z('答案是 with。')]}]}]

data = {'finish': [z('恭喜你學完片語！可以到「動詞片語」「介系詞搭配」「固定句型」多練幾題，或到「會考演練」做真題和片語填空。')], 'lesson': lesson, 'demos': demos, 'extraEn': []}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lesson.json')
json.dump(data, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(lesson), sum(len(s['lines']) for s in lesson))
