/* ===== 10. 學習紀錄（localStorage） ===== */
var REC_KEY = 'k12-verbtense-records-v1';
var memStore = null;
var recState = { changeAt: 0, stats: null, open: {} };
var REC_TYPES = {
  tutor: { label: '🎧 講師小問題', c: '--secondary' },
  vf:    { label: '✨ 五種形式自測', c: '--success' },
  mc:    { label: '🎯 會考選擇題', c: '--warning' },
  fill:  { label: '✍️ 動詞填空', c: '--purple' },
  cloze: { label: '📄 短文填空', c: '--teal' },
  mix:   { label: '🎯 演練錯題', c: '--warning' }
};
function loadRecs() {
  if (memStore) return memStore;
  try { var s = localStorage.getItem(REC_KEY); memStore = s ? JSON.parse(s) : []; }
  catch (e) { memStore = []; }
  return memStore;
}
function saveRecs(list) {
  memStore = list.slice(-200);
  try { localStorage.setItem(REC_KEY, JSON.stringify(memStore)); }
  catch (e) { $('recStoreNote').textContent = '⚠️ 這個瀏覽器不允許儲存資料，紀錄只會保留到關閉頁面為止。'; }
}
function newRec(type, total, retry) {
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), type: type, retry: retry, start: Date.now(), end: null, total: total, score: 0, items: [] };
}
function logItem(r, it) {
  it.at = Date.now();
  r.items.push(it);
  r.score = r.items.filter(function (x) { return x.ok; }).length;
  r.end = it.at;
  var list = loadRecs().slice(), idx = -1;
  for (var i = 0; i < list.length; i++) if (list[i].id === r.id) idx = i;
  if (idx < 0) list.push(r); else list[idx] = r;
  saveRecs(list);
  if (activeTab === TAB.rec) recRender();
}
function prItemOf(key) {
  var m = /^(mc|fill):(\d+)$/.exec(key);
  if (!m) return null;
  var idx = +m[2];
  return (m[1] === 'mc' ? MC[idx] : FILL[idx]) ? { type: m[1], idx: idx } : null;
}
function wrongPool(list) {
  var all = [], last = {}, p = { pr: [], vf: [] };
  list.forEach(function (r) { r.items.forEach(function (it) { all.push(it); }); });
  all.sort(function (a, b) { return a.at - b.at; });
  all.forEach(function (it) { last[it.key] = it; });
  Object.keys(last).forEach(function (key) {
    var it = last[key];
    if (it.ok) return;
    if (key.indexOf('vf:') === 0) { if (VF[it.b]) p.vf.push({ b: it.b, kd: it.kd }); }
    else { var pi = prItemOf(key); if (pi) p.pr.push(pi); }
  });
  return p;
}
function calcStats(list) {
  var tC = {}, cC = {}, nItems = 0, nOk = 0;
  TENSE_KEYS.forEach(function (tk) { tC[tk] = { att: 0, ok: 0 }; });
  list.forEach(function (r) {
    r.items.forEach(function (it) {
      nItems++; if (it.ok) nOk++;
      var c = r.type === 'vf' ? (cC[it.cat] = cC[it.cat] || { att: 0, ok: 0 }) : tC[it.tense];
      if (!c) return;
      c.att++; if (it.ok) c.ok++;
    });
  });
  return { tC: tC, cC: cC, nItems: nItems, nOk: nOk };
}
function fmtDate(ts) {
  var d = new Date(ts);
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  return d.getFullYear() + '/' + p2(d.getMonth() + 1) + '/' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
}
function statCard(num, label, col) { return '<div class="stat" style="--c:' + col + '"><div class="num">' + num + '</div><div class="lb">' + label + '</div></div>'; }
function recRender() {
  var list = loadRecs(), st = calcStats(list), pool = wrongPool(list);
  recState.stats = st;
  recState.changeAt = performance.now();
  $('recCards').innerHTML =
    statCard(list.length, '作答回合', C.secondary) +
    statCard(st.nItems, '作答題數', C.purple) +
    statCard(st.nItems ? Math.round(st.nOk / st.nItems * 100) + '%' : '—', '整體正確率', C.success) +
    statCard(pool.pr.length + pool.vf.length, '待加強錯題', C.primary);
  $('recRetryPr').textContent = '🔁 重練演練錯題（' + pool.pr.length + '）';
  $('recRetryPr').disabled = !pool.pr.length;
  $('recRetryVf').textContent = '🔁 重練五種形式錯題（' + pool.vf.length + '）';
  $('recRetryVf').disabled = !pool.vf.length;
  recRenderList(list);
}
function recRenderList(list) {
  list = list || loadRecs();
  if (!list.length) {
    $('recList').innerHTML = '<div class="empty">📭 還沒有任何紀錄。跟著講師回答小問題，或到「動詞五種形式」、「會考演練」做練習，成績就會出現在這裡。</div>';
    return;
  }
  var wrongOnly = $('recWrongOnly').checked;
  $('recList').innerHTML = list.slice().reverse().map(function (r) {
    var open = recState.open[r.id], wrong = r.items.filter(function (x) { return !x.ok; }).length;
    var pct = r.items.length ? Math.round(r.score / r.items.length * 100) : 0, T = REC_TYPES[r.type] || REC_TYPES.mc;
    var head = '<div class="rec-head" onclick="recToggle(\'' + r.id + '\')">' +
      '<span class="badge" style="--c:var(' + T.c + ')">' + T.label + '</span>' +
      (r.retry ? '<span class="badge" style="--c:var(--primary)">錯題重練</span>' : '') +
      '<span>' + fmtDate(r.start) + '</span>' +
      '<span class="rs">⭐ ' + r.score + ' / ' + r.items.length + '（' + pct + '%）</span>' +
      '<span class="st">' + (r.items.length >= r.total ? '完成' : '未完成（' + r.items.length + '/' + r.total + ' 題）') + (wrong ? '・錯 ' + wrong + ' 題' : '・全對 🎉') + '</span>' +
      '<span class="arrow">' + (open ? '▲ 收起' : '▼ 回看') + '</span></div>';
    if (!open) return '<div class="rec-row">' + head + '</div>';
    var items = r.items.filter(function (x) { return !wrongOnly || !x.ok; });
    var body = items.length
      ? '<table class="rt"><tr><th>結果</th><th>題目</th><th>你的答案</th><th>正確答案</th><th>說明</th></tr>' + items.map(function (x) {
          return '<tr class="' + (x.ok ? '' : 'ng') + '"><td>' + (x.ok ? '✅' : '❌') + '</td><td>' + esc(x.q) + '</td>' +
            '<td class="en' + (x.ok ? '' : ' ua-ng') + '">' + esc(x.user) + '</td><td class="en"><b>' + esc(x.correct) + '</b></td><td>' + esc(x.tip) + '</td></tr>';
        }).join('') + '</table>'
      : '<div class="empty">這一回合沒有錯題 🎉</div>';
    if (wrong && r.type === 'tutor') body += '<div class="controls"><button class="btn blue" onclick="switchTab(TAB.tutor)">🎧 回到講師講解再聽一次</button></div>';
    else if (wrong && r.type === 'cloze') body += '<div class="controls"><button class="btn blue" onclick="recCloze()">📄 再做一次短文填空</button></div>';
    else if (wrong) body += '<div class="controls"><button class="btn blue" onclick="recRetryRec(\'' + r.id + '\')">🔁 重練這回合的錯題（' + wrong + ' 題）</button></div>';
    return '<div class="rec-row">' + head + '<div class="rec-body">' + body + '</div></div>';
  }).join('');
}
function recToggle(id) { recState.open[id] = !recState.open[id]; recRenderList(); }
function startRetry(type, items) {
  if (!items.length) return;
  if (type === 'vf') {
    switchTab(TAB.vf);
    vqStart(items);
    setTimeout(function () { $('vfQuizCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  } else {
    switchTab(TAB.pr);
    prStart('mc', items);
    setTimeout(function () { $('prCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
  }
}
function recRetry(type) { var p = wrongPool(loadRecs()); startRetry(type, shuffle(p[type])); }
function recRetryRec(id) {
  var r = loadRecs().filter(function (x) { return x.id === id; })[0], seen = {};
  if (!r) return;
  var wrong = r.items.filter(function (x) { if (x.ok || seen[x.key]) return false; seen[x.key] = true; return true; });
  if (r.type === 'vf') startRetry('vf', wrong.filter(function (x) { return VF[x.b]; }).map(function (x) { return { b: x.b, kd: x.kd }; }));
  else startRetry('pr', wrong.map(function (x) { return prItemOf(x.key); }).filter(Boolean));
}
function recCloze() {
  switchTab(TAB.pr); prStart('cloze');
  setTimeout(function () { $('prCard').scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60);
}
function recClear() {
  if (!confirm('確定要清除所有學習紀錄嗎？清除後無法復原。')) return;
  memStore = [];
  try { localStorage.removeItem(REC_KEY); } catch (e) {}
  recState.open = {};
  recRender();
}
function drawBars(ctx, x, y, w, h, title, rows, k, g) {
  var tfs = Math.max(14, 22 * k);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  fitFont(ctx, title, tfs, w, true); ctx.fillStyle = C.text;
  ctx.fillText(title, x, y + tfs * 0.7);
  var top = y + tfs * 1.8, avail = h - tfs * 1.8;
  var has = rows.filter(function (r) { return r.att > 0; }), weakest = null;
  if (!has.length) {
    ctx.textAlign = 'center'; ctx.font = font(Math.max(13, 18 * k)); ctx.fillStyle = C.muted;
    ctx.fillText('還沒有作答紀錄，先去練習吧！', x + w / 2, top + avail * 0.35);
    return;
  }
  has.forEach(function (r) { var a = r.ok / r.att; if (a < 1 && (!weakest || a < weakest.ok / weakest.att)) weakest = r; });
  var rh = Math.min(avail / rows.length, 56 * Math.max(k, 0.6)), fs = Math.max(12, Math.min(18 * k, rh * 0.45));
  var lw = w * 0.4, vw = w * 0.22, tx = x + lw, tw = w - lw - vw - 6;
  rows.forEach(function (r, i) {
    var cy = top + rh * i + rh / 2, acc = r.att ? r.ok / r.att : 0, weak = r === weakest, lab = (weak ? '⚠ ' : '') + r.label;
    ctx.textAlign = 'left'; fitFont(ctx, lab, fs, lw - 8, weak);
    ctx.fillStyle = weak ? C.primary : C.text; ctx.fillText(lab, x, cy);
    var bh = Math.max(10, rh * 0.42);
    rr(ctx, tx, cy - bh / 2, tw, bh, bh / 2); ctx.fillStyle = '#eef1f5'; ctx.fill();
    if (r.att && acc > 0) { rr(ctx, tx, cy - bh / 2, Math.max(bh, tw * acc * g), bh, bh / 2); ctx.fillStyle = r.color; ctx.fill(); }
    var val = r.att ? Math.round(acc * 100) + '%（' + r.ok + '/' + r.att + '）' : '尚無資料';
    ctx.textAlign = 'right'; fitFont(ctx, val, fs, vw, true);
    ctx.fillStyle = r.att ? C.text : C.muted; ctx.fillText(val, x + w, cy);
  });
}
function drawRec(now) {
  var c = fitCanvas('cvRec'); if (!c || !recState.stats) return;
  var ctx = c.ctx, w = c.w, h = c.h, k = Math.min(w / 900, h / 460), st = recState.stats, pad = w * 0.04;
  var g = easeOut(clamp((now - recState.changeAt) / 900, 0, 1));
  var tRows = TENSE_KEYS.map(function (tk) { return { label: TENSES[tk].name, att: st.tC[tk].att, ok: st.tC[tk].ok, color: TENSES[tk].color }; });
  var cRows = CAT_GROUPS.map(function (gr) {
    var att = 0, ok = 0;
    gr.cats.forEach(function (ck) { if (st.cC[ck]) { att += st.cC[ck].att; ok += st.cC[ck].ok; } });
    return { label: gr.label, att: att, ok: ok, color: KIND[gr.kind].color };
  });
  var t1 = '🎯 演練與小問題：各時態正確率', t2 = '✨ 五種形式自測：各拼字規則正確率';
  if (w >= 600) {
    drawBars(ctx, pad, h * 0.04, w / 2 - pad * 1.5, h * 0.92, t1, tRows, k, g);
    drawBars(ctx, w / 2 + pad * 0.5, h * 0.04, w / 2 - pad * 1.5, h * 0.92, t2, cRows, k, g);
  } else {
    drawBars(ctx, pad, h * 0.02, w - pad * 2, h * 0.46, t1, tRows, Math.max(k, 0.6), g);
    drawBars(ctx, pad, h * 0.51, w - pad * 2, h * 0.47, t2, cRows, Math.max(k, 0.6), g);
  }
}
