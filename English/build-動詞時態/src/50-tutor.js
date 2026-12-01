/* ===== 8. 語音播放（預錄的自然語音：曉臻＋Sonia） ===== */
var audioEl = null, clipCache = {};
var SP = { token: 0, timer: null, safety: null, held: false, mode: null, left: 0, endAt: 0, fin: null, rate: 1, sound: true, broken: false, onStop: null };
function clipUrl(key) {
  if (clipCache[key]) return clipCache[key];
  var b64 = AUDIO && AUDIO[key];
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

/* ===== 9. 跟著講師學 ===== */
var TUTOR_KEY = 'k12-verbtense-tutor-v1';
var tutor = { seg: 0, line: 0, pi: 0, boardUpTo: -1, wrong: 0, playing: false, held: false, state: 'idle', passed: [], logged: {}, rec: null, scene: { type: 'intro6' }, sceneAt: 0 };
function tuPlain(chunks) {
  return chunks.map(function (c) { return c[0] === 'en' ? ' ' + c[1] + ' ' : c[1]; }).join('')
    .replace(/\s+/g, ' ').replace(/ ([，。、！？：；）」])/g, '$1').replace(/([（「]) /g, '$1').trim();
}
function zhHtml(t) {
  var out = '', re = /[A-Za-z][A-Za-z0-9'’\-]*(?:[ .,][A-Za-z0-9'’\-]+)*/g, last = 0, m;
  while ((m = re.exec(t))) { out += esc(t.slice(last, m.index)) + '<span class="en">' + esc(m[0]) + '</span>'; last = re.lastIndex; }
  return out + esc(t.slice(last));
}
function tuSubRender(chunks, cur) {
  $('tuSubText').innerHTML = chunks.map(function (c, i) {
    var on = i === cur ? ' on' : '';
    return c[0] === 'en' ? ' <span class="say-en en' + on + '">' + esc(c[1]) + '</span> ' : '<span class="zh' + on + '">' + zhHtml(c[1]) + '</span>';
  }).join('');
}
function tuSubMsg(html) { $('tuSubText').innerHTML = html; }
function tuSay(chunks, from, done) {
  $('tuSub').classList.add('speaking');
  spSeq(chunks, {
    from: from || 0,
    onPiece: function (i) { tutor.pi = i; tuSubRender(chunks, i); $('tuSub').classList.toggle('speaking', SP.sound && !SP.broken); },
    done: function () { $('tuSub').classList.remove('speaking'); if (done) done(); }
  });
}
function tuSetScene(s) { tutor.scene = s; tutor.sceneAt = performance.now(); }
function tuBoardHtml(b) {
  if (b[0] === 'F') return '<div class="b-item b-formula">📐 ' + b[1] + '</div>';
  if (b[0] === 'N') return '<div class="b-item b-note">✏️ ' + b[1] + '</div>';
  if (b[0] === 'W') return '<div class="b-item b-warn">⚠️ ' + b[1] + '</div>';
  if (b[0] === 'S') return '<div class="b-item b-sig">' + sigHtml(b[1]) + '</div>';
  if (b[0] === 'T') {
    var T = TENSES[b[1]];
    return '<div class="b-item b-tense" style="--c:' + T.color + '"><span class="nm">' + T.name + '</span><span class="fm">' + esc(FORMULAS[b[1]].aff) + '</span>' +
      T.tag + '<br><span class="sg">🔎 ' + SIGNALS[b[1]].join(' · ') + '</span></div>';
  }
  return '<div class="b-item b-ex">' + sayBtn(b[3]) + '<span class="en">' + b[1] + '</span><span class="zh">' + b[2] + '</span></div>';
}
function tuBoardAdd(b) {
  var olds = $('tuBoard').querySelectorAll('.b-item.new');
  for (var i = 0; i < olds.length; i++) olds[i].classList.remove('new');
  $('tuBoard').insertAdjacentHTML('beforeend', tuBoardHtml(b));
  $('tuBoard').lastElementChild.classList.add('new');
}
function tuUnlocked(i) { return i === 0 || !!tutor.passed[i - 1]; }
function tuSave() {
  try { localStorage.setItem(TUTOR_KEY, JSON.stringify({ passed: tutor.passed, seg: tutor.seg })); } catch (e) {}
}
function tuRender() {
  var seg = LESSON[tutor.seg], n = tutor.passed.filter(Boolean).length;
  $('tuTitle').textContent = '第 ' + (tutor.seg + 1) + ' 段：' + seg.title;
  $('tuCount').textContent = '已完成 ' + n + ' / ' + LESSON.length + ' 段';
  $('tuNav').innerHTML = '<span class="ctrl-label">進度</span>' + LESSON.map(function (s, i) {
    return '<button class="seg-dot' + (tutor.passed[i] ? ' done' : '') + (i === tutor.seg ? ' on' : '') + '"' +
      (tuUnlocked(i) ? '' : ' disabled') + ' title="' + esc(s.title) + '" onclick="tuJump(' + i + ')">' + (tutor.passed[i] && i !== tutor.seg ? '✓' : i + 1) + '</button>';
  }).join('');
  var st = tutor.state;
  $('tuPlayBtn').textContent = tutor.playing ? '⏸ 暫停' : st === 'quiz' ? '🔊 再聽題目' : st === 'passed' ? '🔊 再聽解說'
    : st === 'done' ? '🔁 從第 1 段重新開始' : (tutor.line > 0 || tutor.pi > 0) ? '▶ 繼續聽講' : '▶ 開始聽講';
  $('tuPrevBtn').disabled = tutor.seg === 0;
  var canNext = tutor.passed[tutor.seg] && tutor.seg < LESSON.length - 1;
  $('tuNextBtn').disabled = !canNext;
  $('tuNextBtn').textContent = tutor.seg >= LESSON.length - 1 ? '已是最後一段' : canNext ? '下一段 ⏭' : '🔒 答對才能下一段';
  $('tuNextBtn').className = 'btn' + (canNext ? ' blue' : ' ghost');
}
function tuLoad(i, autoplay) {
  spStop();
  tutor.seg = clamp(i, 0, LESSON.length - 1);
  tutor.line = 0; tutor.pi = 0; tutor.boardUpTo = -1; tutor.wrong = 0; tutor.playing = false; tutor.held = false;
  tutor.state = 'idle';
  tuSetScene(LESSON[tutor.seg].scene);
  $('tuBoard').innerHTML = ''; $('tuQuiz').innerHTML = '';
  tuSubMsg('按下「▶ 開始聽講」，講師就會開始講解這一段。');
  tuSave();
  if (autoplay) tuPlay(); else tuRender();
}
function tuPlay() {
  tutor.playing = true;
  if (tutor.state === 'idle') tutor.state = 'talk';
  tuRender();
  if (tutor.held && spResume()) { tutor.held = false; $('tuSub').classList.add('speaking'); return; }
  tutor.held = false;
  tuPlayLine();
}
function tuPause() {
  tutor.held = spPause();
  if (!tutor.held) spStop();
  $('tuSub').classList.remove('speaking');
  tutor.playing = false;
  tuRender();
}
function tuToggle() {
  if (tutor.playing) { tuPause(); return; }
  var q = LESSON[tutor.seg].quiz;
  if (tutor.state === 'quiz') { tuSay(q.sayQ); return; }
  if (tutor.state === 'passed') { tuSay(PHRASES.ok.concat(q.why)); return; }
  if (tutor.state === 'done') { tutor.logged = {}; tutor.rec = null; tuLoad(0, true); return; }
  tuPlay();
}
function tuReplay() { tuLoad(tutor.seg, true); }
function tuGo(d) {
  if (d > 0 && !tutor.passed[tutor.seg]) return;
  tuLoad(tutor.seg + d, true);
}
function tuJump(i) { if (tuUnlocked(i)) tuLoad(i, true); }
function tuPlayLine() {
  var seg = LESSON[tutor.seg];
  if (!tutor.playing) return;
  if (tutor.line >= seg.lines.length) { tuShowQuiz(); return; }
  var ln = seg.lines[tutor.line];
  if (tutor.pi === 0 && ln.cue) tuSetScene(ln.cue);
  if (ln.board && tutor.line > tutor.boardUpTo) { tuBoardAdd(ln.board); tutor.boardUpTo = tutor.line; }
  tuSay(ln.say, tutor.pi, function () {
    tutor.line++; tutor.pi = 0;
    spAfter(350 / SP.rate, tuPlayLine);
  });
}
function tuShowQuiz() {
  var q = LESSON[tutor.seg].quiz;
  tutor.state = 'quiz'; tutor.playing = false; tutor.wrong = 0;
  $('tuQuiz').innerHTML = '<div class="tu-q">🙋 小問題：' + (q.src ? srcTag(q.src) : '') + '<span' + (q.en ? ' class="en"' : '') + '>' + esc(q.q) + '</span></div>' +
    '<div class="opt-grid">' + q.opts.map(function (o, i) {
      return '<button class="opt' + (q.en ? ' en' : '') + '" onclick="tuAnswer(' + i + ', this)">' + esc(o) + '</button>';
    }).join('') + '</div><div class="feedback" id="tuFb"></div>';
  tuRender();
  tuSay(q.sayQ);
  setTimeout(function () { $('tuQuiz').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
}
function tuAnswer(i, btn) {
  if (tutor.state !== 'quiz') return;
  var q = LESSON[tutor.seg].quiz, ok = i === q.ans;
  if (!tutor.logged[tutor.seg]) {
    tutor.logged[tutor.seg] = true;
    if (!tutor.rec) tutor.rec = newRec('tutor', LESSON.length, false);
    logItem(tutor.rec, { key: 'tutor:' + tutor.seg, cat: 'tutor', tense: q.tense, q: '第 ' + (tutor.seg + 1) + ' 段：' + q.q, user: q.opts[i], correct: q.opts[q.ans], ok: ok, tip: tuPlain(q.why) });
  }
  if (ok) {
    var all = $('tuQuiz').querySelectorAll('.opt');
    for (var j = 0; j < all.length; j++) all[j].disabled = true;
    btn.classList.add('right');
    tutor.passed[tutor.seg] = true;
    tuSave();
    var last = tutor.seg === LESSON.length - 1;
    tutor.state = last ? 'done' : 'passed';
    $('tuFb').innerHTML = '<span class="ok">✅ 答對了！</span> ' + esc(tuPlain(q.why)) +
      (last ? '' : '<div class="controls"><button class="btn blue" onclick="tuGo(1)">下一段：' + esc(LESSON[tutor.seg + 1].title) + ' ⏭</button></div>');
    tuRender();
    if (last) tuFinish(q);
    else tuSay(PHRASES.ok.concat(q.why, PHRASES.next));
    return;
  }
  btn.disabled = true; btn.classList.add('wrong');
  tutor.wrong++;
  if (tutor.wrong === 1) {
    $('tuFb').innerHTML = '<span class="ng">🤔 不對喔，再想一想。</span>可以往上看看筆記區的重點。';
    tuSay(PHRASES.wrong1);
  } else {
    $('tuFb').innerHTML = '<span class="ng">💡 提示：</span>' + esc(tuPlain(q.why)) + '　再選一次吧！';
    tuSay(PHRASES.wrong2a.concat(q.why, PHRASES.wrong2b));
  }
}
function tuFinish(q) {
  tutor.state = 'done';
  $('tuFb').innerHTML += '<div class="final">🎉 恭喜你聽完全部 ' + LESSON.length + ' 段講解，六種時態的重點都學到了！</div>' +
    '<div class="controls">' +
    '<button class="btn blue" onclick="switchTab(TAB.pr)">🎯 去「會考演練」做真題</button>' +
    '<button class="btn ghost" onclick="switchTab(TAB.vf)">✨ 去「動詞五種形式」練拼字</button></div>' +
    '<div class="hint">📊 每一段小問題的第一次作答，都記在「學習紀錄」裡，可以回看。</div>';
  tuRender();
  tuSay(PHRASES.ok.concat(q.why, PHRASES.finish));
}
function tuSetSpeed(v) {
  SP.rate = v;
  if (SP.mode === 'audio' && audioEl) { audioEl.defaultPlaybackRate = v; audioEl.playbackRate = v; }
  tuControls();
}
function tuSetVoice(v) {
  SP.sound = v;
  tuControls();
  if (tutor.playing) { spStop(); tuPlayLine(); }
  else if (tutor.held) { spStop(); tutor.held = false; }
}
function tuControls() {
  buildChips('tuSpeed', [{ k: 0.85, label: '🐢 慢一點' }, { k: 1, label: '正常' }, { k: 1.25, label: '🐇 快一點' }], SP.rate, tuSetSpeed);
  buildChips('tuSound', [{ k: true, label: '🔊 語音＋字幕' }, { k: false, label: '🔇 只看字幕' }], SP.sound, tuSetVoice);
}
function tuInit() {
  var saved = null;
  try { saved = JSON.parse(localStorage.getItem(TUTOR_KEY) || 'null'); } catch (e) {}
  if (saved && saved.passed) { tutor.passed = saved.passed; tutor.seg = clamp(saved.seg || 0, 0, LESSON.length - 1); }
  if (!tuUnlocked(tutor.seg)) tutor.seg = 0;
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
  tuControls();
  tuLoad(tutor.seg, false);
  if (tutor.passed.filter(Boolean).length) {
    tuSubMsg('👋 歡迎回來！上次學到第 ' + (tutor.seg + 1) + ' 段「' + esc(LESSON[tutor.seg].title) + '」，按「▶ 開始聽講」繼續。');
  } else {
    tuSubMsg('👋 嗨！我是你的英文講師。按下「▶ 開始聽講」，我會一邊講解、一邊播放動畫，帶你一步一步學會動詞的六種時態。');
  }
}
