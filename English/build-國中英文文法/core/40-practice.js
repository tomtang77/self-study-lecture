/* ===== 5. 會考演練（各章共用：解題示範＋選擇題／填空／短文填空） ===== */
function topicBadge(t) {
  var T = CUR.topics && CUR.topics[t];
  return T ? '<span class="badge" style="--c:' + T.color + '">' + T.name + '</span>' : '';
}

/* --- 解題示範 --- */
var demo = { i: 0, step: -1, playing: false };
function DEM() { return CUR.book.demos || []; }
function demoQHtml(d, upto) {
  var h = esc(d.q), done = upto >= d.steps.length - 1;
  for (var s = 0; s <= upto; s++) {
    d.steps[s].hl.forEach(function (w) {
      var re = new RegExp('(^|[^A-Za-z>])(' + esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])');
      h = h.replace(re, '$1<mark>$2</mark>');
    });
  }
  return h.replace('___', '<span class="blank">' + (done ? esc(d.ans) : '?') + '</span>');
}
function demoRender() {
  var D = DEM();
  $('demoCard').style.display = D.length ? '' : 'none';
  if (!D.length) return;
  buildChips('demoSel', D.map(function (d, i) { return { k: i, label: '題 ' + (i + 1) + '（' + d.src + '）' }; }), demo.i, function (k) {
    spStop(); demo.i = k; demo.step = -1; demo.playing = false; demoBtn(); demoRender();
  });
  var d = D[demo.i];
  $('demoQ').innerHTML = srcTag(d.src) + demoQHtml(d, demo.step);
  $('demoSteps').innerHTML = d.steps.map(function (s, i) {
    return '<li class="' + (i <= demo.step ? 'show' : '') + (i === demo.step ? ' cur' : '') + '"><span class="n">' + (i + 1) + '</span>' + s.t + '</li>';
  }).join('');
  $('demoNextBtn').disabled = demo.step >= d.steps.length - 1;
}
function demoBtn() { $('demoPlayBtn').textContent = demo.playing ? '⏸ 暫停' : '▶ 聽講師解題'; }
function demoSay(after) { spSeq(DEM()[demo.i].steps[demo.step].say, { done: after }); }
function demoStep(d) {
  var n = DEM()[demo.i].steps.length;
  if (demo.step + d > n - 1 || demo.step + d < -1) return;
  demo.playing = false; demoBtn();
  demo.step += d; demoRender();
  if (demo.step >= 0) demoSay();
}
function demoAuto() {
  if (!demo.playing) return;
  var n = DEM()[demo.i].steps.length;
  if (demo.step >= n - 1) { demo.playing = false; demoBtn(); return; }
  demo.step++; demoRender();
  demoSay(function () { setTimeout(demoAuto, 500 / SP.rate); });
}
function demoPlay() {
  if (demo.playing) { demo.playing = false; spStop(); demoBtn(); return; }
  if (demo.step >= DEM()[demo.i].steps.length - 1) { demo.step = -1; demoRender(); }
  demo.playing = true; demoBtn();
  demoAuto();
}
function demoReset() { spStop(); demo.playing = false; demo.step = -1; demoBtn(); demoRender(); }

