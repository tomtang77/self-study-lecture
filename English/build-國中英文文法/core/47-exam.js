/* ===== 題型章共用：選項卡、自動換行、刪去法動畫 ===== */
function drawOptCard(ctx, text, x, y, w, h, f, col, root, fill) {
  rr(ctx, x, y, w, h, h * 0.22);
  ctx.fillStyle = fill ? hexA(col, 0.16) : '#fff'; ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  ctx.font = font(f, true, true); ctx.textBaseline = 'middle';
  var tw = ctx.measureText(text).width, x0 = x + (w - tw) / 2, cy = y + h / 2 + 1, i = root ? text.indexOf(root) : -1;
  ctx.textAlign = 'left';
  if (i < 0) { ctx.fillStyle = C.text; ctx.fillText(text, x0, cy); return; }
  var a = text.slice(0, i), b = root, c = text.slice(i + root.length), wa = ctx.measureText(a).width, wb = ctx.measureText(b).width;
  ctx.fillStyle = C.text; ctx.fillText(a, x0, cy);
  rr(ctx, x0 + wa - 2, cy - f * 0.62, wb + 4, f * 1.24, 4); ctx.fillStyle = hexA(C.purple, 0.18); ctx.fill();
  ctx.fillStyle = C.purple; ctx.fillText(b, x0 + wa, cy);
  ctx.fillStyle = C.text; ctx.fillText(c, x0 + wa + wb, cy);
}
function wrapLines(ctx, text, maxW) {
  var words = text.split(' '), lines = [], cur = '';
  words.forEach(function (wd) { var t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; });
  if (cur) lines.push(cur);
  return lines;
}
function drawWrapped(ctx, text, cx, y, maxW, fs, maxLines, col, bold) {
  var f = fs, lines;
  for (var n = 0; n < 12; n++) { ctx.font = font(f, bold, true); lines = wrapLines(ctx, text, maxW); if (lines.length <= maxLines) break; f *= 0.9; }
  ctx.fillStyle = col || C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach(function (l, i) { ctx.fillText(l, cx, y + i * f * 1.45); });
  return y + lines.length * f * 1.45;
}
/* 逐字排版：marks 是 [{s, e, c, blank}] 字元範圍，會畫底色；回傳高度 */
function layWords(ctx, text, maxW) {
  var out = [], x = 0, line = 0, sp = ctx.measureText(' ').width, pos = 0;
  text.split(' ').forEach(function (wd) {
    var ww = ctx.measureText(wd).width;
    if (x > 0 && x + ww > maxW) { x = 0; line++; }
    out.push({ w: wd, x: x, line: line, s: pos, e: pos + wd.length, ww: ww });
    x += ww + sp; pos += wd.length + 1;
  });
  return out;
}
function drawRich(ctx, text, x, y, maxW, f, marks) {
  ctx.font = font(f, false, true);
  var L = layWords(ctx, text, maxW), lh = f * 1.5;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var M = L.map(function (t) { var m = null; marks.forEach(function (q) { if (t.s < q.e && t.e > q.s) m = q; }); return m; }), rs = 0;
  L.forEach(function (t, i) {
    var m = M[i], ty = y + t.line * lh + lh / 2;
    if (m) {
      var run = M[i + 1] === m && L[i + 1].line === t.line, prev = i > 0 && M[i - 1] === m && L[i - 1].line === t.line;
      var x0 = prev ? t.x : t.x - 3, x1 = run ? L[i + 1].x : t.x + t.ww + 3;
      if (!prev) rs = x0;
      ctx.fillStyle = hexA(m.c, m.blank ? 0.1 : 0.22); ctx.fillRect(x + x0, ty - f * 0.66, x1 - x0, f * 1.32);
      if (m.blank && !run) { ctx.strokeStyle = m.c; ctx.lineWidth = 1.5; ctx.strokeRect(x + rs, ty - f * 0.66, x1 - rs, f * 1.32); }
      ctx.fillStyle = m.c;
    } else ctx.fillStyle = C.text;
    ctx.fillText(t.w, x + t.x, ty);
  });
  return (L.length ? L[L.length - 1].line + 1 : 1) * lh;
}
function richHeight(ctx, text, maxW, f) { ctx.font = font(f, false, true); return (layWords(ctx, text, maxW).slice(-1)[0].line + 1) * f * 1.5; }
function elOrder(d) { var o = []; d.r.forEach(function (r, i) { if (r) o.push(i); }); return o; }
function drawElim(ctx, w, h, d, step, stepAt, now, WHY) {
  var k = textK(w, h), a = clamp((now - stepAt) / 600, 0, 1), ord = elOrder(d), last = ord.length + 1;
  var qy = h * 0.07;
  if (d.ctx) qy = drawWrapped(ctx, d.ctx, w / 2, qy, w * 0.92, 15 * k + 4, 2, C.muted, false) + 4;
  qy = drawWrapped(ctx, d.q.replace('___', '_____'), w / 2, qy, w * 0.92, 19 * k + 4, 3, C.text, true);
  var top = Math.max(qy + 8, h * 0.24), rh = Math.min((h * 0.96 - top) / 4.3, 62 * k + 16), gap = rh * 0.22, bw = Math.min(w * 0.6, 520), bx = w < 560 ? w * 0.04 : w * 0.06;
  var f0 = 20 * k + 4, f = f0, two = false;
  ctx.font = font(f, true, true);
  d.o.forEach(function (o) { var mw = ctx.measureText('(A) ' + o).width; if (mw > bw * 0.9) f = Math.min(f, f * bw * 0.9 / mw); });
  if (f < f0 * 0.75) {
    two = true; f = Math.min(f0 * 0.9, rh * 0.36);
    for (var t = 0; t < 10; t++) { ctx.font = font(f, true, true); if (d.o.every(function (o) { return wrapLines(ctx, '(A) ' + o, bw * 0.88).length <= 2; })) break; f *= 0.92; }
  }
  d.o.forEach(function (o, i) {
    var y = top + i * (rh + gap * 0.5), n = ord.indexOf(i), cut = n >= 0 && step > n, fresh = cut && step === n + 1, ok = i === d.a && step >= last;
    ctx.save();
    if (cut) ctx.globalAlpha = fresh ? 1 - 0.55 * a : 0.45;
    var col = ok ? C.success : cut ? C.primary : C.border, label = '(' + 'ABCD'[i] + ') ' + o;
    if (!two) drawOptCard(ctx, label, bx, y, bw, rh, f, col, null, ok);
    else {
      rr(ctx, bx, y, bw, rh, rh * 0.22); ctx.fillStyle = ok ? hexA(col, 0.16) : '#fff'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = font(f, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var ls = wrapLines(ctx, label, bw * 0.88);
      ls.forEach(function (l, j) { ctx.fillText(l, bx + bw / 2, y + rh / 2 + (j - (ls.length - 1) / 2) * f * 1.2); });
    }
    if (cut) {
      var u = fresh ? a : 1;
      ctx.globalAlpha = 1; ctx.strokeStyle = C.primary; ctx.lineWidth = Math.max(2, f * 0.12); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx + 8, y + rh / 2); ctx.lineTo(bx + 8 + (bw - 16) * u, y + rh / 2); ctx.stroke();
    }
    ctx.restore();
    var tx = bx + bw + w * 0.02, tw = w - tx - w * 0.02;
    if (cut && tw > 60) {
      ctx.save(); ctx.globalAlpha = fresh ? a : 1;
      fitFont(ctx, '✗ ' + WHY[d.r[i]], 15 * k + 4, tw, true); ctx.fillStyle = C.primary; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('✗ ' + WHY[d.r[i]], tx, y + rh * 0.32);
      fitFont(ctx, d.n[i], 13 * k + 4, tw, false); ctx.fillStyle = C.muted; ctx.fillText(d.n[i], tx, y + rh * 0.74);
      ctx.restore();
    }
    if (ok && tw > 60) {
      fitFont(ctx, '✓ 剩下的就是答案', 16 * k + 4, tw, true); ctx.fillStyle = C.success; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('✓ 剩下的就是答案', tx, y + rh / 2);
    }
  });
}
