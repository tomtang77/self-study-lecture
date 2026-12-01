/* ===== 7. 練習模組 ===== */
function normAns(s) {
  return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.!?。]+$/, '').replace(/\s+/g, ' ').trim();
}
function onEnter(el, fn) { el.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); fn(); } }; }

/* --- 五種形式自測（打字） --- */
var vq = { round: [], i: 0, score: 0, checked: false, rec: null, retry: false, done: false };
function vqMakeRound() {
  var verbs = shuffle(Object.keys(VF)), kinds = ['s', 'ing', 'ed', 'pp'], out = [];
  for (var i = 0; i < 12; i++) out.push({ b: verbs[i % verbs.length], kd: kinds[Math.floor(Math.random() * 4)] });
  return out;
}
function vqStart(items) {
  vq.retry = !!items;
  vq.round = items ? items.slice(0, 12) : vqMakeRound();
  vq.i = 0; vq.score = 0; vq.checked = false; vq.done = false;
  vq.rec = newRec('vf', vq.round.length, vq.retry);
  $('vfTitle').textContent = vq.retry ? '🔁 錯題重練：寫出指定的形式（' + vq.round.length + ' 題）' : '✍️ 自測：寫出指定的形式（每輪 12 題）';
  vqLoad();
}
function vqScore() { $('vfScore').textContent = '⭐ ' + vq.score + ' / ' + (vq.i + (vq.checked ? 1 : 0)) + '　第 ' + (vq.i + 1) + ' / ' + vq.round.length + ' 題'; }
function vqLoad() {
  var it = vq.round[vq.i];
  $('vfQ').innerHTML = '寫出 <span class="big en">' + it.b + '</span>（' + VZH[it.b] + '）的<b style="color:' + KIND[it.kd].color + '">' + KIND[it.kd].name + '</b>（<span class="en">' + KIND[it.kd].short + '</span>）';
  var inp = $('vfInput');
  inp.value = ''; inp.className = 'fill'; inp.disabled = false;
  $('vfFb').innerHTML = '';
  $('vfCheckBtn').disabled = false;
  $('vfNextBtn').disabled = true;
  $('vfNextBtn').textContent = vq.i === vq.round.length - 1 ? '完成這一輪 🏁' : '下一題 ➡';
  vq.checked = false;
  vqScore();
}
function vfCheck() {
  if (vq.checked || vq.done) return;
  var it = vq.round[vq.i], inp = $('vfInput'), user = normAns(inp.value);
  if (!user) { $('vfFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  var ans = forms(it.b)[it.kd], ok = user === ans, info = classify(it.b, ans, it.kd);
  vq.checked = true;
  if (ok) vq.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.disabled = true;
  logItem(vq.rec, { key: 'vf:' + it.b + ':' + it.kd, cat: it.kd + ':' + info.type, b: it.b, kd: it.kd,
    q: it.b + ' → ' + KIND[it.kd].name, user: inp.value.trim(), correct: ans, ok: ok, tip: info.rule });
  $('vfFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確答案是 <span class="en">' + ans + '</span>。</span> ') + esc(info.rule) + '（上方動畫示範給你看）';
  vf.verb = it.b; vf.kind = it.kd; vf.changeAt = performance.now(); vf.playing = false;
  $('vfPlayBtn').textContent = '▶ 依序變身';
  vfRender();
  $('vfCheckBtn').disabled = true;
  $('vfNextBtn').disabled = false;
  vqScore();
}
function vfNext() {
  if (!vq.checked) return;
  if (vq.i < vq.round.length - 1) { vq.i++; vqLoad(); $('vfInput').focus(); return; }
  vq.done = true;
  var pct = Math.round(vq.score / vq.round.length * 100);
  $('vfQ').innerHTML = '<div class="final">🏁 這一輪完成：' + vq.score + ' / ' + vq.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>';
  $('vfFb').innerHTML = '<div class="controls"><button class="btn green" onclick="vqStart()">🔄 再來一輪</button>' +
    '<button class="btn ghost" onclick="switchTab(TAB.rec)">📊 看學習紀錄</button></div>';
  $('vfInput').disabled = true;
  $('vfCheckBtn').disabled = true; $('vfNextBtn').disabled = true;
}

/* --- 三問定時態：解題示範 --- */
var demo = { i: 0, step: -1, playing: false };
function demoQHtml(d, upto) {
  var h = esc(d.q), done = upto >= d.steps.length - 1;
  for (var s = 0; s <= upto; s++) {
    d.steps[s].hl.forEach(function (w) {
      var re = new RegExp('(^|[^A-Za-z>])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])');
      h = h.replace(re, '$1<mark>$2</mark>');
    });
  }
  return h.replace('___', '<span class="blank">' + (done ? esc(d.ans) : '?') + '</span>');
}
function demoRender() {
  buildChips('demoSel', DEMOS.map(function (d, i) { return { k: i, label: '題 ' + (i + 1) + '（' + d.src + '）' }; }), demo.i, function (k) {
    spStop(); demo.i = k; demo.step = -1; demo.playing = false; demoBtn(); demoRender();
  });
  var d = DEMOS[demo.i];
  $('demoQ').innerHTML = srcTag(d.src) + demoQHtml(d, demo.step);
  $('demoSteps').innerHTML = d.steps.map(function (s, i) {
    return '<li class="' + (i <= demo.step ? 'show' : '') + (i === demo.step ? ' cur' : '') + '"><span class="n">' + (i + 1) + '</span>' + s.t + '</li>';
  }).join('');
  $('demoNextBtn').disabled = demo.step >= d.steps.length - 1;
}
function demoBtn() { $('demoPlayBtn').textContent = demo.playing ? '⏸ 暫停' : '▶ 聽講師解題'; }
function demoSay(after) {
  var st = DEMOS[demo.i].steps[demo.step];
  spSeq(st.say, { done: after });
}
function demoStep(d) {
  var n = DEMOS[demo.i].steps.length;
  if (demo.step + d > n - 1 || demo.step + d < -1) return;
  demo.playing = false; demoBtn();
  demo.step += d; demoRender();
  if (demo.step >= 0) demoSay();
}
function demoAuto() {
  if (!demo.playing) return;
  var n = DEMOS[demo.i].steps.length;
  if (demo.step >= n - 1) { demo.playing = false; demoBtn(); return; }
  demo.step++; demoRender();
  demoSay(function () { setTimeout(demoAuto, 500 / SP.rate); });
}
function demoPlay() {
  if (demo.playing) { demo.playing = false; spStop(); demoBtn(); return; }
  if (demo.step >= DEMOS[demo.i].steps.length - 1) { demo.step = -1; demoRender(); }
  demo.playing = true; demoBtn();
  demoAuto();
}
function demoReset() { spStop(); demo.playing = false; demo.step = -1; demoBtn(); demoRender(); }

/* --- 會考演練：選擇題／動詞填空／短文填空 --- */
var pr = { mode: 'mc', list: [], i: 0, score: 0, answered: false, rec: null, retry: false, done: false };
var PR_MODES = [
  { k: 'mc', label: '🎯 選擇題（10 題）' },
  { k: 'fill', label: '✍️ 動詞填空（8 題）' },
  { k: 'cloze', label: '📄 短文填空' }
];
function srcTag(s) { return '<span class="src">' + esc(s) + '</span>'; }
function prModeChips() { buildChips('prMode', PR_MODES, pr.retry ? null : pr.mode, function (k) { prStart(k); }); }
function prStart(mode, items) {
  pr.mode = mode; pr.retry = !!items; pr.i = 0; pr.score = 0; pr.answered = false; pr.done = false;
  if (mode === 'cloze') { prModeChips(); clozeRender(); return; }
  if (items) pr.list = items.slice(0, 10);
  else if (mode === 'mc') pr.list = shuffle(MC.map(function (q, i) { return { type: 'mc', idx: i }; })).slice(0, 10);
  else pr.list = shuffle(FILL.map(function (q, i) { return { type: 'fill', idx: i }; })).slice(0, 8);
  pr.rec = newRec(items ? 'mix' : mode, pr.list.length, !!items);
  prModeChips();
  $('prTitle').textContent = items ? '🔁 錯題重練（' + pr.list.length + ' 題）' : mode === 'mc' ? '🎯 會考選擇題（隨機 10 題）' : '✍️ 動詞填空：用括號內動詞的正確形式（隨機 8 題）';
  prLoad();
}
function prScore() {
  $('prScore').textContent = pr.mode === 'cloze' ? '' : '⭐ ' + pr.score + ' / ' + (pr.i + (pr.answered ? 1 : 0)) + '　第 ' + (pr.i + 1) + ' / ' + pr.list.length + ' 題';
}
function prLoad() {
  var it = pr.list[pr.i];
  pr.answered = false;
  $('prFb').innerHTML = '';
  $('prNextBtn').style.display = '';
  $('prNextBtn').disabled = true;
  $('prNextBtn').textContent = pr.i === pr.list.length - 1 ? '看成績 🏁' : '下一題 ➡';
  if (it.type === 'mc') {
    var q = MC[it.idx];
    $('prBody').innerHTML = '<div class="q en">' + srcTag(q.src) + esc(q.q) + '</div><div class="opt-grid">' +
      q.o.map(function (o, i) { return '<button class="opt en" onclick="prAnswer(' + i + ', this)">(' + 'ABCD'[i] + ') ' + esc(o) + '</button>'; }).join('') + '</div>';
  } else {
    var f = FILL[it.idx];
    $('prBody').innerHTML = '<div class="q en">' + srcTag(f.src) + esc(f.q) + '</div><div class="fill-row">' +
      '<input class="fill" id="prInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="輸入動詞的正確形式">' +
      '<button class="btn green" id="prCheckBtn" onclick="prCheckFill()">✓ 核對</button></div>';
    onEnter($('prInput'), function () { if (pr.answered) prNext(); else prCheckFill(); });
  }
  prScore();
}
function prAnswer(i, btn) {
  if (pr.answered) return;
  var it = pr.list[pr.i], q = MC[it.idx], ok = i === q.a;
  pr.answered = true;
  if (ok) pr.score++;
  var all = $('prBody').querySelectorAll('.opt');
  for (var j = 0; j < all.length; j++) { all[j].disabled = true; if (j === q.a) all[j].classList.add('right'); }
  if (!ok) btn.classList.add('wrong');
  logItem(pr.rec, { key: 'mc:' + it.idx, cat: 'mc', tense: q.t, q: '［' + q.src + '］' + q.q, user: q.o[i], correct: q.o[q.a], ok: ok, tip: q.why });
  prFeedback(ok, q.o[q.a], q.why, q.t);
}
function prCheckFill() {
  if (pr.answered) return;
  var it = pr.list[pr.i], f = FILL[it.idx], inp = $('prInput'), user = normAns(inp.value);
  if (!user) { $('prFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  var ok = f.a.some(function (a) { return normAns(a) === user; });
  pr.answered = true;
  if (ok) pr.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.readOnly = true;
  $('prCheckBtn').disabled = true;
  logItem(pr.rec, { key: 'fill:' + it.idx, cat: 'fill', tense: f.t, q: '［' + f.src + '］' + f.q, user: inp.value.trim(), correct: f.a[0], ok: ok, tip: f.why });
  prFeedback(ok, f.a.join(' ／ '), f.why, f.t);
}
function prFeedback(ok, correct, why, tk) {
  var T = TENSES[tk];
  $('prFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span>' : '<span class="ng">❌ 正確答案：<span class="en">' + esc(correct) + '</span></span>') +
    '　<span class="badge" style="--c:' + T.color + '">' + T.name + '</span><br>' + esc(why);
  $('prNextBtn').disabled = false;
  prScore();
}
function prNext() {
  if (pr.mode === 'cloze') { clozeRender(); return; }
  if (!pr.answered) return;
  if (pr.i < pr.list.length - 1) { pr.i++; prLoad(); var inp = $('prInput'); if (inp) inp.focus(); return; }
  pr.done = true;
  var n = pr.list.length, pct = Math.round(pr.score / n * 100);
  $('prBody').innerHTML = '<div class="final">🏁 完成！' + pr.score + ' / ' + n + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : pct >= 80 ? ' 👍 很不錯！' : ' 💪 再接再厲！') + '</div>' +
    '<div class="controls"><button class="btn green" onclick="prStart(\'' + (pr.retry ? 'mc' : pr.mode) + '\')">🔄 再來一輪</button>' +
    '<button class="btn ghost" onclick="switchTab(TAB.rec)">📊 看學習紀錄、重練錯題</button></div>';
  $('prFb').innerHTML = '';
  $('prNextBtn').style.display = 'none';
  $('prScore').textContent = '';
}
function clozeRender() {
  pr.mode = 'cloze'; pr.answered = false;
  $('prTitle').textContent = '📄 ' + CLOZE.title;
  $('prScore').textContent = '';
  var h = CLOZE.parts.map(function (p) {
    if (typeof p === 'string') return esc(p);
    var b = CLOZE.blanks[p];
    return '<span class="no">(' + (p + 1) + ')</span><input class="fill sm" id="cz' + p + '" autocomplete="off" autocapitalize="off" spellcheck="false"><span class="hintv">(' + b.v + ')</span>';
  }).join('');
  $('prBody').innerHTML = '<div class="hint" style="margin-top:0">用括號內動詞的正確形式填空。先讀完全文，找出每一空的時間線索，再填答案。</div>' +
    '<div class="cloze en">' + h + '</div><div class="controls"><button class="btn green" onclick="clozeCheck()">✓ 核對全部</button></div>';
  $('prFb').innerHTML = '';
  $('prNextBtn').style.display = 'none';
}
function clozeCheck() {
  if (pr.answered) return;
  var empty = CLOZE.blanks.filter(function (b, i) { return !normAns($('cz' + i).value); }).length;
  if (empty && !confirm('還有 ' + empty + ' 格沒填，確定要核對嗎？')) return;
  pr.answered = true;
  var rec = newRec('cloze', CLOZE.blanks.length, false), score = 0, rows = [];
  CLOZE.blanks.forEach(function (b, i) {
    var inp = $('cz' + i), user = normAns(inp.value), ok = b.a.some(function (a) { return normAns(a) === user; });
    if (ok) score++;
    inp.className = 'fill sm ' + (ok ? 'right' : 'wrong'); inp.readOnly = true;
    logItem(rec, { key: 'cloze:' + i, cat: 'cloze', tense: b.t, q: '短文第 ' + (i + 1) + ' 空（' + b.v + '）', user: inp.value.trim() || '（空白）', correct: b.a[0], ok: ok, tip: b.why });
    rows.push('<div>' + (ok ? '✅' : '❌') + ' (' + (i + 1) + ') <b class="en">' + esc(b.a.join(' ／ ')) + '</b>　<span class="badge" style="--c:' + TENSES[b.t].color + '">' + TENSES[b.t].name + '</span>　' + esc(b.why) + '</div>');
  });
  $('prFb').innerHTML = '<div class="final">得分：' + score + ' / ' + CLOZE.blanks.length + '</div>' + rows.join('') +
    '<div class="rule-note">💡 ' + esc(CLOZE.note) + '</div>' +
    '<div class="controls"><button class="btn green" onclick="clozeRender()">🔄 清空再做一次</button></div>';
}
