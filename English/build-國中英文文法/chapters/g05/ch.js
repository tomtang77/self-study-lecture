var G05 = (function () {
/* ===== 1. at／on／in 倒金字塔：[介系詞, 片語, 時間t／地點p, 說明, 題目（可省略）] ===== */
var AOI = [
  ['in', '2025', 't', '年份'], ['in', 'July', 't', '月份'], ['in', 'summer', 't', '季節'], ['in', 'the morning', 't', '上午、下午、晚上'], ['in', 'the 21st century', 't', '世紀'],
  ['on', 'Monday', 't', '星期'], ['on', 'May 1st', 't', '日期'], ['on', 'Christmas Day', 't', '特定的某一天'], ['on', 'a cold morning', 't', '「某一天」的上午 → on'], ['on', 'Sunday afternoon', 't', '「星期天」的下午 → on'], ['on', 'my birthday', 't', '特定的某一天'],
  ['at', 'seven thirty', 't', '鐘點'], ['at', 'noon', 't', '時刻'], ['at', 'night', 't', '固定說法'], ['at', 'the moment', 't', '此刻'],
  ['none', 'last night', 't', '有 last、next、this、every 不加介詞'], ['none', 'next Friday', 't', '有 next 不加介詞'], ['none', 'every day', 't', '有 every 不加介詞'], ['none', 'this morning', 't', '有 this 不加介詞'],
  ['in', 'Taiwan', 'p', '國家、城市（大地點）'], ['in', 'Kaohsiung', 'p', '城市（大地點）'], ['in', 'the classroom', 'p', '在…裡面'], ['in', 'the box', 'p', '在…裡面'], ['in', 'the sky', 'p', '固定說法'],
  ['on', 'the wall', 'p', '在表面上'], ['on', 'the beach', 'p', '在表面上'], ['on', 'the second floor', 'p', '樓層'], ['on', 'Minzu Road', 'p', '路名'],
  ['at', 'the bus stop', 'p', '一個點（小地點）'], ['at', 'home', 'p', '固定說法'], ['at', 'the door', 'p', '一個點'], ['at', 'school', 'p', '固定說法（在學校上課）'],
  ['none', 'home', 'p', 'go home、come home 不加介詞', 'go ___ home'], ['none', 'there', 'p', 'there、here 是副詞，前面不加介詞', 'go ___ there']
];
var LAYER = [
  { p: 'in', c: 'secondary', t: '年、月、季節、上午下午', pl: '國家、城市；在…裡面', ex: { t: 'in 2025 · in summer', p: 'in Taiwan · in the box' } },
  { p: 'on', c: 'teal', t: '星期、日期、特定某一天', pl: '表面上；樓層、路名', ex: { t: 'on Monday · on May 1st', p: 'on the wall · on the beach' } },
  { p: 'at', c: 'warning', t: '鐘點、時刻', pl: '一個點、小地點', ex: { t: 'at 7:30 · at night', p: 'at home · at the bus stop' } }
];
function aoiQ(r) { return r[4] || '___ ' + r[1]; }
function aoiPhrase(r) { return r[0] === 'none' ? aoiQ(r).replace('___ ', '') : r[0] + ' ' + r[1]; }
function aoiLayer(p) { return p === 'in' ? 0 : p === 'on' ? 1 : p === 'at' ? 2 : 3; }

function drawAOI(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, M = st.k, it = st.i != null && st.i >= 0 ? AOI[st.i] : null, narrow = w < 560;
  var ttl = (M === 't' ? '時間' : '地點') + '：範圍越小，越往下';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.07);
  var px0 = w * 0.04, px1 = narrow ? w * 0.96 : w * 0.72, y0 = h * 0.15, y1 = narrow ? h * 0.64 : h * 0.8, cx = (px0 + px1) / 2;
  var half = function (y) { return (px1 - px0) / 2 * lerp(1, 0.36, (y - y0) / (y1 - y0)); };
  var lh = (y1 - y0) / 3, tgt = it ? aoiLayer(it[0]) : -1, land = clamp((t - 0.4) / 0.7, 0, 1), landed = land >= 1;
  LAYER.forEach(function (Ly, j) {
    var ya = y0 + j * lh + 2, yb = ya + lh - 4, col = C[Ly.c], on = landed && tgt === j;
    ctx.beginPath(); ctx.moveTo(cx - half(ya), ya); ctx.lineTo(cx + half(ya), ya); ctx.lineTo(cx + half(yb), yb); ctx.lineTo(cx - half(yb), yb); ctx.closePath();
    ctx.fillStyle = hexA(col, on ? 0.3 : 0.1); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = on ? 3 : 1.5; ctx.stroke();
    var lbl = Ly.p + '｜' + (M === 't' ? Ly.t : Ly.pl), ty = ya + lh * 0.27;
    fitFont(ctx, lbl, 17 * k + 4, half(ty) * 1.8, true);
    ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lbl, cx, ty);
    if (!(it && tgt === j)) {
      var ey = ya + lh * 0.65;
      fitFont(ctx, Ly.ex[M], 15 * k + 3, half(ey) * 1.7, false, true);
      ctx.fillStyle = C.muted; ctx.fillText(Ly.ex[M], cx, ey);
    }
  });
  var bx0 = narrow ? w * 0.2 : w * 0.76, bx1 = narrow ? w * 0.8 : w * 0.97, by0 = narrow ? h * 0.67 : y0 + lh, by1 = narrow ? h * 0.86 : y1 - 2;
  var binOn = landed && tgt === 3;
  rr(ctx, bx0, by0, bx1 - bx0, by1 - by0, 12); ctx.fillStyle = binOn ? hexA(C.muted, 0.18) : 'rgba(0,0,0,0)'; ctx.fill();
  ctx.setLineDash([7, 6]); ctx.strokeStyle = C.muted; ctx.lineWidth = binOn ? 2.5 : 1.5; ctx.stroke(); ctx.setLineDash([]);
  fitFont(ctx, '不用介詞', 16 * k + 4, (bx1 - bx0) * 0.9, true);
  ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('不用介詞', (bx0 + bx1) / 2, by0 + (narrow ? (by1 - by0) * 0.24 : 22 * k + 4));
  if (!(it && tgt === 3)) {
    var bex = M === 't' ? 'last night · every day' : 'go home · go there';
    fitFont(ctx, bex, 14 * k + 3, (bx1 - bx0) * 0.9, false, true);
    ctx.fillText(bex, (bx0 + bx1) / 2, narrow ? by0 + (by1 - by0) * 0.7 : (by0 + by1) / 2 + 10 * k);
  }
  if (!it) return;
  var tx = tgt === 3 ? (bx0 + bx1) / 2 : cx, ty2 = tgt === 3 ? (narrow ? by0 + (by1 - by0) * 0.66 : (by0 + by1) / 2 + 12 * k) : y0 + tgt * lh + lh * 0.66;
  var e = easeOutBack(land), x = lerp(cx, tx, land), y = lerp(y0 - lh * 0.15, ty2, e);
  var txt = landed ? aoiPhrase(it) : aoiQ(it), fs = 20 * k + 5, col2 = tgt === 3 ? C.muted : C[LAYER[tgt].c];
  ctx.font = font(fs, true, true);
  var maxW = tgt === 3 ? (bx1 - bx0) * 0.92 : half(ty2) * 1.8, cw = ctx.measureText(txt).width + fs * 0.9;
  if (cw > maxW) fs *= maxW / cw;
  ctx.font = font(fs, true, true); cw = ctx.measureText(txt).width + fs * 0.9;
  wordCard(ctx, txt, x - cw / 2, y, fs, landed ? col2 : C.text, landed);
  var v = clamp((t - 1.3) / 0.4, 0, 1);
  if (v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, aoiPhrase(it) + '：' + it[3], w / 2, h * 0.94, col2, 16 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 2. 位置與方向：o 場景物件、e 主角（預設貓）、mv 會動 ===== */
var WH = [
  { p: 'in', m: '在…裡面', o: 'box', s: 'The cat is in the box.', zh: '貓在箱子裡。' },
  { p: 'on', m: '在…上面（有碰到）', o: 'box', s: 'The cat is on the box.', zh: '貓在箱子上。' },
  { p: 'under', m: '在…下面', o: 'table', s: 'The cat is under the table.', zh: '貓在桌子下面。' },
  { p: 'above', m: '在…上方（沒碰到）', o: 'table', e: '🐦', s: 'The bird is flying above the table.', zh: '鳥在桌子上方飛。', note: 'above 在上方、沒碰到；on 有碰到表面' },
  { p: 'next to', m: '在…旁邊', o: 'box', s: 'The cat is next to the box.', zh: '貓在箱子旁邊。' },
  { p: 'behind', m: '在…後面', o: 'box', s: 'The cat is behind the box.', zh: '貓在箱子後面。' },
  { p: 'in front of', m: '在…前面', o: 'box', s: 'The cat is in front of the box.', zh: '貓在箱子前面。' },
  { p: 'between', m: '在兩者之間', o: 'two', s: 'The cat is between the two trees.', zh: '貓在兩棵樹中間。', note: 'between 兩者之間；among 三者以上之中' },
  { p: 'among', m: '在三者以上之中', o: 'many', s: 'The cat is among the trees.', zh: '貓在樹叢之中。', note: 'among 三者以上之中；between 兩者之間' },
  { p: 'across', m: '橫越（從表面過去）', o: 'road', mv: 1, s: 'The cat is walking across the road.', zh: '貓正在過馬路。', note: 'across：從表面的這一邊到另一邊（過馬路、過河）' },
  { p: 'along', m: '沿著', o: 'road', mv: 1, s: 'The cat is walking along the road.', zh: '貓沿著馬路走。' },
  { p: 'through', m: '穿過（從裡面）', o: 'tunnel', mv: 1, s: 'The cat is walking through the tunnel.', zh: '貓正穿過隧道。', note: 'through：從裡面穿過去（門、隧道、森林）' },
  { p: 'into', m: '進入', o: 'box', mv: 1, s: 'The cat is jumping into the box.', zh: '貓跳進箱子裡。' },
  { p: 'out of', m: '從…出來', o: 'box', mv: 1, s: 'The cat is jumping out of the box.', zh: '貓從箱子裡跳出來。' },
  { p: 'around', m: '環繞', o: 'tree', mv: 1, s: 'The cat is running around the tree.', zh: '貓繞著樹跑。' }
];
function whBlank(W) { return W.s.replace(new RegExp('\\b' + W.p + '\\b'), '___'); }
function drawBox(ctx, cx, g, S, part) {
  var bw = S * 1.1, bh = S * 0.8, dp = S * 0.22, x = cx - bw / 2, y = g - bh;
  if (part !== 'front') {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dp, y - dp); ctx.lineTo(x + bw + dp, y - dp); ctx.lineTo(x + bw, y); ctx.closePath();
    ctx.fillStyle = '#8a5a2b'; ctx.fill(); ctx.strokeStyle = '#7a4c22'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + bw, y); ctx.lineTo(x + bw + dp, y - dp); ctx.lineTo(x + bw + dp, g - dp); ctx.lineTo(x + bw, g); ctx.closePath();
    ctx.fillStyle = '#c08a52'; ctx.fill(); ctx.stroke();
  }
  if (part !== 'back') { ctx.fillStyle = '#d9a66b'; ctx.fillRect(x, y, bw, bh); ctx.strokeStyle = '#a87442'; ctx.lineWidth = 2; ctx.strokeRect(x, y, bw, bh); }
  return { top: y - dp * 0.5, bw: bw, bh: bh };
}
function drawTable(ctx, cx, g, S) {
  var y = g - S * 0.9, x0 = cx - S * 0.95, x1 = cx + S * 0.95;
  ctx.fillStyle = '#b07a45'; ctx.fillRect(x0, y, x1 - x0, S * 0.13);
  ctx.fillRect(x0 + S * 0.08, y, S * 0.1, g - y); ctx.fillRect(x1 - S * 0.18, y, S * 0.1, g - y);
  return y;
}
function drawWhere(ctx, w, h, i, startAt, now, hide) {
  var W = WH[i], k = textK(w, h), t = (now - startAt) / 1000, e = W.e || '🐱', S = Math.min(w * 0.2, h * 0.27), cx = w / 2, g = h * 0.68;
  var ttl = hide ? (W.e ? '鳥在哪裡？' : '貓在哪裡？') : W.p + '：' + W.m;
  fitFont(ctx, ttl, 23 * k + 4, w * 0.92, true, !hide);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.08);
  var a = W.mv ? clamp(((Math.max(t - 0.3, 0)) % 3.2) / 2.6, 0, 1) : 0, pop = W.mv ? 1 : easeOutBack(clamp((t - 0.3) / 0.5, 0, 1)), es = S * 0.62;
  var trail = function (pts) {
    ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = hexA(C.purple, 0.6); ctx.lineWidth = 2.5; ctx.beginPath();
    pts.forEach(function (p, q) { if (q) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }); ctx.stroke(); ctx.restore();
  };
  var ground = function () { ctx.strokeStyle = hexA(C.muted, 0.6); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(w * 0.08, g); ctx.lineTo(w * 0.92, g); ctx.stroke(); };
  if (W.o === 'box') {
    ground();
    var B = { top: g - S * 0.8 - S * 0.11, bw: S * 1.1, bh: S * 0.8 };
    if (W.p === 'in') { drawBox(ctx, cx, g, S, 'back'); drawEmoji(ctx, e, cx, B.top + es * 0.05, es * pop); drawBox(ctx, cx, g, S, 'front'); }
    else if (W.p === 'on') { drawBox(ctx, cx, g, S); drawEmoji(ctx, e, cx + S * 0.1, B.top - es * 0.42, es * pop); }
    else if (W.p === 'next to') { drawBox(ctx, cx, g, S); drawEmoji(ctx, e, cx + B.bw / 2 + S * 0.62, g - es * 0.45, es * pop); }
    else if (W.p === 'behind') { drawEmoji(ctx, e, cx + S * 0.2, B.top - es * 0.12, es * 0.85 * pop); drawBox(ctx, cx, g, S); }
    else if (W.p === 'in front of') { drawBox(ctx, cx, g, S); drawEmoji(ctx, e, cx - S * 0.05, g - es * 0.32, es * 1.15 * pop); }
    else {
      var out = W.p === 'out of', u = out ? a : 1 - a, sx = cx + B.bw / 2 + S * 0.9, sy = g - es * 0.45, ex = cx, ey = B.top + es * 0.05;
      var px = lerp(ex, sx, u), py = lerp(ey, sy, u) - Math.sin(u * Math.PI) * S * 0.7, pts = [];
      for (var q = 0; q <= 20; q++) { var uu = q / 20; pts.push([lerp(ex, sx, uu), lerp(ey, sy, uu) - Math.sin(uu * Math.PI) * S * 0.7]); }
      var inside = u < 0.22;
      if (inside) { drawBox(ctx, cx, g, S, 'back'); trail(pts); drawEmoji(ctx, e, px, py, es); drawBox(ctx, cx, g, S, 'front'); }
      else { drawBox(ctx, cx, g, S); trail(pts); drawEmoji(ctx, e, px, py, es); }
      var ax = out ? sx : ex, ay = out ? sy - S * 0.1 : ey - S * 0.35;
      ctx.fillStyle = C.purple; ctx.beginPath(); ctx.arc(ax, ay, 4 + 2 * k, 0, Math.PI * 2); ctx.fill();
    }
  } else if (W.o === 'table') {
    ground();
    var ty = drawTable(ctx, cx, g, S);
    if (W.p === 'under') drawEmoji(ctx, e, cx, g - es * 0.42, es * pop);
    else {
      var bob = Math.sin(t * 3) * S * 0.05, by = ty - S * 0.62 + bob;
      drawEmoji(ctx, e, cx, by, es * 0.9 * pop);
      ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = C.primary; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + S * 0.45, by + es * 0.25); ctx.lineTo(cx + S * 0.45, ty - 3); ctx.stroke(); ctx.restore();
      ctx.font = font(13 * k + 4, true); ctx.fillStyle = C.primary; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText('沒碰到', cx + S * 0.52, (by + ty) / 2 + es * 0.1);
    }
  } else if (W.o === 'two' || W.o === 'many') {
    ground();
    var xs = W.o === 'two' ? [[-1.1, 0, 1], [1.1, 0, 1]] : [[-1.5, 0, 0.9], [-0.75, -0.25, 0.75], [0.75, -0.25, 0.75], [1.5, 0, 0.9], [-0.35, -0.42, 0.6], [0.4, -0.42, 0.6]];
    xs.slice().sort(function (p, q) { return p[1] - q[1]; }).forEach(function (p) { drawEmoji(ctx, '🌳', cx + p[0] * S, g - S * 0.5 + p[1] * S, S * p[2]); });
    drawEmoji(ctx, e, cx, g - es * 0.42, es * pop);
    if (W.o === 'two') { drawArc(ctx, cx - S * 1.1, cx + S * 1.1, g + S * 0.12, g + S * 0.12, 1, C.purple, true, 2); }
  } else if (W.o === 'road') {
    var r0 = h * 0.34, r1 = h * 0.56;
    ctx.fillStyle = '#9aa0a6'; ctx.fillRect(w * 0.06, r0, w * 0.88, r1 - r0);
    ctx.save(); ctx.setLineDash([18, 14]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(w * 0.06, (r0 + r1) / 2); ctx.lineTo(w * 0.94, (r0 + r1) / 2); ctx.stroke(); ctx.restore();
    ctx.font = font(12 * k + 3, true); ctx.fillStyle = C.muted; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom';
    ctx.fillText('（從上往下看）', w * 0.06, r0 - 4);
    if (W.p === 'across') { var ay2 = lerp(r1 + es * 0.75, r0 - es * 0.75, a); trail([[cx, r1 + es * 0.75], [cx, r0 - es * 0.75]]); drawEmoji(ctx, e, cx, ay2, es * 0.85); }
    else { var ax2 = lerp(w * 0.14, w * 0.86, a); trail([[w * 0.14, (r0 + r1) / 2 + es * 0.1], [w * 0.86, (r0 + r1) / 2 + es * 0.1]]); drawEmoji(ctx, e, ax2, r0 + (r1 - r0) * 0.3, es * 0.75); }
  } else if (W.o === 'tunnel') {
    ground();
    var mr = S * 1.25, mx0 = cx - mr, mx1 = cx + mr, tx2 = lerp(w * 0.12, w * 0.88, a), inT = tx2 > mx0 + mr * 0.3 && tx2 < mx1 - mr * 0.3;
    ctx.beginPath(); ctx.ellipse(cx, g, mr, S * 1.05, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#8fbf7a'; ctx.fill(); ctx.strokeStyle = '#6a9a58'; ctx.lineWidth = 2; ctx.stroke();
    var tx0 = mx0 + mr * 0.22, tx1 = mx1 - mr * 0.22, th2 = es * 1.0;
    ctx.beginPath(); ctx.moveTo(tx0, g); ctx.lineTo(tx0, g - th2 * 0.55); ctx.quadraticCurveTo(tx0, g - th2, tx0 + th2 * 0.45, g - th2);
    ctx.lineTo(tx1 - th2 * 0.45, g - th2); ctx.quadraticCurveTo(tx1, g - th2, tx1, g - th2 * 0.55); ctx.lineTo(tx1, g); ctx.closePath();
    ctx.fillStyle = '#4a4540'; ctx.fill();
    trail([[w * 0.12, g - es * 0.42], [w * 0.88, g - es * 0.42]]);
    drawEmoji(ctx, e, tx2, g - es * 0.42, es * 0.8, inT ? 0.55 : 1);
  } else if (W.o === 'tree') {
    ground();
    var th = a * Math.PI * 2, rx = S * 1.15, ry = S * 0.22, ccy = g - es * 0.42, ex3 = cx + Math.cos(th) * rx, ey3 = ccy + Math.sin(th) * ry, back = Math.sin(th) < 0;
    var pts3 = []; for (var q3 = 0; q3 <= 36; q3++) { var a3 = q3 / 36 * Math.PI * 2; pts3.push([cx + Math.cos(a3) * rx, ccy + Math.sin(a3) * ry]); }
    trail(pts3);
    if (back) drawEmoji(ctx, e, ex3, ey3, es * 0.75);
    drawEmoji(ctx, '🌳', cx, g - S * 0.62, S * 1.2);
    if (!back) drawEmoji(ctx, e, ex3, ey3, es * 0.9);
  }
  if (hide) {
    var hs = '看圖想一想：貓（或鳥）和物品的位置關係';
    fitFont(ctx, hs, 15 * k + 4, w * 0.92, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(hs, w / 2, h * 0.88);
    return;
  }
  var v = clamp((t - 0.6) / 0.4, 0, 1);
  if (v > 0) {
    ctx.save(); ctx.globalAlpha = v;
    fitFont(ctx, W.s, 22 * k + 4, w * 0.94, true, true); ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(W.s, w / 2, h * 0.8);
    pill(ctx, W.note || W.p + '：' + W.m, w / 2, h * 0.91, C.purple, 16 * k + 4, 8, w - 8);
    ctx.restore();
  }
}

/* ===== 3. 連接詞：兩個子句之間是什麼關係 ===== */
var CJ_OPTS = ['and', 'but', 'or', 'so', 'because', 'although'];
var REL = {
  and: { t: 'and：順著說，再加一件事', l: ['前一件', '再一件'], c: 'success' },
  but: { t: 'but：前後意思相反', l: ['前面', '相反的'], c: 'primary' },
  or: { t: 'or：選擇；祈使句後面是「否則」', l: ['做這個', '否則…'], c: 'teal' },
  so: { t: 'so：前因後果，so 後面接結果', l: ['原因', '結果'], c: 'secondary' },
  because: { t: 'because：後面接原因', l: ['結果', '原因'], c: 'warning' },
  although: { t: 'although：雖然…（後面不再加 but）', l: ['雖然…', '還是…'], c: 'purple' }
};
var CJ = [
  { s: 'This dress is pretty, ___ it does not look good on me.', c: 'but', zh: '這件洋裝很漂亮，但是我穿起來不好看。', why: '漂亮、卻不好看：前後相反 → but（104 年會考）' },
  { s: 'The movie starts at two o’clock, ___ let’s meet at the theater at one forty-five.', c: 'so', zh: '電影兩點開始，所以我們一點四十五分在電影院碰面吧。', why: '兩點開演是原因，提早碰面是結果 → so（111 年會考）' },
  { s: 'Don’t go away when you’re cooking, ___ the food might burn.', c: 'or', zh: '煮東西時別走開，否則食物可能會燒焦。', why: '祈使句 + or：否則（112 年會考）', l: ['別走開', '否則…'] },
  { s: 'I’ve wanted to read the book for months, ___ today I finally borrowed it.', c: 'and', zh: '我想讀那本書好幾個月了，今天終於借到了。', why: '前後順著說兩件事 → and（107 年會考改寫）' },
  { s: 'Jimmy would not get up, ___ his dad had tried to pull him from his bed several times.', c: 'although', zh: '雖然爸爸試了好幾次要把他拉下床，Jimmy 還是不起來。', why: '爸爸拉了好幾次，他還是不起來：讓步 → although（110 年會考改寫）', l: ['還是…', '雖然…'] },
  { s: '___ machines have been used to pick fruits for a long time, they were not used on strawberry farms until several years ago.', c: 'although', zh: '雖然機器早就用來採水果，草莓園卻到幾年前才開始用。', why: '前後相反、句首放 Although，後面不再加 but（114 年會考）' },
  { s: 'We stayed at home ___ it rained all day.', c: 'because', zh: '我們待在家，因為下了一整天的雨。', why: '下雨是原因，because 後面接原因' },
  { s: 'It rained all day, ___ we stayed at home.', c: 'so', zh: '下了一整天的雨，所以我們待在家。', why: '前面是原因，so 後面接結果' },
  { s: 'Hurry up, ___ you will be late.', c: 'or', zh: '快一點，否則你會遲到。', why: '祈使句 + or：否則', l: ['快一點', '否則…'] },
  { s: 'Work hard, ___ you will pass the exam.', c: 'and', zh: '努力用功，你就會通過考試。', why: '祈使句 + and：做到了，就會…', l: ['做到這個', '就會…'] },
  { s: 'Would you like tea ___ coffee?', c: 'or', zh: '你要喝茶還是咖啡？', why: '二選一 → or', l: ['選項一', '選項二'] },
  { s: 'He was very tired, ___ he kept working.', c: 'but', zh: '他很累，但是他繼續工作。', why: '累、卻繼續做：前後相反 → but' },
  { s: '___ he was very tired, he kept working.', c: 'although', zh: '雖然他很累，他還是繼續工作。', why: '句首用 Although，後面不能再加 but' },
  { s: 'I was late ___ I missed the bus.', c: 'because', zh: '我遲到了，因為我沒趕上公車。', why: '沒趕上公車是原因 → because' },
  { s: 'She didn’t eat breakfast, ___ she was hungry at ten.', c: 'so', zh: '她沒吃早餐，所以十點就餓了。', why: '沒吃早餐是原因，餓是結果 → so' },
  { s: 'I like apples, ___ my sister likes bananas.', c: 'and', zh: '我喜歡蘋果，我妹妹喜歡香蕉。', why: '兩件事並列說 → and' }
];
function cjAns(d) { return d.s.indexOf('___') === 0 ? cap(d.c) : d.c; }
function cjFull(d) { return d.s.replace('___', cjAns(d)); }
function drawConj(ctx, w, h, d, startAt, now, shown) {
  var k = textK(w, h), t = (now - startAt) / 1000, R = REL[d.c], col = C[R.c], u = shown ? clamp((t - 0.2) / 0.6, 0, 1) : 0;
  var ttl = shown ? R.t : '兩句之間是什麼關係？';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.09);
  var ws = splitWords(d.s), bi = ws.indexOf('___'), c1 = [], c2 = [];
  var comma = -1; ws.forEach(function (q, i) { if (comma < 0 && i > bi && q.punct === ',') comma = i; });
  ws.forEach(function (q, i) {
    if (q.punct || q === '___') return;
    if (bi === 0 ? i < comma : i < bi) c1.push(i); else c2.push(i);
  });
  var lbs = d.l || R.l;
  var toks = ws.map(function (q, i) {
    if (q.punct) return { id: 'p' + i, t: q.punct, c: null };
    if (q === '___') return shown ? { id: 'b', t: cjAns(d), c: col, f: u > 0.4, lb: '連接詞' } : { id: 'b', t: '?', c: C.muted, lb: '' };
    var one = c1.indexOf(i) >= 0, lb = '';
    if (shown && i === (one ? c1[0] : c2[0])) lb = one ? lbs[0] : lbs[1];
    return { id: 'w' + i, t: q, c: one ? C.secondary : C.warning, lb: lb };
  });
  var f = cardFitBox(ctx, [toks], 28 * k + 6, w * 0.92, h * (w < 560 ? 0.62 : 0.54), 3.0, w < 560 ? 5 : 3), lh = f * 3.0;
  drawMorph(ctx, null, toks, 1, w / 2, h * 0.47, f, w * 0.92, lh);
  var v = clamp((t - 0.9) / 0.4, 0, 1);
  if (shown && v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, d.why, w / 2, h * 0.88, col, 16 * k + 4, 8, w - 8); ctx.restore(); }
  else if (!shown) {
    var hs = '藍框是第一句、橘框是第二句：先想兩句意思的關係';
    fitFont(ctx, hs, 15 * k + 4, w * 0.94, false); ctx.fillStyle = C.muted; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(hs, w / 2, h * 0.88);
  }
}

