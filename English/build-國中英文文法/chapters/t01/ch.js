/* ===== T1 單題：字彙與文法 ===== */
var T01 = (function () {

/* ===== 1. 先看選項：這題考什麼？ k：vocab 字義、gram 文法、coll 搭配；root 是四個選項共同的字根 ===== */
var KIND = {
  vocab: { lab: '考字義（字彙題）', short: '字彙題', c: 'teal', how: '四個選項詞性相同、意思不同 → 回到句子找線索字，選意思最合的' },
  gram: { lab: '考文法（形式、時態、詞類）', short: '文法題', c: 'purple', how: '同一個字的不同形式，或四個功能詞 → 找時間線索、看句型結構' },
  coll: { lab: '考搭配（片語、固定用法）', short: '搭配題', c: 'warning', how: '選項是片語 → 看空格前後的字，想固定搭配和意思' }
};
var KIND_KEYS = ['vocab', 'gram', 'coll'];
var KD = [
  { src: '108 年會考', q: 'Diane had a bad cold last week. She is still too ___ to go mountain climbing with you.', o: ['busy', 'short', 'weak', 'young'], a: 2, k: 'vocab', why: '四個都是形容詞、意思不同 → 字彙題；線索 bad cold（重感冒）→ weak（虛弱）' },
  { src: '108 年會考', q: 'In my school days, I ___ to English radio programs every day. That was how I learned English at that time.', o: ['listen', 'have listened', 'used to listen', 'was listening'], a: 2, k: 'gram', root: 'listen', why: '四個都是 listen 的不同形式 → 文法題；In my school days（過去的習慣）→ used to listen' },
  { src: '113 年會考', q: 'Our school basketball team won the national game last night. We are so ___ them.', o: ['popular with', 'proud of', 'sorry for', 'worried about'], a: 1, k: 'coll', why: '選項是「形容詞＋介系詞」的片語 → 搭配題；球隊贏了 → be proud of（以…為榮）' },
  { src: '108 年會考', q: 'The book under Mary’s desk is ___, but I don’t know why it is there.', o: ['us', 'me', 'my', 'mine'], a: 3, k: 'gram', why: '四個都是「我」的不同格 → 文法題；is 後面、沒有名詞 → 所有格代名詞 mine' },
  { src: '113 年會考', q: 'The new guy at the help desk answers calls like a ___. There are no ups and downs in his voice and you can’t tell if he is happy or sad.', o: ['father', 'foreigner', 'radio', 'robot'], a: 3, k: 'vocab', why: '四個都是名詞、意思不同 → 字彙題；線索在下一句：聲音沒有起伏 → robot' },
  { src: '112 年會考', q: 'People got very excited when they watched Ms. Smith ___ at the party.', o: ['danced', 'dancing', 'has danced', 'to dance'], a: 1, k: 'gram', root: 'danc', why: '四個都是 dance 的不同形式 → 文法題；感官動詞 watch ＋ 受詞 ＋ V-ing' },
  { src: '114 年會考', q: 'There are so many new ___ in the office. It’ll take me some time to remember who is who.', o: ['faces', 'ideas', 'rules', 'tools'], a: 0, k: 'vocab', why: '四個都是名詞、意思不同 → 字彙題；線索 remember who is who（記住誰是誰）→ new faces（新面孔）' },
  { src: '114 年會考', q: 'Cindy enjoys ___ her dad read stories to her before bed.', o: ['to listen to', 'listening to', 'listen to', 'listens to'], a: 1, k: 'gram', root: 'listen', why: '四個都是 listen to 的不同形式 → 文法題；enjoy 後面接 V-ing' },
  { src: '108 年會考', q: 'Ms. Liu usually gives us a lot of homework, ___ she didn’t give us any today.', o: ['but', 'if', 'or', 'so'], a: 0, k: 'gram', why: '四個都是連接詞 → 文法題；前後意思相反（平常很多、今天沒有）→ but' },
  { src: '111 年會考', q: 'We won’t see the sun even after the typhoon leaves, because the news said that heavier rain will soon ___.', o: ['catch', 'follow', 'move', 'stop'], a: 1, k: 'vocab', why: '四個都是動詞、意思不同 → 字彙題；颱風走了還是看不到太陽 → 更大的雨會「接著來」follow' },
  { src: '111 年會考', q: 'I did not do my homework, so my teacher said I ___ stay after school to finish it.', o: ['failed to', 'hoped to', 'had to', 'used to'], a: 2, k: 'coll', why: '選項都是「動詞＋to」的片語 → 搭配題；沒寫功課 → 必須留下來 had to' },
  { src: '110 年會考', q: 'In the picture, the boy is ___ the old man.', o: ['smiling at', 'dancing with', 'cheering for', 'bowing to'], a: 3, k: 'coll', why: '選項是「動詞＋介系詞」的片語 → 搭配題（看圖）：男孩向老人鞠躬 → bowing to' },
  { src: '115 年會考', q: 'Ken is going abroad with a woman he met online, though he doesn’t know ___ well.', o: ['her', 'each other', 'any', 'another'], a: 0, k: 'gram', why: '四個都是代名詞 → 文法題；指前面的 a woman → her' }
];
function kdFull(d) { return d.q.replace('___', d.o[d.a]); }
function drawKind(ctx, w, h, d, startAt, now) {
  var k = textK(w, h), t = now - startAt, K = KIND[d.k], col = C[K.c], show = t > 1300, a = clamp((t - 1300) / 600, 0, 1);
  fitFont(ctx, '只看選項：這題考什麼？', 22 * k + 4, w * 0.9, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('只看選項：這題考什麼？', w / 2, h * 0.08);
  var cols = w < 560 ? 2 : 4, gap = w * 0.025, cw = (w * 0.92 - gap * (cols - 1)) / cols, ch = Math.min(64 * k + 18, h * 0.14), f = 22 * k + 4;
  ctx.font = font(f, true, true);
  d.o.forEach(function (o) { var mw = ctx.measureText(o).width; if (mw > cw * 0.86) f = Math.min(f, f * cw * 0.86 / mw); });
  var rows = Math.ceil(4 / cols), y0 = h * 0.34 - (rows * ch + (rows - 1) * gap) / 2;
  d.o.forEach(function (o, i) {
    var r = Math.floor(i / cols), c = i % cols, x = w * 0.04 + c * (cw + gap), y = y0 + r * (ch + gap);
    drawOptCard(ctx, '(' + 'ABCD'[i] + ') ' + o, x, y, cw, ch, f, show ? col : C.border, show ? d.root : null, false);
  });
  if (!show) return;
  ctx.save(); ctx.globalAlpha = a;
  pill(ctx, '→ ' + K.lab, w / 2, h * 0.58, col, 20 * k + 4, 8, w - 8);
  fitFont(ctx, K.how, 16 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(K.how, w / 2, h * 0.68);
  ctx.restore();
  if (t > 2300) {
    ctx.save(); ctx.globalAlpha = clamp((t - 2300) / 600, 0, 1);
    drawWrapped(ctx, d.q.replace('___', '_____'), w / 2, h * 0.79, w * 0.92, 18 * k + 4, 2, C.text, false);
    ctx.restore();
  }
}

/* ===== 2. 找線索：[線索|k]、[___|b] 空格 ===== */
var CL = [
  { src: '108 年會考', s: 'Diane had a [bad cold|k] last week. She is still too [___|b] to go mountain climbing with you.', ans: 'weak', c: ['bad cold', 'last week', 'with you', 'still'], t: 'vocab', zh: '重感冒 → 身體還很虛弱' },
  { src: '113 年會考', s: 'The new guy at the help desk answers calls like a [___|b]. There are [no ups and downs in his voice|k] and you can’t tell if he is happy or sad.', ans: 'robot', c: ['no ups and downs in his voice', 'the help desk', 'answers calls', 'the new guy'], t: 'vocab', zh: '聲音沒有起伏、聽不出情緒 → 像機器人' },
  { src: '111 年會考', s: 'Peter is [afraid of the dark|k]. He even leaves the [___|b] on when sleeping.', ans: 'lights', c: ['afraid of the dark', 'when sleeping', 'He even leaves', 'Peter'], t: 'vocab', zh: '怕黑 → 睡覺也開著燈' },
  { src: '109 年會考', s: 'The beach near our town is a very [___|b] place. Every summer [at least one kid dies there|k] in the water.', ans: 'dangerous', c: ['at least one kid dies there', 'near our town', 'Every summer', 'in the water'], t: 'vocab', zh: '每年夏天都有小孩溺死 → 很危險' },
  { src: '112 年會考', s: 'Mrs. Johnson [can’t hear very well|k]. If you need to talk to her, you must [___|b].', ans: 'shout', c: ['can’t hear very well', 'talk to her', 'If you need', 'Mrs. Johnson'], t: 'vocab', zh: '聽力不好 → 要大聲喊' },
  { src: '114 年會考', s: 'When I was a teenager, I was very [___|b]. [But now|k], it’s [easier for me to talk to people|k2].', ans: 'shy', c: ['But now … easier to talk to people', 'When I was a teenager', 'I was very', 'for me'], t: 'conj', zh: '「但現在」比較容易跟人說話 → 以前很害羞' },
  { src: '113 年會考', s: 'Jasmine planned to spend her summer [in the country|k], [but|k2] right after she got there, she started to [___|b] the [noise in the city|k3].', ans: 'miss', c: ['in the country … but … noise in the city', 'planned to spend', 'her summer', 'right after'], t: 'conj', zh: '去了鄉下，「但是」反而開始想念城市的吵鬧' },
  { src: '110 年會考', s: 'Paul misses his parents a lot. He [___|b] them [since|k] he came to work in Taiwan a year ago.', ans: 'hasn’t seen', c: ['since', 'a lot', 'misses', 'to work'], t: 'tense', zh: 'since ＋ 過去的時間點 → 現在完成式' },
  { src: '115 年會考', s: 'Tom: Sam, could you help me in the kitchen [now|k]? Sam: No, I [___|b] TV.', ans: 'am watching', c: ['now', 'in the kitchen', 'could you', 'help me'], t: 'tense', zh: 'now（此刻）→ 現在進行式' },
  { src: '114 年會考', s: 'Mr. and Mrs. Wu have [three daughters|k]. [Two|k2] are in high school, and [___|b] is in elementary school.', ans: 'the other', c: ['three daughters … Two', 'high school', 'elementary school', 'Mr. and Mrs. Wu'], t: 'form', zh: '三個裡面說了兩個，剩下的最後一個 → the other' },
  { src: '111 年會考', s: 'Bob is [___|b] [of the boys in the family|k]. He never does any housework.', ans: 'the laziest', c: ['of the boys in the family', 'never', 'any housework', 'Bob is'], t: 'form', zh: 'of ＋ 一群（三者以上）→ 最高級' },
  { src: '115 年會考', s: 'You can’t push that door open with [only one hand|k]. It’s too heavy. You have to use [___|b]!', ans: 'both', c: ['only one hand', 'too heavy', 'that door', 'push'], t: 'form', zh: '一隻手不夠 → 兩隻都要用 both' },
  { src: '113 年會考', s: 'I can’t tell you what I think of the movie because I [___|b] it. [I’ll probably watch it this Saturday|k].', ans: 'haven’t seen', c: ['I’ll probably watch it this Saturday', 'what I think', 'the movie', 'I can’t tell you'], t: 'tense', zh: '星期六才要看 → 到現在還沒看過' }
];
function clToks(d, step) {
  var sty = { b: { c: C.secondary, f: false } };
  if (step >= 1) ['k', 'k2', 'k3'].forEach(function (q) { sty[q] = { c: C.warning, f: true, lb: q === 'k' ? '線索' : '' }; });
  var s = d.s;
  if (step >= 2) { s = s.replace('[___|b]', '[' + d.ans + '|b]'); sty.b = { c: C.success, f: true, lb: '答案' }; }
  return markToks(s, sty);
}
function clPlain(d, filled) { return markPlain(d.s).replace('___', filled ? d.ans : '___'); }
var CL_ST = ['① 圈出線索字', '② 線索 → 答案'];
function drawClue(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 800, 0, 1);
  var ttl = step === 0 ? '空格要填什麼？線索在哪裡？' : CL_ST[step - 1];
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var K = [clToks(d, 0), clToks(d, 1), clToks(d, 2)];
  var f = cardFitBox(ctx, K, 24 * k + 6, w * 0.92, h * 0.5, 3.2, w < 560 ? 6 : 4), lh = f * 3.2, cy = h * 0.4;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  if (step === 2) { var P = cardLayout(ctx, K[2], w / 2, cy, f, w * 0.92, lh); if (P.k && P.b) linkArrow(ctx, P.k, P.b, f, clamp((a - 0.3) / 0.6, 0, 1), hexA(C.warning, 0.9)); }
  if (step === 2 && a > 0.6) {
    ctx.save(); ctx.globalAlpha = clamp((a - 0.6) / 0.4, 0, 1);
    pill(ctx, d.zh, w / 2, h * 0.88, C.success, 17 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 3. 刪去法：r 是每個錯誤選項被刪的理由 ===== */
var WHY = { mean: '意思和線索不合', form: '文法形式不對', time: '時間不合', coll: '搭配用法不對' };
var WHY_KEYS = ['mean', 'form', 'time', 'coll'];
var EL = [
  { src: '108 年會考', q: 'Last night a garbage truck hit a tree and turned over. Now the street is ___ with lots of garbage.', o: ['dark', 'dirty', 'heavy', 'poor'], a: 1,
    r: ['mean', null, 'mean', 'mean'], n: ['街上滿是垃圾，和「暗」無關', '', '街道不會「重」', '街道不會「窮」'] },
  { src: '111 年會考', q: 'Although it took me lots of time ___ a big meal for ten people, I was happy that everyone enjoyed it.', o: ['prepare', 'to prepare', 'preparing', 'prepared'], a: 1,
    r: ['form', null, 'form', 'form'], n: ['It takes ＋ 時間 ＋ to V，不能用原形', '', 'It takes ＋ 時間 ＋ to V，不用 V-ing', 'It takes ＋ 時間 ＋ to V，不用過去式'] },
  { src: '108 年會考', q: '___ that last piece of pie? If not, can I have it? I didn’t eat much this morning.', o: ['Had you eaten', 'Were you eating', 'Do you eat', 'Are you going to eat'], a: 3,
    r: ['time', 'time', 'time', null], n: ['問的是「等一下要不要吃」，不是過去', '不是在問過去正在吃', '不是在問平常的習慣', ''] },
  { src: '113 年會考', q: 'Our school basketball team won the national game last night. We are so ___ them.', o: ['popular with', 'proud of', 'sorry for', 'worried about'], a: 1,
    r: ['coll', null, 'mean', 'mean'], n: ['popular with 是「受…歡迎」，主詞要是球隊', '', '球隊贏了，不會替他們難過', '球隊贏了，不用替他們擔心'] },
  { src: '114 年會考', q: 'It was very windy this morning. Some of the shirts on the balcony were blown away ___ in the pond.', o: ['fell', 'and fell', 'fallen', 'and fallen'], a: 1,
    r: ['form', null, 'form', 'form'], n: ['兩個動作要用 and 連接', '', 'fallen 是過去分詞，不能單獨當動詞', 'fall 不能用被動；and 後面接過去式 fell'] },
  { src: '109 年會考', q: 'For Mike, the price is ___ important thing when he shops for jeans. He cares even more about the shape and the size of the pockets.', o: ['the more', 'the most', 'the less', 'the least'], a: 3,
    r: ['form', 'mean', 'form', null], n: ['the + 比較級用在兩者之間，這裡是很多項東西', '他更在乎口袋，價格不是最重要的', 'the + 比較級用在兩者之間', ''] },
  { src: '110 年會考', q: 'If you’re interested in our business plan, ___ this number and ask for Ms. Lee.', o: ['calling', 'call', 'and call', 'to call'], a: 1,
    r: ['form', null, 'form', 'form'], n: ['If 子句後面接祈使句，用原形動詞', '', '主要子句前面不能加 and', '祈使句用原形，不用 to V'] },
  { src: '112 年會考', q: 'The ___ of this shop was so bad; I never got any answer after I emailed them my questions.', o: ['item', 'business', 'price', 'service'], a: 3,
    r: ['mean', 'mean', 'mean', null], n: ['寄信沒人回，和商品無關', '寄信沒人回，和生意好壞無關', '寄信沒人回，和價格無關', ''] }
];
function elFull(d) { return d.q.replace('___', d.o[d.a]); }

/* ===== 4. 看圖題（圖改用示意圖） ===== */
var PIC = [
  { src: '113 年會考', q: 'Look at the picture. There is ___ under the door.', o: ['an envelope', 'a plant', 'a sign', 'an umbrella'], a: 0, em: [['🚪', 0.5, 0.42, 0.42], ['✉️', 0.5, 0.74, 0.13]] },
  { src: '114 年會考', q: 'Look at the picture. A ___ is flying over the houses.', o: ['bird', 'butterfly', 'kite', 'plane'], a: 3, em: [['✈️', 0.62, 0.22, 0.17], ['🏠', 0.3, 0.62, 0.2], ['🏠', 0.5, 0.62, 0.2], ['🏠', 0.7, 0.62, 0.2]] },
  { src: '111 年會考', q: 'Look at the picture. The woman is putting ___ on the cake.', o: ['candles', 'forks', 'plates', 'strawberries'], a: 0, em: [['👩', 0.34, 0.45, 0.3], ['🎂', 0.62, 0.55, 0.24], ['🕯️', 0.62, 0.3, 0.1]] },
  { src: '112 年會考', q: 'Look at the picture. The man is holding a ___ of grapes in his hands.', o: ['bag', 'basket', 'bowl', 'box'], a: 1, em: [['👨', 0.36, 0.42, 0.3], ['🧺', 0.6, 0.6, 0.2], ['🍇', 0.6, 0.5, 0.12]] },
  { src: '108 年會考', q: 'Look at the picture. The mother duck is ___ the baby ducks across the street.', o: ['carrying', 'leading', 'pushing', 'watching'], a: 1, em: [['🦆', 0.3, 0.5, 0.2], ['🐤', 0.48, 0.56, 0.11], ['🐤', 0.6, 0.56, 0.11], ['🐤', 0.72, 0.56, 0.11]] }
];
function picFull(d) { return d.q.replace('___', d.o[d.a]); }
function drawPic(ctx, w, h, d, startAt, now) {
  var k = textK(w, h), t = now - startAt, show = t > 1800, a = clamp((t - 1800) / 600, 0, 1), s = Math.min(w, h * 1.4);
  var bx = w * 0.04, bw = w < 560 ? w * 0.92 : w * 0.5, bh = h * 0.6, by = h * 0.04;
  rr(ctx, bx, by, bw, bh, 14); ctx.fillStyle = '#fbf7ef'; ctx.fill(); ctx.strokeStyle = C.border; ctx.lineWidth = 2; ctx.stroke();
  d.em.forEach(function (e) { drawEmoji(ctx, e[0], bx + bw * e[1], by + bh * e[2], s * e[3] * 0.62, 1); });
  ctx.font = font(13 * k + 3, false); ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillText('示意圖', bx + 10, by + 8);
  var ox = w < 560 ? bx : bx + bw + w * 0.03, ow = w < 560 ? bw : w - ox - w * 0.04, oy = w < 560 ? by + bh + h * 0.04 : by + h * 0.04;
  var rh = w < 560 ? h * 0.06 : bh / 4.6, f = 19 * k + 4;
  d.o.forEach(function (o, i) {
    var ok = show && i === d.a, y = w < 560 ? oy : oy + i * rh * 1.15, x = w < 560 ? ox + i * (ow / 4) : ox, cw = w < 560 ? ow / 4 - 6 : ow;
    ctx.save(); if (show && !ok) ctx.globalAlpha = 1 - 0.5 * a;
    drawOptCard(ctx, '(' + 'ABCD'[i] + ') ' + o, x, y, cw, rh, Math.min(f, cw / (o.length * 0.62 + 3)), ok ? C.success : C.border, null, ok);
    ctx.restore();
  });
  drawWrapped(ctx, d.q.replace('___', show ? d.o[d.a] : '_____'), w / 2, h * 0.8, w * 0.92, 19 * k + 4, 2, show ? C.success : C.text, true);
}

/* ===== 5. 題庫 ===== */
var TOPICS = {
  pic: { name: '看圖題' }, vocab: { name: '字彙：看線索選字義' }, coll: { name: '字彙：片語與搭配' },
  tense: { name: '文法：時態' }, form: { name: '文法：詞類與句型' }, conj: { name: '連接詞與轉折' }
};
var TOPIC_KEYS = ['pic', 'vocab', 'coll', 'tense', 'form', 'conj'];
var MC = [
  { src: '113 年會考（圖改為示意）', q: '（看圖：🚪 門下有 ✉️）Look at the picture. There is ___ under the door.', o: ['an envelope', 'a plant', 'a sign', 'an umbrella'], a: 0, t: 'pic', why: '看圖題先看圖上最顯眼的東西：門下的是信封 envelope。' },
  { src: '111 年會考（圖改為示意）', q: '（看圖：👩 在 🎂 上放 🕯️）Look at the picture. The woman is putting ___ on the cake.', o: ['candles', 'forks', 'plates', 'strawberries'], a: 0, t: 'pic', why: '蛋糕上插的是蠟燭 candles。' },
  { src: '112 年會考（圖改為示意）', q: '（看圖：👨 手上拿著 🧺 裝 🍇）Look at the picture. The man is holding a ___ of grapes in his hands.', o: ['bag', 'basket', 'bowl', 'box'], a: 1, t: 'pic', why: '有提把的籃子 → a basket of grapes。' },
  { src: '108 年會考（圖改為示意）', q: '（看圖：🦆 走在前面，🐤🐤🐤 跟在後面過馬路）Look at the picture. The mother duck is ___ the baby ducks across the street.', o: ['carrying', 'leading', 'pushing', 'watching'], a: 1, t: 'pic', why: '鴨媽媽走在前面帶路 → leading（帶領）。' },
  { src: '108 年會考', q: 'Diane had a bad cold last week. She is still too ___ to go mountain climbing with you.', o: ['busy', 'short', 'weak', 'young'], a: 2, t: 'vocab', why: '線索 bad cold：重感冒剛好，身體還很虛弱 weak。' },
  { src: '109 年會考', q: 'The beach near our town is a very ___ place. Every summer at least one kid dies there in the water.', o: ['dangerous', 'exciting', 'lonely', 'popular'], a: 0, t: 'vocab', why: '線索在下一句：每年夏天都有小孩溺死 → dangerous。' },
  { src: '111 年會考', q: 'Peter is afraid of the dark. He even leaves the ___ on when sleeping.', o: ['computer', 'fans', 'lights', 'music'], a: 2, t: 'vocab', why: '線索 afraid of the dark：怕黑 → 開著燈 lights。' },
  { src: '112 年會考', q: 'Mrs. Johnson can’t hear very well. If you need to talk to her, you must ___.', o: ['explain', 'hurry', 'listen', 'shout'], a: 3, t: 'vocab', why: '線索 can’t hear very well：聽力不好 → 要大聲喊 shout。' },
  { src: '113 年會考', q: 'The new guy at the help desk answers calls like a ___. There are no ups and downs in his voice and you can’t tell if he is happy or sad.', o: ['father', 'foreigner', 'radio', 'robot'], a: 3, t: 'vocab', why: '線索在下一句：聲音沒有起伏、聽不出情緒 → 像機器人 robot。' },
  { src: '113 年會考', q: 'My ___ hurts so much that I cannot even turn my head.', o: ['arm', 'knee', 'neck', 'stomach'], a: 2, t: 'vocab', why: '線索 turn my head：轉頭會痛的是脖子 neck。' },
  { src: '113 年會考', q: 'It’s not a good idea to go mountain climbing in this bad ___. We should wait until the typhoon goes away.', o: ['chance', 'dream', 'habit', 'weather'], a: 3, t: 'vocab', why: '線索 typhoon：颱風 → 天氣不好 bad weather。' },
  { src: '108 年會考', q: 'Tom’s voice ___ when he talks about his neighbors. He speaks faster, his face becomes redder and you can almost see fire in his eyes.', o: ['appears', 'drops', 'grows', 'rises'], a: 3, t: 'vocab', why: '線索在下一句：講話變快、臉變紅、眼睛冒火 → 生氣，聲音提高 rises。' },
  { src: '110 年會考', q: 'Steven wants to be a ___, because he loves to watch people enjoy the food he prepares.', o: ['cook', 'doctor', 'driver', 'farmer'], a: 0, t: 'vocab', why: '線索 the food he prepares：喜歡看別人吃他做的菜 → 廚師 cook。' },
  { src: '115 年會考', q: 'Look! There is not a cloud in the sky. I think the chances of getting some rain today are really ___.', o: ['far', 'good', 'possible', 'small'], a: 3, t: 'vocab', why: '線索 not a cloud：天空沒有雲 → 下雨的機會很小 small。' },
  { src: '114 年會考', q: 'When I was a teenager, I was very ___. But now, it’s easier for me to talk to people.', o: ['happy', 'lazy', 'popular', 'shy'], a: 3, t: 'conj', why: '轉折線索 But now：現在比較敢跟人說話 → 以前很害羞 shy。' },
  { src: '113 年會考', q: 'Jasmine planned to spend her summer in the country, but right after she got there, she started to ___ the noise in the city.', o: ['enjoy', 'mind', 'miss', 'notice'], a: 2, t: 'conj', why: '轉折線索 but：去了鄉下，反而開始想念城市的吵鬧 miss。' },
  { src: '113 年會考', q: 'Our school basketball team won the national game last night. We are so ___ them.', o: ['popular with', 'proud of', 'sorry for', 'worried about'], a: 1, t: 'coll', why: '球隊贏了全國賽 → 以他們為榮 be proud of。' },
  { src: '109 年會考', q: 'It’s great that we can buy train tickets over the phone without going out. It ___ us a lot of time.', o: ['lends', 'prepares', 'saves', 'takes'], a: 2, t: 'coll', why: '不用出門就能買票 → 節省時間：save ＋ 人 ＋ 時間。' },
  { src: '115 年會考', q: 'Tara enjoys being with all kinds of animals; she even ___ a snake as a pet.', o: ['drops', 'gives', 'keeps', 'makes'], a: 2, t: 'coll', why: 'keep ＋ 動物 ＋ as a pet：養寵物。' },
  { src: '111 年會考', q: 'I did not do my homework, so my teacher said I ___ stay after school to finish it.', o: ['failed to', 'had to', 'hoped to', 'used to'], a: 1, t: 'coll', why: '沒寫功課 → 必須留下來 had to。' },
  { src: '110 年會考', q: 'Listen! The baby ___ in the bedroom. Why don’t you go in and take a look?', o: ['cried', 'cries', 'is crying', 'will cry'], a: 2, t: 'tense', why: '時間線索 Listen!：叫你聽 → 此刻正在哭，現在進行式 is crying。' },
  { src: '110 年會考', q: 'Paul misses his parents a lot. He ___ them since he came to work in Taiwan a year ago.', o: ['didn’t see', 'doesn’t see', 'hasn’t seen', 'won’t see'], a: 2, t: 'tense', why: '時間線索 since ＋ 過去的時間點 → 現在完成式 hasn’t seen。' },
  { src: '113 年會考', q: 'I can’t tell you what I think of the movie because I ___ it. I’ll probably watch it this Saturday.', o: ['am not seeing', 'don’t see', 'haven’t seen', 'won’t see'], a: 2, t: 'tense', why: '星期六才要看 → 到現在還沒看過，現在完成式 haven’t seen。' },
  { src: '115 年會考', q: 'Tom: Sam, could you help me in the kitchen now? Sam: No, I ___ TV. It’s the most important game of the season.', o: ['watch', 'watched', 'have watched', 'am watching'], a: 3, t: 'tense', why: '時間線索 now：此刻正在看 → 現在進行式 am watching。' },
  { src: '113 年會考', q: 'John will stay with his sister until he ___ an apartment.', o: ['will find', 'would find', 'finds', 'found'], a: 2, t: 'tense', why: 'until 引導的時間子句用現在式代替未來式 → finds。' },
  { src: '109 年會考', q: 'For the past twenty years, my father ___ in a school library. But he’ll leave the job next month.', o: ['worked', 'has worked', 'is working', 'works'], a: 1, t: 'tense', why: 'For the past twenty years 從過去到現在，而且還在做 → 現在完成式 has worked。' },
  { src: '111 年會考', q: 'Bob is ___ of the boys in the family. He never does any housework. His brothers at least take out the garbage sometimes.', o: ['lazier', 'the lazy', 'the lazier', 'the laziest'], a: 3, t: 'form', why: 'of the boys（一群裡面）→ 最高級 the laziest。' },
  { src: '114 年會考', q: 'Mr. and Mrs. Wu have three daughters. Two are in high school, and ___ is in elementary school.', o: ['each', 'the other', 'the one', 'the next'], a: 1, t: 'form', why: '三個裡面說了兩個，剩下的最後一個 → the other。' },
  { src: '115 年會考', q: 'You can’t push that door open with only one hand. It’s too heavy. You have to use ___!', o: ['all', 'another', 'both', 'one'], a: 2, t: 'form', why: '一隻手推不開 → 兩隻手都要用 both。' },
  { src: '114 年會考', q: 'I guess the rainwater has come in from the kitchen. See? ___ of the windows are closed except the one in the kitchen.', o: ['All', 'Both', 'Most', 'Some'], a: 0, t: 'form', why: '線索 except the one in the kitchen：除了廚房那扇，其他「全部」都關著 → All。' },
  { src: '111 年會考', q: 'Although it took me lots of time ___ a big meal for ten people, I was happy that everyone enjoyed it.', o: ['prepare', 'to prepare', 'preparing', 'prepared'], a: 1, t: 'form', why: 'It takes ＋ 人 ＋ 時間 ＋ to V → to prepare。' },
  { src: '108 年會考', q: 'Ms. Liu usually gives us a lot of homework, ___ she didn’t give us any today.', o: ['but', 'if', 'or', 'so'], a: 0, t: 'conj', why: '平常很多、今天沒有，前後相反 → but。' },
  { src: '111 年會考', q: 'The movie starts at two o’clock, ___ let’s meet at the theater at one forty-five.', o: ['so', 'or', 'if', 'because'], a: 0, t: 'conj', why: '兩點開演，「所以」一點四十五見 → 因果用 so。' },
  { src: '114 年會考', q: '___ machines have been used to pick fruits for a long time, they were not used on strawberry farms until several years ago.', o: ['Although', 'Because', 'Before', 'If'], a: 0, t: 'conj', why: '用了很久，卻到幾年前才用在草莓園，前後相反 → Although。' }
];

/* ===== 6. 講師場景 ===== */
var PANELS = {
  map: { title: '會考單題：先分三類', cols: [
    { h: '字彙題', c: 'teal', rows: [['📖', '四個選項意思不同', ''], ['🔎', '回句子找線索字', '']] },
    { h: '文法題', c: 'purple', rows: [['🧩', '同一個字的不同形式', ''], ['⏰', '找時間線索、看句型', '']] },
    { h: '看圖題', c: 'warning', rows: [['🖼️', '第 1 題常常是看圖', ''], ['👀', '先看圖再看選項', '']] }] },
  coll: { title: '常考搭配：整組一起記', cols: [
    { h: '形容詞 ＋ 介系詞', c: 'warning', rows: [['🏆', 'be proud of', 'ok', '以…為榮'], ['😟', 'be worried about', 'ok', '擔心'], ['⭐', 'be popular with', 'ok', '受…歡迎']] },
    { h: '動詞的固定用法', c: 'teal', rows: [['🐍', 'keep ＋ 動物 ＋ as a pet', 'ok', '養寵物'], ['👶', 'take care of', 'ok', '照顧'], ['🏀', 'be good at', 'ok', '擅長']] }] },
  form: { title: '文法題：看選項差在哪裡', cols: [
    { h: '動詞形式不同', c: 'purple', rows: [['⏰', '找時間線索：since、now、Listen!', ''], ['🧩', '看前面的字：enjoy ＋ V-ing', '']] },
    { h: '功能詞不同', c: 'secondary', rows: [['🔗', '連接詞：看前後句的關係', ''], ['👥', '代名詞：數一數有幾個', '']] }] },
  flow: { title: '單題解題四步驟', cols: [
    { h: '① 看選項', c: 'purple', rows: [['👀', '判斷考什麼', '']] },
    { h: '② 找線索', c: 'warning', rows: [['🔎', '前後句、轉折詞', '']] },
    { h: '③ 刪去法', c: 'primary', rows: [['✂️', '刪掉不合的', '']] },
    { h: '④ 代回去讀', c: 'success', rows: [['✅', '整句唸一遍', '']] }] },
  sum: { title: '總整理：單題', cols: [
    { h: '字彙題', c: 'teal', rows: [['🔎', '線索常在下一句', ''], ['↔️', 'but 前後相反', '']] },
    { h: '文法題', c: 'purple', rows: [['⏰', '時態看時間線索', ''], ['🧩', '詞類看前後的字', '']] },
    { h: '解題習慣', c: 'success', rows: [['✂️', '刪去法', ''], ['✅', '代回去讀一遍', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  var st;
  if (s.type === 'kind') drawKind(ctx, w, h, KD[s.i], startAt + 300, now);
  else if (s.type === 'clue') { st = clamp(Math.floor((now - startAt - 800) / 1900) + 1, 0, 2); drawClue(ctx, w, h, CL[s.i], st, startAt + 800 + (st - 1) * 1900, now); }
  else if (s.type === 'elim') { var n = elOrder(EL[s.i]).length + 1; st = clamp(Math.floor((now - startAt - 1000) / 1500) + 1, 0, n); drawElim(ctx, w, h, EL[s.i], st, startAt + 1000 + (st - 1) * 1500, now, WHY); }
  else if (s.type === 'pic') drawPic(ctx, w, h, PIC[s.i], startAt, now);
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 7. 分頁：先看選項 ===== */
var kd = { i: 0, changeAt: 0 };
function kdRender() {
  buildChips('kdSel', KD.map(function (d, i) { return { k: i, label: d.o.join(' / ') }; }), kd.i, function (q) { kd.i = q; kd.changeAt = performance.now(); kdRender(); });
  var d = KD[kd.i], s = kdFull(d);
  $('kdOut').innerHTML = srcTag(d.src) + sayBtn(enKey(s)) + '<span class="en">' + esc(s) + '</span><br><span style="color:' + C[KIND[d.k].c] + '">' + esc(d.why) + '</span>';
}
var kq = makeQuiz({
  p: 'kdq', items: KD, n: 8, type: 'kind', pool: 'kind', name: '這題考什麼', title: '👀 挑戰：只看選項，判斷這題考什麼（每輪 8 題）',
  opts: function () { return KIND_KEYS.map(function (q) { return KIND[q].lab; }); }, ans: function (d) { return KIND_KEYS.indexOf(d.k); },
  qHtml: function (d) { return '<span class="en">' + d.o.map(function (o, i) { return '(' + 'ABCD'[i] + ') ' + esc(o); }).join('　') + '</span>'; },
  qText: function (d) { return d.o.join(' / ') + '（考什麼？）'; },
  t: function (d) { return d.k === 'vocab' ? 'vocab' : d.k === 'coll' ? 'coll' : 'form'; }, cat: function (d) { return 'kd:' + d.k; }, why: function (d) { return d.why; }, full: kdFull
});

/* ===== 8. 分頁：找線索 ===== */
var cl = { i: 0, step: 0, stepAt: 0, auto: true };
function clRender() {
  var el = $('clSel');
  if (!el.options.length) el.innerHTML = CL.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + clPlain(d, false)) + '</option>'; }).join('');
  el.value = String(cl.i);
  var d = CL[cl.i], s = clPlain(d, true);
  $('clNote').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br><span style="color:' + C.warning + '">' + esc(d.zh) + '</span>';
  $('clStepBtn').disabled = cl.step >= 2;
}
function clPick(v) { cl.i = +v; cl.step = 0; cl.stepAt = performance.now(); cl.auto = true; clRender(); }
function clStep() { if (cl.step < 2) { cl.step++; cl.stepAt = performance.now(); cl.auto = false; clRender(); } }
function clReplay() { cl.step = 0; cl.stepAt = performance.now(); cl.auto = true; clRender(); }
function clTick(now) { if (cl.auto && cl.step < 2 && now - cl.stepAt > (cl.step === 0 ? 1400 : 1900)) { cl.step++; cl.stepAt = now; clRender(); } }
var lq = makeQuiz({
  p: 'clq', items: CL, n: 8, type: 'clue', pool: 'clue', name: '找線索', title: '🔎 挑戰：哪一個是這題的關鍵線索？（每輪 8 題）',
  opts: function (d) { return shuffle(d.c.slice()); }, ans: function (d, o) { return o.indexOf(d.c[0]); },
  qHtml: function (d) { return blankHtml(clPlain(d, false)) + '<div class="hint" style="margin-top:6px">答案是 <b class="en">' + esc(d.ans) + '</b>。哪一個字句是線索？</div>'; },
  qText: function (d) { return clPlain(d, false) + '（線索？）'; },
  t: function (d) { return d.t; }, why: function (d) { return d.zh; }, full: function (d) { return clPlain(d, true); }
});

/* ===== 9. 分頁：刪去法 ===== */
var el = { i: 0, step: 0, stepAt: 0, auto: true };
function elRender() {
  var s = $('elSel');
  if (!s.options.length) s.innerHTML = EL.map(function (d, i) { return '<option value="' + i + '">' + esc(d.src + '：' + d.q) + '</option>'; }).join('');
  s.value = String(el.i);
  var d = EL[el.i], f = elFull(d), n = elOrder(d).length + 1;
  $('elNote').innerHTML = sayBtn(enKey(f)) + '<b class="en">' + esc(f) + '</b>';
  $('elStepBtn').disabled = el.step >= n;
}
function elPick(v) { el.i = +v; el.step = 0; el.stepAt = performance.now(); el.auto = true; elRender(); }
function elStep() { if (el.step < elOrder(EL[el.i]).length + 1) { el.step++; el.stepAt = performance.now(); el.auto = false; elRender(); } }
function elReplay() { el.step = 0; el.stepAt = performance.now(); el.auto = true; elRender(); }
function elTick(now) { var n = elOrder(EL[el.i]).length + 1; if (el.auto && el.step < n && now - el.stepAt > (el.step === 0 ? 1600 : 1500)) { el.step++; el.stepAt = now; elRender(); } }
var EQ = [];
EL.forEach(function (d, i) { elOrder(d).forEach(function (j) { EQ.push({ e: i, j: j }); }); });
var eq = makeQuiz({
  p: 'elq', items: EQ, n: 8, type: 'elim', pool: 'elim', name: '刪去法', title: '✂️ 挑戰：這個選項為什麼可以刪掉？（每輪 8 題）',
  opts: function () { return WHY_KEYS.map(function (q) { return WHY[q]; }); }, ans: function (x) { return WHY_KEYS.indexOf(EL[x.e].r[x.j]); },
  qHtml: function (x) { var d = EL[x.e]; return blankHtml(d.q) + '<div class="hint" style="margin-top:6px">為什麼可以刪掉 <b class="en" style="color:' + C.primary + '">(' + 'ABCD'[x.j] + ') ' + esc(d.o[x.j]) + '</b>？</div>'; },
  qText: function (x) { var d = EL[x.e]; return d.q + '（刪 ' + d.o[x.j] + '？）'; },
  t: function (x) { var r = EL[x.e].r[x.j]; return r === 'time' ? 'tense' : r === 'coll' ? 'coll' : r === 'form' ? 'form' : 'vocab'; },
  cat: function (x) { return 'el:' + EL[x.e].r[x.j]; }, why: function (x) { return EL[x.e].n[x.j]; }, full: function (x) { return elFull(EL[x.e]); }
});

/* ===== 10. 章節介面 ===== */
function allEn() {
  var out = [];
  KD.forEach(function (d) { out.push(kdFull(d)); });
  CL.forEach(function (d) { out.push(clPlain(d, true)); });
  EL.forEach(function (d) { out.push(elFull(d)); });
  PIC.forEach(function (d) { out.push(picFull(d)); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.t01 = {
  tabs: [{ id: 'kind', label: '👀 先看選項' }, { id: 'clue', label: '🔎 找線索' }, { id: 'elim', label: '✂️ 刪去法' }],
  mindmap: {
    title: '會考單題',
    root: { t: '單題：看選項 → 找線索 → 刪去法', kids: [
      { t: '👀 先看選項，分三類', kids: [{ t: '字彙題：四個意思不同的字 → 找線索' }, { t: '文法題：同一個字的不同形式 → 看結構' }, { t: '搭配題：整組一起記' }, { t: '看圖題：先看圖的細節' }] },
      { t: '🔎 找線索', kids: [{ t: '線索常在下一句', en: 'Diane had a bad cold last week. She is still too weak to go mountain climbing.' }, { t: 'but 前後相反', en: 'I was very shy. But now, it’s easier for me to talk to people.' }, { t: 'so、because：因果' }, { t: 'since → 現在完成式；now → 進行式' }, { t: '先數有幾個：the other、another' }] },
      { t: '✂️ 刪去法', kids: [{ t: '意思不合' }, { t: '形式不對' }, { t: '時間不合' }, { t: '搭配不對' }, { t: '最後代回去讀一遍' }] },
      { t: '⏱️ 時間分配', kids: [{ t: '每題一分鐘內' }, { t: '時間留給後面的題組' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: '只看空格前一個字' }, { t: '選自己認識的字' }, { t: '忘了數數量：one … the other' }] }
    ] }
  },
  topicTitle: '各題型正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: [], clozes: [] },
  stat2: {
    title: '👀 判斷題型：三類正確率',
    groups: KIND_KEYS.map(function (q) { return { label: KIND[q].short, cats: ['kd:' + q], color: function () { return C[KIND[q].c]; } }; })
  },
  recTypes: { kind: { label: '👀 判斷題型', c: '--purple' }, clue: { label: '🔎 找線索', c: '--warning' }, elim: { label: '✂️ 刪去法', c: '--primary' } },
  pools: [{ id: 'kind', label: '判斷題型錯題', cls: 'purple' }, { id: 'clue', label: '找線索錯題', cls: 'blue' }, { id: 'elim', label: '刪去法錯題', cls: 'green' }],
  demoTitle: '🧭 單題解題示範：看選項 → 找線索 → 刪去法',
  demoHint: '💡 單題四步驟：① 先看四個選項，判斷考字彙、文法還是搭配；② 回到句子找線索（下一句、but／so、時間詞）；③ 用刪去法刪掉不合的；④ 把答案代回去，整句讀一遍。',
  prTips: '<b class="ttl">📌 會考單題常見考法</b>' +
    '<div>① <span class="hl">線索常在第二句：The new guy … like a ___. There are no ups and downs in his voice…</span>（113 年會考）。</div>' +
    '<div>② <span class="hlt">轉折詞 but、But now 前後意思相反：I was very ___. But now, it’s easier for me to talk to people.</span>（114 年會考）。</div>' +
    '<div>③ <span class="hlg">時態題先找時間線索：since → 現在完成式、Listen! / now → 現在進行式</span>（110、115 年會考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { pic: 'warning', vocab: 'teal', coll: 'pink', tense: 'purple', form: 'secondary', conj: 'success' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    kdRender(); kq.start();
    clRender(); lq.start();
    elRender(); eq.start();
  },
  onTab: function (id, now) {
    if (id === 'kind') kd.changeAt = now;
    if (id === 'clue') { cl.step = 0; cl.stepAt = now; cl.auto = true; clRender(); }
    if (id === 'elim') { el.step = 0; el.stepAt = now; el.auto = true; elRender(); }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'kind') { c = fitCanvas('cvKind'); if (c) drawKind(c.ctx, c.w, c.h, KD[kd.i], kd.changeAt, now); }
    else if (tab === 'clue') { clTick(now); c = fitCanvas('cvClue'); if (c) drawClue(c.ctx, c.w, c.h, CL[cl.i], cl.step, cl.stepAt, now); }
    else if (tab === 'elim') { elTick(now); c = fitCanvas('cvElim'); if (c) drawElim(c.ctx, c.w, c.h, EL[el.i], el.step, el.stepAt, now, WHY); }
  },
  retry: function (pool, items) {
    if (pool === 'clue') { goTab('clue'); lq.start(items); scrollToId('clqCard'); }
    else if (pool === 'elim') { goTab('elim'); eq.start(items); scrollToId('elqCard'); }
    else { goTab('kind'); kq.start(items); scrollToId('kdqCard'); }
  }
};
return {
  clPick: clPick, clStep: clStep, clReplay: clReplay, elPick: elPick, elStep: elStep, elReplay: elReplay,
  _: { KIND: KIND, KD: KD, CL: CL, EL: EL, EQ: EQ, PIC: PIC, WHY: WHY, MC: MC, PANELS: PANELS, kd: kd, cl: cl, el: el, kq: kq, lq: lq, eq: eq,
    kdFull: kdFull, clToks: clToks, clPlain: clPlain, elOrder: elOrder, elFull: elFull, picFull: picFull, kdRender: kdRender, clRender: clRender, elRender: elRender,
    drawKind: drawKind, drawClue: drawClue, drawElim: function (ctx, w, h, d, st, sa, now) { drawElim(ctx, w, h, d, st, sa, now, WHY); }, drawPic: drawPic, allEn: allEn }
};
})();
