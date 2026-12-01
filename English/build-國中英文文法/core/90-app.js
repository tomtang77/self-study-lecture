/* ===== 7. 目錄、章節切換與分頁 ===== */
var CHAPTERS = [];
META.groups.forEach(function (g) { g.chapters.forEach(function (c) { CHAPTERS.push(c); }); });
var CH_COLORS = ['--secondary', '--success', '--purple', '--warning', '--teal', '--pink'];
var LAST_KEY = META.keys.last || 'k12-grammar-last';
var routing = false;

function chAvail(id) { return !!CH[id]; }
function chIndex(id) { for (var i = 0; i < CHAPTERS.length; i++) if (CHAPTERS[i].id === id) return i; return -1; }
function chNeighbor(d) {
  for (var i = chIndex(CUR.id) + d; i >= 0 && i < CHAPTERS.length; i += d) if (chAvail(CHAPTERS[i].id)) return CHAPTERS[i];
  return null;
}
function setHash(h) {
  routing = true;
  if (history.replaceState) history.replaceState(null, '', h ? '#' + h : location.pathname + location.search);
  else location.hash = h;
  routing = false;
}
function homeRender() {
  var tutorAll = tuStore(), last = null;
  try { last = JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); } catch (e) {}
  $('homeResume').innerHTML = last && CH[last.id]
    ? '<div class="controls" style="margin:14px 0 0"><button class="btn green" onclick="openChapter(\'' + last.id + '\',\'' + last.tab + '\')">▶ 繼續上次：' + CH[last.id].no + ' ' + esc(CH[last.id].title) + '</button></div>' : '';
  $('chGrid').innerHTML = META.groups.map(function (g) { return '<div class="ch-group-h">' + esc(g.h) + '</div><div class="ch-grid">' + g.chapters.map(function (c) {
    var ch = CH[c.id];
    if (!ch) return '<button class="ch-card soon" style="--c:var(--text-muted)"><span class="no">' + c.no + '</span><span class="tt">' + c.title + '</span><span class="ds">' + c.ds + '</span><span class="meta">🛠 製作中</span></button>';
    var b = loadBook(ch), total = b.lesson.length, p = tutorAll[c.id], done = p && p.passed ? p.passed.filter(Boolean).length : 0, s = chSummary(c.id);
    return '<button class="ch-card" style="--c:' + ch.color + '" onclick="openChapter(\'' + c.id + '\')"><span class="no">' + c.no + '</span><span class="tt">' + c.title + '</span>' +
      '<span class="ds">' + c.ds + '</span><span class="pg"><i style="width:' + Math.round(done / total * 100) + '%"></i></span>' +
      '<span class="meta">🎧 講師 ' + done + ' / ' + total + ' 段　🎯 ' + (s.n ? '作答 ' + s.n + ' 題・正確率 ' + s.acc + '%' : '還沒作答') + '</span></button>';
  }).join('') + '</div>'; }).join('');
}
function leaveChapter() {
  if (!CUR) return;
  if (tutor.playing) tuPause();
  spStop();
  demo.playing = false;
  if (CUR.leave) CUR.leave();
}
function openHome() {
  leaveChapter();
  CUR = null; activeTab = null;
  $('chapter').style.display = 'none';
  $('home').style.display = '';
  homeRender();
  setHash('');
  window.scrollTo({ top: 0 });
}
function openChapter(id, tab) {
  if (!CH[id]) return;
  leaveChapter();
  CUR = CH[id];
  loadBook(CUR);
  loadAudio(CUR.id);
  $('home').style.display = 'none';
  $('chapter').style.display = '';
  $('chTitle').textContent = CUR.no + '　' + CUR.title;
  $('chPanels').innerHTML = $('tpl-' + id).innerHTML;
  $('recAllCh').checked = false; $('recWrongOnly').checked = false; recState.open = {};
  var tabs = [{ id: 'tutor', label: '🎧 跟著講師學' }].concat(CUR.tabs, CUR.mindmap ? [{ id: 'mm', label: '🧠 思維導圖' }] : [], [{ id: 'pr', label: CUR.prLabel || '🎯 會考演練' }, { id: 'rec', label: '📊 學習紀錄' }]);
  $('tabBar').innerHTML = tabs.map(function (t) { return '<button class="tab-btn" data-tab="' + t.id + '" onclick="goTab(\'' + t.id + '\')">' + t.label + '</button>'; }).join('');
  $('chPrev').disabled = !chNeighbor(-1);
  $('chNext').disabled = !chNeighbor(1);
  if (CUR.mount) CUR.mount();
  if (CUR.mindmap) mmMount();
  tuMount();
  prMount();
  activeTab = null;
  goTab(tab && (tab === 'tutor' || tab === 'pr' || tab === 'rec' || (tab === 'mm' && CUR.mindmap) || (tab !== 'mm' && $('tab-' + tab))) ? tab : 'tutor');
}
function chStep(d) { var n = chNeighbor(d); if (n) openChapter(n.id); }
function goTab(id) {
  var btns = $('tabBar').querySelectorAll('.tab-btn'), panels = document.querySelectorAll('#chapter .panel');
  for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('active', btns[i].getAttribute('data-tab') === id);
  for (var j = 0; j < panels.length; j++) panels[j].classList.toggle('active', panels[j].id === 'tab-' + id);
  var prev = activeTab;
  activeTab = id;
  if (prev !== id) {
    if (tutor.playing) tuPause();
    else spStop();
    if (demo.playing) { demo.playing = false; demoBtn(); }
  }
  var now = performance.now();
  if (id === 'tutor') tutor.sceneAt = now;
  if (id === 'rec') recRender();
  if (CUR.onTab) CUR.onTab(id, now);
  setHash(CUR.id + '/' + id);
  try { localStorage.setItem(LAST_KEY, JSON.stringify({ id: CUR.id, tab: id })); } catch (e) {}
  window.scrollTo({ top: 0 });
}
function route() {
  if (routing) return;
  var m = /^#([a-z]\d\d)(?:\/(\w+))?/.exec(location.hash);
  if (m && CH[m[1]]) { if (!CUR || CUR.id !== m[1]) openChapter(m[1], m[2]); else if (m[2] && m[2] !== activeTab) goTab(m[2]); }
  else if (CUR) openHome();
  else homeRender();
}