/* --- 選擇題／填空／短文填空 --- */
var pr = { mode: 'mc', list: [], i: 0, score: 0, answered: false, rec: null, retry: false, done: false, cz: 0 };
var PR_N = { mc: 10, fill: 8 };
function BANK() { return CUR.bank || { mc: [], fill: [], clozes: [] }; }
function prModes() {
  var b = BANK(), m = [];
  if (b.mc.length) m.push({ k: 'mc', label: '🎯 選擇題（' + Math.min(PR_N.mc, b.mc.length) + ' 題）' });
  if (b.fill.length) m.push({ k: 'fill', label: '✍️ ' + (b.fillName || '填空') + '（' + Math.min(PR_N.fill, b.fill.length) + ' 題）' });
  (b.sets || []).forEach(function (z, i) { m.push({ k: 'set' + i, label: '📚 ' + z.src + (z.title ? '：' + z.title : '') }); });
  (b.clozes || []).forEach(function (c, i) { m.push({ k: 'cloze' + i, label: '📄 短文填空' + (b.clozes.length > 1 ? ' ' + (i + 1) : '') }); });
  return m;
}
function prModeChips() { buildChips('prMode', prModes(), pr.retry ? null : pr.mode, function (k) { prStart(k); }); }
function prStart(mode, items) {
  var b = BANK();
  pr.mode = mode; pr.retry = !!items; pr.i = 0; pr.score = 0; pr.answered = false; pr.done = false;
  if (/^cloze/.test(mode)) { pr.cz = +mode.slice(5); prModeChips(); clozeRender(); return; }
  if (/^set/.test(mode)) { pr.cz = +mode.slice(3); prModeChips(); setRender(); return; }
  if (items) pr.list = items.slice(0, 10);
  else if (mode === 'mc') pr.list = shuffle(b.mc.map(function (q, i) { return { type: 'mc', idx: i }; })).slice(0, PR_N.mc);
  else pr.list = shuffle(b.fill.map(function (q, i) { return { type: 'fill', idx: i }; })).slice(0, PR_N.fill);
  pr.rec = newRec(items ? 'mix' : mode, pr.list.length, !!items);
  prModeChips();
  $('prTitle').textContent = items ? '🔁 錯題重練（' + pr.list.length + ' 題）' : mode === 'mc' ? '🎯 ' + (b.mcName || '會考選擇題') + '（隨機 ' + pr.list.length + ' 題）'
    : '✍️ ' + (b.fillTitle || '填空：用括號內的提示寫出正確答案') + '（隨機 ' + pr.list.length + ' 題）';
  prLoad();
}
function prScore() {
  $('prScore').textContent = /^(cloze|set)/.test(pr.mode) ? '' : '⭐ ' + pr.score + ' / ' + (pr.i + (pr.answered ? 1 : 0)) + '　第 ' + (pr.i + 1) + ' / ' + pr.list.length + ' 題';
}
function prLoad() {
  var it = pr.list[pr.i], b = BANK();
  pr.answered = false;
  $('prFb').innerHTML = '';
  $('prNextBtn').style.display = '';
  $('prNextBtn').disabled = true;
  $('prNextBtn').textContent = pr.i === pr.list.length - 1 ? '看成績 🏁' : '下一題 ➡';
  if (it.type === 'mc') {
    var q = b.mc[it.idx];
    $('prBody').innerHTML = '<div class="q en">' + srcTag(q.src) + esc(q.q) + '</div><div class="opt-grid">' +
      q.o.map(function (o, i) { return '<button class="opt en" onclick="prAnswer(' + i + ', this)">(' + 'ABCD'[i] + ') ' + esc(o) + '</button>'; }).join('') + '</div>';
  } else {
    var f = b.fill[it.idx];
    $('prBody').innerHTML = '<div class="q en">' + srcTag(f.src) + esc(f.q) + '</div><div class="fill-row">' +
      '<input class="fill" id="prInput" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(b.fillHolder || '輸入正確答案') + '">' +
      '<button class="btn green" id="prCheckBtn" onclick="prCheckFill()">✓ 核對</button></div>';
    onEnter($('prInput'), function () { if (pr.answered) prNext(); else prCheckFill(); });
  }
  prScore();
}
function prAnswer(i, btn) {
  if (pr.answered) return;
  var it = pr.list[pr.i], q = BANK().mc[it.idx], ok = i === q.a;
  pr.answered = true;
  if (ok) pr.score++;
  var all = $('prBody').querySelectorAll('.opt');
  for (var j = 0; j < all.length; j++) { all[j].disabled = true; if (j === q.a) all[j].classList.add('right'); }
  if (!ok) btn.classList.add('wrong');
  logItem(pr.rec, { key: CUR.id + ':mc:' + it.idx, pool: 'pr', data: { type: 'mc', idx: it.idx }, t: q.t, q: '［' + q.src + '］' + q.q, user: q.o[i], correct: q.o[q.a], ok: ok, tip: q.why });
  prFeedback(ok, q.o[q.a], q.why, q.t);
}
function prCheckFill() {
  if (pr.answered) return;
  var b = BANK(), it = pr.list[pr.i], f = b.fill[it.idx], inp = $('prInput'), user = normAns(inp.value);
  if (!user) { $('prFb').innerHTML = '<span class="ng">✏️ 先輸入答案再核對喔！</span>'; return; }
  function nm(s) { s = normAns(s); return b.loose ? s.replace(/[,"“”]/g, '').replace(/\s+/g, ' ').trim() : s; }
  var ok = f.a.some(function (a) { return nm(a) === nm(user); });
  pr.answered = true;
  if (ok) pr.score++;
  inp.className = 'fill ' + (ok ? 'right' : 'wrong'); inp.readOnly = true;
  $('prCheckBtn').disabled = true;
  logItem(pr.rec, { key: CUR.id + ':fill:' + it.idx, pool: 'pr', data: { type: 'fill', idx: it.idx }, t: f.t, q: '［' + f.src + '］' + f.q, user: inp.value.trim(), correct: f.a[0], ok: ok, tip: f.why });
  prFeedback(ok, f.a.join(' ／ '), f.why, f.t);
}
function prFeedback(ok, correct, why, t) {
  $('prFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span>' : '<span class="ng">❌ 正確答案：<span class="en">' + esc(correct) + '</span></span>') +
    '　' + topicBadge(t) + '<br>' + esc(why);
  $('prNextBtn').disabled = false;
  prScore();
}
function prNext() {
  if (/^cloze/.test(pr.mode)) { clozeRender(); return; }
  if (!pr.answered) return;
  if (pr.i < pr.list.length - 1) { pr.i++; prLoad(); var inp = $('prInput'); if (inp) inp.focus(); return; }
  pr.done = true;
  var n = pr.list.length, pct = Math.round(pr.score / n * 100);
  $('prBody').innerHTML = '<div class="final">🏁 完成！' + pr.score + ' / ' + n + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : pct >= 80 ? ' 👍 很不錯！' : ' 💪 再接再厲！') + '</div>' +
    '<div class="controls"><button class="btn green" onclick="prStart(\'' + (pr.retry ? 'mc' : pr.mode) + '\')">🔄 再來一輪</button>' +
    '<button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄、重練錯題</button></div>';
  $('prFb').innerHTML = '';
  $('prNextBtn').style.display = 'none';
  $('prScore').textContent = '';
}
function CZ() { return BANK().clozes[pr.cz]; }
function clozeRender() {
  var Z = CZ();
  pr.mode = 'cloze' + pr.cz; pr.answered = false;
  $('prTitle').textContent = '📄 ' + Z.title;
  $('prScore').textContent = '';
  var h = Z.parts.map(function (p) {
    if (typeof p === 'string') return esc(p);
    var b = Z.blanks[p];
    return '<span class="no">(' + (p + 1) + ')</span><input class="fill sm" id="cz' + p + '" autocomplete="off" autocapitalize="off" spellcheck="false">' + (b.v ? '<span class="hintv">(' + esc(b.v) + ')</span>' : '');
  }).join('');
  $('prBody').innerHTML = '<div class="hint" style="margin-top:0">' + esc(Z.direction || '用括號內提示的正確形式填空。先讀完全文，再一空一空找線索。') + '</div>' +
    '<div class="cloze en">' + h + '</div><div class="controls"><button class="btn green" onclick="clozeCheck()">✓ 核對全部</button></div>';
  $('prFb').innerHTML = '';
  $('prNextBtn').style.display = 'none';
}
function clozeCheck() {
  if (pr.answered) return;
  var Z = CZ();
  var empty = Z.blanks.filter(function (b, i) { return !normAns($('cz' + i).value); }).length;
  if (empty && !confirm('還有 ' + empty + ' 格沒填，確定要核對嗎？')) return;
  pr.answered = true;
  var rec = newRec('cloze', Z.blanks.length, false), score = 0, rows = [];
  Z.blanks.forEach(function (b, i) {
    var inp = $('cz' + i), user = normAns(inp.value), ok = b.a.some(function (a) { return normAns(a) === user; });
    if (ok) score++;
    inp.className = 'fill sm ' + (ok ? 'right' : 'wrong'); inp.readOnly = true;
    logItem(rec, { key: CUR.id + ':cloze' + pr.cz + ':' + i, t: b.t, q: Z.title + ' 第 ' + (i + 1) + ' 空' + (b.v ? '（' + b.v + '）' : ''), user: inp.value.trim() || '（空白）', correct: b.a[0], ok: ok, tip: b.why });
    rows.push('<div>' + (ok ? '✅' : '❌') + ' (' + (i + 1) + ') <b class="en">' + esc(b.a.join(' ／ ')) + '</b>　' + topicBadge(b.t) + '　' + esc(b.why) + '</div>');
  });
  $('prFb').innerHTML = '<div class="final">得分：' + score + ' / ' + Z.blanks.length + '</div>' + rows.join('') +
    (Z.note ? '<div class="rule-note">💡 ' + esc(Z.note) + '</div>' : '') +
    '<div class="controls"><button class="btn green" onclick="clozeRender()">🔄 清空再做一次</button></div>';
}
/* --- 題組：一篇文章配多題（閱讀、克漏字）；text 以空行分段，{n} 是第 n 題的空格；ev 是要標出的證據句 --- */
var pset = { ans: [], rec: null };
function SET() { return BANK().sets[pr.cz]; }
function setPassage(Z, marks) {
  if (Z.html) {
    var hh = Z.html;
    marks.forEach(function (m) { var e = esc(m); if (e && hh.indexOf(e) >= 0) hh = hh.replace(e, '<mark>' + e + '</mark>'); });
    return hh;
  }
  return Z.text.split(/\n\s*\n/).map(function (p) {
    var h = esc(p);
    marks.forEach(function (m) { var e = esc(m); if (e && h.indexOf(e) >= 0) h = h.replace(e, '<mark>' + e + '</mark>'); });
    h = h.replace(/\{(\d+)\}/g, function (_, n) {
      var qi = +n - 1, a = pset.ans[qi], q = Z.qs[qi];
      if (a == null) return '<span class="czb" id="czb' + qi + '">(' + n + ')</span>';
      return '<span class="czb ' + (a === q.a ? 'ok' : 'ng') + '" id="czb' + qi + '">(' + n + ') ' + esc(q.o[a]) + '</span>';
    });
    return '<p' + (/\n/.test(p) ? ' class="pre"' : '') + '>' + h + '</p>';
  }).join('');
}
function setMarks(Z) { return Z.qs.map(function (q, i) { return pset.ans[i] != null ? q.ev : ''; }).filter(Boolean); }
function setRender() {
  var Z = SET();
  pr.mode = 'set' + pr.cz; pr.answered = false;
  pset.ans = Z.qs.map(function () { return null; });
  pset.rec = null;
  $('prTitle').textContent = '📚 ' + Z.src + (Z.title ? '：' + Z.title : '') + '（' + Z.qs.length + ' 題）';
  $('prScore').textContent = '';
  $('prBody').innerHTML = '<div class="hint" style="margin-top:0">' + esc(Z.direction || (Z.kind === 'cloze' ? '先讀完整篇，再一空一空看前後文的線索。選好的答案會直接填進文章裡。' : '先看題目，再回到文章找證據句。答完會把證據句標出來。')) + '</div>' +
    '<div class="passage en" id="setText">' + setPassage(Z, []) + '</div>' +
    Z.qs.map(function (q, i) {
      var long = q.o.some(function (o) { return o.length > 22; });
      return '<div class="setq" id="setq' + i + '">' + (q.lead ? '<div class="passage en lead">' + esc(q.lead) + '</div>' : '') + (CUR.setQHead ? CUR.setQHead(Z, q, i) : '') + '<div class="qh en"><span class="no">' + (Z.no ? Z.no + i : i + 1) + '.</span>' + esc(q.q || '空格 (' + (i + 1) + ')') + '</div>' +
        '<div class="opt-grid' + (long ? ' one' : '') + '">' + q.o.map(function (o, j) { return '<button class="opt en" onclick="setAnswer(' + i + ',' + j + ',this)">(' + 'ABCD'[j] + ') ' + esc(o) + '</button>'; }).join('') + '</div>' +
        '<div class="fb" id="setfb' + i + '"></div></div>';
    }).join('');
  $('prFb').innerHTML = '';
  $('prNextBtn').style.display = 'none';
}
function setAnswer(i, j, btn) {
  if (pset.ans[i] != null) return;
  var Z = SET(), q = Z.qs[i], ok = j === q.a;
  pset.ans[i] = j;
  if (!pset.rec) pset.rec = newRec('set', Z.qs.length, false);
  var all = $('setq' + i).querySelectorAll('.opt');
  for (var k = 0; k < all.length; k++) { all[k].disabled = true; if (k === q.a) all[k].classList.add('right'); }
  if (!ok) btn.classList.add('wrong');
  $('setText').innerHTML = setPassage(Z, setMarks(Z));
  if (CUR.onSetAnswer) CUR.onSetAnswer(Z, pset.ans);
  $('setfb' + i).innerHTML = (ok ? '<span class="ok">✅ 答對了！</span>' : '<span class="ng">❌ 正確答案：(' + 'ABCD'[q.a] + ') <span class="en">' + esc(q.o[q.a]) + '</span></span>') + '　' + topicBadge(q.t) + '<br>' + esc(q.why);
  logItem(pset.rec, { key: CUR.id + ':set' + pr.cz + ':' + i, t: q.t, q: '［' + Z.src + '］' + (Z.title ? Z.title + '・' : '') + (q.q || '第 ' + (i + 1) + ' 空'), user: q.o[j], correct: q.o[q.a], ok: ok, tip: q.why });
  if (pset.ans.every(function (a) { return a != null; })) {
    var sc = Z.qs.filter(function (x, n) { return pset.ans[n] === x.a; }).length;
    $('prFb').innerHTML = '<div class="final">🏁 得分：' + sc + ' / ' + Z.qs.length + (sc === Z.qs.length ? ' 🎉 全對！' : '') + '</div>' +
      (Z.note ? '<div class="rule-note">💡 ' + esc(Z.note) + '</div>' : '') +
      '<div class="controls"><button class="btn green" onclick="setRender()">🔄 再做一次</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  }
}
function prMount() {
  demo.i = 0; demo.step = -1; demo.playing = false; demoBtn();
  $('demoTitle').textContent = CUR.demoTitle || '🧭 會考真題解題示範';
  $('demoHint').innerHTML = CUR.demoHint || '';
  $('prTips').innerHTML = CUR.prTips || '';
  $('prTips').style.display = CUR.prTips ? '' : 'none';
  demoRender();
  var m = prModes();
  $('prCard').style.display = m.length ? '' : 'none';
  if (m.length) prStart(m[0].k);
}
