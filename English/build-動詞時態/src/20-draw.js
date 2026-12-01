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
var CJK_FONT = '"HarmonyOS Sans","微軟正黑體","Microsoft JhengHei","PingFang TC","Apple Color Emoji","Segoe UI Emoji",sans-serif';
var EN_FONT = '"Segoe UI","Helvetica Neue",Arial,sans-serif';
var EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
function font(px, bold, en) { return (bold ? 'bold ' : '') + Math.round(px) + 'px ' + (en ? EN_FONT : CJK_FONT); }
function fitCanvas(id) {
  var cv = $(id), r = cv.getBoundingClientRect();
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
function forms(b) { var f = VF[b]; return { b: b, s: f[0], ing: f[1], ed: f[2], pp: f[3] }; }
function classify(b, f, kind) {
  var last = b.slice(-1);
  var dbl = /[^aeiouwxy]/.test(last) && f === b + last + (kind === 'ing' ? 'ing' : 'ed');
  var note = STRESS[b] ? '（' + STRESS[b] + '）' : '';
  if (kind === 'pp') {
    var past = VF[b][2];
    if (f === past && classify(b, past, 'ed').type !== 'irr') return { rule: '規則動詞：過去分詞和過去式一樣（' + b + ' → ' + f + '）', type: 'reg' };
    return { rule: '不規則：' + b + ' – ' + past + ' – ' + f + '，三態成套背！', type: 'irr', irregular: true };
  }
  if (kind === 's') {
    if (/(s|x|sh|ch|o)$/.test(b) && f === b + 'es') return { rule: '字尾是 s、x、sh、ch、o → 加 es', type: 'es' };
    if (/[^aeiou]y$/.test(b) && f === b.slice(0, -1) + 'ies') return { rule: '子音 + y 結尾 → 改 y 為 i 再加 es', type: 'ies' };
    if (/[aeiou]y$/.test(b) && f === b + 's') return { rule: '母音 + y 結尾 → y 不變，直接加 s', type: 's' };
    if (f === b + 's') return { rule: '一般動詞 → 直接加 s', type: 's' };
  } else if (kind === 'ing') {
    if (/ie$/.test(b) && f === b.slice(0, -2) + 'ying') return { rule: '字尾是 ie → 改 ie 為 y 再加 ing', type: 'ie' };
    if (/[^e]e$/.test(b) && f === b.slice(0, -1) + 'ing') return { rule: '字尾是不發音的 e → 去 e 再加 ing', type: 'drop' };
    if (dbl) return { rule: '重音在最後、結尾「一個母音＋一個子音」→ 重複字尾子音再加 ing', type: 'dbl' };
    if (/y$/.test(b) && f === b + 'ing') return { rule: '字尾是 y → y 不變，直接加 ing', type: 'ing' };
    if (f === b + 'ing') return { rule: '一般動詞 → 直接加 ing' + note, type: 'ing' };
  } else if (kind === 'ed') {
    if (/e$/.test(b) && f === b + 'd') return { rule: '字尾是 e → 直接加 d', type: 'd' };
    if (/[^aeiou]y$/.test(b) && f === b.slice(0, -1) + 'ied') return { rule: '子音 + y 結尾 → 改 y 為 i 再加 ed', type: 'ied' };
    if (dbl) return { rule: '重音在最後、結尾「一個母音＋一個子音」→ 重複字尾子音再加 ed', type: 'dbl' };
    if (/[aeiou]y$/.test(b) && f === b + 'ed') return { rule: '母音 + y 結尾 → y 不變，直接加 ed', type: 'ed' };
    if (f === b + 'ed') return { rule: '一般動詞 → 直接加 ed' + note, type: 'ed' };
  }
  return { rule: '不規則變化：' + b + ' → ' + f + '，要背起來！', type: 'irr', irregular: true };
}
function sigHtml(tk) {
  return '<div class="sigs">🔎 時間線索：' + SIGNALS[tk].map(function (s) {
    return '<span class="sig" style="--c:' + TENSES[tk].color + '">' + s + '</span>';
  }).join('') + '</div>';
}

/* ===== 3. 繪製函數 ===== */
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
  ctx.save(); ctx.globalAlpha = alpha;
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
/* 單一時態的時間軸場景：o = { tense, a(0~1 出場進度), t(秒), emoji, title, formula, compact, zones, words, blank } */
function drawScene(ctx, x, y, w, h, o) {
  var k = Math.min(w / 900, h / 420), a = o.a == null ? 1 : o.a, t = o.t || 0;
  var fs = Math.max(12, 18 * k), lw = Math.max(2, 4 * k);
  var ay = y + h * 0.7, pad = w * 0.05, ax0 = x + pad, ax1 = x + w - pad;
  var nowX = x + w * 0.56, pastX = x + w * 0.2, futX = x + w * 0.84, zw = w * 0.07;
  var zTop = y + h * (o.compact ? 0.24 : 0.26), zBot = y + h * 0.94;
  var T = o.tense ? TENSES[o.tense] : null;

  if (o.compact) {
    rr(ctx, x + 3, y + 3, w - 6, h - 6, 12);
    ctx.fillStyle = '#fff'; ctx.fill();
    ctx.strokeStyle = T ? hexA(T.color, 0.7) : C.border; ctx.lineWidth = 2; ctx.stroke();
  }
  var zones = [[ax0, nowX - zw, C.past], [nowX - zw, nowX + zw, C.pp], [nowX + zw, ax1, C.fut]];
  for (var i = 0; i < 3; i++) {
    var al = o.zones != null ? clamp(o.zones * 3 - i, 0, 1) * 0.14 : 0.05;
    ctx.fillStyle = hexA(zones[i][2], al);
    ctx.fillRect(zones[i][0], zTop, zones[i][1] - zones[i][0], zBot - zTop);
  }
  ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax0, ay); ctx.lineTo(ax1, ay); ctx.stroke();
  ctx.fillStyle = '#6b6f75'; ctx.beginPath();
  ctx.moveTo(ax1 + lw * 2, ay); ctx.lineTo(ax1 - lw * 3, ay - lw * 2.5); ctx.lineTo(ax1 - lw * 3, ay + lw * 2.5);
  ctx.closePath(); ctx.fill();
  ctx.save(); ctx.setLineDash([6 * k + 2, 5 * k + 2]);
  ctx.strokeStyle = C.primary; ctx.lineWidth = Math.max(1.5, 2.5 * k);
  ctx.beginPath(); ctx.moveTo(nowX, zTop + 6); ctx.lineTo(nowX, ay + 10 * k); ctx.stroke(); ctx.restore();

  var ly = ay + Math.max(16, 34 * k);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(fs, true);
  ctx.fillStyle = C.past; ctx.fillText('過去 Past', pastX, ly);
  ctx.fillStyle = C.primary; ctx.fillText('現在 Now', nowX, ly);
  ctx.fillStyle = C.fut; ctx.fillText('未來 Future', futX, ly);

  if (o.title) {
    var ttl = typeof o.title === 'string' ? o.title : T.name;
    if (o.compact) {
      ctx.textAlign = 'center';
      fitFont(ctx, ttl, Math.max(13, 24 * k), w * 0.92, true);
      ctx.fillStyle = T ? T.color : C.text;
      ctx.fillText(ttl, x + w / 2, y + h * 0.13);
    } else {
      ctx.textAlign = 'left';
      fitFont(ctx, ttl, Math.max(16, 28 * k), w * 0.6, true);
      ctx.fillStyle = T ? T.color : C.text;
      ctx.fillText(ttl, ax0, y + h * 0.09);
      if (T) {
        var tw = ctx.measureText(ttl).width;
        ctx.font = font(Math.max(12, 18 * k), false, true); ctx.fillStyle = C.muted;
        ctx.fillText(T.en, ax0 + tw + 12, y + h * 0.09 + 2);
      }
      if (o.formula) {
        fitFont(ctx, '公式：' + o.formula, Math.max(13, 20 * k), w * 0.9, true);
        ctx.fillStyle = C.primary;
        ctx.fillText('公式：' + o.formula, ax0, y + h * 0.18);
      }
    }
  }

  if (!T) {
    if (o.words) {
      ctx.textAlign = 'center';
      fitFont(ctx, o.blank, Math.max(14, 28 * k), w * 0.8, true, true); ctx.fillStyle = C.text;
      ctx.fillText(o.blank, x + w / 2, y + h * 0.33);
      var pos = { past: pastX, now: nowX, fut: futX, perf: (pastX + nowX) / 2 };
      for (var j = 0; j < o.words.length; j++) {
        var wd = o.words[j], wa = clamp((o.zones || 0) * o.words.length - j, 0, 1), col = C[wd[2]];
        if (wa <= 0) continue;
        ctx.globalAlpha = wa;
        if (wd[1] === 'perf') drawBar(ctx, pastX, nowX, ay - h * 0.12, Math.max(10, 16 * k), col, wa, k);
        ctx.font = font(Math.max(14, 28 * k), true, true); ctx.fillStyle = col;
        ctx.fillText(wd[0], pos[wd[1]], y + h * (wd[1] === 'perf' ? 0.6 : 0.5) + (1 - wa) * 14);
      }
      ctx.globalAlpha = 1;
    }
    return;
  }

  var col = T.color, tagY = y + h * 0.33, tagFs = Math.max(12, 18 * k);
  var eSize = Math.max(18, 44 * k), bh = Math.max(20, 40 * k);
  if (o.tense === 'ps') {
    var n = 7, sx = ax0 + w * 0.06, step = (ax1 - ax0 - w * 0.12) / (n - 1);
    for (var d = 0; d < n - 1; d++) {
      var v2 = clamp(a * n - (d + 1), 0, 1);
      if (v2 <= 0) continue;
      ctx.save(); ctx.globalAlpha = v2 * 0.55; ctx.setLineDash([5, 5]);
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1.5, 2.5 * k);
      ctx.beginPath(); ctx.moveTo(sx + d * step, ay - 6);
      ctx.quadraticCurveTo(sx + (d + 0.5) * step, ay - 60 * k, sx + (d + 1) * step, ay - 6);
      ctx.stroke(); ctx.restore();
    }
    for (var m = 0; m < n; m++) {
      var vis = clamp(a * n - m, 0, 1);
      if (vis <= 0) continue;
      ctx.beginPath(); ctx.arc(sx + m * step, ay, Math.max(4, 10 * k) * easeOutBack(vis), 0, Math.PI * 2);
      ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    }
    if (o.emoji && a >= 1) {
      var seg = (t * 1.1) % (n - 1), i0 = Math.floor(seg), fr = seg - i0;
      drawEmoji(ctx, o.emoji, lerp(sx + i0 * step, sx + (i0 + 1) * step, fr), ay - eSize * 0.75 - Math.sin(fr * Math.PI) * 45 * k, eSize, 1);
    }
    pill(ctx, T.tag, nowX, tagY, col, tagFs, x + 6, x + w - 6);
  } else if (o.tense === 'pp' || o.tense === 'pastp') {
    var cx = o.tense === 'pp' ? nowX : pastX + w * 0.06;
    if (o.tense === 'pastp') {
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = hexA(col, 0.8); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, zTop + 10); ctx.lineTo(cx, ay + 8); ctx.stroke(); ctx.restore();
      ctx.font = font(Math.max(11, 15 * k), true); ctx.fillStyle = col; ctx.textAlign = 'center';
      ctx.fillText('過去某一刻', cx, ay + bh * 0.95);
    }
    drawBand(ctx, cx, ay, w * 0.15 * a, bh, col, t, k);
    if (o.emoji) drawEmoji(ctx, o.emoji, cx, ay - bh / 2 - eSize * 0.6 + Math.sin(t * 5) * 4 * k, eSize, Math.min(1, a * 1.6));
    pill(ctx, T.tag, cx, tagY, col, tagFs, x + 6, x + w - 6);
  } else if (o.tense === 'perf') {
    var xe = drawBar(ctx, pastX, nowX, ay, Math.max(14, 24 * k), col, a, k);
    if (o.emoji && a >= 1) {
      var u = (t * 0.35) % 1;
      drawEmoji(ctx, o.emoji, lerp(pastX, nowX, u), ay - eSize * 0.8, eSize, 1);
    } else if (o.emoji) drawEmoji(ctx, o.emoji, xe, ay - eSize * 0.8, eSize, a);
    pill(ctx, T.tag, (pastX + nowX) / 2, tagY, col, tagFs, x + 6, x + w - 6);
  } else {
    var isPast = o.tense === 'past', tx = isPast ? pastX : futX;
    var p = drawArc(ctx, nowX, tx, ay - lw, ay - h * 0.3, a, col, !isPast, Math.max(2, 3.5 * k));
    var rad = Math.max(7, 13 * k), ra = clamp(a * 2 - 1, 0, 1);
    if (ra > 0) {
      ctx.beginPath(); ctx.arc(tx, ay, rad * easeOutBack(ra), 0, Math.PI * 2);
      if (isPast) {
        ctx.fillStyle = col; ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = font(rad * 1.2, true); ctx.textAlign = 'center';
        ctx.fillText('✓', tx, ay + 1);
      } else {
        ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = Math.max(2, 3.5 * k); ctx.strokeStyle = col; ctx.stroke();
      }
    }
    if (o.emoji && p) drawEmoji(ctx, o.emoji, p.x, p.y - eSize * 0.7, eSize, isPast ? 1 : 0.55);
    pill(ctx, T.tag, tx, tagY, col, tagFs, x + 6, x + w - 6);
  }
}
/* 六種時態放在同一條時間軸：hl = 'all' 或某個時態鍵 */
function drawSix(ctx, w, h, hl, startAt, now, t) {
  var k = Math.min(w / 900, h / 420), narrow = w < 600;
  var lw = narrow ? w * 0.27 : w * 0.21, pad = w * 0.03;
  var x0 = lw + pad, x1 = w - pad * 1.5, top = h * 0.14, bot = h * 0.95, rh = (bot - top) / 6;
  var pastX = lerp(x0, x1, 0.2), nowX = lerp(x0, x1, 0.62), futX = lerp(x0, x1, 0.9);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = font(Math.max(12, 18 * k), true);
  ctx.fillStyle = C.past; ctx.fillText('過去', pastX, h * 0.06);
  ctx.fillStyle = C.primary; ctx.fillText('現在 now', nowX, h * 0.06);
  ctx.fillStyle = C.fut; ctx.fillText('未來', futX, h * 0.06);
  ctx.save(); ctx.setLineDash([6, 5]); ctx.strokeStyle = hexA(C.primary, 0.7); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(nowX, h * 0.1); ctx.lineTo(nowX, bot); ctx.stroke(); ctx.restore();
  var order = ['ps', 'past', 'fut', 'pp', 'pastp', 'perf'];
  for (var i = 0; i < 6; i++) {
    var tk = order[i], T = TENSES[tk], col = T.color, cy = top + rh * (i + 0.5);
    var on = hl === 'all' || hl === tk, al = on ? 1 : 0.2;
    var a = easeOut(clamp((now - startAt - i * 140) / 900, 0, 1));
    ctx.globalAlpha = al;
    if (hl === tk) { rr(ctx, 4, cy - rh * 0.46, w - 8, rh * 0.92, 10); ctx.fillStyle = hexA(col, 0.08); ctx.fill(); }
    ctx.textAlign = 'left';
    fitFont(ctx, T.name, Math.max(12, 20 * k), lw - 10, true); ctx.fillStyle = col;
    ctx.fillText(T.name, 10, cy - (narrow ? 0 : rh * 0.15));
    if (!narrow) {
      fitFont(ctx, T.struct, Math.max(10, 14 * k), lw - 10, false, true); ctx.fillStyle = C.muted;
      ctx.fillText(T.struct, 10, cy + rh * 0.22);
    }
    ctx.strokeStyle = hexA('#6b6f75', 0.5); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
    var bh = Math.max(10, rh * 0.38), r = Math.max(4, rh * 0.15);
    if (tk === 'ps') {
      for (var m = 0; m < 7; m++) {
        var vis = clamp(a * 7 - m, 0, 1); if (vis <= 0) continue;
        ctx.beginPath(); ctx.arc(lerp(x0 + 10, x1 - 10, m / 6), cy, r * easeOutBack(vis), 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
      }
    } else if (tk === 'past' || tk === 'fut') {
      var px = tk === 'past' ? pastX : futX, ra = easeOutBack(a);
      ctx.beginPath(); ctx.arc(px, cy, r * 1.5 * ra, 0, Math.PI * 2);
      if (tk === 'past') { ctx.fillStyle = col; ctx.fill(); }
      else { ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); }
    } else if (tk === 'pp' || tk === 'pastp') {
      drawBand(ctx, tk === 'pp' ? nowX : pastX + (x1 - x0) * 0.04, cy, (x1 - x0) * 0.16 * a, bh, col, t, k);
    } else {
      drawBar(ctx, pastX, nowX, cy, bh * 0.8, col, a, k);
    }
    if (on && !narrow) {
      var sg = SIGNALS[tk].slice(0, 3).join(' · ');
      ctx.textAlign = 'right'; ctx.font = font(Math.max(10, 14 * k), false, true); ctx.fillStyle = col;
      ctx.fillText(sg, x1, cy - rh * 0.3);
    }
  }
  ctx.globalAlpha = 1;
}
var USE = {
  b: '接在助動詞 do／does／did／will、can 和 to 的後面', s: '現在簡單式，主詞是第三人稱單數',
  ed: '過去簡單式', pp: 'have／has + p.p.（完成式）、be + p.p.（被動）', ing: 'be 動詞 + V-ing（進行式）'
};
/* 動詞五種形式卡片 */
function drawForms(ctx, w, h, verb, hl, startAt, now) {
  var k = Math.min(w / 900, h / 420), f = forms(verb), narrow = w < 600;
  var cols = narrow ? 3 : 5, cw = narrow ? w * 0.29 : w * 0.17, ch = narrow ? h * 0.3 : h * 0.44, gap = narrow ? w * 0.03 : w * 0.02;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var ttl = '👕 ' + verb + '（' + VZH[verb] + '）的五套衣服';
  fitFont(ctx, ttl, Math.max(16, 26 * k), w * 0.9, true); ctx.fillStyle = C.text;
  ctx.fillText(ttl, w * 0.04, h * 0.09);
  var irrEd = classify(verb, f.ed, 'ed').irregular, irrPp = classify(verb, f.pp, 'pp').irregular;
  for (var i = 0; i < 5; i++) {
    var kd = KIND_KEYS[i], col = KIND[kd].color, row = narrow ? Math.floor(i / 3) : 0, ci = narrow ? i % 3 : i;
    var nInRow = narrow ? (row === 0 ? 3 : 2) : 5;
    var rowW = nInRow * cw + (nInRow - 1) * gap, x = (w - rowW) / 2 + ci * (cw + gap);
    var y = narrow ? h * 0.17 + row * (ch + h * 0.04) : h * 0.21;
    var a = easeOutBack(clamp((now - startAt - i * 180) / 600, 0, 1)), dim = hl && hl !== kd;
    ctx.save();
    ctx.globalAlpha = clamp(a, 0, 1) * (dim ? 0.35 : 1);
    ctx.translate(x + cw / 2, y + ch / 2); var sc = (hl === kd ? 1.06 : 1) * (0.7 + 0.3 * a); ctx.scale(sc, sc);
    rr(ctx, -cw / 2, -ch / 2 + 4, cw, ch, 14); ctx.fillStyle = 'rgba(0,0,0,0.05)'; ctx.fill();
    rr(ctx, -cw / 2, -ch / 2, cw, ch, 14); ctx.fillStyle = hl === kd ? hexA(col, 0.14) : '#fff'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = hl === kd ? 3 : 2; ctx.stroke();
    rr(ctx, -cw / 2, -ch / 2, cw, ch * 0.24, 14); ctx.fillStyle = col; ctx.fill();
    ctx.textAlign = 'center';
    fitFont(ctx, KIND[kd].name, Math.max(11, 17 * k), cw * 0.9, true); ctx.fillStyle = '#fff';
    ctx.fillText(KIND[kd].name, 0, -ch / 2 + ch * 0.12);
    var word = f[kd];
    fitFont(ctx, word, Math.max(14, 32 * k), cw * 0.86, true, true); ctx.fillStyle = C.text;
    ctx.fillText(word, 0, ch * 0.02);
    ctx.font = font(Math.max(10, 15 * k), false, true); ctx.fillStyle = C.muted;
    ctx.fillText(KIND[kd].short, 0, ch * 0.28);
    if ((kd === 'ed' && irrEd) || (kd === 'pp' && irrPp)) {
      ctx.font = font(Math.max(10, 13 * k), true); ctx.fillStyle = C.primary;
      ctx.fillText('不規則', 0, ch * 0.4);
    }
    ctx.restore();
  }
  var usage = hl ? KIND[hl].name + '：' + USE[hl] : (irrEd || irrPp ? '⚡ 不規則動詞：' + verb + ' – ' + f.ed + ' – ' + f.pp + '，三態成套背' : '規則動詞：過去式和過去分詞都是 ' + f.ed);
  var col2 = hl ? KIND[hl].color : (irrEd || irrPp ? C.primary : C.secondary);
  ctx.globalAlpha = clamp((now - startAt - 900) / 400, 0, 1);
  pill(ctx, usage, w / 2, h * (narrow ? 0.9 : 0.8), col2, Math.max(13, 20 * k), 6, w - 6);
  ctx.globalAlpha = 1;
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
/* 字母變身動畫：kd = s／ing／ed／pp */
function drawTfCore(ctx, w, h, verb, kd, changeAt, now) {
  var k = Math.min(w / 900, h / 420);
  var f = forms(verb), b = f.b, col = KIND[kd].color;
  var pad = w * 0.05;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  var ttl = '✨ ' + b + ' 的' + KIND[kd].name + '（' + KIND[kd].short + '）';
  fitFont(ctx, ttl, Math.max(16, 28 * k), w * 0.9, true);
  ctx.fillStyle = col; ctx.fillText(ttl, pad, h * 0.1);
  var form = f[kd];
  var maxLen = Math.max(b.length, form.length);
  var tw = Math.min(w * 0.86 / Math.max(maxLen, 5), 84 * Math.max(k, 0.6));
  var ts = tw * 0.86, fsz = ts * 0.62, wy = h * 0.47, i, sx;
  var info = classify(b, form, kd), p = clamp((now - changeAt) / 1900, 0, 1);
  if (info.irregular || form === b) {
    if (form === b) {
      sx = w / 2 - b.length * tw / 2;
      var bounce = Math.sin(clamp(p / 0.5, 0, 1) * Math.PI) * 0.15;
      for (i = 0; i < b.length; i++) drawTile(ctx, sx + i * tw + tw / 2, wy - bounce * ts, ts, b[i], col, col, '#fff', 1, 1, fsz);
      if (p > 0.4) { ctx.globalAlpha = clamp((p - 0.4) / 0.2, 0, 1); pill(ctx, '🪞 長得一模一樣！', w / 2, h * 0.24, C.primary, Math.max(13, 20 * k), 6, w - 6); ctx.globalAlpha = 1; }
    } else if (p < 0.45) {
      var sy = Math.cos(p / 0.45 * Math.PI / 2);
      sx = w / 2 - b.length * tw / 2;
      for (i = 0; i < b.length; i++) drawTile(ctx, sx + i * tw + tw / 2, wy, ts, b[i], '#fff', '#cfd6e0', C.text, 1, sy, fsz);
    } else {
      var sy2 = Math.sin(clamp((p - 0.45) / 0.35, 0, 1) * Math.PI / 2);
      sx = w / 2 - form.length * tw / 2;
      for (i = 0; i < form.length; i++) drawTile(ctx, sx + i * tw + tw / 2, wy, ts, form[i], col, col, '#fff', 1, sy2, fsz);
    }
    if (form !== b && p > 0.5) {
      ctx.globalAlpha = clamp((p - 0.5) / 0.2, 0, 1);
      pill(ctx, '⚡ 不規則變化：整個字都變了！', w / 2, h * 0.24, C.primary, Math.max(13, 20 * k), 6, w - 6);
      ctx.globalAlpha = 1;
    }
  } else {
    var L = 0;
    while (L < b.length && L < form.length && b[L] === form[L]) L++;
    sx = w / 2 - form.length * tw / 2;
    for (i = 0; i < L; i++) drawTile(ctx, sx + i * tw + tw / 2, wy, ts, b[i], '#fff', '#cfd6e0', C.text, 1, 1, fsz);
    var pr = clamp(p / 0.3, 0, 1);
    if (pr < 1) {
      for (i = L; i < b.length; i++) {
        drawTile(ctx, sx + i * tw + tw / 2 + pr * 20 * k, wy + pr * pr * h * 0.35, ts, b[i], C.primary, C.primary, '#fff', 1 - pr, 1, fsz, pr * 0.8);
      }
    }
    var added = form.slice(L);
    for (var m = 0; m < added.length; m++) {
      var lt = clamp((p - 0.3 - m * 0.09) / 0.35, 0, 1);
      if (lt <= 0) continue;
      var e = easeOutBack(lt), tx = sx + (L + m) * tw + tw / 2, fx, fy;
      if (info.type === 'dbl' && m === 0) { fx = sx + (L - 1) * tw + tw / 2; fy = wy; }
      else { fx = tx + w * 0.12; fy = wy - h * 0.32; }
      drawTile(ctx, lerp(fx, tx, e), lerp(fy, wy, e), ts, added[m], col, col, '#fff', Math.min(1, lt * 2), 1, fsz);
    }
    if (info.type === 'dbl' && p > 0.55) {
      ctx.globalAlpha = clamp((p - 0.55) / 0.2, 0, 1);
      pill(ctx, '📋 重複最後一個子音 ' + b.slice(-1), sx + L * tw + tw / 2, h * 0.24, col, Math.max(13, 18 * k), 6, w - 6);
      ctx.globalAlpha = 1;
    }
  }
  if (p > 0.8) {
    ctx.globalAlpha = clamp((p - 0.8) / 0.2, 0, 1);
    ctx.textAlign = 'center';
    fitFont(ctx, info.rule, Math.max(14, 24 * k), w * 0.92, true);
    ctx.fillStyle = col; ctx.fillText(info.rule, w / 2, h * 0.76);
    ctx.font = font(Math.max(15, 28 * k), true, true); ctx.fillStyle = C.text;
    ctx.fillText(b + '   →   ' + form, w / 2, h * 0.89);
    ctx.globalAlpha = 1;
  }
}
/* when／while：長動作與短動作 */
function drawWW(ctx, w, h, mode, startAt, now, t) {
  var k = Math.min(w / 900, h / 420), el = now - startAt, pad = w * 0.08;
  var x0 = pad, x1 = w - pad, ay = h * 0.74, Cp = C.pastp, Cs = C.past;
  var xAt = function (hr) { return lerp(x0 + w * 0.04, x1 - w * 0.04, (hr - 7) / 2); };
  ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = Math.max(2, 3 * k); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, ay); ctx.lineTo(x1, ay); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [7, 8, 9].forEach(function (hr) {
    var x = xAt(hr);
    ctx.beginPath(); ctx.moveTo(x, ay - 7); ctx.lineTo(x, ay + 7); ctx.stroke();
    ctx.font = font(Math.max(12, 18 * k), true, true); ctx.fillStyle = C.muted;
    ctx.fillText(hr + ':00 pm', x, ay + Math.max(16, 28 * k));
  });
  ctx.textAlign = 'left';
  fitFont(ctx, mode === 'when' ? '長動作被短動作「插進來」：when' : '兩個長動作「同時進行」：while', Math.max(15, 26 * k), w * 0.9, true);
  ctx.fillStyle = C.text; ctx.fillText(mode === 'when' ? '長動作被短動作「插進來」：when' : '兩個長動作「同時進行」：while', w * 0.04, h * 0.09);
  var bh = Math.max(18, 34 * k), g1 = easeOut(clamp(el / 1300, 0, 1));
  var sentence, parts;
  if (mode === 'when') {
    var yb = ay - h * 0.2;
    drawBand(ctx, (xAt(7) + lerp(xAt(7), xAt(9), g1)) / 2, yb, lerp(0, xAt(9) - xAt(7), g1), bh, Cp, t, k);
    ctx.globalAlpha = g1; pill(ctx, 'I was reading　長動作・過去進行式', (xAt(7) + xAt(9)) / 2, yb - bh * 1.2, Cp, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    var g2 = clamp((el - 1500) / 600, 0, 1);
    if (g2 > 0) {
      var x8 = xAt(8), ytop = h * 0.2, yy = lerp(ytop, yb - bh / 2 - 4, easeOut(g2));
      ctx.strokeStyle = Cs; ctx.lineWidth = Math.max(3, 4 * k);
      ctx.beginPath(); ctx.moveTo(x8, ytop); ctx.lineTo(x8, yy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x8, yy + 6); ctx.lineTo(x8 - 9, yy - 8); ctx.lineTo(x8 + 9, yy - 8); ctx.closePath(); ctx.fillStyle = Cs; ctx.fill();
      ctx.globalAlpha = g2; pill(ctx, 'he came in　短動作・過去簡單式', x8 + w * 0.12, h * 0.2, Cs, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    }
    sentence = clamp((el - 2200) / 500, 0, 1);
    parts = [['I was reading', Cp], [' when ', C.text], ['he came in', Cs], ['.', C.text]];
  } else {
    var y1 = ay - h * 0.32, y2 = ay - h * 0.14, g3 = easeOut(clamp((el - 300) / 1300, 0, 1));
    drawBand(ctx, (xAt(7) + lerp(xAt(7), xAt(9), g1)) / 2, y1, lerp(0, xAt(9) - xAt(7), g1), bh, Cp, t, k);
    drawBand(ctx, (xAt(7) + lerp(xAt(7), xAt(9), g3)) / 2, y2, lerp(0, xAt(9) - xAt(7), g3), bh, Cs, t + 1, k);
    ctx.globalAlpha = g1; pill(ctx, 'I was cooking', xAt(7) + w * 0.1, y1 - bh * 1.05, Cp, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    ctx.globalAlpha = g3; pill(ctx, 'he was reading', xAt(9) - w * 0.1, y2 + bh * 1.05, Cs, Math.max(12, 18 * k), 6, w - 6); ctx.globalAlpha = 1;
    sentence = clamp((el - 1900) / 500, 0, 1);
    parts = [['While ', C.text], ['I was cooking', Cp], [', ', C.text], ['he was reading', Cs], ['.', C.text]];
  }
  if (sentence > 0) {
    ctx.globalAlpha = sentence;
    var fsz = Math.max(14, 28 * k), full = parts.map(function (p) { return p[0]; }).join('');
    fsz = fitFont(ctx, full, fsz, w * 0.9, true, true);
    var tot = ctx.measureText(full).width, cx = w / 2 - tot / 2;
    ctx.textAlign = 'left';
    parts.forEach(function (p) { ctx.fillStyle = p[1]; ctx.fillText(p[0], cx, h * 0.18 + (mode === 'when' ? h * 0.72 : 0)); cx += ctx.measureText(p[0]).width; });
    ctx.globalAlpha = 1;
  }
}
/* for／since：拖曳開始年份；回傳年份座標供拖曳判斷 */
var FS_NOW = 2026, FS_MIN = 2016, FS_MAX = 2025;
function drawFS(ctx, w, h, year, startAt, now) {
  var k = Math.min(w / 900, h / 420), x0 = w * 0.06, x1 = w * 0.94, ay = h * 0.42, col = C.perf;
  var xOf = function (y) { return lerp(x0, x1, (y - FS_MIN) / (FS_NOW - FS_MIN)); };
  ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = Math.max(2, 3 * k);
  ctx.beginPath(); ctx.moveTo(x0, ay); ctx.lineTo(x1, ay); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (var y = FS_MIN; y <= FS_NOW; y++) {
    var x = xOf(y);
    ctx.beginPath(); ctx.moveTo(x, ay - 6); ctx.lineTo(x, ay + 6); ctx.stroke();
    if (w > 560 || y % 2 === 0) {
      ctx.font = font(Math.max(10, 15 * k), y === FS_NOW || y === year, true);
      ctx.fillStyle = y === FS_NOW ? C.primary : y === year ? col : C.muted;
      ctx.fillText(String(y), x, ay + Math.max(16, 26 * k));
    }
  }
  ctx.font = font(Math.max(11, 16 * k), true); ctx.fillStyle = C.primary;
  ctx.fillText('現在', xOf(FS_NOW), ay - Math.max(20, 34 * k));
  var g = easeOut(clamp((now - startAt) / 700, 0, 1)), xs = xOf(year), xe = lerp(xs, xOf(FS_NOW), g), bh = Math.max(12, 20 * k);
  rr(ctx, xs, ay - bh / 2, Math.max(2, xe - xs), bh, bh / 2); ctx.fillStyle = hexA(col, 0.3); ctx.fill();
  ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  var n = FS_NOW - year;
  if (g > 0.6) {
    ctx.globalAlpha = clamp((g - 0.6) / 0.4, 0, 1);
    ctx.strokeStyle = col; ctx.lineWidth = 2; var by = ay - bh * 1.4;
    ctx.beginPath(); ctx.moveTo(xs, by + 6); ctx.lineTo(xs, by); ctx.lineTo(xOf(FS_NOW), by); ctx.lineTo(xOf(FS_NOW), by + 6); ctx.stroke();
    pill(ctx, 'for ' + n + ' year' + (n > 1 ? 's' : '') + '（一段時間）', (xs + xOf(FS_NOW)) / 2, by - Math.max(14, 22 * k), col, Math.max(12, 18 * k), 6, w - 6);
    ctx.globalAlpha = 1;
  }
  ctx.beginPath(); ctx.arc(xs, ay, Math.max(10, 15 * k), 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.stroke();
  pill(ctx, 'since ' + year + '（時間點）', xs, ay + Math.max(44, 64 * k), col, Math.max(12, 18 * k), 6, w - 6);
  var lines = [
    [['We have lived in Taichung ', C.text], ['for ' + n + ' year' + (n > 1 ? 's' : ''), col], ['.', C.text]],
    [['We have lived in Taichung ', C.text], ['since ' + year, col], ['.', C.text]],
    [['We moved to Taichung ', C.text], [n + ' year' + (n > 1 ? 's' : '') + ' ago', C.past], ['.　（ago → 過去簡單式）', C.muted]]
  ];
  lines.forEach(function (parts, i) {
    var full = parts.map(function (p) { return p[0]; }).join('');
    var fz = fitFont(ctx, full, Math.max(13, 23 * k), w * 0.9, true, true), cx = w / 2 - ctx.measureText(full).width / 2;
    ctx.textAlign = 'left';
    parts.forEach(function (p) { ctx.fillStyle = p[1]; ctx.fillText(p[0], cx, h * (0.72 + i * 0.1)); cx += ctx.measureText(p[0]).width; });
  });
  return { xOf: xOf, ay: ay, x0: x0, x1: x1 };
}
/* 一個點（過去簡單式）還是一根長條（現在完成式） */
var PB_PAIRS = [
  { p: 'I saw him yesterday.', pl: 'yesterday', b: 'I have lived here for five years.', bl: 'for five years' },
  { p: 'I saw a large herd of elephants eight months ago.', pl: 'eight months ago', b: "I have photographed Africa's wild places for more than thirty years.", bl: 'for more than 30 years' },
  { p: 'Mr. Lee came to our school in 2020.', pl: 'in 2020', b: 'Mr. Lee has worked at our school since 2020.', bl: 'since 2020' }
];
function drawPB(ctx, w, h, hl, pair, startAt, now) {
  var k = Math.min(w / 900, h / 420), P = PB_PAIRS[pair || 0], x0 = w * 0.05, x1 = w * 0.95;
  var pastX = lerp(x0, x1, 0.3), nowX = lerp(x0, x1, 0.78), g = easeOut(clamp((now - startAt) / 1000, 0, 1));
  var rows = [
    { y: h * 0.3, col: C.past, name: '過去簡單式：一個點，事情已經結束', key: 'point', text: P.p, lab: P.pl },
    { y: h * 0.72, col: C.perf, name: '現在完成式：一根長條，從過去連到現在', key: 'bar', text: P.b, lab: P.bl }
  ];
  rows.forEach(function (r) {
    var on = hl === 'both' || hl === r.key;
    ctx.globalAlpha = on ? 1 : 0.25;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    fitFont(ctx, r.name, Math.max(13, 21 * k), w * 0.9, true); ctx.fillStyle = r.col;
    ctx.fillText(r.name, x0, r.y - h * 0.17);
    ctx.strokeStyle = '#6b6f75'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, r.y); ctx.lineTo(x1, r.y); ctx.stroke();
    ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = C.primary;
    ctx.beginPath(); ctx.moveTo(nowX, r.y - h * 0.08); ctx.lineTo(nowX, r.y + h * 0.05); ctx.stroke(); ctx.restore();
    ctx.font = font(Math.max(10, 14 * k), true); ctx.fillStyle = C.primary; ctx.textAlign = 'center';
    ctx.fillText('現在', nowX, r.y + h * 0.075);
    var bh = Math.max(12, 20 * k), ga = on ? g : 1;
    if (r.key === 'point') {
      ctx.beginPath(); ctx.arc(pastX, r.y, bh * 0.6 * easeOutBack(ga), 0, Math.PI * 2); ctx.fillStyle = r.col; ctx.fill();
      pill(ctx, r.lab, pastX, r.y - bh * 1.4, r.col, Math.max(11, 16 * k), 6, w - 6);
    } else {
      drawBar(ctx, pastX - w * 0.12, nowX, r.y, bh, r.col, ga, k);
      pill(ctx, r.lab, (pastX - w * 0.12 + nowX) / 2, r.y - bh * 1.4, r.col, Math.max(11, 16 * k), 6, w - 6);
    }
    ctx.textAlign = 'center';
    fitFont(ctx, r.text, Math.max(12, 20 * k), w * 0.9, true, true); ctx.fillStyle = C.text;
    ctx.fillText(r.text, w / 2, r.y + h * 0.13);
  });
  ctx.globalAlpha = 1;
}
function drawSum6(ctx, w, h, startAt, now, t) {
  var cols = w < 600 ? 2 : 3, rows = 6 / cols, bw = w / cols, bh = h / rows;
  for (var i = 0; i < 6; i++) {
    var la = easeOut(clamp(((now - startAt) - i * 300) / 1000, 0, 1));
    drawScene(ctx, (i % cols) * bw, Math.floor(i / cols) * bh, bw, bh, { tense: TENSE_KEYS[i], a: la, t: t, compact: true, title: true });
  }
}
/* 依場景描述繪製（講師頁共用） */
function drawSceneSpec(ctx, w, h, s, startAt, now, t) {
  var a = easeOut(clamp((now - startAt) / 1300, 0, 1));
  if (s.type === 'intro6') {
    drawScene(ctx, 0, 0, w, h, { tense: null, zones: a, t: t, title: '英文的動詞會「報時」', blank: 'I  ______  him.',
      words: [['saw', 'past', 'past'], ['will see', 'fut', 'fut'], ['have seen', 'perf', 'perf']] });
  } else if (s.type === 'forms') drawForms(ctx, w, h, s.verb, s.hl, startAt, now);
  else if (s.type === 'tf') drawTfCore(ctx, w, h, s.verb, s.kind, startAt, now);
  else if (s.type === 'six') drawSix(ctx, w, h, s.hl, startAt, now, t);
  else if (s.type === 'ww') drawWW(ctx, w, h, s.mode, startAt, now, t);
  else if (s.type === 'fs') drawFS(ctx, w, h, 2020, startAt, now);
  else if (s.type === 'pb') drawPB(ctx, w, h, s.hl, s.pair, startAt, now);
  else if (s.type === 'sum') drawSum6(ctx, w, h, startAt, now, t);
  else drawScene(ctx, 0, 0, w, h, { tense: s.tense, a: a, t: t, emoji: s.emoji, title: true, formula: s.formula || FORMULAS[s.tense].aff });
}