/* ===== 4. 成對連接詞與就近原則 ===== */
var PAIRS = {
  both: { w: ['Both', 'and'], rule: 'both A and B：兩個都算 → 動詞用複數', zh: function (a, b) { return a + '和' + b + '都擅長數學。'; } },
  either: { w: ['Either', 'or'], rule: 'either A or B：動詞跟著最近的主詞 B', zh: function (a, b) { return '不是' + a + '就是' + b + '要打掃房間。'; } },
  neither: { w: ['Neither', 'nor'], rule: 'neither A nor B：動詞跟著最近的主詞 B', zh: function (a, b) { return a + '和' + b + '都不擅長數學。'; } },
  notonly: { w: ['Not only', 'but also'], rule: 'not only A but also B：動詞跟著最近的主詞 B', zh: function (a, b) { return '不只' + a + '，' + b + '也擅長數學。'; } }
};
var PAIR_KEYS = ['both', 'either', 'neither', 'notonly'];
var SUBJ = [{ n: 'Tom', be: 'is', zh: 'Tom' }, { n: 'you', be: 'are', zh: '你' }, { n: 'I', be: 'am', zh: '我' }];
function pairVerb(p, b) { return p === 'both' ? 'are' : SUBJ[b].be; }
function pairRest(p) { return p === 'either' ? 'going to clean the room' : 'good at math'; }
function pairSentence(p, a, b) { var P = PAIRS[p]; return P.w[0] + ' ' + SUBJ[a].n + ' ' + P.w[1] + ' ' + SUBJ[b].n + ' ' + pairVerb(p, b) + ' ' + pairRest(p) + '.'; }
function drawPair(ctx, w, h, st, startAt, now) {
  var k = textK(w, h), t = (now - startAt) / 1000, P = PAIRS[st.p], both = st.p === 'both';
  var ttl = both ? '兩個主詞都算 → 動詞用複數' : '就近原則：動詞跟著離它最近的主詞';
  fitFont(ctx, ttl, 22 * k + 4, w * 0.92, true);
  ctx.fillStyle = C.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(ttl, w / 2, h * 0.09);
  var toks = [], add = function (id, tx, c, f, lb) { toks.push({ id: id, t: tx, c: c, f: f, lb: lb || '' }); };
  P.w[0].split(' ').forEach(function (x, i) { add('p0' + i, x, C.purple, true); });
  add('a', SUBJ[st.a].n, both ? C.teal : C.border, false, both ? '主詞' : '');
  P.w[1].split(' ').forEach(function (x, i) { add('p1' + i, x, C.purple, true); });
  add('b', SUBJ[st.b].n, C.teal, false, both ? '主詞' : '最近的主詞');
  add('v', pairVerb(st.p, st.b), C.teal, true);
  pairRest(st.p).split(' ').forEach(function (x, i) { add('r' + i, x, C.border); });
  toks.push({ id: 'pd', t: '.', c: null });
  var f = cardFitBox(ctx, [toks], 28 * k + 6, w * 0.92, h * 0.5, 3.0, w < 560 ? 4 : 2), lh = f * 3.0, cy = h * 0.46;
  drawMorph(ctx, null, toks, 1, w / 2, cy, f, w * 0.92, lh);
  var L = cardLayout(ctx, toks, w / 2, cy, f, w * 0.92, lh), u = clamp((t - 0.5) / 0.7, 0, 1);
  linkArrow(ctx, L.v, L.b, f, u, hexA(C.teal, 0.85));
  if (both) linkArrow(ctx, L.v, L.a, f, clamp((t - 0.9) / 0.7, 0, 1), hexA(C.teal, 0.5));
  var v = clamp((t - 1.2) / 0.4, 0, 1);
  if (v > 0) { ctx.save(); ctx.globalAlpha = v; pill(ctx, P.rule, w / 2, h * 0.86, C.purple, 16 * k + 4, 8, w - 8); ctx.restore(); }
}

