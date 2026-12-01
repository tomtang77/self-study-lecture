/* ===== 思維導圖（各章共用分頁）：CUR.mindmap = { title, root: { t, en?, c?, kids: [...] } }
   由左往右長的樹；點方塊展開／收合，有 en 的方塊點一下會念英文 ===== */
var MM = { open: {}, appear: {}, boxes: [], hover: -1, H: 0, ver: 0, key: '' };
var MM_COLS = ['secondary', 'teal', 'warning', 'purple', 'pink', 'success'];
function mmNode(path) { var n = CUR.mindmap.root; path.split('.').slice(1).forEach(function (i) { n = n.kids[+i]; }); return n; }
function mmEach(n, path, depth, f) { f(n, path, depth); (n.kids || []).forEach(function (k, i) { mmEach(k, path + '.' + i, depth + 1, f); }); }
function mmMount() {
  MM.open = { '0': true }; MM.appear = {}; MM.H = 0; MM.ver++;
  var now = performance.now();
  (CUR.mindmap.root.kids || []).forEach(function (k, i) { MM.appear['0.' + i] = now + i * 90; });
  $('mmTitle').textContent = '🧠 思維導圖：' + (CUR.mindmap.title || CUR.title);
  var cv = $('cvMind');
  if (!cv.__mm) { cv.__mm = true; cv.addEventListener('click', mmClick); cv.addEventListener('mousemove', mmMove); }
}
function mmOpenKids(path, now, stagger) {
  MM.open[path] = true; MM.ver++;
  (mmNode(path).kids || []).forEach(function (k, i) { var p = path + '.' + i; if (!(p in MM.appear) || MM.appear[p] < 0) MM.appear[p] = now + (stagger ? i * 70 : 0); });
}
function mmClose(path) {
  MM.ver++; Object.keys(MM.open).forEach(function (p) { if (p === path || p.indexOf(path + '.') === 0) delete MM.open[p]; }); Object.keys(MM.appear).forEach(function (p) { if (p.indexOf(path + '.') === 0) MM.appear[p] = -1; }); }
