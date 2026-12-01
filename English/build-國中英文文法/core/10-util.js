/* ===== 1. 全域狀態 ===== */
var dpr = window.devicePixelRatio || 1;
var C = {};
var CH = {};
var META = (function () { var el = document.getElementById('book-meta'); return el ? JSON.parse(el.textContent) : { keys: {}, groups: [] }; })();
var CUR = null;
var activeTab = null;

/* ===== 2. 工具函數（含 dpr 縮放、緩動） ===== */
function $(id) { return document.getElementById(id); }
function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOut(t) { return t * (2 - t); }
function easeOutBack(t) { var c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function hexA(hex, a) {
  var h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return 'rgba(' + parseInt(h.substr(0, 2), 16) + ',' + parseInt(h.substr(2, 2), 16) + ',' + parseInt(h.substr(4, 2), 16) + ',' + a + ')';
}
function normAns(s) {
  return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/[.!?。]+$/, '').replace(/\s+/g, ' ').trim();
}
function onEnter(el, fn) { el.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); fn(); } }; }
function srcTag(s) { return '<span class="src">' + esc(s) + '</span>'; }
var CJK_FONT = '"HarmonyOS Sans","微軟正黑體","Microsoft JhengHei","PingFang TC","Apple Color Emoji","Segoe UI Emoji",sans-serif';
var EN_FONT = '"Segoe UI","Helvetica Neue",Arial,sans-serif';
var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
function font(px, bold, en) { return (bold ? 'bold ' : '') + Math.round(px) + 'px ' + (en ? EN_FONT : CJK_FONT); }
function fitCanvas(id) {
  var cv = $(id);
  if (!cv) return null;
  var r = cv.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  var W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  var ctx = cv.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, r.width, r.height);
  return { ctx: ctx, w: r.width, h: r.height };
}
function rr(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fitFont(ctx, text, size, maxW, bold, en) {
  ctx.font = font(size, bold, en);
  var mw = ctx.measureText(text).width;
  if (mw > maxW) { size = size * maxW / mw; ctx.font = font(size, bold, en); }
  return size;
}
function pill(ctx, text, cx, cy, col, fs, minX, maxX) {
  ctx.font = font(fs, true);
  var tw = ctx.measureText(text).width, pw = tw + fs * 1.3, ph = fs * 1.75;
  if (pw > maxX - minX) { fs = fs * (maxX - minX) / pw; ctx.font = font(fs, true); tw = ctx.measureText(text).width; pw = tw + fs * 1.3; ph = fs * 1.75; }
  cx = clamp(cx, minX + pw / 2, maxX - pw / 2);
  rr(ctx, cx - pw / 2, cy - ph / 2, pw, ph, ph / 2);
  ctx.fillStyle = '#fff'; ctx.fill();
  ctx.fillStyle = hexA(col, 0.12); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
}
/* 多色片段排成一行置中：parts = [[文字, 顏色], …] */
function drawParts(ctx, parts, cx, cy, size, maxW, bold, en) {
  var full = parts.map(function (p) { return p[0]; }).join('');
  fitFont(ctx, full, size, maxW, bold, en);
  var x = cx - ctx.measureText(full).width / 2;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  parts.forEach(function (p) { ctx.fillStyle = p[1]; ctx.fillText(p[0], x, cy); x += ctx.measureText(p[0]).width; });
}
function drawArc(ctx, x0, x1, ay, cy, a, col, dashed, lw) {
  var mx = (x0 + x1) / 2, N = 48, end = Math.floor(N * a);
  if (end < 1) return null;
  ctx.save();
  if (dashed) ctx.setLineDash([10, 7]);
  ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath();
  var px, py;
  for (var i = 0; i <= end; i++) {
    var u = i / N;
    px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1;
    py = (1 - u) * (1 - u) * ay + 2 * (1 - u) * u * cy + u * u * ay;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
  if (a > 0.97) {
    var ang = Math.atan2(ay - cy, x1 - mx), s = lw * 3.2;
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x1, ay);
    ctx.lineTo(x1 - s * Math.cos(ang - 0.45), ay - s * Math.sin(ang - 0.45));
    ctx.lineTo(x1 - s * Math.cos(ang + 0.45), ay - s * Math.sin(ang + 0.45));
    ctx.closePath(); ctx.fill();
  }
  return { x: px, y: py };
}
function drawEmoji(ctx, e, x, y, size, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = '#000';
  ctx.font = Math.round(size) + 'px ' + EMOJI_FONT;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(e, x, y);
  ctx.restore();
}
function drawBand(ctx, cx, ay, bw, bh, col, t, k) {
  if (bw <= 4) return;
  rr(ctx, cx - bw / 2, ay - bh / 2, bw, bh, bh / 2);
  ctx.fillStyle = hexA(col, 0.22); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, 3 * k); ctx.stroke();
  ctx.save(); rr(ctx, cx - bw / 2, ay - bh / 2, bw, bh, bh / 2); ctx.clip();
  ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, 3 * k); ctx.beginPath();
  for (var xx = cx - bw / 2; xx <= cx + bw / 2; xx += 3) {
    var yy = ay + Math.sin(xx * 0.09 - t * 6) * bh * 0.22;
    if (xx === cx - bw / 2) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
  }
  ctx.stroke(); ctx.restore();
}
function drawBar(ctx, x0, x1, ay, bh, col, a, k) {
  var xe = lerp(x0, x1, a);
  if (xe - x0 < 3) return xe;
  rr(ctx, x0, ay - bh / 2, xe - x0, bh, bh / 2);
  ctx.fillStyle = hexA(col, 0.3); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = Math.max(2, 2.5 * k); ctx.stroke();
  ctx.beginPath(); ctx.arc(x0, ay, bh * 0.38, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
  if (a >= 0.99) {
    var s = bh * 0.75;
    ctx.beginPath(); ctx.moveTo(x1 + s * 0.7, ay); ctx.lineTo(x1 - s * 0.2, ay - s * 0.7); ctx.lineTo(x1 - s * 0.2, ay + s * 0.7);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  }
  return xe;
}
function drawTile(ctx, cx, cy, s, ch, fill, stroke, tc, alpha, sy, fsz, rot) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.scale(1, Math.max(sy, 0.02));
  rr(ctx, -s / 2, -s / 2 + 4, s, s, s * 0.2); ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fill();
  rr(ctx, -s / 2, -s / 2, s, s, s * 0.2); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = stroke; ctx.stroke();
  ctx.fillStyle = tc; ctx.font = font(fsz, true, true);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ch, 0, fsz * 0.04);
  ctx.restore();
}
/* 英文字卡（句子成分、詞組拆解等共用）：回傳寬度 */
function wordCard(ctx, text, x, cy, fs, col, filled, alpha) {
  ctx.font = font(fs, true, true);
  var w = ctx.measureText(text).width + fs * 0.9, h = fs * 1.8;
  ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
  rr(ctx, x, cy - h / 2, w, h, fs * 0.4);
  ctx.fillStyle = filled ? col : '#fff'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = filled ? '#fff' : C.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x + fs * 0.45, cy + 1);
  ctx.restore();
  return w;
}
/* 字卡句子：toks = [{ id, t, c(顏色；null = 純文字標點), f(實心), lb(下方標籤), x(劃掉) }] */
function cardWidths(ctx, toks, f) {
  ctx.font = font(f, true, true);
  return toks.map(function (k) { return ctx.measureText(k.t).width + (k.c ? f * 0.9 : f * 0.1); });
}
function cardRows(ws, maxW, g, toks) {
  var rows = [[]], rw = 0;
  ws.forEach(function (w, i) {
    var r = rows[rows.length - 1];
    if (r.length && rw + g + w > maxW && !(toks && !toks[i].c)) { rows.push([]); r = rows[rows.length - 1]; rw = 0; }
    rw += (r.length ? g : 0) + w; r.push(i);
  });
  return rows;
}
/* 找出能把每組字卡排成最多 maxRows 行的字級 */
function cardFit(ctx, lists, fs, maxW, maxRows) {
  var f = fs;
  for (var n = 0; n < 12; n++) {
    var ok = lists.every(function (toks) {
      var ws = cardWidths(ctx, toks, f);
      return Math.max.apply(null, ws.concat([0])) <= maxW && cardRows(ws, maxW, f * 0.4, toks).length <= (maxRows || 2);
    });
    if (ok) break;
    f *= 0.9;
  }
  return f;
}
/* 同上，另外限制整塊高度（行距 lhK × 字級，最後一行含標籤約 2.7 × 字級）與行數 */
function cardFitBox(ctx, lists, fs, maxW, maxH, lhK, maxRows) {
  var f = fs;
  lhK = lhK || 3.2; maxRows = maxRows || 3;
  for (var n = 0; n < 16; n++) {
    var rows = 1, wide = false;
    lists.forEach(function (toks) {
      var ws = cardWidths(ctx, toks, f);
      if (Math.max.apply(null, ws.concat([0])) > maxW) wide = true;
      rows = Math.max(rows, cardRows(ws, maxW, f * 0.4, toks).length);
    });
    if (!wide && rows <= maxRows && (rows - 1) * lhK * f + 2.7 * f <= maxH) break;
    f *= 0.92;
  }
  return f;
}
function cardLayout(ctx, toks, cx, cy, f, maxW, lh) {
  var ws = cardWidths(ctx, toks, f), g = f * 0.4, rows = cardRows(ws, maxW, g, toks), pos = {};
  var y0 = cy - (rows.length - 1) * lh / 2;
  rows.forEach(function (r, ri) {
    var tw = r.reduce(function (s, i) { return s + ws[i]; }, 0) + g * (r.length - 1), x = cx - tw / 2;
    r.forEach(function (i, j) {
      var k = toks[i];
      if (!k.c && j > 0) x -= g;
      pos[k.id] = { x: x, y: y0 + ri * lh, w: ws[i], k: k };
      x += ws[i] + g;
    });
  });
  return pos;
}
function drawTok(ctx, k, x, y, f, alpha, sc) {
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  if (!k.c) {
    ctx.font = font(f, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(k.t, x, y + 1); ctx.restore(); return;
  }
  var w = cardWidths(ctx, [k], f)[0];
  if (sc && sc !== 1) { ctx.translate(x + w / 2, y); ctx.scale(sc, sc); ctx.translate(-x - w / 2, -y); }
  if (k.x) ctx.globalAlpha *= 0.4;
  wordCard(ctx, k.t, x, y, f, k.c, k.f);
  if (k.x) {
    ctx.strokeStyle = C.primary; ctx.lineWidth = Math.max(2, f * 0.12); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 3, y + f * 0.1); ctx.lineTo(x + w + 3, y - f * 0.1); ctx.stroke();
  }
  if (k.lb) {
    ctx.font = font(f * 0.58, true); ctx.fillStyle = k.c; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    ctx.fillText(k.lb, x + w / 2, y + f * 1.12);
  }
  ctx.restore();
}
/* from → to 的變身動畫：同 id 的卡片移動（換字時中途換），不見的淡出、新的彈出；a = 0~1 */
function drawMorph(ctx, from, to, a, cx, cy, f, maxW, lh) {
  var P0 = from ? cardLayout(ctx, from, cx, cy, f, maxW, lh) : {}, P1 = cardLayout(ctx, to, cx, cy, f, maxW, lh);
  var m = easeOut(clamp(a, 0, 1));
  Object.keys(P0).forEach(function (id) {
    if (P1[id]) return;
    var p = P0[id], u = clamp(a / 0.45, 0, 1);
    if (u < 1) drawTok(ctx, p.k, p.x, p.y + u * f * 1.2, f, 1 - u, 1);
  });
  Object.keys(P1).forEach(function (id) {
    var p1 = P1[id], p0 = P0[id];
    if (!p0) {
      var u = clamp((a - 0.45) / 0.55, 0, 1);
      if (u > 0) drawTok(ctx, p1.k, p1.x, p1.y, f, u, easeOutBack(u));
      return;
    }
    var moved = Math.abs(p0.x - p1.x) + Math.abs(p0.y - p1.y) > 2, lift = moved ? Math.sin(m * Math.PI) * f * 1.6 : 0;
    var k = m < 0.5 ? p0.k : p1.k;
    if (p0.k.t !== p1.k.t) {
      var v = Math.abs(m - 0.5) * 2;
      drawTok(ctx, k, lerp(p0.x, p1.x, m), lerp(p0.y, p1.y, m) - lift, f, 0.35 + 0.65 * v, 0.85 + 0.15 * v);
    } else drawTok(ctx, k, lerp(p0.x, p1.x, m), lerp(p0.y, p1.y, m) - lift, f, 1, 1);
  });
}
/* 句子切成字，標點另成 {punct} */
function splitWords(text) {
  var out = [];
  text.split(' ').forEach(function (p) {
    var m = /^(.*?)([.,!?;:]+)?$/.exec(p);
    if (m[1]) out.push(m[1]);
    if (m[2]) out.push({ punct: m[2] });
  });
  return out;
}
function cardTop(p, f) { return p.y - f * 0.9; }
/* 從 p0 卡片指到 p1 卡片：同一行畫拱形；不同行從行與行之間穿過去（避開下方標籤） */
function linkArrow(ctx, p0, p1, f, a, col) {
  if (a <= 0 || !p0 || !p1) return;
  var x0 = p0.x + p0.w / 2, x1 = p1.x + p1.w / 2, lw = Math.max(2, f * 0.12);
  if (Math.abs(p0.y - p1.y) < 2) { var y = cardTop(p0, f) - 3; drawArc(ctx, x0, x1, y, y - Math.max(f * 1.6, Math.abs(x1 - x0) * 0.18), a, col, false, lw); return; }
  var up = p1.y < p0.y, ys = up ? cardTop(p0, f) - 3 : p0.y + f * 1.9, ye = up ? p1.y + f * 1.9 : cardTop(p1, f) - 3;
  var cx = (x0 + x1) / 2, cy = (ys + ye) / 2 + (up ? -1 : 1) * f * 0.3, N = 40, end = Math.floor(N * a), px = x0, py = ys, qx = x0, qy = ys;
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.setLineDash([f * 0.35, f * 0.25]); ctx.beginPath();
  for (var i = 0; i <= end; i++) {
    var u = i / N; qx = px; qy = py;
    px = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1; py = (1 - u) * (1 - u) * ys + 2 * (1 - u) * u * cy + u * u * ye;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke(); ctx.setLineDash([]);
  if (a > 0.97) {
    var ang = Math.atan2(py - qy, px - qx), s = lw * 3.2;
    ctx.beginPath(); ctx.moveTo(px, py);
    ctx.lineTo(px - s * Math.cos(ang - 0.45), py - s * Math.sin(ang - 0.45));
    ctx.lineTo(px - s * Math.cos(ang + 0.45), py - s * Math.sin(ang + 0.45));
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/* 字卡組成的句子文字（標點不加空格） */
function toksText(toks) {
  return toks.reduce(function (s, k) { return s + (s && k.c ? ' ' : (s && !/^[.,!?]/.test(k.t) ? ' ' : '')) + k.t; }, '');
}
/* 對照面板：s = { title, cols: [{ h, c(顏色鍵), rows: [[emoji, 文字, 'ok'|'ng'|'', 註解]] }], hl: [欄, 列], stack(上下排) }；逐列出場 */
/* 文字用的縮放係數：窄螢幕不要跟著畫布一起縮到看不見 */
function textK(w, h) { return Math.max(Math.min(w / 900, h / 420), Math.min(w / 560, h / 400, 0.7)); }
function drawPanel(ctx, w, h, s, startAt, now) {
  var k = textK(w, h), cols = s.cols, nc = cols.length, gap = w * 0.025, stack = (s.stack || w < 560) && nc > 1;
  var top = s.title ? h * 0.15 : h * 0.04, ch = h - top - h * 0.03;
  if (s.title) {
    fitFont(ctx, s.title, 24 * k + 4, w * 0.92, true);
    ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(s.title, w / 2, top * 0.5);
  }
  var maxR = Math.max.apply(null, cols.map(function (c) { return c.rows.length; })), n = 0;
  var allR = cols.reduce(function (a, c) { return a + c.rows.length; }, 0);
  var hh = stack ? Math.min(ch / (allR + nc * 1.2), 24 * k + 8) * 1.2 : 44 * k + 12;
  var cw = stack ? w - gap * 2 : (w - gap * (nc + 1)) / nc;
  var rh = stack ? (ch - gap * (nc - 1) - hh * nc) / Math.max(allR, 1) : Math.min((ch - 40 * k - 10) / Math.max(maxR, 1), 62 * k + 8);
  var by = top;
  cols.forEach(function (col, ci) {
    var x = stack ? gap : gap + ci * (cw + gap), cc = C[col.c] || C.secondary, y0 = stack ? by : top, bh = stack ? hh + rh * col.rows.length : ch;
    by += bh + gap;
    rr(ctx, x, y0, cw, bh, 14 * k + 4); ctx.fillStyle = hexA(cc, 0.07); ctx.fill();
    ctx.strokeStyle = hexA(cc, 0.5); ctx.lineWidth = 1.5; ctx.stroke();
    fitFont(ctx, col.h, stack ? Math.min(19 * k + 4, hh * 0.6) : 19 * k + 4, cw * 0.9, true);
    ctx.fillStyle = cc; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(col.h, x + cw / 2, y0 + (stack ? hh * 0.55 : 22 * k + 6));
    col.rows.forEach(function (r, ri) {
      var u = clamp((now - startAt - n * 260) / 450, 0, 1); n++;
      if (u <= 0) return;
      var cy = y0 + hh + rh * (ri + 0.5) - (stack ? rh * 0.1 : 0), on = s.hl && s.hl[0] === ci && s.hl[1] === ri;
      ctx.save(); ctx.globalAlpha = u * (s.hl && !on ? 0.45 : 1);
      ctx.translate((1 - u) * 20, 0);
      if (on) { rr(ctx, x + 6, cy - rh * 0.46, cw - 12, rh * 0.92, 10); ctx.fillStyle = hexA(cc, 0.16); ctx.fill(); }
      var tx = x + 12;
      if (r[0]) { var es = Math.min(rh * 0.6, 30 * k + 8); drawEmoji(ctx, r[0], tx + es / 2, cy, es, 1); tx += Math.max(rh * 0.7, es + 8); }
      var mark = r[2] === 'ok' ? '✓' : r[2] === 'ng' ? '✗' : '', mw = mark ? 24 * k + 10 : 0;
      var note = r[3] || '', fs = Math.min(21 * k + 5, rh * (stack ? 0.62 : 0.42));
      ctx.font = font(fs, true, true);
      var tw = ctx.measureText(r[1]).width;
      ctx.font = font(fs * 0.72, false);
      var nw = note ? ctx.measureText('  ' + note).width : 0, avail = x + cw - 10 - mw - tx;
      if (tw + nw > avail) { var sc = avail / (tw + nw); fs *= sc; tw *= sc; nw *= sc; }
      ctx.font = font(fs, true, true); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = r[2] === 'ng' ? C.muted : C.text; ctx.fillText(r[1], tx, cy);
      if (r[2] === 'ng') { ctx.strokeStyle = C.primary; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, cy + 1); ctx.lineTo(tx + tw, cy + 1); ctx.stroke(); }
      if (note) { ctx.font = font(fs * 0.72, false); ctx.fillStyle = C.muted; ctx.fillText('  ' + note, tx + tw, cy + 1); }
      if (mark) { ctx.font = font(fs * 1.05, true); ctx.fillStyle = r[2] === 'ok' ? C.success : C.primary; ctx.textAlign = 'right'; ctx.fillText(mark, x + cw - 10, cy); }
      ctx.restore();
    });
  });
}
function buildChips(elId, items, cur, onPick, colorOf) {
  var el = $(elId);
  if (!el) return;
  el.innerHTML = '';
  items.forEach(function (it) {
    var b = document.createElement('button');
    b.className = 'chip' + (it.k === cur ? ' on' : '');
    b.innerHTML = it.label;
    if (colorOf) b.style.setProperty('--c', colorOf(it.k));
    b.onclick = function () { onPick(it.k); };
    el.appendChild(b);
  });
}
/* 延遲捲動到某張卡片；切換章節後元素可能已不在 */
function scrollToId(id, block) {
  setTimeout(function () { var el = $(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: block || 'start' }); }, 60);
}
function sayBtn(key) {
  return key ? '<button class="say" title="聽英式發音" onclick="sayKey(this,\'' + key + '\')">🔊</button>' : '';
}
/* 本章例句的語音鍵 */
function enKey(text) { return CUR && CUR.book && CUR.book.enKeys[text]; }
