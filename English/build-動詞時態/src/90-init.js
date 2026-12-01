/* ===== 11. 初始化 ===== */
function init() {
  C = {
    primary: cssVar('--primary'), secondary: cssVar('--secondary'), success: cssVar('--success'),
    warning: cssVar('--warning'), purple: cssVar('--purple'), teal: cssVar('--teal'), pink: cssVar('--pink'),
    text: cssVar('--text'), muted: cssVar('--text-muted'), border: cssVar('--border')
  };
  C.ps = C.success; C.past = C.secondary; C.fut = C.purple; C.pp = C.warning; C.pastp = C.teal; C.perf = C.pink;
  TENSE_KEYS.forEach(function (k) { TENSES[k].color = C[k]; });
  KIND.b.color = C.text; KIND.s.color = C.ps; KIND.ed.color = C.past; KIND.pp.color = C.perf; KIND.ing.color = C.pp;
  try { AUDIO = JSON.parse($('audio-data').textContent); } catch (e) { AUDIO = {}; }

  renderTables();
  tlRender();
  vfRender();
  vqStart();
  onEnter($('vfInput'), function () { if (vq.checked) vfNext(); else vfCheck(); });
  labRender();
  var cv = $('cvLab');
  cv.addEventListener('pointerdown', function (e) { labPointer(e, 'down'); });
  cv.addEventListener('pointermove', function (e) { labPointer(e, 'move'); });
  cv.addEventListener('pointerup', function (e) { labPointer(e, 'up'); });
  cv.addEventListener('pointercancel', function (e) { labPointer(e, 'up'); });
  demoRender();
  prStart('mc');
  tuInit();
  recRender();
  window.addEventListener('resize', function () { dpr = window.devicePixelRatio || 1; });
  requestAnimationFrame(frame);
}
init();
