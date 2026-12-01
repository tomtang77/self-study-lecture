/* ===== 互動分頁共用：選擇題小測驗（每輪 n 題、記錄錯題、可錯題重練） =====
   c = { p: DOM 前綴（p+'Title'、'Score'、'Q'、'Opts'、'NextBtn'、'Fb'）, items, n, type: 紀錄類型, pool, name, title,
         opts(d) → 選項字串陣列, ans(d, opts) → 正確選項索引, qHtml(d), qText(d), t(d) 文法點, cat(d)?, why(d), full(d)? 完整英文句, zh(d)?, onAnswer? } */
var QZ = {};
function makeQuiz(c) {
  var q = { round: [], i: 0, score: 0, ans: null, at: 0, rec: null, retry: false, over: false, opts: [] }, P = c.p;
  function el(s) { return $(P + s); }
  function score(n) { el('Score').textContent = '⭐ ' + q.score + ' / ' + n + '　第 ' + (q.i + 1) + ' / ' + q.round.length + ' 題'; }
  q.cur = function () { return c.items[q.round[q.i]]; };
  q.start = function (items) {
    var n = c.n || 10;
    q.retry = !!items;
    q.round = items ? items.map(function (d) { return d.i; }).filter(function (i) { return i < c.items.length; }).slice(0, n)
      : shuffle(c.items.map(function (d, i) { return i; })).slice(0, n);
    q.i = 0; q.score = 0; q.over = false;
    q.rec = newRec(c.type, q.round.length, q.retry);
    el('Title').textContent = q.retry ? '🔁 錯題重練：' + c.name + '（' + q.round.length + ' 題）' : c.title;
    q.load();
  };
  q.load = function () {
    q.ans = null; q.at = performance.now();
    var d = q.cur();
    q.opts = c.opts(d);
    el('Q').innerHTML = c.qHtml(d);
    el('Opts').innerHTML = q.opts.map(function (o, j) { return '<button class="opt en" onclick="QZ.' + P + '.answer(' + j + ', this)">' + esc(o) + '</button>'; }).join('');
    el('Fb').innerHTML = ''; el('NextBtn').disabled = true; el('NextBtn').style.display = '';
    el('NextBtn').textContent = q.i === q.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
    score(q.i);
  };
  q.answer = function (j, btn) {
    if (q.ans != null || q.over) return;
    var idx = q.round[q.i], d = c.items[idx], a = c.ans(d, q.opts), ok = j === a;
    q.ans = j; q.at = performance.now(); if (ok) q.score++;
    el('Opts').querySelectorAll('.opt').forEach(function (b, k) { b.disabled = true; if (k === a) b.classList.add('right'); });
    if (!ok && btn) btn.classList.add('wrong');
    var it = { key: CUR.id + ':' + c.pool + ':' + idx, pool: c.pool, data: { i: idx }, t: c.t(d), q: c.qText(d), user: q.opts[j], correct: q.opts[a], ok: ok, tip: c.why(d) };
    if (c.cat) it.cat = c.cat(d);
    logItem(q.rec, it);
    var full = c.full ? c.full(d) : '';
    el('Fb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(q.opts[a]) + '</span>。</span> ') +
      (full ? sayBtn(enKey(full)) : '') + esc(c.why(d)) + (c.zh ? '　' + esc(c.zh(d)) : '');
    el('NextBtn').disabled = false;
    score(q.i + 1);
    if (c.onAnswer) c.onAnswer(d, idx, ok);
  };
  q.next = function () {
    if (q.ans == null) return;
    if (q.i < q.round.length - 1) { q.i++; q.load(); return; }
    q.over = true;
    var pct = Math.round(q.score / q.round.length * 100);
    el('Q').innerHTML = ''; el('Opts').innerHTML = ''; el('NextBtn').style.display = 'none';
    el('Fb').innerHTML = '<div class="final">🏁 完成：' + q.score + ' / ' + q.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>' +
      '<div class="controls"><button class="btn green" onclick="QZ.' + P + '.start()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  };
  QZ[P] = q;
  return q;
}
/* 表格列：[標題, 說明, 例句（以 / 分隔，每句加 🔊）] */
function sayRows(R) {
  return R.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>'; }).join('');
}
/* 標記句轉字卡：'The story [made|v] [us|o] laugh.'，style[鍵] = { c, lb, f }；沒標記的字是灰框字卡 */
function markToks(src, style) {
  var out = [], n = 0, re = /\[([^\]|]+)\|(\w+)\]|(\S+)/g, m;
  while ((m = re.exec(src))) {
    if (m[1]) { var S = style[m[2]] || {}; out.push({ id: m[2], t: m[1], c: S.c || C.border, f: !!S.f, lb: S.lb || '' }); }
    else splitWords(m[3]).forEach(function (q) { n++; out.push(q.punct ? { id: 'p' + n, t: q.punct, c: null } : { id: 'w' + n, t: q, c: C.border }); });
  }
  return out;
}
function markPlain(src) { return src.replace(/\[([^\]|]+)\|\w+\]/g, '$1'); }
function blankHtml(s, col) { return '<span class="en">' + esc(s).replace('___', '<b style="color:' + (col || C.secondary) + '">_____</b>') + '</span>'; }
