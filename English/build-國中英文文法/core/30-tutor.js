/* ===== 4. 跟著講師學（各章共用引擎） ===== */
var TUTOR_KEY = META.keys.tutor || 'k12-grammar-tutor-v1';
var tutor = { seg: 0, line: 0, pi: 0, boardUpTo: -1, wrong: 0, playing: false, held: false, state: 'idle', passed: [], logged: {}, rec: null, scene: {}, sceneAt: 0 };
function LES() { return CUR.book.lesson; }
function tuStore() {
  try { return JSON.parse(localStorage.getItem(TUTOR_KEY) || '{}') || {}; } catch (e) { return {}; }
}
function tuProgress(id) { var s = tuStore()[id]; return s && s.passed ? s : { passed: [], seg: 0 }; }
function tuSave() {
  var all = tuStore();
  all[CUR.id] = { passed: tutor.passed, seg: tutor.seg };
  try { localStorage.setItem(TUTOR_KEY, JSON.stringify(all)); } catch (e) {}
}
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
    return c[0] === 'en' ? ' <span class="say-en en' + on + '">' + esc(c[1]).replace(/^♂\s*/, '👨 ') + '</span> ' : '<span class="zh' + on + '">' + zhHtml(c[1]) + '</span>';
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
function tuSetScene(s) {
  tutor.scene = s; tutor.sceneAt = performance.now();
  var cv = $('cvTutor'); if (cv) cv.classList.toggle('tall', !!(CUR && CUR.tallScene && CUR.tallScene(s)));
}
function tuBoardHtml(b) {
  var custom = CUR.boardHtml && CUR.boardHtml(b);
  if (custom) return custom;
  if (b[0] === 'F') return '<div class="b-item b-formula">📐 ' + b[1] + '</div>';
  if (b[0] === 'N') return '<div class="b-item b-note">✏️ ' + b[1] + '</div>';
  if (b[0] === 'W') return '<div class="b-item b-warn">⚠️ ' + b[1] + '</div>';
  return '<div class="b-item b-ex">' + sayBtn(b[3]) + '<span class="en">' + b[1] + '</span><span class="zh">' + b[2] + '</span></div>';
}
function tuBoardAdd(b) {
  var olds = $('tuBoard').querySelectorAll('.b-item.new');
  for (var i = 0; i < olds.length; i++) olds[i].classList.remove('new');
  $('tuBoard').insertAdjacentHTML('beforeend', tuBoardHtml(b));
  $('tuBoard').lastElementChild.classList.add('new');
}
function tuUnlocked(i) { return i === 0 || !!tutor.passed[i - 1]; }
function tuRender() {
  var L = LES(), seg = L[tutor.seg], n = tutor.passed.filter(Boolean).length;
  $('tuTitle').textContent = '第 ' + (tutor.seg + 1) + ' 段：' + seg.title;
  $('tuCount').textContent = '已完成 ' + n + ' / ' + L.length + ' 段';
  $('tuNav').innerHTML = '<span class="ctrl-label">進度</span>' + L.map(function (s, i) {
    return '<button class="seg-dot' + (tutor.passed[i] ? ' done' : '') + (i === tutor.seg ? ' on' : '') + '"' +
      (tuUnlocked(i) ? '' : ' disabled') + ' title="' + esc(s.title) + '" onclick="tuJump(' + i + ')">' + (tutor.passed[i] && i !== tutor.seg ? '✓' : i + 1) + '</button>';
  }).join('');
  var st = tutor.state;
  $('tuPlayBtn').textContent = tutor.playing ? '⏸ 暫停' : st === 'quiz' ? '🔊 再聽題目' : st === 'passed' ? '🔊 再聽解說'
    : st === 'done' ? '🔁 從第 1 段重新開始' : (tutor.line > 0 || tutor.pi > 0) ? '▶ 繼續聽講' : '▶ 開始聽講';
  $('tuPrevBtn').disabled = tutor.seg === 0;
  var canNext = tutor.passed[tutor.seg] && tutor.seg < L.length - 1;
  $('tuNextBtn').disabled = !canNext;
  $('tuNextBtn').textContent = tutor.seg >= L.length - 1 ? '已是最後一段' : canNext ? '下一段 ⏭' : '🔒 答對才能下一段';
  $('tuNextBtn').className = 'btn' + (canNext ? ' blue' : ' ghost');
}
function tuLoad(i, autoplay) {
  spStop();
  var L = LES();
  tutor.seg = clamp(i, 0, L.length - 1);
  tutor.line = 0; tutor.pi = 0; tutor.boardUpTo = -1; tutor.wrong = 0; tutor.playing = false; tutor.held = false;
  tutor.state = 'idle';
  tuSetScene(L[tutor.seg].scene);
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
  var q = LES()[tutor.seg].quiz;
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
  var seg = LES()[tutor.seg];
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
  var q = LES()[tutor.seg].quiz;
  tutor.state = 'quiz'; tutor.playing = false; tutor.wrong = 0;
  $('tuQuiz').innerHTML = '<div class="tu-q">🙋 小問題：' + (q.src ? srcTag(q.src) : '') + '<span' + (q.en ? ' class="en"' : '') + '>' + esc(q.q) + '</span></div>' +
    '<div class="opt-grid">' + q.opts.map(function (o, i) {
      return '<button class="opt' + (q.en ? ' en' : '') + '" onclick="tuAnswer(' + i + ', this)">' + esc(o) + '</button>';
    }).join('') + '</div><div class="feedback" id="tuFb"></div>';
  tuRender();
  tuSay(q.sayQ);
  scrollToId('tuQuiz', 'nearest');
}
function tuAnswer(i, btn) {
  if (tutor.state !== 'quiz') return;
  var L = LES(), q = L[tutor.seg].quiz, ok = i === q.ans;
  if (!tutor.logged[tutor.seg]) {
    tutor.logged[tutor.seg] = true;
    if (!tutor.rec) tutor.rec = newRec('tutor', L.length, false);
    logItem(tutor.rec, { key: CUR.id + ':tutor:' + tutor.seg, t: q.t, q: '第 ' + (tutor.seg + 1) + ' 段：' + q.q, user: q.opts[i], correct: q.opts[q.ans], ok: ok, tip: tuPlain(q.why) });
  }
  if (ok) {
    var all = $('tuQuiz').querySelectorAll('.opt');
    for (var j = 0; j < all.length; j++) all[j].disabled = true;
    btn.classList.add('right');
    tutor.passed[tutor.seg] = true;
    tuSave();
    var last = tutor.seg === L.length - 1;
    tutor.state = last ? 'done' : 'passed';
    $('tuFb').innerHTML = '<span class="ok">✅ 答對了！</span> ' + esc(tuPlain(q.why)) +
      (last ? '' : '<div class="controls"><button class="btn blue" onclick="tuGo(1)">下一段：' + esc(L[tutor.seg + 1].title) + ' ⏭</button></div>');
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
  var t1 = CUR.tabs[0], nx = chNeighbor(1);
  $('tuFb').innerHTML += '<div class="final">🎉 恭喜你聽完「' + esc(CUR.title) + '」全部 ' + LES().length + ' 段講解！</div>' +
    '<div class="controls">' +
    '<button class="btn blue" onclick="goTab(\'pr\')">' + (CUR.prGo || '🎯 去「會考演練」做真題') + '</button>' +
    (t1 ? '<button class="btn ghost" onclick="goTab(\'' + t1.id + '\')">' + t1.label + '</button>' : '') +
    (nx ? '<button class="btn ghost" onclick="openChapter(\'' + nx.id + '\')">下一章：' + nx.no + ' ' + esc(nx.title) + ' ⏭</button>' : '') + '</div>' +
    '<div class="hint">📊 每一段小問題的第一次作答，都記在「學習紀錄」裡，可以回看。</div>';
  tuRender();
  tuSay(PHRASES.ok.concat(q.why, CUR.book.finish));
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
function tuMount() {
  var saved = tuProgress(CUR.id), L = LES();
  tutor.passed = saved.passed.slice(0, L.length);
  tutor.seg = clamp(saved.seg || 0, 0, L.length - 1);
  tutor.logged = {}; tutor.rec = null;
  if (!tuUnlocked(tutor.seg)) tutor.seg = 0;
  tuControls();
  tuLoad(tutor.seg, false);
  if (tutor.passed.filter(Boolean).length) {
    tuSubMsg('👋 歡迎回來！上次學到第 ' + (tutor.seg + 1) + ' 段「' + esc(L[tutor.seg].title) + '」，按「▶ 開始聽講」繼續。');
  } else {
    tuSubMsg('👋 嗨！我是你的英文講師。按下「▶ 開始聽講」，我會一邊講解、一邊播放動畫，帶你一步一步學會「' + esc(CUR.title) + '」。');
  }
}
