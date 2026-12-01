/* ===== 寫作章共用：句子變身（字卡對齊）、語塊排序練習、6W 構思導圖 ===== */

/* --- 句子變身：'[I|s] have [a friend|n].' → 字卡；[文字|標記] 的 id 就是標記，其他字 id = pre + 序號 --- */
function wTok(src, pre) {
  var out = [], n = 0, re = /\[([^\]|]+)\|(\w+)\]|(\S+)/g, m;
  while ((m = re.exec(src))) {
    if (m[1]) out.push({ id: m[2], t: m[1], tag: m[2].replace(/\d+$/, '') });
    else splitWords(m[3]).forEach(function (q) { n++; out.push(q.punct ? { id: pre + 'p' + n, t: q.punct, punct: true } : { id: pre + n, t: q }); });
  }
  return out;
}
/* 把結果句的字對回原句：有標記的看 id，其他字找同一個字（不分大小寫；map 可指定 lives ← live）；
   找不到的是新加的字（nw），原句沒用到的是要刪掉的字（drop） */
function wAlign(srcs, out, map) {
  var all = [], used = {}, prev = null;
  srcs.forEach(function (L, li) { L.forEach(function (k, i) { all.push({ k: k, li: li, i: i }); }); });
  out.forEach(function (k, j) {
    if (k.tag) {
      var hit = all.filter(function (x) { return x.k.id === k.id; })[0];
      if (hit) { used[k.id] = true; prev = hit; } else k.nw = true;
      return;
    }
    var lo = k.t.toLowerCase(), alt = map && map[k.t] ? map[k.t].toLowerCase() : null;
    var cand = all.filter(function (x) { return !x.k.tag && !used[x.k.id] && (x.k.t.toLowerCase() === lo || x.k.t.toLowerCase() === alt); });
    cand.sort(function (a, b) { return (a.k.t.toLowerCase() === lo ? 0 : 1) - (b.k.t.toLowerCase() === lo ? 0 : 1); });
    var pick = (prev && cand.filter(function (x) { return x.li === prev.li && x.i === prev.i + 1; })[0]) || cand[0];
    if (pick) { k.id = pick.k.id; used[k.id] = true; prev = pick; }
    else { k.id = 'nw' + j; k.nw = true; }
  });
  all.forEach(function (x) { x.k.drop = !used[x.k.id]; });
  return out;
}
/* 字卡上色：sty[標記] = { c, lb, f }；on = 是否顯示顏色；strike = 是否劃掉要刪的字 */
function wPaint(toks, sty, on, strike) {
  return toks.map(function (k) {
    if (k.punct) return { id: k.id, t: k.t, c: null, x: strike && k.drop };
    var S = k.tag ? (sty[k.tag] || {}) : k.nw ? (sty._new || { c: C.primary, f: true }) : {};
    var col = on && S.c ? S.c : C.border;
    return { id: k.id, t: k.t, c: col, f: on && !!S.f, lb: on ? S.lb || '' : '', x: strike && k.drop };
  });
}
/* 依位置表變身：P0、P1 = { id: { x, y, k } } */
function wMorph(ctx, P0, P1, a, f) {
  var m = easeOut(clamp(a, 0, 1));
  Object.keys(P0).forEach(function (id) {
    if (P1[id]) return;
    var p = P0[id], u = clamp(a / 0.45, 0, 1);
    if (u < 1) drawTok(ctx, p.k, p.x, p.y + u * f * 1.2, f, 1 - u, 1);
  });
  Object.keys(P1).forEach(function (id) {
    var p1 = P1[id], p0 = P0[id];
    if (!p0) { var u = clamp((a - 0.45) / 0.55, 0, 1); if (u > 0) drawTok(ctx, p1.k, p1.x, p1.y, f, u, easeOutBack(u)); return; }
    var moved = Math.abs(p0.x - p1.x) + Math.abs(p0.y - p1.y) > 2, lift = moved ? Math.sin(m * Math.PI) * f * 0.8 : 0;
    var k = m < 0.5 ? p0.k : p1.k, v = p0.k.t !== p1.k.t ? Math.abs(m - 0.5) * 2 : 1;
    drawTok(ctx, k, lerp(p0.x, p1.x, m), lerp(p0.y, p1.y, m) - lift, f, 0.35 + 0.65 * v, 0.85 + 0.15 * v);
  });
}
function wRows(ctx, toks, f, maxW) { return cardRows(cardWidths(ctx, toks, f), maxW, f * 0.4, toks).length; }
function wPlain(src) { return markPlain(src); }
/* 句子變身動畫：d = { src: [句1, 句2?], out, map?, cue（標題）, hint（第 1 步提示）, tip（最後）}；sty = 字卡顏色
   step 0 原句 → 1 標出關鍵字、新字出場 → 2 劃掉要刪的字 → 3 合成新句 */