/* ===== 5. 題庫 ===== */
var TOPICS = {
  time: { name: '時間介系詞' }, place: { name: '地點介系詞' }, pos: { name: '位置與方向' }, mix: { name: '易混介系詞' }, colloc: { name: '固定搭配' },
  andbut: { name: 'and／but' }, cause: { name: 'so／because' }, although: { name: 'although' }, imp: { name: '祈使句 + and／or' }, pair: { name: '成對連接詞' }
};
var TOPIC_KEYS = ['time', 'place', 'pos', 'mix', 'colloc', 'andbut', 'cause', 'although', 'imp', 'pair'];
var MC = [
  { src: '114 年會考', q: '___ machines have been used to pick fruits for a long time, they were not used on strawberry farms until several years ago.', o: ['Although', 'Because', 'Before', 'If'], a: 0, t: 'although', why: '前後意思相反（機器早就用來採水果，草莓園卻幾年前才用），用 although「雖然」；although 子句和主要子句之間不再加 but。' },
  { src: '110 年會考', q: 'Jimmy would not get up for breakfast, ___ his dad had already tried to pull him from his bed several times.', o: ['although', 'because', 'if', 'until'], a: 0, t: 'although', why: '爸爸試了好幾次把他拉下床，他還是不起來，前後意思相反，用 although。' },
  { src: '104 年會考', q: 'This dress is pretty, ___ it does not look good on me.', o: ['so', 'but', 'or', 'if'], a: 1, t: 'andbut', why: '洋裝很漂亮「但是」我穿不好看，前後意思轉折，用對等連接詞 but。' },
  { src: '111 年會考', q: 'The movie starts at two o’clock, ___ let’s meet at the theater at one forty-five.', o: ['so', 'or', 'if', 'because'], a: 0, t: 'cause', why: '電影兩點開始（原因），「所以」一點四十五分碰面（結果），用 so；because 後面要接原因，放這裡因果顛倒。' },
  { src: '112 年會考', q: 'Don’t go away when you’re cooking, ___ the food might burn.', o: ['but', 'if', 'or', 'so'], a: 2, t: 'imp', why: '祈使句 + or 表示「否則」：煮東西時別走開，否則食物可能會燒焦。' },
  { src: '107 年會考', q: 'I’ve wanted to read The Diary of a Young Girl for months, ___ today I finally borrowed the book from the library.', o: ['and', 'since', 'so', 'until'], a: 0, t: 'andbut', why: '「想讀好幾個月」和「今天終於借到」是前後順著說的兩件事，用對等連接詞 and。' },
  { src: '113 年會考', q: 'Our school basketball team won the national game last night. We are so ___ them.', o: ['popular with', 'proud of', 'sorry for', 'worried about'], a: 1, t: 'colloc', why: '校隊贏得全國比賽，我們以他們為傲；be proud of 是固定搭配。' },
  { src: '112 年會考（大陸考場）', q: 'The movie star is ___ what he does because he is closely watched by many reporters.', o: ['careful about', 'helpful in', 'lucky with', 'surprised at'], a: 0, t: 'colloc', why: '他被很多記者緊盯著，所以對自己的一舉一動都很小心；be careful about 是固定搭配。' },
  { src: '110 年會考', q: 'Beverly eats lots of snacks ___ meals. That’s why she is often too full to eat anything at mealtimes.', o: ['after', 'between', 'during', 'from'], a: 1, t: 'mix', why: '她在「兩餐之間」吃很多零食，所以正餐時間吃不下；between 指兩者之間；during meals 是「用餐時」，不合語意。' },
  { src: '111 年會考補考', q: 'It took Rudy and Julia some time to get their couch ___ the door of their new apartment.', o: ['across', 'by', 'in', 'through'], a: 3, t: 'pos', why: '把沙發「穿過」大門搬進去，用 through（從裡面穿過）；across 是橫越表面（例如過馬路）。' },
  { src: '113 年會考', q: 'The temple sits alone in the mountains at a height of 3,000m ___ sea level.', o: ['above', 'at', 'below', 'in'], a: 0, t: 'pos', why: '寺廟在山上，高度是「海拔」三千公尺，也就是 above sea level（高於海平面）。' },
  { src: '108 年會考', q: 'Everyone in the class enjoys playing chess ___ Bill; he thinks the game is boring.', o: ['except', 'for', 'like', 'of'], a: 0, t: 'mix', why: '後句說 Bill 覺得下棋很無聊，可見全班「除了」Bill 都喜歡；except 是介系詞「除了…之外」。' },
  { src: '自編', q: 'I usually get up ___ six thirty.', o: ['at', 'on', 'in', 'for'], a: 0, t: 'time', why: '鐘點、時刻用 at。' },
  { src: '自編', q: 'We have no classes ___ Saturday morning.', o: ['in', 'on', 'at', 'for'], a: 1, t: 'time', why: '「星期六」的上午是特定的某一天 → on。' },
  { src: '自編', q: 'My grandpa was born ___ 1960.', o: ['on', 'at', 'in', 'by'], a: 2, t: 'time', why: '年份用 in。' },
  { src: '自編', q: 'I saw a great movie ___ last night.', o: ['in', 'at', 'on', '（不用介詞）'], a: 3, t: 'time', why: '有 last、next、this、every 的時間，前面不加介詞。' },
  { src: '自編', q: 'There is a picture of my family ___ the wall.', o: ['in', 'on', 'at', 'under'], a: 1, t: 'place', why: '掛在牆的表面上 → on the wall。' },
  { src: '自編', q: 'My grandparents live ___ Kaohsiung.', o: ['at', 'on', 'in', 'to'], a: 2, t: 'place', why: '城市（大地點）用 in。' },
  { src: '自編', q: 'Let’s meet ___ the bus stop.', o: ['at', 'in', 'on', 'to'], a: 0, t: 'place', why: '公車站是一個點（小地點）→ at。' },
  { src: '自編', q: 'Wait a minute. I will be back ___ ten minutes.', o: ['after', 'in', 'for', 'since'], a: 1, t: 'mix', why: '未來「再過」一段時間 → in + 時間；after 多用在過去的事。' },
  { src: '自編', q: 'I have lived here ___ 2020.', o: ['for', 'since', 'in', 'from'], a: 1, t: 'mix', why: '完成式 + since + 時間點（從 2020 年到現在）；for 接一段時間。' },
  { src: '自編', q: 'Mom divided the cake ___ the five children.', o: ['between', 'among', 'through', 'across'], a: 1, t: 'mix', why: '五個小孩是三者以上 → among；between 用在兩者之間。' },
  { src: '自編', q: 'He goes to school ___ bus every day.', o: ['by', 'on', 'in', 'with'], a: 0, t: 'mix', why: '搭乘交通工具，沒有冠詞時用 by：by bus、by train。' },
  { src: '自編', q: 'Thank you ___ helping me with my homework.', o: ['for', 'to', 'with', 'of'], a: 0, t: 'colloc', why: 'thank you for + V-ing；介系詞後面的動詞要用 V-ing。' },
  { src: '自編', q: 'Lucy is good ___ drawing.', o: ['in', 'at', 'for', 'with'], a: 1, t: 'colloc', why: 'be good at 擅長；後面接 V-ing。' },
  { src: '自編', q: 'Both Tom and Jerry ___ my friends.', o: ['is', 'am', 'are', 'be'], a: 2, t: 'pair', why: 'both A and B 當主詞，動詞用複數 are。' },
  { src: '自編', q: 'Neither you nor he ___ right.', o: ['are', 'is', 'am', 'be'], a: 1, t: 'pair', why: 'neither A nor B：動詞跟著最近的主詞 he → is。' },
  { src: '自編', q: 'Hurry up, ___ you will miss the train.', o: ['and', 'or', 'but', 'so'], a: 1, t: 'imp', why: '祈使句 + or：否則（不快一點就會錯過火車）。' },
  { src: '自編', q: '___ he was tired, he kept working.', o: ['Because', 'Although', 'So', 'But'], a: 1, t: 'although', why: '累、卻繼續工作：前後相反，句首用 Although；英文不說 Although…, but…。' },
  { src: '自編', q: 'He didn’t go to school yesterday ___ he was sick.', o: ['because', 'so', 'but', 'or'], a: 0, t: 'cause', why: '生病是沒去上學的原因 → because。' },
  { src: '自編', q: 'She is not only kind ___ smart.', o: ['and also', 'but also', 'or', 'so'], a: 1, t: 'pair', why: 'not only … but also …：不但…而且…。' }
];
var FILL = [
  { src: '改編', q: 'Today I visited my uncle at the fire station. It was a nice day full ___ new things to see and learn!', a: ['of'], t: 'colloc', why: 'be full of 充滿。' },
  { src: '改編', q: 'Every time I take photos, I focus on my relationship ___ light.', a: ['with'], t: 'colloc', why: 'relationship with 和…的關係。' },
  { src: '改編', q: 'Wearing them is like wearing a winter coat in summer, both heavy ___ hot!', a: ['and'], t: 'pair', why: 'both … and … 兩者都。' },
  { src: '改編', q: 'I’ve taken photos of wild animals for thirty years. For me, it is not a hobby ___ a career.', a: ['but'], t: 'pair', why: 'not … but … 不是…而是…。' },
  { src: '改編', q: 'The doctor could do nothing about it, ___ the emperor asked for help from outside.', a: ['so'], t: 'cause', why: '前因後果 → so。' },
  { src: '改編', q: 'This event is very different ___ other events in history.', a: ['from'], t: 'colloc', why: 'be different from 和…不同。' },
  { src: '自編', q: 'We usually have a big dinner ___ Christmas Day.', a: ['on'], t: 'time', why: '特定的某一天 → on。' },
  { src: '自編', q: 'The shop opens ___ 9:00 a.m.', a: ['at'], t: 'time', why: '鐘點 → at。' },
  { src: '自編', q: 'It often rains ___ summer in Taiwan.', a: ['in'], t: 'time', why: '季節 → in。' },
  { src: '自編', q: 'Don’t be afraid ___ the dog. It won’t bite you.', a: ['of'], t: 'colloc', why: 'be afraid of 害怕。' },
  { src: '自編', q: 'Take your umbrella, ___ you will get wet.', a: ['or'], t: 'imp', why: '祈使句 + or：否則。' },
  { src: '自編', q: 'Study hard, ___ you will make progress.', a: ['and'], t: 'imp', why: '祈使句 + and：做到了就會…。' },
  { src: '自編', q: 'I haven’t seen him ___ last year.', a: ['since'], t: 'mix', why: '完成式 + since + 時間點。' },
  { src: '自編', q: 'Mr. Lin has taught here ___ ten years.', a: ['for'], t: 'mix', why: '完成式 + for + 一段時間。' },
  { src: '自編', q: 'We walked ___ the forest and came to a small lake.', a: ['through'], t: 'pos', why: '從森林裡面穿過去 → through。' },
  { src: '自編', q: 'Everyone went to the party ___ Tom. He was sick at home.', a: ['except'], t: 'mix', why: 'except 除了…之外（Tom 沒去）。' }
];
var CLOZE = {
  title: '短文填空：搬新家',
  direction: '每個空格填一個適當的字（介系詞或連接詞）。先讀完全文，看空格前後：名詞前面缺關係填介系詞，兩句之間依意思填連接詞。',
  parts: ['Last Saturday, my family moved to a new apartment ', 0, ' Tainan. We got up early ', 1, ' the morning. The movers came ', 2,
    ' eight o’clock. It took them a long time to get our big sofa ', 3, ' the door. My little brother wanted to help, ', 4,
    ' he was too young. Mom said, “Sit down, ', 5, ' you will get hurt.” After a long day, we were all tired, ', 6,
    ' we ordered pizza for dinner. I was proud ', 7, ' my family. Our new home is ', 8, ' a park and a school, and I love it!'],
  blanks: [
    { v: '', a: ['in'], t: 'place', why: '城市（大地點）→ in Tainan。' },
    { v: '', a: ['in'], t: 'time', why: 'in the morning 在早上。' },
    { v: '', a: ['at'], t: 'time', why: '鐘點 → at eight o’clock。' },
    { v: '', a: ['through'], t: 'pos', why: '從門「裡面穿過去」→ through the door（111 年會考補考考過）。' },
    { v: '', a: ['but'], t: 'andbut', why: '想幫忙、卻太小：前後相反 → but。' },
    { v: '', a: ['or'], t: 'imp', why: '祈使句 + or：否則會受傷。' },
    { v: '', a: ['so'], t: 'cause', why: '很累是原因，叫披薩是結果 → so。' },
    { v: '', a: ['of'], t: 'colloc', why: 'be proud of 以…為傲。' },
    { v: '', a: ['between'], t: 'mix', why: '在公園和學校「兩者之間」→ between A and B。' }
  ],
  note: '沒有提示的空只填介系詞或連接詞：名詞前面缺關係 → 介系詞（看固定搭配）；兩句之間 → 依意思選 and、but、or、so。'
};

