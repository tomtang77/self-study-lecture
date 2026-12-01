/* ===== 3. 章節資料與語音（預錄的自然語音：曉臻＋Sonia，打開該章才載入） ===== */
var AUD = {}, DURS = {}, PHRASES = null, loadedAud = {};
function readJson(id) {
  var el = $(id);
  if (!el) return null;
  try { return JSON.parse(el.textContent); } catch (e) { return null; }
}
function loadCommon() {
  var b = readJson('book-common');
  PHRASES = b ? b.phrases : {};
  if (b) for (var k in b.durs) DURS[k] = b.durs[k];
  loadAudio('common');
}
function loadAudio(id) {
  if (loadedAud[id]) return;
  var a = readJson('aud-' + id) || {};
  for (var k in a) AUD[k] = a[k];
  loadedAud[id] = true;
  var el = $('aud-' + id);
  if (el) el.textContent = '';
}
function loadBook(ch) {
  if (ch.book) return ch.book;
  ch.book = readJson('book-' + ch.id) || { lesson: [], demos: [], enKeys: {}, durs: {}, finish: [] };
  for (var k in ch.book.durs) DURS[k] = ch.book.durs[k];
  return ch.book;
}

var audioEl = null, clipCache = {};
var SP = { token: 0, timer: null, safety: null, held: false, mode: null, left: 0, endAt: 0, fin: null, rate: 1, sound: true, broken: false, onStop: null };
function clipUrl(key) {
  if (clipCache[key]) return clipCache[key];
  var b64 = AUD[key];
  if (!b64) return null;
  try {
    var bin = atob(b64), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    clipCache[key] = URL.createObjectURL(new Blob([u], { type: 'audio/mpeg' }));
  } catch (e) { clipCache[key] = 'data:audio/mpeg;base64,' + b64; }
  return clipCache[key];
}
function spNote(msg) { var n = $('tuNote'); n.style.display = msg ? '' : 'none'; n.textContent = msg || ''; }
function spArm(ms, fn) { clearTimeout(SP.timer); SP.endAt = performance.now() + ms; SP.fin = fn; SP.timer = setTimeout(fn, ms); }
function spAfter(ms, fn) {
  var tok = SP.token;
  SP.timer = setTimeout(function () { if (tok === SP.token) fn(); }, ms);
}
function spSafety(ms) { clearTimeout(SP.safety); SP.safety = setTimeout(function () { if (SP.fin) SP.fin(); }, ms); }
function spPiece(c, force, done) {
  var tok = SP.token, dur = (DURS[c[2]] || 1.5) * 1000 / SP.rate, finished = false;
  function end() {
    if (finished || tok !== SP.token) return;
    finished = true; clearTimeout(SP.safety); clearTimeout(SP.timer); SP.mode = null; SP.fin = null;
    done();
  }
  var url = (SP.sound || force) && !SP.broken ? clipUrl(c[2]) : null;
  if (!url) { SP.mode = 'timer'; spArm(dur + 250, end); return; }
  SP.mode = 'audio'; SP.fin = end;
  audioEl.onended = end;
  audioEl.src = url;
  audioEl.defaultPlaybackRate = SP.rate; audioEl.playbackRate = SP.rate;
  spSafety(dur + 4000);
  var p;
  try { p = audioEl.play(); } catch (e) { p = null; }
  if (p && p.catch) p.catch(function (e) {
    if (tok !== SP.token || SP.held || finished || (e && e.name === 'AbortError')) return;
    SP.broken = true;
    spNote('⚠️ 這個瀏覽器無法播放語音，已自動改成「只看字幕」模式（字幕會依原本的語音長度前進）。');
    SP.mode = 'timer'; clearTimeout(SP.safety); spArm(dur, end);
  });
}
/* chunks：[[語言, 文字, 語音鍵], …]；o：{ from, onPiece(i), done, force, onStop } */
function spSeq(chunks, o) {
  o = o || {};
  spStop();
  SP.onStop = o.onStop || null;
  var tok = SP.token, i = o.from || 0;
  function next() {
    if (tok !== SP.token) return;
    if (i >= chunks.length) { SP.onStop = null; if (o.done) o.done(); return; }
    if (o.onPiece) o.onPiece(i);
    spPiece(chunks[i], o.force, function () { i++; next(); });
  }
  next();
}
function spStop() {
  SP.token++;
  clearTimeout(SP.timer); clearTimeout(SP.safety);
  SP.held = false; SP.mode = null; SP.fin = null;
  if (audioEl) { audioEl.onended = null; try { audioEl.pause(); } catch (e) {} }
  $('tuSub').classList.remove('speaking');
  if (SP.onStop) { var f = SP.onStop; SP.onStop = null; f(); }
}
function spPause() {
  if (!SP.mode) return false;
  SP.held = true;
  if (SP.mode === 'audio') { clearTimeout(SP.safety); try { audioEl.pause(); } catch (e) {} }
  else { clearTimeout(SP.timer); SP.left = Math.max(0, SP.endAt - performance.now()); }
  return true;
}
function spResume() {
  if (!SP.held || !SP.mode || !SP.fin) return false;
  SP.held = false;
  if (SP.mode === 'audio') {
    audioEl.playbackRate = SP.rate;
    var rest = isFinite(audioEl.duration) ? (audioEl.duration - audioEl.currentTime) * 1000 / SP.rate : 8000;
    spSafety(rest + 4000);
    var p = audioEl.play();
    if (p && p.catch) p.catch(function () {});
  } else spArm(SP.left, SP.fin);
  return true;
}
function sayKey(btn, key) {
  if (tutor.playing) tuPause();
  var on = btn.classList.contains('playing');
  spStop();
  if (on) return;
  btn.classList.add('playing');
  var off = function () { btn.classList.remove('playing'); };
  spSeq([['en', '', key]], { force: true, done: off, onStop: off });
}
function speechInit() {
  audioEl = new Audio();
  audioEl.preload = 'auto';
  if (!audioEl.canPlayType || !audioEl.canPlayType('audio/mpeg')) {
    SP.broken = true;
    spNote('⚠️ 這個瀏覽器不支援播放 MP3 語音，講解會以「只看字幕」模式進行。');
  }
  audioEl.onerror = function () {
    if (SP.mode !== 'audio' || !SP.fin) return;
    var fin = SP.fin;
    SP.broken = true;
    spNote('⚠️ 語音載入失敗，已自動改成「只看字幕」模式。');
    SP.mode = 'timer'; clearTimeout(SP.safety); spArm(1500, fin);
  };
}