function wPrep(d) {
  if (d._t) return d._t;
  var S = d.src.map(function (s, i) { return wTok(s, 's' + i + '_'); }), O = wTok(d.out, 'o_');
  wAlign(S, O, d.map);
  d._t = { S: S, O: O, N: O.filter(function (k) { return k.nw && !k.punct; }) };
  return d._t;
}
function drawWMorph(ctx, w, h, d, sty, step, stepAt, now) {
  var k = textK(w, h), a = easeOut(clamp((now - stepAt) / 900, 0, 1)), T = wPrep(d), mw = w * 0.9;
  fitFont(ctx, d.cue, 21 * k + 4, w * 0.9, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.cue, w / 2, h * 0.06);
  var lists = T.S.map(function (L) { return wPaint(L, sty, true, true); }), outP = wPaint(T.O, sty, true, false), newP = wPaint(T.N, sty, true, false);
  var f = 26 * k + 6;
  for (var n = 0; n < 14; n++) {
    var rs = lists.concat([outP]).map(function (L) { return wRows(ctx, L, f, mw); }), tooWide = lists.concat([outP]).some(function (L) { return Math.max.apply(null, cardWidths(ctx, L, f)) > mw; });
    var need = (rs.reduce(function (s, r) { return s + r; }, 0) + (T.N.length ? 1 : 0)) * f * 2.9 + f * 3.2;
    if (!tooWide && need <= h * 0.78 && Math.max.apply(null, rs) <= 2) break;
    f *= 0.92;
  }
  var lh = f * 2.9, y = h * 0.13 + f * 1.1, P0 = {}, tops = [];
  T.S.forEach(function (L, i) {
    var r = wRows(ctx, lists[i], f, mw), cy = y + (r - 1) * lh / 2;
    tops.push(cy);
    var lay = cardLayout(ctx, wPaint(L, sty, step >= 1, step >= 2), w / 2, cy, f, mw, lh);
    Object.keys(lay).forEach(function (id) { P0[id] = lay[id]; });
    y += r * lh;
  });
  var midY = y + f * 0.3;
  if (T.N.length) { var ln = cardLayout(ctx, newP, w / 2, midY, f, mw, lh); Object.keys(ln).forEach(function (id) { P0[id] = ln[id]; }); y += lh; }
  var ro = wRows(ctx, outP, f, mw), outY = h * 0.58 - (ro - 1) * lh / 2;
  var P1 = cardLayout(ctx, outP, w / 2, outY, f, mw, lh);
  if (step < 3) {
    Object.keys(P0).forEach(function (id) {
      var p = P0[id], isNew = id.indexOf('nw') === 0 || T.N.some(function (q) { return q.id === id; });
      if (isNew) {
        if (step < 1) return;
        var u = step === 1 ? clamp((now - stepAt - 300) / 600, 0, 1) : 1;
        if (u > 0) drawTok(ctx, p.k, p.x, p.y, f, u, easeOutBack(u));
      } else drawTok(ctx, p.k, p.x, p.y, f, 1, 1);
    });
    if (step >= 1 && d.hint) {
      ctx.save(); ctx.globalAlpha = step === 1 ? a : 1;
      pill(ctx, '💡 ' + d.hint, w / 2, T.N.length ? midY + f * 2.2 : midY + f * 0.4, C.warning, 15 * k + 4, 6, w - 6);
      ctx.restore();
    }
  } else {
    ctx.save(); ctx.globalAlpha = 0.55;
    d.src.forEach(function (s, i) {
      var t = (d.src.length > 1 ? (i ? '② ' : '① ') : d.lab0 || '原句：') + wPlain(s);
      fitFont(ctx, t, 15 * k + 3, w * 0.9, false, true); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.fillText(t, w / 2, h * 0.14 + i * (18 * k + 8));
    });
    ctx.restore();
    var q0 = {};
    Object.keys(P0).forEach(function (id) { var p = P0[id]; q0[id] = { x: p.x, y: p.y, w: p.w, k: p.k }; });
    wMorph(ctx, q0, P1, a, f);
    if (d.tip && a > 0.6) { ctx.save(); ctx.globalAlpha = (a - 0.6) / 0.4; pill(ctx, '🔑 ' + d.tip, w / 2, h * 0.94, C.primary, 15 * k + 4, 6, w - 6); ctx.restore(); }
  }
}