/* ===== 8. 動畫循環（rAF 主循環） ===== */
function frame(now) {
  var t = now / 1000;
  if (CUR) {
    if (activeTab === 'tutor') {
      var c = fitCanvas('cvTutor');
      if (c && CUR.drawScene) CUR.drawScene(c.ctx, c.w, c.h, tutor.scene, tutor.sceneAt, now, t);
    } else if (activeTab === 'rec') drawRec(now);
    else if (activeTab === 'mm') mmFrame();
    else if (CUR.frame) CUR.frame(activeTab, now, t);
  }
  requestAnimationFrame(frame);
}

/* ===== 9. 初始化 ===== */
function init() {
  C = {
    primary: cssVar('--primary'), secondary: cssVar('--secondary'), success: cssVar('--success'),
    warning: cssVar('--warning'), purple: cssVar('--purple'), teal: cssVar('--teal'), pink: cssVar('--pink'),
    text: cssVar('--text'), muted: cssVar('--text-muted'), border: cssVar('--border')
  };
  loadCommon();
  speechInit();
  CHAPTERS.forEach(function (c, i) {
    var ch = CH[c.id];
    if (!ch) return;
    ch.id = c.id; ch.no = c.no; ch.title = c.title;
    ch.color = C[CH_COLORS[i % CH_COLORS.length].slice(2)] || C.secondary;
    if (ch.setup) ch.setup();
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', function () { dpr = window.devicePixelRatio || 1; });
  route();
  requestAnimationFrame(frame);
}
init();