function mmToggle(path) {
  var n = mmNode(path), now = performance.now();
  if (n.kids && n.kids.length) { if (MM.open[path]) mmClose(path); else mmOpenKids(path, now, true); }
  if (n.en) mmSay(n.en);
}
function mmSay(text) {
  var key = enKey(text);
  if (!key) return;
  if (tutor.playing) tuPause();
  spStop();
  spSeq([['en', '', key]], { force: true });
}
function mmLevel() {
  var now = performance.now(), deepest = -1, list = [];
  mmEach(CUR.mindmap.root, '0', 0, function (n, p, d) { if (mmVisible(p) && n.kids && n.kids.length && !MM.open[p]) list.push([p, d]); });
  list.forEach(function (x) { if (deepest < 0 || x[1] < deepest) deepest = x[1]; });
  list.forEach(function (x) { if (x[1] === deepest) mmOpenKids(x[0], now, true); });
}
function mmAll() { var now = performance.now(); mmEach(CUR.mindmap.root, '0', 0, function (n, p) { if (n.kids && n.kids.length) mmOpenKids(p, now, false); }); }
function mmFold() { mmClose('0'); mmOpenKids('0', performance.now(), true); }
function mmVisible(p) { var s = p.split('.'); for (var i = 1; i < s.length; i++) if (!MM.open[s.slice(0, i).join('.')]) return false; return true; }
function mmXY(e) { var r = $('cvMind').getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function mmHit(e) { var q = mmXY(e); for (var i = 0; i < MM.boxes.length; i++) { var b = MM.boxes[i]; if (q.x >= b.x && q.x <= b.x + b.w && q.y >= b.y && q.y <= b.y + b.h) return i; } return -1; }
function mmClick(e) { var i = mmHit(e); if (i >= 0) mmToggle(MM.boxes[i].p); }
function mmMove(e) { var i = mmHit(e); MM.hover = i; $('cvMind').style.cursor = i >= 0 ? 'pointer' : 'default'; }
function mmLines(ctx, text, maxW, f, bold, en, max) {
  ctx.font = font(f, bold, en);
  var out = [], cur = '';
  (text.match(/[\x21-\x7e\u2019\u2018\u2026\u2014]+|\s+|./g) || []).forEach(function (p) {
    var t = cur + p;
    if (ctx.measureText(t.trim()).width > maxW && cur.trim()) { out.push(cur.trim()); cur = /^\s+$/.test(p) ? '' : p; } else cur = t;
  });
  if (cur.trim()) out.push(cur.trim());
  if (out.length > max) { out = out.slice(0, max); out[max - 1] += '…'; }
  return out;
}
/* 版面：每個看得到的方塊算出 x、y、寬、高；回傳總高度 */
function mmLayout(ctx, w) {
  var root = CUR.mindmap.root, k = clamp(w / 900, 0.72, 1.15), depthMax = 0;
  mmEach(root, '0', 0, function (n, p, d) { if (mmVisible(p) && d > depthMax) depthMax = d; });
  var cols = Math.max(depthMax + 1, 2), gap = 30 * k, mx = 10, unit = (w - mx * 2 - gap * (cols - 1)) / (cols - 0.25);
  function colW(d) { return d === 0 ? unit * 0.75 : unit; }
  function colX(d) { return d === 0 ? mx : mx + unit * 0.75 + gap + (d - 1) * (unit + gap); }
  var F = [20 * k + 2, 17 * k + 2, 15 * k + 2, 14 * k + 2], boxes = [], vg = 8 * k;
  function measure(n, d) {
    var f = F[Math.min(d, 3)], pw = colW(d) - 18, L = mmLines(ctx, n.t, pw, f, d < 2, false, 3), E = n.en ? mmLines(ctx, '🔊 ' + n.en, pw, f * 0.86, false, true, 3) : [];
    return { L: L, E: E, f: f, h: L.length * f * 1.3 + E.length * f * 1.12 + 14 };
  }
  function place(n, p, d, top) {
    var m = measure(n, d), kids = MM.open[p] ? (n.kids || []) : [], y = top, cy;
    if (kids.length) {
      var cys = [];
      kids.forEach(function (c, i) { var r = place(c, p + '.' + i, d + 1, y); cys.push(r.cy); y = r.bottom; });
      cy = (cys[0] + cys[cys.length - 1]) / 2;
      if (cy - m.h / 2 < top) { var sh = top - (cy - m.h / 2); boxes.forEach(function (b) { if (b.p.indexOf(p + '.') === 0) b.y += sh; }); cy += sh; y += sh; }
      y = Math.max(y, cy + m.h / 2 + vg);
    } else { cy = top + m.h / 2; y = top + m.h + vg; }
    var b = { p: p, n: n, d: d, x: colX(d), y: cy - m.h / 2, w: colW(d), h: m.h, m: m };
    boxes.push(b);
    return { cy: cy, bottom: y };
  }
  var r = place(root, '0', 0, 12);
  MM.boxes = boxes.reverse();
  return r.bottom + 10;
}
function mmColor(p) { var s = p.split('.'); if (s.length < 2) return C.primary; var n = CUR.mindmap.root.kids[+s[1]]; return C[n.c || MM_COLS[+s[1] % MM_COLS.length]]; }
function mmFrame() {
  var now = performance.now();
  var cv = $('cvMind');
  if (!cv || !CUR || !CUR.mindmap) return;
  var w = cv.getBoundingClientRect().width;
  if (!w) return;
  var key = MM.ver + '|' + Math.round(w) + '|' + CUR.id;
  if (key !== MM.key) {
    MM.key = key; MM.lay = mmLayout(cv.getContext('2d'), w);
    var H = Math.max(Math.round(w * 0.47), Math.round(MM.lay));
    if (Math.abs(H - MM.H) > 1) { MM.H = H; cv.style.height = H + 'px'; }
    MM.base = MM.boxes.map(function (b) { return b.y; });
  } else MM.boxes.forEach(function (b, i) { b.y = MM.base[i]; });
  var c = fitCanvas('cvMind');
  if (!c) return;
  var ctx = c.ctx, off = Math.max(0, (c.h - (MM.boxes.reduce(function (m, b) { return Math.max(m, b.y + b.h); }, 0) + 12)) / 2);
  var byP = {};
  MM.boxes.forEach(function (b) { byP[b.p] = b; });
  function alpha(p) { var t = MM.appear[p]; return t == null ? 1 : t < 0 ? 0 : clamp((now - t) / 380, 0, 1); }
  MM.boxes.forEach(function (b) {
    if (b.d === 0) return;
    var par = byP[b.p.slice(0, b.p.lastIndexOf('.'))], a = alpha(b.p);
    if (!par || !a) return;
    var x0 = par.x + par.w, y0 = par.y + par.h / 2 + off, x1 = b.x - (1 - a) * 24, y1 = b.y + b.h / 2 + off, mxp = (x0 + x1) / 2;
    ctx.save(); ctx.globalAlpha = a * 0.85; ctx.strokeStyle = mmColor(b.p); ctx.lineWidth = b.d === 1 ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(mxp, y0, mxp, y1, x1, y1); ctx.stroke(); ctx.restore();
  });
  MM.boxes.forEach(function (b, i) {
    var a = alpha(b.p);
    if (!a) return;
    var col = mmColor(b.p), x = b.x - (1 - a) * 24, y = b.y + off, kids = b.n.kids && b.n.kids.length, open = MM.open[b.p], m = b.m;
    b.y0 = y;
    ctx.save(); ctx.globalAlpha = a;
    rr(ctx, x, y, b.w, b.h, 10);
    ctx.fillStyle = b.d === 0 ? col : b.d === 1 ? hexA(col, 0.16) : '#fff'; ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = MM.hover === i ? 3 : b.d <= 1 ? 2 : 1.4; ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    var ty = y + 7 + m.f * 0.65;
    ctx.font = font(m.f, b.d < 2, false); ctx.fillStyle = b.d === 0 ? '#fff' : b.d === 1 ? col : C.text;
    m.L.forEach(function (l) { ctx.fillText(l, x + 9, ty); ty += m.f * 1.3; });
    ctx.font = font(m.f * 0.86, false, true); ctx.fillStyle = b.d === 0 ? '#fff' : C.secondary;
    m.E.forEach(function (l) { ctx.fillText(l, x + 9, ty - m.f * 0.1); ty += m.f * 1.12; });
    if (kids) {
      var bx = x + b.w - 4, by = y + b.h / 2, s = Math.max(9, m.f * 0.55);
      ctx.beginPath(); ctx.arc(bx, by, s, 0, Math.PI * 2); ctx.fillStyle = open ? '#fff' : col; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.font = font(s * 1.3, true); ctx.textAlign = 'center'; ctx.fillStyle = open ? col : '#fff'; ctx.fillText(open ? '−' : '+', bx, by + 1);
    }
    ctx.restore();
  });
  MM.boxes.forEach(function (b) { b.y = b.y0 != null ? b.y0 : b.y; });
}
