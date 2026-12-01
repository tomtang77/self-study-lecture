var G11 = (function () {
/* ===== 1. 合併句子：f[0] 兩句、f[1] 合併後（a 先行詞、p 重複的代名詞 → 關係詞、m 主要子句其他、c／c2／c3 子句其他） ===== */
var CB = [
  { f: ['[The girl|a] [is Kate|m]. [She|p] [answered the phone|c].', '[The girl|a] [who|p] [answered the phone|c] [is Kate|m].'],
    st: ['① 找重複的人：She ＝ the girl', '② She 換成 who，子句緊跟在 the girl 後面'], zh: '接電話的那個女孩是 Kate。', note: 'who 當子句的主詞（115 年會考）' },
  { f: ['[Students|a] [should ask their parents first|m]. [They|p] [want to go on the school trip|c].', '[Students|a] [who|p] [want to go on the school trip|c] [should ask their parents first|m].'],
    st: ['① 找重複的人：They ＝ students', '② They 換成 who，子句放在 students 後面'], zh: '想參加校外教學的學生要先問爸媽。', note: '主要動詞是 should ask（113 年會考）' },
  { f: ['[I have|m] [a dog|a]. [It|p] [has long ears|c].', '[I have|m] [a dog|a] [which|p] [has long ears|c].'],
    st: ['① 找重複的東西：It ＝ a dog', '② It 換成 which（動物、事物），接在 a dog 後面'], zh: '我有一隻耳朵很長的狗。', note: '事物、動物用 which 或 that' },
  { f: ['[This is|m] [the book|a]. [I bought|c] [it|p] [yesterday|c2].', '[This is|m] [the book|a] [that|p] [I bought|c] [yesterday|c2].'],
    st: ['① 找重複的東西：it ＝ the book', '② it 換成 that，搬到子句最前面'], zh: '這就是我昨天買的書。', note: 'that 當 bought 的受詞，可以省略' },
  { f: ['[The police haven’t found|m] [the little girl|a]. [She|p] [was taken away at a supermarket|c].', '[The police haven’t found|m] [the little girl|a] [who|p] [was taken away at a supermarket|c].'],
    st: ['① 找重複的人：She ＝ the little girl', '② She 換成 who；女孩是「被」帶走 → was taken away'], zh: '警方還沒找到在超市被帶走的小女孩。', note: '111 年會考：who was taken away' },
  { f: ['[I have|m] [a friend|a]. [His|p] [father|c] [is a doctor|c2].', '[I have|m] [a friend|a] [whose|p] [father|c] [is a doctor|c2].'],
    st: ['① 找重複的人：His（a friend 的）', '② His 換成 whose（所有格），後面直接接名詞 father'], zh: '我有一個爸爸是醫生的朋友。', note: 'whose ＋ 名詞：「誰的…」' },
  { f: ['[This is|m] [the park|a]. [We|c] [often play|c2] [there|p].', '[This is|m] [the park|a] [where|p] [we|c] [often play|c2].'],
    st: ['① 找重複的地點：there ＝ in the park', '② there 換成 where，搬到子句最前面'], zh: '這是我們常去玩的公園。', note: '地點用 where，後面是完整的句子' },
  { f: ['[The cellphones|a] [are good but expensive|m]. [They|p] [are made in that country|c].', '[The cellphones|a] [that|p] [are made in that country|c] [are good but expensive|m].'],
    st: ['① 找重複的東西：They ＝ the cellphones', '② They 換成 that；手機是「被」製造 → are made'], zh: '那個國家製造的手機很好但很貴。', note: '110 年會考補考：that are made' },
  { f: ['[Fiona loves listening to her children sing|m] [songs|a]. [They learned|c] [them|p] [at school|c2].', '[Fiona loves listening to her children sing|m] [songs|a] [(that)|p] [they learned|c] [at school|c2].'],
    st: ['① 找重複的東西：them ＝ songs', '② them 換成 that 搬到前面；當受詞可以省略'], zh: 'Fiona 喜歡聽孩子唱他們在學校學的歌。', note: '110 年會考：songs they learned' },
  { f: ['[The man|a] [is my uncle|m]. [You|c] [met|c2] [him|p] [yesterday|c3].', '[The man|a] [(that)|p] [you|c] [met|c2] [yesterday|c3] [is my uncle|m].'],
    st: ['① 找重複的人：him ＝ the man', '② him 換成 that（或 who），搬到子句前面；可以省略'], zh: '你昨天遇到的那個人是我叔叔。', note: '當受詞的關係代名詞可以省略' },
  { f: ['[I still remember|m] [the day|a]. [I|c] [met you|c2] [on that day|p].', '[I still remember|m] [the day|a] [when|p] [I|c] [met you|c2].'],
    st: ['① 找重複的時間：on that day ＝ the day', '② on that day 換成 when，搬到子句最前面'], zh: '我還記得遇見你的那一天。', note: '時間用 when，後面是完整的句子' },
  { f: ['[Do you know|m] [the woman|a]? [She|p] [lives next door to Ken|c].', '[Do you know|m] [the woman|a] [who|p] [lives next door to Ken|c]?'],
    st: ['① 找重複的人：She ＝ the woman', '② She 換成 who，接在 the woman 後面'], zh: '你認識住在 Ken 隔壁的那位女士嗎？', note: 'the woman 單數 → lives' }
];
function cbToks(d, step) {
  var sty = { a: { c: C.teal }, p: { c: C.warning }, m: { c: C.secondary }, c: { c: C.border }, c2: { c: C.border }, c3: { c: C.border } };
  if (step === 1) { sty.a.lb = '先行詞'; sty.p.lb = '重複'; sty.p.f = true; sty.a.f = true; }
  if (step === 2) { sty.a.lb = '先行詞'; sty.p = { c: C.purple, f: true, lb: '關係詞' }; ['c', 'c2', 'c3'].forEach(function (q) { sty[q] = { c: C.purple }; }); }
  return markToks(d.f[step === 2 ? 1 : 0], sty);
}
function cbPlain(d, step) { return markPlain(d.f[step === 2 ? 1 : 0]); }
function drawCombine(ctx, w, h, d, step, stepAt, now) {
  var k = textK(w, h), a = clamp((now - stepAt) / 800, 0, 1);
  var ttl = step === 0 ? '兩個句子：' + cbPlain(d, 0) : d.st[step - 1];
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var K = [cbToks(d, 0), cbToks(d, 1), cbToks(d, 2)];
  var f = cardFitBox(ctx, K, 28 * k + 6, w * 0.92, h * 0.42, 3.0, w < 560 ? 4 : 2), lh = f * 3.0, cy = h * 0.38;
  if (step === 0) drawMorph(ctx, null, K[0], 1, w / 2, cy, f, w * 0.92, lh);
  else drawMorph(ctx, K[step - 1], K[step], a, w / 2, cy, f, w * 0.92, lh);
  var dx = Math.min(w * 0.2, 150), dy = h * 0.67;
  [1, 2].forEach(function (n) {
    var x = w / 2 + (n - 1.5) * dx, on = step >= n;
    ctx.beginPath(); ctx.arc(x, dy, 11 * k + 5, 0, Math.PI * 2); ctx.fillStyle = on ? C.purple : '#fff'; ctx.fill();
    ctx.strokeStyle = on ? C.purple : C.border; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = font(13 * k + 4, true); ctx.fillStyle = on ? '#fff' : C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), x, dy + 1);
    if (n < 2) { ctx.strokeStyle = step > n ? C.purple : C.border; ctx.beginPath(); ctx.moveTo(x + 13 * k + 6, dy); ctx.lineTo(x + dx - 13 * k - 6, dy); ctx.stroke(); }
  });
  if (step === 2 && a > 0.6) {
    ctx.save(); ctx.globalAlpha = clamp((a - 0.6) / 0.4, 0, 1);
    var fin = cbPlain(d, 2);
    fitFont(ctx, fin, 19 * k + 4, w * 0.94, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(fin, w / 2, h * 0.78);
    ctx.font = font(15 * k + 4, false); ctx.fillStyle = C.muted; ctx.fillText(d.zh, w / 2, h * 0.86);
    pill(ctx, d.note, w / 2, h * 0.94, C.purple, 14 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var CQ = [
  { s: 'I have a friend. His father is a doctor.', o: ['I have a friend whose father is a doctor.', 'I have a friend who father is a doctor.', 'I have a friend which father is a doctor.', 'I have a friend whose his father is a doctor.'], a: 0, why: 'His 換成 whose，後面直接接 father，不再加 his' },
  { s: 'The book is interesting. I bought it yesterday.', o: ['The book that I bought yesterday is interesting.', 'The book I bought it yesterday is interesting.', 'The book who I bought yesterday is interesting.', 'The book is interesting that I bought it yesterday.'], a: 0, why: 'it 換成 that 搬到前面，子句裡不再留 it；子句緊跟在 the book 後面' },
  { s: 'The boy is my cousin. He is playing the guitar.', o: ['The boy who is playing the guitar is my cousin.', 'The boy which is playing the guitar is my cousin.', 'The boy who he is playing the guitar is my cousin.', 'The boy is playing the guitar is my cousin.'], a: 0, why: '人用 who；who 已經是主詞，後面不再加 he' },
  { s: 'This is the park. We played there.', o: ['This is the park where we played.', 'This is the park which we played.', 'This is the park where we played there.', 'This is the park who we played.'], a: 0, why: 'there 換成 where，子句裡不再留 there' },
  { s: 'Students should ask their parents first. They want to go on the school trip.', o: ['Students who want to go on the school trip should ask their parents first.', 'Students want to go on the school trip should ask their parents first.', 'Students who they want to go on the school trip should ask their parents first.', 'Students what want to go on the school trip should ask their parents first.'], a: 0, why: 'They 換成 who 接在 Students 後面（113 年會考）' },
  { s: 'I have a cat. It has blue eyes.', o: ['I have a cat which has blue eyes.', 'I have a cat who it has blue eyes.', 'I have a cat which it has blue eyes.', 'I have a cat whose has blue eyes.'], a: 0, why: '動物用 which；which 當主詞，不再加 it' },
  { s: 'The man is my uncle. You met him yesterday.', o: ['The man you met yesterday is my uncle.', 'The man you met him yesterday is my uncle.', 'The man which you met yesterday is my uncle.', 'The man whose you met yesterday is my uncle.'], a: 0, why: '關係代名詞當受詞可以省略：The man (that) you met yesterday' },
  { s: 'I still remember the day. I met you on that day.', o: ['I still remember the day when I met you.', 'I still remember the day where I met you.', 'I still remember the day when I met you on that day.', 'I still remember the day who I met you.'], a: 0, why: '時間用 when；on that day 已經被 when 取代' },
  { s: 'The cellphones are expensive. They are made in Japan.', o: ['The cellphones that are made in Japan are expensive.', 'The cellphones that make in Japan are expensive.', 'The cellphones that they are made in Japan are expensive.', 'The cellphones are made in Japan are expensive.'], a: 0, why: '手機是「被」製造：that are made（110 年會考補考）' },
  { s: 'Do you know the girl? Her bike was stolen.', o: ['Do you know the girl whose bike was stolen?', 'Do you know the girl who bike was stolen?', 'Do you know the girl whose her bike was stolen?', 'Do you know the girl which bike was stolen?'], a: 0, why: 'Her 換成 whose ＋ 名詞 bike' },
  { s: 'This is the movie. Everyone is talking about it.', o: ['This is the movie everyone is talking about.', 'This is the movie everyone is talking about it.', 'This is the movie who everyone is talking about.', 'This is the movie about everyone is talking.'], a: 0, why: 'it 被關係代名詞（省略了）取代；about 要留在後面' },
  { s: 'He is the only student. He passed the test.', o: ['He is the only student that passed the test.', 'He is the only student which passed the test.', 'He is the only student he passed the test.', 'He is the only student whose passed the test.'], a: 0, why: '先行詞有 the only → 用 that' }
];

/* ===== 2. 選關係詞：k = who 人、which 事物、whose 所有格、only 只能用 that、adv 地點時間 ===== */
var RP = {
  who: { lab: '人', w: 'who／that', c: 'teal', e: '👤' },
  which: { lab: '事物、動物', w: 'which／that', c: 'warning', e: '📦' },
  whose: { lab: '所有格', w: 'whose ＋ 名詞', c: 'purple', e: '🔑' },
  only: { lab: '只能用 that', w: '最高級、the only、anything、人＋物', c: 'primary', e: '⭐' },
  adv: { lab: '地點、時間', w: 'where／when', c: 'success', e: '📍' }
};
var RP_KEYS = ['who', 'which', 'whose', 'only', 'adv'];
var PK = [
  { s: 'The girl ___ answered the phone was Candy.', a: 'who', k: 'who', an: 'the girl', opts: ['who', 'which', 'whose', 'where'], why: '先行詞 the girl 是人 → who' },
  { s: 'I have a dog ___ has long ears.', a: 'which', k: 'which', an: 'a dog', opts: ['who', 'which', 'whose', 'where'], why: '先行詞 a dog 是動物 → which' },
  { s: 'I have a friend ___ father is a doctor.', a: 'whose', k: 'whose', an: 'a friend', opts: ['who', 'which', 'whose', 'where'], why: '「朋友的」爸爸，後面直接接名詞 → whose' },
  { s: 'This is the best movie ___ I have ever seen.', a: 'that', k: 'only', an: 'the best movie', opts: ['that', 'who', 'whose', 'where'], why: '先行詞有最高級 the best → 只能用 that' },
  { s: 'This is the park ___ we often play.', a: 'where', k: 'adv', an: 'the park', opts: ['where', 'which', 'who', 'when'], why: '地點，後面 we often play 是完整的句子 → where' },
  { s: 'I still remember the day ___ I first met you.', a: 'when', k: 'adv', an: 'the day', opts: ['when', 'where', 'which', 'who'], why: '時間，後面是完整的句子 → when' },
  { s: 'Students ___ want to go on the trip should ask their parents.', a: 'who', k: 'who', an: 'students', opts: ['who', 'which', 'whose', 'what'], why: '先行詞 students 是人 → who' },
  { s: 'The cellphones ___ are made in that country are expensive.', a: 'which', k: 'which', an: 'the cellphones', opts: ['who', 'which', 'whose', 'where'], why: '先行詞是東西 → which' },
  { s: 'Do you know the boy ___ bike was stolen?', a: 'whose', k: 'whose', an: 'the boy', opts: ['who', 'whose', 'which', 'where'], why: '「男孩的」腳踏車 → whose ＋ bike' },
  { s: 'Is there anything ___ I can do for you?', a: 'that', k: 'only', an: 'anything', opts: ['that', 'what', 'who', 'where'], why: '先行詞是 anything → 只能用 that' },
  { s: 'The man and his dog ___ are walking in the park look happy.', a: 'that', k: 'only', an: 'the man and his dog', opts: ['that', 'who', 'which', 'whose'], why: '先行詞同時有人和動物 → 只能用 that' },
  { s: 'The book ___ cover is red is mine.', a: 'whose', k: 'whose', an: 'the book', opts: ['whose', 'which', 'who', 'where'], why: '「書的」封面 → whose ＋ cover（事物也可以用 whose）' },
  { s: 'Taipei is the city ___ I was born.', a: 'where', k: 'adv', an: 'the city', opts: ['where', 'which', 'when', 'who'], why: '地點，I was born 是完整的句子 → where' },
  { s: 'The woman ___ lives next door to Ken is a stranger to him.', a: 'who', k: 'who', an: 'the woman', opts: ['who', 'which', 'whose', 'where'], why: '先行詞 the woman 是人 → who（107 年會考的句子）' }
];
function pkFull(d) { return d.s.replace('___', d.a); }
function drawPick(ctx, w, h, d, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, R = RP[d.k], col = C[R.c], u = shown ? clamp((t - 0.2) / 0.6, 0, 1) : 0, nar = w < 560;
  var ttl = shown ? R.lab + ' → ' + R.w : '先行詞是什麼？選哪個關係詞？';
  fitFont(ctx, ttl, 21 * k + 4, w * 0.92, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.07);
  var an = '先行詞：' + d.an;
  fitFont(ctx, an, 18 * k + 4, w * 0.8, true, true); ctx.fillStyle = C.teal; ctx.fillText(an, w / 2, h * 0.17);
  var bw = (w * 0.94 - 4 * w * 0.015) / 5, by = h * 0.3, bh = h * 0.15, top = h * 0.22;
  RP_KEYS.forEach(function (q, i) {
    var x = w * 0.03 + i * (bw + w * 0.015), on = shown && q === d.k, c2 = C[RP[q].c];
    ctx.strokeStyle = on ? c2 : C.border; ctx.lineWidth = on ? 3 : 1.2;
    ctx.beginPath(); ctx.moveTo(w / 2, top); ctx.lineTo(x + bw / 2, by - 4); ctx.stroke();
    rr(ctx, x, by, bw, bh, 10); ctx.fillStyle = on ? hexA(c2, 0.16) : '#fff'; ctx.fill(); ctx.strokeStyle = on ? c2 : hexA(c2, 0.55); ctx.lineWidth = on ? 2.5 : 1.5; ctx.stroke();
    ctx.globalAlpha = shown && !on ? 0.45 : 1;
    drawEmoji(ctx, RP[q].e, x + bw / 2, by + bh * 0.24, 15 * k + 6, ctx.globalAlpha);
    fitFont(ctx, RP[q].lab, 14 * k + 4, bw * 0.9, true); ctx.fillStyle = c2; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(RP[q].lab, x + bw / 2, by + bh * 0.55);
    var ww = q === 'only' ? 'that' : RP[q].w;
    fitFont(ctx, ww, 13 * k + 4, bw * 0.92, false, true); ctx.fillStyle = C.text; ctx.fillText(ww, x + bw / 2, by + bh * 0.8);
    ctx.globalAlpha = 1;
  });
  var anW = d.an.toLowerCase().split(' '), ws = splitWords(d.s), toks = [];
  ws.forEach(function (q, i) {
    if (q.punct) { toks.push({ id: 'p' + i, t: q.punct, c: null }); return; }
    if (q === '___') { toks.push(shown ? { id: 'b', t: d.a, c: col, f: u > 0.4, lb: '關係詞' } : { id: 'b', t: '?', c: C.muted }); return; }
    var isAn = anW.indexOf(q.toLowerCase()) >= 0 && ws.indexOf('___') > i && ws.indexOf('___') - i <= anW.length;
    toks.push({ id: 'w' + i, t: q, c: isAn ? C.teal : C.border, lb: isAn && ws.indexOf('___') - i === 1 ? '先行詞' : '' });
  });
  var f = cardFitBox(ctx, [toks], 24 * k + 6, w * 0.92, h * 0.28, 3.0, nar ? 4 : 2), lh = f * 3.0;
  drawMorph(ctx, null, toks, 1, w / 2, h * 0.67, f, w * 0.92, lh);
  var v = clamp((t - 0.9) / 0.4, 0, 1);
  if (shown && v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, d.why, w / 2, h * 0.92, col, 15 * k + 4, 8, w - 8); ctx.restore(); }
  else if (!shown) { var hs = '先看先行詞是人、事物，還是地點時間；後面接名詞的用 whose'; fitFont(ctx, hs, 14 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(hs, w / 2, h * 0.92); }
}

/* ===== 3. 省略：r 關係代名詞、a 先行詞、s 子句主詞、v 子句動詞；obj = 關係代名詞當受詞 ===== */
var OM = [
  { s: '[The book|a] [that|r] [I|s] [bought|v] yesterday is interesting.', obj: true, zh: '我昨天買的書很有趣。' },
  { s: '[The girl|a] [who|r] [answered|v] the phone was Candy.', obj: false, zh: '接電話的女孩是 Candy。' },
  { s: 'Fiona loves listening to her children sing [songs|a] [that|r] [they|s] [learned|v] at school.', obj: true, zh: 'Fiona 喜歡聽孩子唱在學校學的歌。（110 年會考）' },
  { s: '[Students|a] [who|r] [want|v] to go on the school trip should ask their parents first.', obj: false, zh: '想參加校外教學的學生要先問爸媽。（113 年會考）' },
  { s: '[The man|a] [that|r] [you|s] [met|v] yesterday is my uncle.', obj: true, zh: '你昨天遇到的人是我叔叔。' },
  { s: 'I have [a dog|a] [which|r] [has|v] long ears.', obj: false, zh: '我有一隻耳朵很長的狗。' },
  { s: 'All [the excuses|a] [that|r] [Nick|s] [made|v] say a lot about him.', obj: true, zh: 'Nick 找的那些藉口說明了很多事。' },
  { s: 'Actor David Piper became tired of talking about [the movie|a] [that|r] [he|s] [is famous for|v].', obj: true, zh: '演員 David Piper 談他成名的那部電影談到煩了。（104 年會考）' }
];
function omToks(d, cut) {
  var T = markToks(d.s, { a: { c: C.teal, lb: '先行詞' }, r: { c: C.purple, f: true, lb: d.obj ? '當受詞' : '當主詞' }, s: { c: C.warning, lb: '子句主詞' }, v: { c: C.secondary, lb: '子句動詞' } });
  if (!cut) return T;
  if (d.obj) return T.filter(function (q) { return q.id !== 'r'; });
  T.forEach(function (q) { if (q.id === 'r') { q.x = true; q.lb = '不能省略'; q.c = C.primary; } });
  return T;
}
function omPlain(d, cut) { var s = markPlain(d.s); return cut && d.obj ? s.replace(/ (that|who|which) /, ' ') : s; }
function drawOmit(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, d = OM[st.i];
  var ttl = st.cut ? (d.obj ? '當受詞：可以省略' : '當主詞：不能省略') : '關係代名詞在子句裡當什麼？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true); ctx.fillStyle = st.cut && !d.obj ? C.primary : C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ttl, w / 2, h * 0.08);
  var hint = d.obj ? '後面已經有主詞（' + markPlain(d.s.match(/\[([^\]|]+)\|s\]/)[0]) + '）→ 它是受詞' : '後面直接接動詞 → 它是主詞';
  fitFont(ctx, hint, 16 * k + 4, w * 0.92, false); ctx.fillStyle = C.muted; ctx.fillText(hint, w / 2, h * 0.19);
  var from = st.prev != null ? omToks(d, st.prev) : null, to = omToks(d, st.cut);
  var f = cardFitBox(ctx, [omToks(d, false)], 26 * k + 6, w * 0.92, h * 0.42, 3.0, w < 560 ? 5 : 3), lh = f * 3.0;
  drawMorph(ctx, from, to, from ? clamp(t / 0.8, 0, 1) : 1, w / 2, h * 0.48, f, w * 0.92, lh);
  var v = clamp((t - 0.8) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    ctx.font = font(16 * k + 4, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.zh, w / 2, h * 0.78);
    var msg = !st.cut ? '按「省略」試試看：當受詞才能省略' : d.obj ? '✓ 省略後：' + omPlain(d, true) : '✗ 省略後少了主詞，句子不通';
    pill(ctx, msg, w / 2, h * 0.9, !st.cut ? C.purple : d.obj ? C.success : C.primary, 15 * k + 4, 8, w - 8);
    ctx.restore();
  }
}
var VQ = [
  { s: 'The boy who ___ next door is my classmate.', o: ['lives', 'live', 'living', 'is lived'], a: 0, why: '先行詞 the boy 單數 → lives' },
  { s: 'The boys who ___ next door are my classmates.', o: ['live', 'lives', 'living', 'is living'], a: 0, why: '先行詞 the boys 複數 → live' },
  { s: 'The police haven’t found the girl who ___ away at a supermarket.', o: ['was taken', 'took', 'taken', 'has taken'], a: 0, why: '女孩是「被」帶走 → was taken（111 年會考）' },
  { s: 'The cellphones that ___ in that country are expensive.', o: ['are made', 'make', 'are making', 'have made'], a: 0, why: '手機是「被」製造，先行詞複數 → are made' },
  { s: 'I like the songs that ___ by Jay Chou.', o: ['are sung', 'sing', 'sings', 'singing'], a: 0, why: '歌是「被」唱的，songs 複數 → are sung' },
  { s: 'Anyone who ___ the answer can raise a hand.', o: ['knows', 'know', 'knowing', 'to know'], a: 0, why: 'anyone 視為單數 → knows' },
  { s: 'The students who ___ the contest last year are in my class.', o: ['won', 'win', 'wins', 'winning'], a: 0, why: '去年的事 → 過去式 won' },
  { s: 'The house which ___ on the hill is my grandpa’s.', o: ['stands', 'stand', 'standing', 'is stood'], a: 0, why: '先行詞 the house 單數 → stands' },
  { s: 'One of the girls who ___ in the band is my sister.', o: ['play', 'plays', 'playing', 'to play'], a: 0, why: 'who 指的是 the girls（複數）→ play；主要動詞 is 才跟著 one' },
  { s: 'The man who ___ me the way yesterday was very kind.', o: ['showed', 'show', 'showing', 'to show'], a: 0, why: 'yesterday → 過去式 showed' },
  { s: 'The cake that Mom ___ yesterday was delicious.', o: ['made', 'makes', 'make', 'making'], a: 0, why: 'Mom 是子句主詞，yesterday → made' },
  { s: 'Do you know the girl who ___ standing over there?', o: ['is', 'are', 'be', 'being'], a: 0, why: '先行詞 the girl 單數 → is standing' }
];

/* ===== 4. 題庫 ===== */
var TOPICS = {
  who: { name: '人：who' }, which: { name: '事物：which／that' }, whose: { name: '所有格 whose' }, only: { name: '只能用 that' },
  adv: { name: '關係副詞 where／when' }, omit: { name: '省略關係代名詞' }, verb: { name: '子句裡的動詞' }, combine: { name: '合併句子' }
};
var TOPIC_KEYS = ['who', 'which', 'whose', 'only', 'adv', 'omit', 'verb', 'combine'];
var MC = [
  { src: '104 年會考', q: 'Actor David Piper became tired of talking about the movie ___ after he was interviewed about it many times.', o: ['he is famous', 'that he is famous', 'that is famous for', 'he is famous for'], a: 3, t: 'omit', why: 'the movie (that) he is famous for：關係代名詞當 for 的受詞，可以省略；be famous for 的 for 要留著。' },
  { src: '110 年會考', q: 'Fiona loves listening to her children sing songs ___ at school.', o: ['are learned', 'that learned', 'they learned', 'that they are learned'], a: 2, t: 'omit', why: 'songs (that) they learned：that 當 learned 的受詞，可以省略；子句要有自己的主詞 they。' },
  { src: '111 年會考', q: 'The police haven’t found the little girl who ___ at a supermarket. They’ll keep doing all they can to find her.', o: ['took away', 'taken away', 'has taken away', 'was taken away'], a: 3, t: 'verb', why: '小女孩是「被」帶走的，關係子句用被動 was taken away；動詞跟著先行詞 the little girl（單數）。' },
  { src: '112 年會考', q: 'Scott wasn’t sure if the young woman before him was ___ pulled him out of a car on fire.', o: ['who', 'the one', 'the one she', 'the one who'], a: 3, t: 'who', why: 'was 後面需要名詞 the one，再用 who pulled… 說明是哪一個人：the one who pulled him out。' },
  { src: '113 年會考', q: 'Students ___ to go on the school trip should ask their parents first.', o: ['who want', 'want', 'who they want', 'what they want'], a: 0, t: 'who', why: '主要動詞是 should ask；Students who want to go… 用 who 修飾人，who 當主詞，後面不再加 they。' },
  { src: '115 年會考', q: 'I thought the girl ___ was Kate, but it was her sister, Candy. They sounded almost the same.', o: ['answered the phone', 'she answered the phone', 'who answered the phone', 'and answered the phone'], a: 2, t: 'who', why: '主要動詞是 was；the girl who answered the phone 用 who 修飾人，who 當主詞。' },
  { src: '110 年會考補考', q: 'The cellphones that ___ in that country are good but expensive.', o: ['make', 'are making', 'have made', 'are made'], a: 3, t: 'verb', why: '手機是「被」製造的，關係子句用被動；先行詞 the cellphones 複數 → are made。' },
  { src: '106 年會考', q: 'All the excuses Nick made ___ a lot about how much he hates to do the job.', o: ['say', 'saying', 'which say', 'to say'], a: 0, t: 'omit', why: 'the excuses (that) Nick made 是省略關係代名詞的子句；整句的主要動詞在空格，主詞 excuses 複數 → say。' },
  { src: '自編', q: 'I have a friend ___ father is a doctor.', o: ['who', 'whose', 'which', 'that'], a: 1, t: 'whose', why: '「朋友的」爸爸 → whose ＋ 名詞。' },
  { src: '自編', q: 'This is the best movie ___ I have ever seen.', o: ['that', 'which', 'who', 'what'], a: 0, t: 'only', why: '先行詞有最高級 → 只能用 that。' },
  { src: '自編', q: 'The park ___ we often play is near my house.', o: ['where', 'which', 'when', 'who'], a: 0, t: 'adv', why: '地點，we often play 是完整的句子 → where。' },
  { src: '自編', q: 'Do you remember the day ___ we first met?', o: ['when', 'where', 'which', 'who'], a: 0, t: 'adv', why: '時間 → when。' },
  { src: '自編', q: 'The dog ___ is sleeping under the tree is mine.', o: ['which', 'who', 'whose', 'where'], a: 0, t: 'which', why: '動物 → which。' },
  { src: '自編', q: 'The man ___ is talking to my mom is my teacher.', o: ['who', 'which', 'whose', 'where'], a: 0, t: 'who', why: '人 → who。' },
  { src: '自編', q: 'The book ___ cover is red is mine.', o: ['whose', 'which', 'who', 'that'], a: 0, t: 'whose', why: '「書的」封面 → whose ＋ cover。' },
  { src: '自編', q: 'Is there anything ___ I can do for you?', o: ['that', 'which', 'what', 'who'], a: 0, t: 'only', why: '先行詞 anything → 只能用 that。' },
  { src: '自編', q: 'The boy and his dog ___ are running in the park look happy.', o: ['that', 'who', 'which', 'whose'], a: 0, t: 'only', why: '先行詞有人也有動物 → 只能用 that。' },
  { src: '自編', q: 'The girls who ___ in the band are my classmates.', o: ['sing', 'sings', 'singing', 'to sing'], a: 0, t: 'verb', why: '先行詞 the girls 複數 → sing。' },
  { src: '自編', q: 'Taipei is the city ___ I was born.', o: ['where', 'which', 'when', 'that'], a: 0, t: 'adv', why: '地點，I was born 是完整的句子 → where。' },
  { src: '自編', q: 'The cake ___ Mom made yesterday was delicious.', o: ['that', 'who', 'whose', 'where'], a: 0, t: 'which', why: '事物 → that（當受詞，也可以省略）。' },
  { src: '自編', q: 'I like the songs ___ are sung by Jay Chou.', o: ['which', 'who', 'whose', 'where'], a: 0, t: 'which', why: '事物 → which。' },
  { src: '自編', q: 'The story ___ he told us ___ very funny.', o: ['that; was', 'that; were', 'who; was', 'which; were'], a: 0, t: 'verb', why: '事物用 that；主要動詞跟著主詞 the story（單數）→ was。' },
  { src: '自編', q: 'The woman ___ next door is a nurse.', o: ['who lives', 'lives', 'who she lives', 'which lives'], a: 0, t: 'who', why: '人用 who，who 當主詞，後面不加 she；主要動詞是 is。' },
  { src: '自編', q: 'This is the house ___ my grandpa built in 1990.', o: ['which', 'who', 'where', 'whose'], a: 0, t: 'which', why: 'built 後面缺受詞 → 用 which（不是 where）。' },
  { src: '自編', q: 'The man ___ I met at the party is a famous singer.', o: ['who', 'which', 'whose', 'where'], a: 0, t: 'who', why: '人 → who（當受詞，也可以省略）。' }
];
var FILL = [
  { src: '自編', q: 'The girl ___ is singing is my sister.', a: ['who', 'that'], t: 'who', why: '人 → who／that。' },
  { src: '自編', q: 'I have a dog ___ has long ears.', a: ['which', 'that'], t: 'which', why: '動物 → which／that。' },
  { src: '自編', q: 'I have a friend ___ mother is a nurse.', a: ['whose'], t: 'whose', why: '「朋友的」媽媽 → whose。' },
  { src: '自編', q: 'This is the park ___ we often play basketball.', a: ['where'], t: 'adv', why: '地點，後面是完整的句子 → where。' },
  { src: '自編', q: 'I still remember the day ___ I met you.', a: ['when'], t: 'adv', why: '時間 → when。' },
  { src: '自編', q: 'This is the most interesting book ___ I have ever read.', a: ['that'], t: 'only', why: '最高級 → 只能用 that。' },
  { src: '自編', q: 'The boys who ___ (play) soccer every day are my classmates.', a: ['play'], t: 'verb', why: '先行詞 the boys 複數 → play。' },
  { src: '自編', q: 'The girl who ___ (take) away was found yesterday.', a: ['was taken'], t: 'verb', why: '女孩是「被」帶走 → was taken。' },
  { src: '自編', q: 'The cellphones that ___ (make) in Taiwan are good.', a: ['are made'], t: 'verb', why: '手機是「被」製造，複數 → are made。' },
  { src: '自編', q: 'The man ___ you met yesterday is my uncle.', a: ['who', 'that', 'whom'], t: 'who', why: '人 → who／that（當受詞，也可以省略）。' },
  { src: '自編', q: 'Is there anything ___ I can do for you?', a: ['that'], t: 'only', why: 'anything → 只能用 that。' },
  { src: '自編', q: 'The book ___ cover is blue is Tom’s.', a: ['whose'], t: 'whose', why: '「書的」封面 → whose。' },
  { src: '自編', q: 'Students who ___ (want) to join the club should sign up today.', a: ['want'], t: 'verb', why: '先行詞 students 複數 → want。' },
  { src: '自編', q: 'The house ___ my grandpa built is very old.', a: ['which', 'that'], t: 'which', why: 'built 缺受詞 → which／that。' },
  { src: '自編', q: 'Anyone who ___ (know) the answer can raise a hand.', a: ['knows'], t: 'verb', why: 'anyone 單數 → knows。' },
  { src: '自編', q: 'The girl answered the phone. She was Candy. → The girl ___ answered the phone was Candy.', a: ['who', 'that'], t: 'combine', why: 'She 換成 who，接在 the girl 後面。' }
];
var CLOZE = {
  title: '短文填空：我的新班級',
  direction: '每格填一個字（括號內的動詞要改成正確形式）。先看先行詞是人、事物、地點還是時間，再決定關係詞。',
  parts: ['Hi, I’m Ken. Let me tell you about my new class. Ms. Lin is the teacher ', 0, ' teaches us English. She has a cat ', 1, ' always sleeps on her desk! Amy is a girl ', 2,
    ' father is a famous chef. Ben and Tom are the boys who ', 3, ' basketball every day after school. Room 305 is the room ', 4, ' we have most of our lessons. The book ', 5,
    ' we are reading in class is about a boy who ', 6, ' in Japan. It is the most interesting story ', 7, ' I have ever read. I still remember the day ', 8, ' I first met my classmates. I love my new class!'],
  blanks: [
    { v: '', a: ['who', 'that'], t: 'who', why: '先行詞 the teacher 是人 → who／that。' },
    { v: '', a: ['which', 'that'], t: 'which', why: '先行詞 a cat 是動物 → which／that。' },
    { v: '', a: ['whose'], t: 'whose', why: '「女孩的」爸爸 → whose ＋ father。' },
    { v: 'play', a: ['play'], t: 'verb', why: '先行詞 the boys 複數 → play。' },
    { v: '', a: ['where'], t: 'adv', why: '地點，we have most of our lessons 是完整的句子 → where。' },
    { v: '', a: ['that', 'which'], t: 'which', why: '先行詞 the book 是事物 → that／which。' },
    { v: 'live', a: ['lives'], t: 'verb', why: '先行詞 a boy 單數 → lives。' },
    { v: '', a: ['that'], t: 'only', why: '最高級 the most interesting → 只能用 that。' },
    { v: '', a: ['when'], t: 'adv', why: '時間 the day → when。' }
  ],
  note: '人用 who、事物用 which、兩者都能用 that；所有格用 whose；地點 where、時間 when；子句裡的動詞跟著先行詞。'
};

/* ===== 5. 講師場景 ===== */
var PANELS = {
  what: { title: '關係子句：像形容詞一樣修飾名詞', cols: [
    { h: '形容詞', c: 'secondary', rows: [['👧', 'the tall girl', 'ok', '放在名詞前面']] },
    { h: '關係子句', c: 'purple', rows: [['📞', 'the girl who answered the phone', 'ok', '放在名詞後面'], ['🐶', 'a dog which has long ears', 'ok']] }] },
  pick: { title: '關係詞怎麼選', cols: [
    { h: '人', c: 'teal', rows: [['👤', 'who／that', ''], ['', 'the girl who sings', 'ok']] },
    { h: '事物、動物', c: 'warning', rows: [['📦', 'which／that', ''], ['', 'a dog which has long ears', 'ok']] },
    { h: '所有格', c: 'purple', rows: [['🔑', 'whose ＋ 名詞', ''], ['', 'a friend whose father is a doctor', 'ok']] }] },
  one: { title: '關係子句要接在名詞後面', stack: true, cols: [
    { h: '✗ 沒有先行詞', c: 'primary', rows: [['', 'He is who broke the window.', 'ng']] },
    { h: '✓ 先放名詞 the one，再接 who', c: 'success', rows: [['🪟', 'He is the one who broke the window.', 'ok', 'the one = 那個人']] }] },
  only: { title: '只能用 that 的情況', cols: [
    { h: '最高級、序數', c: 'primary', rows: [['🏆', 'the best movie that I have seen', 'ok'], ['🥇', 'the first person that came', 'ok']] },
    { h: 'all、anything、the only', c: 'warning', rows: [['🧺', 'anything that I can do', 'ok'], ['☝️', 'the only thing that matters', 'ok']] },
    { h: '人＋動物', c: 'teal', rows: [['🐕', 'the man and his dog that are walking', 'ok']] }] },
  verb: { title: '子句裡的動詞跟著先行詞', cols: [
    { h: '單數先行詞', c: 'secondary', rows: [['👦', 'the boy who lives next door', 'ok'], ['', 'the boy who live next door', 'ng']] },
    { h: '複數先行詞', c: 'warning', rows: [['👦👦', 'the boys who live next door', 'ok'], ['🎵', 'the songs that are sung by Jay Chou', 'ok', '被動：are sung']] }] },
  sum: { title: '總整理：關係子句', cols: [
    { h: '選關係詞', c: 'teal', rows: [['👤', '人 who、事物 which', ''], ['🔑', '所有格 whose', ''], ['⭐', '最高級等 → that', '']] },
    { h: '關係副詞', c: 'success', rows: [['📍', '地點 where', ''], ['📅', '時間 when', '']] },
    { h: '省略與動詞', c: 'purple', rows: [['✂️', '當受詞才能省略', ''], ['⚖️', '動詞跟著先行詞', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'cmb') { var st = clamp(Math.floor((now - startAt - 800) / 1900) + 1, 0, 2); drawCombine(ctx, w, h, CB[s.i], st, startAt + 800 + (st - 1) * 1900, now); }
  else if (s.type === 'pick') { var sh = now - startAt > 1800; drawPick(ctx, w, h, PK[s.i], sh ? startAt + 1800 : startAt, now, sh); }
  else if (s.type === 'omit') { var ct = now - startAt > 1800; drawOmit(ctx, w, h, { i: s.i, cut: ct, prev: ct ? false : null }, ct ? startAt + 1800 : startAt, now); }
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}
function mixOpts(d) { return shuffle(d.o.slice()); }
function mixAns(d, o) { return o.indexOf(d.o[d.a]); }

/* ===== 6. 分頁：合併句子 ===== */
var cb = { i: 0, step: 0, stepAt: 0, auto: true };
function cbRender() {
  var el = $('cbSel');
  if (!el.options.length) el.innerHTML = CB.map(function (d, i) { return '<option value="' + i + '">' + esc(cbPlain(d, 2)) + '</option>'; }).join('');
  el.value = String(cb.i);
  var d = CB[cb.i];
  $('cbNote').innerHTML = '兩句：<span class="en">' + esc(cbPlain(d, 0)) + '</span><br>合併：' + sayBtn(enKey(cbPlain(d, 2))) + '<b class="en">' + esc(cbPlain(d, 2)) + '</b>　' + esc(d.zh);
  $('cbStepBtn').disabled = cb.step >= 2;
}
function cbPick(v) { cb.i = +v; cb.step = 0; cb.stepAt = performance.now(); cb.auto = true; cbRender(); }
function cbStep() { if (cb.step < 2) { cb.step++; cb.stepAt = performance.now(); cb.auto = false; cbRender(); } }
function cbReplay() { cb.step = 0; cb.stepAt = performance.now(); cb.auto = true; cbRender(); }
function cbTick(now) { if (cb.auto && cb.step < 2 && now - cb.stepAt > (cb.step === 0 ? 1200 : 1900)) { cb.step++; cb.stepAt = now; cbRender(); } }
var cq = makeQuiz({
  p: 'cbq', items: CQ, n: 8, type: 'combine', pool: 'combine', name: '合併句子', title: '🔗 挑戰：哪一句合併得正確？（每輪 8 題）',
  opts: mixOpts, ans: mixAns, qHtml: function (d) { return '<span class="en">' + esc(d.s) + '</span>'; }, qText: function (d) { return d.s; },
  t: function () { return 'combine'; }, why: function (d) { return d.why; }, full: function (d) { return d.o[d.a]; }
});

/* ===== 7. 分頁：選關係詞 ===== */
var pq = makeQuiz({
  p: 'pkq', items: PK, n: 10, type: 'pick', pool: 'pick', name: '關係詞', title: '👤 挑戰：先看先行詞，選對關係詞（每輪 10 題）',
  opts: function (d) { return shuffle(d.opts.slice()); }, ans: function (d, o) { return o.indexOf(d.a); },
  qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function (d) { return d.k; }, cat: function (d) { return 'rp:' + d.k; }, why: function (d) { return d.why; }, full: pkFull
});
var PK_ROWS = [
  ['人', 'who／that', 'The girl who answered the phone was Candy. / Students who want to go on the school trip should ask their parents first.'],
  ['事物、動物', 'which／that', 'I have a dog which has long ears. / This is the book that I bought yesterday.'],
  ['所有格', 'whose ＋ 名詞', 'I have a friend whose father is a doctor.'],
  ['只能用 that', '最高級、序數、the only、all、anything、人＋動物', 'This is the best movie that I have ever seen. / Is there anything that I can do for you?'],
  ['地點、時間', 'where／when（後面是完整的句子）', 'This is the park where we often play. / I still remember the day when I first met you.']
];
function pkTable() { $('pkTable').innerHTML = '<tr><th>先行詞</th><th>關係詞</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(PK_ROWS); }

/* ===== 8. 分頁：省略與動詞 ===== */
var om = { i: 0, cut: false, prev: null, changeAt: 0 };
function omRender() {
  buildChips('omSel', OM.map(function (d, i) { return { k: i, label: markPlain(d.s) }; }), om.i, function (q) { om.i = q; om.cut = false; om.prev = null; om.changeAt = performance.now(); omRender(); });
  buildChips('omCut', [{ k: 0, label: '保留關係代名詞' }, { k: 1, label: '✂️ 省略' }], om.cut ? 1 : 0, function (q) { om.prev = om.cut; om.cut = !!q; om.changeAt = performance.now(); omRender(); });
  var d = OM[om.i], s = markPlain(d.s);
  $('omOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b>　' + esc(d.zh) + '<br><span style="color:' + (d.obj ? C.success : C.primary) + '">' +
    (d.obj ? '✓ 關係代名詞當受詞，可以省略：' + esc(omPlain(d, true)) : '✗ 關係代名詞當主詞，不能省略') + '</span>';
}
var vq = makeQuiz({
  p: 'vbq', items: VQ, n: 8, type: 'verb', pool: 'verb', name: '子句裡的動詞', title: '⚖️ 挑戰：關係子句裡的動詞（每輪 8 題）',
  opts: mixOpts, ans: mixAns, qHtml: function (d) { return blankHtml(d.s); }, qText: function (d) { return d.s; },
  t: function () { return 'verb'; }, why: function (d) { return d.why; }, full: function (d) { return d.s.replace('___', d.o[d.a]); }
});
var OM_ROWS = [
  ['當受詞', '可以省略', 'The man you met yesterday is my uncle. / Fiona loves listening to her children sing songs they learned at school.'],
  ['當主詞', '不能省略', 'The girl who answered the phone was Candy.'],
  ['介系詞留在後面', 'be famous for、talk about…', 'Actor David Piper became tired of talking about the movie he is famous for.'],
  ['動詞跟著先行詞', '單數 lives、複數 live、被動 be + p.p.', 'The boy who lives next door is my classmate. / The cellphones that are made in that country are good but expensive.']
];
function omTable() { $('omTable').innerHTML = '<tr><th>關係代名詞</th><th>規則</th><th>例句（點 🔊 聽）</th></tr>' + sayRows(OM_ROWS); }

/* ===== 9. 章節介面 ===== */
function allEn() {
  var out = [];
  CB.forEach(function (d) { out.push(cbPlain(d, 2)); });
  CQ.forEach(function (d) { out.push(d.o[d.a]); });
  PK.forEach(function (d) { out.push(pkFull(d)); });
  OM.forEach(function (d) { out.push(markPlain(d.s)); });
  VQ.forEach(function (d) { out.push(d.s.replace('___', d.o[d.a])); });
  PK_ROWS.concat(OM_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g11 = {
  tabs: [{ id: 'combine', label: '🔗 合併句子' }, { id: 'pick', label: '👤 選關係詞' }, { id: 'omit', label: '✂️ 省略與動詞' }],
  mindmap: {
    title: '關係子句',
    root: { t: '關係子句像形容詞', kids: [
      { t: '🔗 合併句子', kids: [{ t: '① 找兩句相同的人或東西' }, { t: '② 換成關係詞，接在先行詞後面', en: 'I have a dog which has long ears.' }, { t: '主要動詞在關係子句後面' }] },
      { t: '👤 選關係詞', kids: [{ t: '人：who／that' }, { t: '事物、動物：which／that', en: 'This is the book that I bought yesterday.' }, { t: '所有格：whose＋名詞', en: 'I have a friend whose father is a doctor.' }, { t: '地點 where；時間 when', en: 'This is the park where we often play.' }, { t: '只能用 that：最高級、the only、all' }] },
      { t: '✂️ 省略與動詞', kids: [{ t: '受格關係代名詞可以省略', en: 'The book I bought yesterday is interesting.' }, { t: '主格不能省' }, { t: '子句動詞跟著先行詞', en: 'The cellphones that are made in that country are good but expensive.' }, { t: '省略後，找主要動詞', en: 'All the excuses Nick made say a lot about him.' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'who she lives ✗：代名詞重複' }, { t: 'the book that I bought it ✗' }, { t: 'He is who broke the window ✗：缺先行詞' }, { t: '子句缺受詞 → which，不是 where' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '關係子句填空', fillTitle: '填空：每格填一個字（或括號內動詞的正確形式）', fillHolder: '輸入答案' },
  stat2: {
    title: '👤 選關係詞挑戰：各類正確率',
    groups: RP_KEYS.map(function (q) { return { label: RP[q].lab, cats: ['rp:' + q], color: function () { return C[RP[q].c]; } }; })
  },
  recTypes: { combine: { label: '🔗 合併句子', c: '--success' }, pick: { label: '👤 關係詞挑戰', c: '--warning' }, verb: { label: '⚖️ 子句動詞挑戰', c: '--purple' } },
  pools: [{ id: 'combine', label: '合併句子錯題', cls: 'blue' }, { id: 'pick', label: '關係詞錯題', cls: 'purple' }, { id: 'verb', label: '子句動詞錯題', cls: 'green' }],
  demoTitle: '🧭 先找先行詞、再看子句缺什麼：解題示範',
  demoHint: '💡 解題三步：① 找出空格前被修飾的名詞（先行詞）：人用 who、事物用 which、後面接名詞用 whose、地點時間用 where／when；② 看子句缺什麼：缺主詞就不能省略、缺受詞可以省略；③ 找出整句的主要動詞，子句裡的動詞跟著先行詞。',
  prTips: '<b class="ttl">📌 會考關係子句常見考法</b>' +
    '<div>① <span class="hl">分辨子句和主要動詞：Students who want…should ask、the girl who answered the phone was…</span>（113、115 年會考）。</div>' +
    '<div>② <span class="hlt">省略關係代名詞：songs they learned、the movie he is famous for</span>（104、110 年會考）。</div>' +
    '<div>③ <span class="hlg">子句裡用被動：who was taken away、that are made</span>（111 年會考、110 年會考補考）。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function () { return true; },
  setup: function () {
    var c = { who: 'teal', which: 'warning', whose: 'purple', only: 'primary', adv: 'success', omit: 'secondary', verb: 'warning', combine: 'teal' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    cbRender(); cq.start();
    pq.start(); pkTable();
    omRender(); vq.start(); omTable();
  },
  onTab: function (id, now) {
    if (id === 'combine') { cb.step = 0; cb.stepAt = now; cb.auto = true; cbRender(); }
    if (id === 'pick') pq.at = now;
    if (id === 'omit') { om.prev = null; om.changeAt = now; }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'combine') { cbTick(now); c = fitCanvas('cvComb'); if (c) drawCombine(c.ctx, c.w, c.h, CB[cb.i], cb.step, cb.stepAt, now); }
    else if (tab === 'pick') { c = fitCanvas('cvPick'); if (c && !pq.over) drawPick(c.ctx, c.w, c.h, pq.cur(), pq.at, now, pq.ans != null); }
    else if (tab === 'omit') { c = fitCanvas('cvOmit'); if (c) drawOmit(c.ctx, c.w, c.h, om, om.changeAt, now); }
  },
  retry: function (pool, items) {
    if (pool === 'combine') { goTab('combine'); cq.start(items); scrollToId('cbqCard'); }
    else if (pool === 'verb') { goTab('omit'); vq.start(items); scrollToId('vbqCard'); }
    else { goTab('pick'); pq.start(items); }
  }
};
return {
  cbPick: cbPick, cbStep: cbStep, cbReplay: cbReplay,
  _: { CB: CB, CQ: CQ, RP: RP, PK: PK, OM: OM, VQ: VQ, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, cb: cb, om: om, cq: cq, pq: pq, vq: vq,
    cbPlain: cbPlain, cbToks: cbToks, omPlain: omPlain, omToks: omToks, pkFull: pkFull, cbRender: cbRender, omRender: omRender,
    drawCombine: drawCombine, drawPick: drawPick, drawOmit: drawOmit, allEn: allEn }
};
})();