/* ===== 6. 講師場景 ===== */
var PANELS = {
  intro: { title: '介系詞和連接詞：句子的關節', cols: [
    { h: '介系詞 ＋ 名詞', c: 'secondary', rows: [['🕖', 'at seven', 'ok', '時間'], ['🏫', 'at school', 'ok', '地點'], ['🏅', 'proud of them', 'ok', '固定搭配']] },
    { h: '連接詞：連接兩個句子', c: 'purple', rows: [['➕', '…, and …', 'ok', '順接'], ['↔️', '…, but …', 'ok', '相反'], ['➡️', '…, so …', 'ok', '結果']] }] },
  timeMix: { title: '時間：不用介詞、一段時間', cols: [
    { h: '不用介詞', c: 'primary', rows: [['📅', 'last night', 'ok'], ['📅', 'next Friday', 'ok'], ['', 'at last night', 'ng', '有 last 不加'], ['📅', 'every day', 'ok']] },
    { h: '一段時間', c: 'teal', rows: [['⏳', 'for ten years', 'ok', 'for + 一段時間'], ['📍', 'since 2020', 'ok', 'since + 時間點'], ['⏩', 'back in two days', 'ok', '未來：再過…'], ['🍽', 'during the meal', 'ok', '在…期間']] }] },
  prepMix: { title: '容易混的介系詞', cols: [
    { h: '兩者還是三者以上', c: 'secondary', rows: [['👫', 'between you and me', 'ok', '兩者之間'], ['👨‍👩‍👧‍👦', 'among the students', 'ok', '三者以上']] },
    { h: '方式與工具', c: 'teal', rows: [['🚌', 'by bus', 'ok', '交通方式'], ['✏️', 'write with a pen', 'ok', '用工具'], ['🗣', 'say it in English', 'ok', '用語言']] },
    { h: '其他', c: 'warning', rows: [['🙅', 'everyone except Bill', 'ok', '除了'], ['🐱', 'like a cat', 'ok', '像']] }] },
  colloc: { title: '固定搭配：一起背', cols: [
    { h: '形容詞 + 介系詞', c: 'secondary', rows: [['🏅', 'be proud of', ''], ['👀', 'be careful about', ''], ['🎨', 'be good at', ''], ['😨', 'be afraid of', ''], ['🔀', 'be different from', '']] },
    { h: '動詞／名詞 + 介系詞', c: 'teal', rows: [['🎯', 'focus on', ''], ['😟', 'worry about', ''], ['🧸', 'take care of', ''], ['🔗', 'relationship with', ''], ['🙏', 'thank you for + V-ing', '', '介系詞後接 V-ing']] }] },
  conj4: { title: '對等連接詞：and、but、or、so', cols: [
    { h: '意思', c: 'purple', rows: [['➕', 'and 順著說', ''], ['↔️', 'but 前後相反', ''], ['❓', 'or 選擇、否則', ''], ['➡️', 'so 前因後果', '']] },
    { h: '例句', c: 'success', rows: [['👗', 'It is pretty, but it doesn’t fit.', 'ok'], ['🎬', 'It starts at two, so let’s meet at 1:45.', 'ok'], ['🍳', 'Don’t go away, or the food will burn.', 'ok']] }] },
  onlyOne: { title: '中文說兩個，英文只留一個', stack: true, cols: [
    { h: '因為…所以…', c: 'warning', rows: [['✅', 'Because it rained, we stayed home.', 'ok'], ['✅', 'It rained, so we stayed home.', 'ok'], ['', 'Because it rained, so we stayed home.', 'ng']] },
    { h: '雖然…但是…', c: 'purple', rows: [['✅', 'Although he was tired, he kept working.', 'ok'], ['', 'Although he was tired, but he kept working.', 'ng']] }] },
  pairs: { title: '成對連接詞', cols: [
    { h: '意思', c: 'purple', rows: [['👫', 'both A and B 兩者都', ''], ['☝️', 'either A or B 不是…就是…', ''], ['🚫', 'neither A nor B 兩者都不', ''], ['➕', 'not only A but also B 不但…而且', ''], ['🔄', 'not A but B 不是…而是…', '']] },
    { h: '動詞', c: 'teal', rows: [['👥', 'Both Tom and I are …', 'ok', '複數'], ['📍', 'Neither Tom nor I am …', 'ok', '跟最近的 I'], ['📍', 'Either you or he is …', 'ok', '跟最近的 he']] }] },
  sum: { title: '總整理：介系詞與連接詞', cols: [
    { h: '時間與地點', c: 'secondary', rows: [['📅', 'in 年月季節，on 某一天，at 時刻', ''], ['📍', 'in 大地點，on 表面，at 一個點', ''], ['🚫', 'last、next、this、every 不加', '']] },
    { h: '易混與搭配', c: 'teal', rows: [['🚪', 'through 裡面，across 表面', ''], ['👫', 'between 兩者，among 多者', ''], ['🏅', 'proud of、careful about', '']] },
    { h: '連接詞', c: 'purple', rows: [['🔗', 'and、but、or、so', ''], ['⚠️', 'because／so、although／but 只留一個', ''], ['📍', '成對連接詞：動詞跟最近的主詞', '']] }] }
};
function drawSceneSpec(ctx, w, h, s, startAt, now) {
  if (s.type === 'aoi') drawAOI(ctx, w, h, s, startAt, now);
  else if (s.type === 'where') drawWhere(ctx, w, h, s.i, startAt, now, false);
  else if (s.type === 'conj') { var sh = now - startAt > 1800; drawConj(ctx, w, h, CJ[s.i], sh ? startAt + 1800 : startAt, now, sh); }
  else if (s.type === 'pair') drawPair(ctx, w, h, s, startAt, now);
  else drawPanel(ctx, w, h, PANELS[s.p], startAt, now);
}