/* --- 語塊排序：點字塊排成句子（可放干擾字塊）；c = { p, items, n, type, pool, name, title, chunks(d), extra(d)?, alts(d)?, qHtml(d), qText(d), t(d), cat(d)?, why(d) } --- */
var BZ = {};
function wJoin(arr) { return arr.join(' ').replace(/\s+([.,!?;:])/g, '$1'); }
function wNorm(s) { return normAns(s).replace(/[,"“”]/g, '').replace(/\s+/g, ' ').trim(); }
function makeBuild(c) {
  var q = { round: [], i: 0, score: 0, tiles: [], picked: [], done: false, rec: null, retry: false, over: false }, P = c.p;
  function el(s) { return $(P + s); }
  function full(d) { return wJoin(c.chunks(d)); }
  q.cur = function () { return c.items[q.round[q.i]]; };
  q.start = function (items) {
    var n = c.n || 8;
    q.retry = !!items;
    q.round = items ? items.map(function (d) { return d.i; }).filter(function (i) { return i < c.items.length; }).slice(0, n)
      : shuffle(c.items.map(function (d, i) { return i; })).slice(0, n);
    q.i = 0; q.score = 0; q.over = false;
    q.rec = newRec(c.type, q.round.length, q.retry);
    el('Title').textContent = q.retry ? '🔁 錯題重練：' + c.name + '（' + q.round.length + ' 題）' : c.title;
    q.load();
  };
  q.load = function () {
    var d = q.cur(), base = c.chunks(d).filter(function (t) { return !/^[.,!?]$/.test(t); });
    var tiles = base.map(function (t) { return { t: t }; }).concat((c.extra ? c.extra(d) : []).map(function (t) { return { t: t, bad: true }; }));
    for (var r = 0; r < 6; r++) { tiles = shuffle(tiles); if (tiles.map(function (x) { return x.t; }).join(' ') !== base.join(' ')) break; }
    q.tiles = tiles; q.picked = []; q.done = false;
    el('Q').innerHTML = c.qHtml(d);
    el('Fb').innerHTML = '';
    el('CheckBtn').disabled = false; el('NextBtn').disabled = true; el('NextBtn').style.display = '';
    el('NextBtn').textContent = q.i === q.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
    q.render();
  };
  q.punct = function () { var ch = c.chunks(q.cur()), last = ch[ch.length - 1]; return /^[.,!?]$/.test(last) ? last : ''; };
  q.user = function () { return wJoin(q.picked.map(function (j) { return q.tiles[j].t; })) + q.punct(); };
  q.render = function () {
    var A = el('Ans');
    A.className = 'bt-ans en' + (q.done ? (q.lastOk ? ' ok' : ' ng') : '');
    A.innerHTML = q.picked.length ? q.picked.map(function (j, pos) { return '<button class="tile" onclick="BZ.' + P + '.unpick(' + pos + ')"' + (q.done ? ' disabled style="opacity:1"' : '') + '>' + esc(q.tiles[j].t) + '</button>'; }).join('') + (q.punct() ? '<b style="font-size:22px">' + q.punct() + '</b>' : '')
      : '<span class="ph">👇 依照順序點下面的字塊，排成一個句子（點上面的字塊可以放回去）</span>';
    el('Bank').innerHTML = q.tiles.map(function (x, j) { return '<button class="tile"' + (q.done || q.picked.indexOf(j) >= 0 ? ' disabled' : '') + ' onclick="BZ.' + P + '.pick(' + j + ')">' + esc(x.t) + '</button>'; }).join('');
    el('Score').textContent = '⭐ ' + q.score + ' / ' + (q.i + (q.done ? 1 : 0)) + '　第 ' + (q.i + 1) + ' / ' + q.round.length + ' 題';
  };
  q.pick = function (j) { if (q.done || q.over || q.picked.indexOf(j) >= 0) return; q.picked.push(j); q.render(); };
  q.unpick = function (pos) { if (q.done) return; q.picked.splice(pos, 1); q.render(); };
  q.clear = function () { if (q.done) return; q.picked = []; q.render(); };
  q.check = function () {
    if (q.done || q.over) return;
    if (!q.picked.length) { el('Fb').innerHTML = '<span class="ng">✏️ 先把字塊排好再核對喔！</span>'; return; }
    var d = q.cur(), idx = q.round[q.i], user = q.user(), right = full(d);
    var ok = [right].concat(c.alts ? c.alts(d) : []).some(function (s) { return wNorm(s) === wNorm(user); });
    q.done = true; q.lastOk = ok; if (ok) q.score++;
    var it = { key: CUR.id + ':' + c.pool + ':' + idx, pool: c.pool, data: { i: idx }, t: c.t(d), q: c.qText(d), user: user, correct: right, ok: ok, tip: c.why(d) };
    if (c.cat) it.cat = c.cat(d);
    logItem(q.rec, it);
    el('Fb').innerHTML = (ok ? '<span class="ok">✅ 排對了！</span> ' : '<span class="ng">❌ 正確是：</span><span class="en"><b>' + esc(right) + '</b></span><br>') +
      sayBtn(enKey(right)) + esc(c.why(d));
    el('CheckBtn').disabled = true; el('NextBtn').disabled = false;
    q.render();
  };
  q.next = function () {
    if (!q.done) return;
    if (q.i < q.round.length - 1) { q.i++; q.load(); return; }
    q.over = true;
    var pct = Math.round(q.score / q.round.length * 100);
    el('Q').innerHTML = ''; el('Ans').innerHTML = ''; el('Ans').className = 'bt-ans'; el('Bank').innerHTML = ''; el('NextBtn').style.display = 'none'; el('CheckBtn').disabled = true;
    el('Score').textContent = '';
    el('Fb').innerHTML = '<div class="final">🏁 完成：' + q.score + ' / ' + q.round.length + '（' + pct + '%）' + (pct === 100 ? ' 🎉 全對！' : '') + '</div>' +
      '<div class="controls"><button class="btn green" onclick="BZ.' + P + '.start()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
  };
  q.full = full;
  BZ[P] = q;
  return q;
}
function buildCardHtml(p, title) {
  return '<h3><span id="' + p + 'Title">' + title + '</span><span class="score" id="' + p + 'Score"></span></h3>' +
    '<div class="q" id="' + p + 'Q"></div><div id="' + p + 'Ans" class="bt-ans en"></div><div id="' + p + 'Bank" class="bt-bank en"></div>' +
    '<div class="controls"><button class="btn ghost" onclick="BZ.' + p + '.clear()">↺ 全部放回</button><button class="btn green" id="' + p + 'CheckBtn" onclick="BZ.' + p + '.check()">✓ 核對</button>' +
    '<button class="btn ghost" id="' + p + 'NextBtn" onclick="BZ.' + p + '.next()">下一題 ➡</button></div><div class="feedback" id="' + p + 'Fb"></div>';
}

/* --- 6W 構思導圖：P = { topic, zh, br: [{ w, q, a, s?, n?, p? }]（最多 6 個）, para, conns?, paraTitle? }
   step 0 題目 → 1 長出 6W 問題 → 2 寫下答案 → 3 長成句子（或標出英文順序 n）→ 4 組成段落 --- */
var PLAN_COLS = ['secondary', 'teal', 'warning', 'purple', 'pink', 'success'];
function planPos(i, w, h) { return { x: w * (i < 3 ? 0.17 : 0.83), y: h * [0.17, 0.5, 0.83][i % 3] }; }
function planMarks(P) {
  var marks = [];
  P.br.forEach(function (b, i) {
    if (!b.p) return;
    var s = P.para.indexOf(b.p);
    if (s >= 0) marks.push({ s: s, e: s + b.p.length, c: C[PLAN_COLS[i]] });
  });
  (P.conns || []).forEach(function (cw) {
    var re = new RegExp('(^|[^A-Za-z])(' + cw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])', 'g'), m;
    while ((m = re.exec(P.para))) marks.push({ s: m.index + m[1].length, e: m.index + m[1].length + cw.length, c: C.primary });
  });
  return marks;
}
function planSent(ctx, text, marks, x, top, mw, f, maxH) {
  for (var t = 0; t < 12 && richHeight(ctx, text, mw, f) > maxH; t++) f *= 0.92;
  return drawRich(ctx, text, x, top, mw, f, marks);
}
function drawPlanMap(ctx, w, h, P, step, a) {
  var k = textK(w, h), cx = w / 2, cy = h / 2, bw = w * 0.3, bh = h * 0.29, cw = w * 0.3, chh = h * 0.22;
  var fade = step >= 4 ? 1 - (step === 4 ? a : 1) * 0.9 : 1;
  ctx.save(); ctx.globalAlpha = fade;
  P.br.forEach(function (b, i) {
    if (step < 1) return;
    var p = planPos(i, w, h), col = C[PLAN_COLS[i]], u = step === 1 ? clamp(a * 1.6 - i * 0.12, 0, 1) : 1;
    if (u <= 0) return;
    var x0 = cx + (i < 3 ? -cw / 2 : cw / 2), x1 = p.x + (i < 3 ? bw / 2 : -bw / 2);
    ctx.strokeStyle = hexA(col, 0.7); ctx.lineWidth = Math.max(2, 3 * k); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, cy); ctx.bezierCurveTo((x0 + x1) / 2, cy, (x0 + x1) / 2, p.y, lerp(x0, x1, u), lerp(cy, p.y, u)); ctx.stroke();
  });
  rr(ctx, cx - cw / 2, cy - chh / 2, cw, chh, 18); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = hexA(C.primary, 0.1); ctx.fill();
  ctx.strokeStyle = C.primary; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  var tl = mmLinesW(ctx, P.topic, cw * 0.88, 22 * k + 4, true, /[A-Za-z]/.test(P.topic) && !/[\u4e00-\u9fff]/.test(P.topic), 2);
  var tf = tl.f, ty = cy - (P.zh ? chh * 0.12 : 0) - (tl.lines.length - 1) * tf * 0.6;
  ctx.fillStyle = C.primary; tl.lines.forEach(function (ln, j) { ctx.fillText(ln, cx, ty + j * tf * 1.2); });
  if (P.zh) { fitFont(ctx, P.zh, 14 * k + 3, cw * 0.88, false); ctx.fillStyle = C.muted; ctx.fillText(P.zh, cx, cy + chh * 0.3); }
  P.br.forEach(function (b, i) {
    if (step < 1) return;
    var p = planPos(i, w, h), col = C[PLAN_COLS[i]], u = step === 1 ? clamp(a * 1.6 - i * 0.12, 0, 1) : 1;
    if (u <= 0) return;
    ctx.save(); ctx.globalAlpha *= u;
    var bx = p.x - bw / 2, by = p.y - bh / 2, pad = 10 * k + 2;
    rr(ctx, bx, by, bw, bh, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.fillStyle = hexA(col, 0.07); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
    var hf = 16 * k + 3;
    fitFont(ctx, b.w, hf, bw * 0.45, true, true); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    var ww = ctx.measureText(b.w).width; ctx.fillText(b.w, bx + pad, by + hf * 1.05);
    fitFont(ctx, b.q, 13 * k + 3, bw - ww - pad * 3 - (b.n ? hf * 1.6 : 0), false); ctx.fillStyle = C.muted; ctx.fillText(b.q, bx + pad * 2 + ww, by + hf * 1.05);
    if (step >= 2) {
      ctx.save(); ctx.globalAlpha *= step === 2 ? a : 1;
      fitFont(ctx, b.a, 17 * k + 3, bw - pad * 2, true, true); ctx.fillStyle = C.text; ctx.fillText(b.a, bx + pad, by + hf * 2.55);
      ctx.restore();
    }
    if (step >= 3) {
      ctx.save(); ctx.globalAlpha *= step === 3 ? a : 1;
      if (b.n) {
        var r = hf * 0.75, nx = bx + bw - pad - r, ny = by + hf * 1.05;
        ctx.beginPath(); ctx.arc(nx, ny, r, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
        ctx.font = font(hf * 0.95, true, true); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(String(b.n), nx, ny + 1);
      }
      if (b.s) { ctx.fillStyle = C.text; planSent(ctx, b.s, [], bx + pad, by + hf * 3.3, bw - pad * 2, 13 * k + 3, bh - hf * 3.3 - pad * 0.6); }
      ctx.restore();
    }
    ctx.restore();
  });
  ctx.restore();
  if (step >= 4) drawParaCard(ctx, w, h, P.paraTitle || '📝 長成段落', P.para, planMarks(P), step === 4 ? a : 1);
}
/* 段落卡：蓋在畫面上，段落文字依 marks 上色 */
function drawParaCard(ctx, w, h, title, para, marks, u) {
  var k = textK(w, h);
  ctx.save(); ctx.globalAlpha = u;
  var px = w * 0.05, pw = w * 0.9, mw = pw - 44 * k - 12, head = 52 * k + 14, foot = 24 * k + 12, avail = h * 0.88 - head - foot, f = Math.min(30 * k + 6, 34);
  for (var t = 0; t < 12 && richHeight(ctx, para, mw, f) > avail; t++) f *= 0.92;
  var ph = Math.min(h * 0.88, head + richHeight(ctx, para, mw, f) + foot), py = (h - ph) / 2 + (1 - u) * 20;
  rr(ctx, px, py, pw, ph, 18); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.primary; ctx.lineWidth = 2.5; ctx.stroke();
  fitFont(ctx, title, 20 * k + 4, pw * 0.9, true); ctx.fillStyle = C.primary; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, w / 2, py + 26 * k + 6);
  planSent(ctx, para, marks, px + 22 * k + 6, py + head, mw, f, avail);
  ctx.restore();
}
/* 在段落裡找片語的位置：phrases = [[片語, 顏色]] */
function paraMarks(para, phrases) {
  var out = [];
  phrases.forEach(function (p) {
    var re = new RegExp('(^|[^A-Za-z])(' + p[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![A-Za-z])'), m = re.exec(para);
    if (m) out.push({ s: m.index + m[1].length, e: m.index + m[1].length + p[0].length, c: p[1] });
  });
  return out;
}
/* 依寬度斷行並縮小字級，回傳 { lines, f } */
function mmLinesW(ctx, text, maxW, f, bold, en, max) {
  for (var t = 0; t < 10; t++) {
    var L = mmLines(ctx, text, maxW, f, bold, en, 9);
    if (L.length <= max) return { lines: L, f: f };
    f *= 0.9;
  }
  return { lines: mmLines(ctx, text, maxW, f, bold, en, max), f: f };
}