/* ===== 7. 分頁：at／on／in ===== */
var ao = { k: 't', i: -1, changeAt: 0 };
function aoRender() {
  buildChips('aoMode', [{ k: 't', label: '🕐 時間' }, { k: 'p', label: '📍 地點' }], ao.k, function (k) { ao.k = k; ao.i = -1; ao.changeAt = performance.now(); aoRender(); });
  var items = [];
  AOI.forEach(function (r, i) { if (r[2] === ao.k) items.push({ k: i, label: aoiQ(r) }); });
  buildChips('aoItems', items, ao.i, function (k) { ao.i = k; ao.changeAt = performance.now(); aoRender(); });
  var r = AOI[ao.i];
  $('aoNote').innerHTML = r && r[2] === ao.k ? sayBtn(enKey(aoiPhrase(r))) + '<b class="en">' + esc(aoiPhrase(r)) + '</b>　' + esc(r[3])
    : '點上面任何一個片語，看它掉進倒金字塔的哪一層。';
}
function aoReplay() { ao.changeAt = performance.now(); }
var AO_OPTS = ['in', 'on', 'at', 'none'], AO_LABEL = { in: 'in', on: 'on', at: 'at', none: '不用介詞' };
var aq = { round: [], i: 0, score: 0, ans: null, rec: null, retry: false, over: false };
function aqStart(items) {
  aq.retry = !!items;
  aq.round = items ? items.map(function (d) { return d.i; }).slice(0, 10) : shuffle(AOI.map(function (r, i) { return i; })).slice(0, 10);
  aq.i = 0; aq.score = 0; aq.over = false;
  aq.rec = newRec('aoi', aq.round.length, aq.retry);
  $('aqTitle').textContent = aq.retry ? '🔁 錯題重練：at／on／in（' + aq.round.length + ' 題）' : '🎯 分類挑戰：用 at、on、in，還是不用介詞？（每輪 10 題）';
  aqLoad();
}
function aqLoad() {
  aq.ans = null;
  var r = AOI[aq.round[aq.i]];
  $('aqQ').innerHTML = '<span class="en" style="font-size:24px">' + esc(aoiQ(r)).replace('___', '<b style="color:' + C.secondary + '">_____</b>') + '</span>　<span style="color:' + C.muted + '">（' + (r[2] === 't' ? '時間' : '地點') + '）</span>';
  $('aqOpts').innerHTML = AO_OPTS.map(function (o, j) { return '<button class="opt' + (o === 'none' ? '' : ' en') + '" onclick="G05.aqAnswer(' + j + ', this)">' + AO_LABEL[o] + '</button>'; }).join('');
  $('aqFb').innerHTML = ''; $('aqNextBtn').disabled = true; $('aqNextBtn').style.display = '';
  $('aqNextBtn').textContent = aq.i === aq.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('aqScore').textContent = '⭐ ' + aq.score + ' / ' + aq.i + '　第 ' + (aq.i + 1) + ' / ' + aq.round.length + ' 題';
}
function aqAnswer(j, btn) {
  if (aq.ans != null || aq.over) return;
  var idx = aq.round[aq.i], r = AOI[idx], u = AO_OPTS[j], ok = u === r[0];
  aq.ans = u; if (ok) aq.score++;
  $('aqOpts').querySelectorAll('.opt').forEach(function (b, q) { b.disabled = true; if (AO_OPTS[q] === r[0]) b.classList.add('right'); });
  if (!ok && btn) btn.classList.add('wrong');
  logItem(aq.rec, { key: CUR.id + ':aoi:' + idx, pool: 'aoi', data: { i: idx }, cat: 'aoi:' + r[0], t: r[2] === 't' ? 'time' : 'place',
    q: aoiQ(r), user: AO_LABEL[u], correct: AO_LABEL[r[0]], ok: ok, tip: r[3] });
  $('aqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(AO_LABEL[r[0]]) + '</span>。</span> ') + sayBtn(enKey(aoiPhrase(r))) + '<b class="en">' + esc(aoiPhrase(r)) + '</b>：' + esc(r[3]) + '（上方倒金字塔示範給你看）';
  ao.k = r[2]; ao.i = idx; ao.changeAt = performance.now(); aoRender();
  $('aqNextBtn').disabled = false;
  $('aqScore').textContent = '⭐ ' + aq.score + ' / ' + (aq.i + 1) + '　第 ' + (aq.i + 1) + ' / ' + aq.round.length + ' 題';
}
function aqNext() {
  if (aq.ans == null) return;
  if (aq.i < aq.round.length - 1) { aq.i++; aqLoad(); return; }
  aq.over = true;
  var pct = Math.round(aq.score / aq.round.length * 100);
  $('aqQ').innerHTML = ''; $('aqOpts').innerHTML = ''; $('aqNextBtn').style.display = 'none';
  $('aqFb').innerHTML = '<div class="final">🏁 完成：' + aq.score + ' / ' + aq.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G05.aqStart()">🔄 再來一輪</button><button class="btn ghost" onclick="goTab(\'rec\')">📊 看學習紀錄</button></div>';
}
var AOI_ROWS = [
  ['at（時間）', '鐘點、時刻', 'The shop opens at nine. / I often read at night.'],
  ['on（時間）', '星期、日期、特定某一天（含那天的上午下午）', 'We have no classes on Saturday morning. / It was cold on Christmas Day.'],
  ['in（時間）', '年、月、季節、上午下午、世紀', 'My grandpa was born in 1960. / It often rains in summer.'],
  ['不用介詞', '前面有 last、next、this、every', 'I saw a great movie last night. / See you next Friday.'],
  ['at（地點）', '一個點、小地點', 'Let’s meet at the bus stop. / She is at home now.'],
  ['on（地點）', '表面上、樓層、路名', 'There is a picture on the wall. / Our classroom is on the second floor.'],
  ['in（地點）', '在裡面；國家、城市', 'My grandparents live in Kaohsiung. / The cat is in the box.']
];
function rowsHtml(R) {
  return R.map(function (r) { return '<tr><td><b class="en">' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td class="en">' + r[2].split(' / ').map(function (e) { return sayBtn(enKey(e)) + esc(e); }).join('<br>') + '</td></tr>'; }).join('');
}
function aoiTable() { $('aoiTable').innerHTML = '<tr><th>介系詞</th><th>用法</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(AOI_ROWS); }

/* ===== 8. 分頁：位置與方向 ===== */
var wh = { i: 0, changeAt: 0 };
function whRender() {
  var el = $('whSel');
  if (!el.options.length) el.innerHTML = WH.map(function (W, i) { return '<option value="' + i + '">' + esc(W.p + '　' + W.m) + '</option>'; }).join('');
  el.value = String(wh.i);
  var W = WH[wh.i];
  $('whNote').innerHTML = sayBtn(enKey(W.s)) + '<b class="en">' + esc(W.s) + '</b><br>' + esc(W.zh);
}
function whPick(v) { wh.i = +v; wh.changeAt = performance.now(); whRender(); }
function whStep(n) { wh.i = (wh.i + n + WH.length) % WH.length; wh.changeAt = performance.now(); whRender(); }
function whReplay() { wh.changeAt = performance.now(); }
var wq = { round: [], i: 0, score: 0, ans: null, opts: [], at: 0, rec: null, retry: false, over: false };
function wqStart(items) {
  wq.retry = !!items;
  wq.round = items ? items.map(function (d) { return d.i; }).slice(0, 8) : shuffle(WH.map(function (W, i) { return i; })).slice(0, 8);
  wq.i = 0; wq.score = 0; wq.over = false;
  wq.rec = newRec('where', wq.round.length, wq.retry);
  $('wqTitle').textContent = wq.retry ? '🔁 錯題重練：看圖選介系詞（' + wq.round.length + ' 題）' : '🐱 看圖選介系詞（每輪 8 題）';
  wqLoad();
}
function wqLoad() {
  wq.ans = null; wq.at = performance.now();
  var idx = wq.round[wq.i], W = WH[idx];
  var others = shuffle(WH.map(function (x, i) { return i; }).filter(function (i) { return i !== idx && WH[i].p !== W.p; })).slice(0, 3);
  wq.opts = shuffle([idx].concat(others));
  $('wqQ').innerHTML = '<span class="en">' + esc(whBlank(W)).replace('___', '<b style="color:' + C.secondary + '">_____</b>') + '</span>';
  $('wqOpts').innerHTML = wq.opts.map(function (i, j) { return '<button class="opt en" onclick="G05.wqAnswer(' + j + ', this)">' + esc(WH[i].p) + '</button>'; }).join('');
  $('wqFb').innerHTML = ''; $('wqNextBtn').disabled = true; $('wqNextBtn').style.display = '';
  $('wqNextBtn').textContent = wq.i === wq.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('wqScore').textContent = '⭐ ' + wq.score + ' / ' + wq.i + '　第 ' + (wq.i + 1) + ' / ' + wq.round.length + ' 題';
}
function wqAnswer(j, btn) {
  if (wq.ans != null || wq.over) return;
  var idx = wq.round[wq.i], W = WH[idx], ok = wq.opts[j] === idx;
  wq.ans = j; wq.at = performance.now(); if (ok) wq.score++;
  $('wqOpts').querySelectorAll('.opt').forEach(function (b, q) { b.disabled = true; if (wq.opts[q] === idx) b.classList.add('right'); });
  if (!ok && btn) btn.classList.add('wrong');
  logItem(wq.rec, { key: CUR.id + ':where:' + idx, pool: 'where', data: { i: idx }, t: 'pos', q: whBlank(W), user: WH[wq.opts[j]].p, correct: W.p, ok: ok, tip: W.p + '：' + W.m });
  $('wqFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(W.p) + '</span>。</span> ') + sayBtn(enKey(W.s)) + '<span class="en">' + esc(W.s) + '</span>　' + esc(W.zh);
  $('wqNextBtn').disabled = false;
  $('wqScore').textContent = '⭐ ' + wq.score + ' / ' + (wq.i + 1) + '　第 ' + (wq.i + 1) + ' / ' + wq.round.length + ' 題';
}
function wqNext() {
  if (wq.ans == null) return;
  if (wq.i < wq.round.length - 1) { wq.i++; wqLoad(); return; }
  wq.over = true;
  var pct = Math.round(wq.score / wq.round.length * 100);
  $('wqQ').innerHTML = ''; $('wqOpts').innerHTML = ''; $('wqNextBtn').style.display = 'none';
  $('wqFb').innerHTML = '<div class="final">🏁 完成：' + wq.score + ' / ' + wq.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G05.wqStart()">🔄 再來一輪</button></div>';
}
var MIX_ROWS = [
  ['between／among', 'between 兩者之間；among 三者以上之中', 'Beverly eats snacks between meals. / The cake was divided among the five children.'],
  ['through／across', 'through 從裡面穿過；across 從表面橫越', 'They got the couch through the door. / The cat is walking across the road.'],
  ['in／after + 時間', 'in：未來「再過」多久；after：過去「之後」', 'I will be back in ten minutes. / He came back after two days.'],
  ['for／since', 'for + 一段時間；since + 時間點', 'Mr. Lin has taught here for ten years. / I have lived here since 2020.'],
  ['by／with／in', 'by 交通方式；with 用工具；in 用語言', 'He goes to school by bus. / Please write with a pen. / Say it in English.'],
  ['above／below', '在…上方／下方（沒碰到）', 'The temple is 3,000 meters above sea level.'],
  ['except', '除了…之外（不包括）', 'Everyone enjoys playing chess except Bill.']
];
var COLLOC_ROWS = [
  ['形容詞 + 介系詞', 'be proud of、be careful about、be good at、be afraid of、be different from、be full of、be interested in', 'We are so proud of them. / The movie star is careful about what he does.'],
  ['動詞 + 介系詞', 'focus on、worry about、depend on、take care of、look after、belong to', 'Don’t worry about the test.'],
  ['名詞 + 介系詞', 'relationship with、the way to、the answer to、the key to', 'Do you know the way to the station?'],
  ['介系詞 + V-ing', '介系詞後面的動詞要用 V-ing', 'Thank you for helping me. / Lucy is good at drawing.']
];
function mixTables() {
  $('mixTable').innerHTML = '<tr><th>一組</th><th>差別</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(MIX_ROWS);
  $('collocTable').innerHTML = '<tr><th>類型</th><th>常考搭配</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(COLLOC_ROWS);
}

/* ===== 9. 分頁：連接詞 ===== */
var cq = { round: [], i: 0, score: 0, ans: null, at: 0, rec: null, retry: false, over: false };
function cqStart(items) {
  cq.retry = !!items;
  cq.round = items ? items.map(function (d) { return d.i; }).slice(0, 10) : shuffle(CJ.map(function (d, i) { return i; })).slice(0, 10);
  cq.i = 0; cq.score = 0; cq.over = false;
  cq.rec = newRec('conj', cq.round.length, cq.retry);
  $('cjTitle').textContent = cq.retry ? '🔁 錯題重練：連接詞（' + cq.round.length + ' 題）' : '🔗 挑戰：兩句之間用哪個連接詞？（每輪 10 題）';
  cqLoad();
}
function cqLoad() {
  cq.ans = null; cq.at = performance.now();
  var d = CJ[cq.round[cq.i]];
  $('cjQ').innerHTML = '<span class="en">' + esc(d.s).replace('___', '<b style="color:' + C.secondary + '">_____</b>') + '</span>';
  $('cjOpts').innerHTML = CJ_OPTS.map(function (o, j) { return '<button class="opt en" onclick="G05.cqAnswer(' + j + ', this)">' + o + '</button>'; }).join('');
  $('cjFb').innerHTML = ''; $('cjNextBtn').disabled = true; $('cjNextBtn').style.display = '';
  $('cjNextBtn').textContent = cq.i === cq.round.length - 1 ? '看成績 🏁' : '下一題 ➡';
  $('cjScore').textContent = '⭐ ' + cq.score + ' / ' + cq.i + '　第 ' + (cq.i + 1) + ' / ' + cq.round.length + ' 題';
}
function cqAnswer(j, btn) {
  if (cq.ans != null || cq.over) return;
  var idx = cq.round[cq.i], d = CJ[idx], u = CJ_OPTS[j], ok = u === d.c;
  cq.ans = u; cq.at = performance.now(); if (ok) cq.score++;
  $('cjOpts').querySelectorAll('.opt').forEach(function (b, q) { b.disabled = true; if (CJ_OPTS[q] === d.c) b.classList.add('right'); });
  if (!ok && btn) btn.classList.add('wrong');
  var t = d.c === 'although' ? 'although' : d.c === 'so' || d.c === 'because' ? 'cause' : d.l && /否則|就會/.test(d.l[1]) ? 'imp' : 'andbut';
  logItem(cq.rec, { key: CUR.id + ':conj:' + idx, pool: 'conj', data: { i: idx }, t: t, q: d.s, user: u, correct: d.c, ok: ok, tip: d.why });
  $('cjFb').innerHTML = (ok ? '<span class="ok">✅ 答對了！</span> ' : '<span class="ng">❌ 正確是 <span class="en">' + esc(d.c) + '</span>。</span> ') + sayBtn(enKey(cjFull(d))) + esc(d.why) + '。' + esc(d.zh);
  $('cjNextBtn').disabled = false;
  $('cjScore').textContent = '⭐ ' + cq.score + ' / ' + (cq.i + 1) + '　第 ' + (cq.i + 1) + ' / ' + cq.round.length + ' 題';
}
function cqNext() {
  if (cq.ans == null) return;
  if (cq.i < cq.round.length - 1) { cq.i++; cqLoad(); return; }
  cq.over = true;
  var pct = Math.round(cq.score / cq.round.length * 100);
  $('cjQ').innerHTML = ''; $('cjOpts').innerHTML = ''; $('cjNextBtn').style.display = 'none';
  $('cjFb').innerHTML = '<div class="final">🏁 完成：' + cq.score + ' / ' + cq.round.length + '（' + pct + '%）</div><div class="controls"><button class="btn green" onclick="G05.cqStart()">🔄 再來一輪</button></div>';
}
var pr2 = { p: 'neither', a: 0, b: 2, changeAt: 0 };
function pairRender() {
  buildChips('pairP', PAIR_KEYS.map(function (p) { return { k: p, label: PAIRS[p].w[0].toLowerCase() + ' … ' + PAIRS[p].w[1] }; }), pr2.p, function (k) { pr2.p = k; pr2.changeAt = performance.now(); pairRender(); });
  var subs = SUBJ.map(function (S, i) { return { k: i, label: S.n }; });
  buildChips('pairA', subs, pr2.a, function (k) { pr2.a = k; if (pr2.b === k) pr2.b = (k + 1) % 3; pr2.changeAt = performance.now(); pairRender(); });
  buildChips('pairB', subs.filter(function (q) { return q.k !== pr2.a; }), pr2.b, function (k) { pr2.b = k; pr2.changeAt = performance.now(); pairRender(); });
  var s = pairSentence(pr2.p, pr2.a, pr2.b);
  $('pairOut').innerHTML = sayBtn(enKey(s)) + '<b class="en">' + esc(s) + '</b><br>' + esc(PAIRS[pr2.p].zh(SUBJ[pr2.a].zh, SUBJ[pr2.b].zh)) + '　<span style="color:' + C.purple + '">' + esc(PAIRS[pr2.p].rule) + '</span>';
}
function pairReplay() { pr2.changeAt = performance.now(); }
var CONJ_ROWS = [
  ['and', '順著說；祈使句 + and：做到了就會…', 'I’ve wanted to read it for months, and today I finally borrowed it. / Work hard, and you will pass the exam.'],
  ['but', '前後意思相反', 'This dress is pretty, but it does not look good on me.'],
  ['or', '選擇；祈使句 + or：否則', 'Would you like tea or coffee? / Don’t go away when you’re cooking, or the food might burn.'],
  ['so', '前因後果，so 後面接結果', 'The movie starts at two o’clock, so let’s meet at one forty-five.'],
  ['because', '後面接原因（不和 so 一起用）', 'I was late because I missed the bus.'],
  ['although', '雖然…（不和 but 一起用）', 'Although he was very tired, he kept working.'],
  ['not … but …', '不是…而是…', 'For me, it is not a hobby but a career.']
];
function conjTable() { $('conjTable').innerHTML = '<tr><th>連接詞</th><th>意思與用法</th><th>例句（點 🔊 聽）</th></tr>' + rowsHtml(CONJ_ROWS); }

/* ===== 10. 章節介面 ===== */
function allEn() {
  var out = [];
  AOI.forEach(function (r) { out.push(aoiPhrase(r)); });
  WH.forEach(function (W) { out.push(W.s); });
  CJ.forEach(function (d) { out.push(cjFull(d)); });
  PAIR_KEYS.forEach(function (p) { for (var a = 0; a < 3; a++) for (var b = 0; b < 3; b++) if (a !== b) out.push(pairSentence(p, a, b)); });
  AOI_ROWS.concat(MIX_ROWS, COLLOC_ROWS, CONJ_ROWS).forEach(function (r) { r[2].split(' / ').forEach(function (e) { out.push(e); }); });
  return out.filter(function (s, i) { return out.indexOf(s) === i; });
}
CH.g05 = {
  tabs: [{ id: 'aoi', label: '🕐 at／on／in' }, { id: 'where', label: '🐱 位置與方向' }, { id: 'conj', label: '🔗 連接詞' }],
  mindmap: {
    title: '介系詞與連接詞',
    root: { t: '後面接名詞？還是接句子？', kids: [
      { t: '🕐 時間', kids: [{ t: 'at 鐘點；on 日期、星期；in 年月季節' }, { t: '特定的某天早上用 on', en: 'We left on a cold morning.' }, { t: 'last、next、this 前面不加介系詞' }, { t: 'for 一段時間；since 時間點', en: 'I have lived here since 2020.' }] },
      { t: '🐱 地點與方向', kids: [{ t: 'at 小地點；in 大地方；on 表面', en: 'There is a picture on the wall.' }, { t: 'between 兩者；among 三者以上' }, { t: 'across 橫越；through 穿過', en: 'The cat is walking through the tunnel.' }, { t: 'go home、go there 不加 to' }] },
      { t: '🧷 固定搭配', kids: [{ t: 'be proud of、be good at、be afraid of', en: 'We are so proud of them.' }, { t: '介系詞後面接 V-ing', en: 'Thank you for helping me.' }, { t: 'by bus、with a pen、in English' }] },
      { t: '🔗 連接詞', kids: [{ t: 'and 順接；but 相反；so 結果', en: 'It rained all day, so we stayed at home.' }, { t: '祈使句＋and 好結果；＋or 警告', en: 'Hurry up, or you will be late.' }, { t: 'because、although 不和 so、but 同時用', en: 'Although he was very tired, he kept working.' }, { t: 'both A and B 複數；either／neither 看 B' }] },
      { t: '⚠️ 常見陷阱', kids: [{ t: 'in a cold morning ✗ → on' }, { t: 'Because…, so… ✗' }, { t: 'Although…, but… ✗' }, { t: 'go to home ✗ → go home' }] }
    ] }
  },
  topicTitle: '各文法點正確率',
  topics: TOPICS,
  topicKeys: TOPIC_KEYS,
  bank: { mc: MC, fill: FILL, clozes: [CLOZE], fillName: '介系詞連接詞填空', fillTitle: '填空：每格填一個適當的介系詞或連接詞', fillHolder: '輸入一個字' },
  stat2: {
    title: '🎯 at／on／in 分類挑戰：各類正確率',
    groups: AO_OPTS.map(function (p, j) { return { label: AO_LABEL[p], cats: ['aoi:' + p], color: function () { return j < 3 ? C[LAYER[j].c] : C.muted; } }; })
  },
  recTypes: { aoi: { label: '🎯 at／on／in 分類', c: '--success' }, where: { label: '🐱 看圖選介系詞', c: '--warning' }, conj: { label: '🔗 連接詞挑戰', c: '--teal' } },
  pools: [{ id: 'aoi', label: 'at／on／in 錯題', cls: 'blue' }, { id: 'where', label: '位置方向錯題', cls: 'purple' }, { id: 'conj', label: '連接詞錯題', cls: 'blue' }],
  demoTitle: '🧭 看空格前後，先分清介系詞還是連接詞：解題示範',
  demoHint: '💡 解題三步：① 空格後面是名詞 → 介系詞（看時間地點、看固定搭配）；空格後面是一個句子 → 連接詞；② 連接詞看兩句意思：順著說 and、相反 but／although、因果 so／because、祈使句後「否則」or；③ 中文的「因為…所以」「雖然…但是」，英文只留一個。',
  prTips: '<b class="ttl">📌 會考介系詞連接詞常見考法</b>' +
    '<div>① <span class="hl">連接詞看意思：相反用 but／although，原因 because、結果 so；祈使句 + or 是「否則」</span>。</div>' +
    '<div>② <span class="hlt">固定搭配要整組背：be proud of、be careful about、be good at、be different from</span>。</div>' +
    '<div>③ <span class="hlg">易混介系詞：between 兩者／among 多者；through 裡面／across 表面；except 除了</span>。</div>',
  enList: allEn,
  drawScene: drawSceneSpec,
  tallScene: function (s) { return !s.type || s.type === 'panel' || s.type === 'aoi' || s.type === 'where' || s.type === 'conj' || s.type === 'pair'; },
  setup: function () {
    var c = { time: 'secondary', place: 'teal', pos: 'warning', mix: 'pink', colloc: 'success', andbut: 'primary', cause: 'secondary', although: 'purple', imp: 'teal', pair: 'warning' };
    Object.keys(c).forEach(function (k) { TOPICS[k].color = C[c[k]]; });
  },
  mount: function () {
    aoRender(); aqStart(); aoiTable();
    whRender(); wqStart(); mixTables();
    cqStart(); pairRender(); conjTable();
  },
  onTab: function (id, now) {
    if (id === 'aoi') ao.changeAt = now;
    if (id === 'where') { wh.changeAt = now; wq.at = now; }
    if (id === 'conj') { cq.at = now; pr2.changeAt = now; }
  },
  leave: function () {},
  frame: function (tab, now) {
    var c;
    if (tab === 'aoi') { c = fitCanvas('cvAoi'); if (c) drawAOI(c.ctx, c.w, c.h, ao, ao.changeAt, now); }
    else if (tab === 'where') {
      c = fitCanvas('cvWhere'); if (c) drawWhere(c.ctx, c.w, c.h, wh.i, wh.changeAt, now, false);
      c = fitCanvas('cvWq'); if (c && !wq.over) drawWhere(c.ctx, c.w, c.h, wq.round[wq.i], wq.at, now, wq.ans == null);
    }
    else if (tab === 'conj') {
      c = fitCanvas('cvConj'); if (c && !cq.over) drawConj(c.ctx, c.w, c.h, CJ[cq.round[cq.i]], cq.at, now, cq.ans != null);
      c = fitCanvas('cvPair'); if (c) drawPair(c.ctx, c.w, c.h, pr2, pr2.changeAt, now);
    }
  },
  retry: function (pool, items) {
    if (pool === 'aoi') { goTab('aoi'); aqStart(items); scrollToId('aqCard'); }
    else if (pool === 'where') { goTab('where'); wqStart(items); scrollToId('wqCard'); }
    else { goTab('conj'); cqStart(items); }
  }
};
return {
  aoReplay: aoReplay, aqStart: aqStart, aqAnswer: aqAnswer, aqNext: aqNext,
  whPick: whPick, whStep: whStep, whReplay: whReplay, wqStart: wqStart, wqAnswer: wqAnswer, wqNext: wqNext,
  cqStart: cqStart, cqAnswer: cqAnswer, cqNext: cqNext, pairReplay: pairReplay,
  _: { AOI: AOI, WH: WH, CJ: CJ, CJ_OPTS: CJ_OPTS, PAIRS: PAIRS, SUBJ: SUBJ, MC: MC, FILL: FILL, CLOZE: CLOZE, PANELS: PANELS, ao: ao, aq: aq, wh: wh, wq: wq, cq: cq, pr2: pr2,
    aoiQ: aoiQ, aoiPhrase: aoiPhrase, whBlank: whBlank, cjFull: cjFull, pairSentence: pairSentence, aoRender: aoRender, pairRender: pairRender,
    drawAOI: drawAOI, drawWhere: drawWhere, drawConj: drawConj, drawPair: drawPair, allEn: allEn }
};
})();
