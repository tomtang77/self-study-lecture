/* ===== 4. 各頁狀態 ===== */
var tl = { subj: 'he', verb: 'play', tense: 'ps', form: 'aff', changeAt: 0, playing: false, all: false, sixHl: 'all' };
var vf = { verb: 'take', kind: 'all', changeAt: 0, playing: false };
var lab = { mode: 'ww', ww: 'when', year: 2020, pair: 0, hl: 'both', changeAt: 0, geom: null, dragging: false };
var VF_ORDER = ['all', 's', 'ing', 'ed', 'pp'];

/* ===== 5. 動畫循環（rAF 主循環） ===== */
function frame(now) {
  var t = now / 1000;
  if (activeTab === TAB.tutor) {
    drawTutor(now, t);
  } else if (activeTab === TAB.tl) {
    if (tl.playing && now - tl.changeAt > 3800) setTense(TENSE_KEYS[(TENSE_KEYS.indexOf(tl.tense) + 1) % 6]);
    drawTl(now, t);
  } else if (activeTab === TAB.vf) {
    if (vf.playing && now - vf.changeAt > 2900) vfAdvance();
    drawVf(now);
  } else if (activeTab === TAB.lab) {
    drawLab(now, t);
  } else if (activeTab === TAB.rec) {
    drawRec(now);
  }
  requestAnimationFrame(frame);
}
function drawTutor(now, t) {
  var c = fitCanvas('cvTutor'); if (!c) return;
  drawSceneSpec(c.ctx, c.w, c.h, tutor.scene, tutor.sceneAt, now, t);
}
function drawTl(now, t) {
  var c = fitCanvas('cvTl'); if (!c) return;
  if (tl.all) { drawSix(c.ctx, c.w, c.h, tl.sixHl, tl.changeAt, now, t); return; }
  var a = easeOut(clamp((now - tl.changeAt) / 900, 0, 1));
  drawScene(c.ctx, 0, 0, c.w, c.h, { tense: tl.tense, a: a, t: t, emoji: TL[tl.verb].emoji, title: true, formula: FORMULAS[tl.tense][tl.form] });
}
function drawVf(now) {
  var c = fitCanvas('cvVf'); if (!c) return;
  if (vf.kind === 'all') drawForms(c.ctx, c.w, c.h, vf.verb, null, vf.changeAt, now);
  else drawTfCore(c.ctx, c.w, c.h, vf.verb, vf.kind, vf.changeAt, now);
}
function drawLab(now, t) {
  var c = fitCanvas('cvLab'); if (!c) return;
  if (lab.mode === 'ww') drawWW(c.ctx, c.w, c.h, lab.ww, lab.changeAt, now, t);
  else if (lab.mode === 'fs') lab.geom = drawFS(c.ctx, c.w, c.h, lab.year, lab.changeAt, now);
  else drawPB(c.ctx, c.w, c.h, lab.hl, lab.pair, lab.changeAt, now);
}

/* ===== 6. 互動事件（Tab／按鈕／選項） ===== */
function switchTab(i) {
  var btns = document.querySelectorAll('.tab-btn'), panels = document.querySelectorAll('.panel');
  for (var j = 0; j < btns.length; j++) {
    btns[j].classList.toggle('active', j === i);
    panels[j].classList.toggle('active', j === i);
  }
  var prev = activeTab;
  activeTab = i;
  var now = performance.now();
  if (i === TAB.tl) tl.changeAt = now;
  if (i === TAB.vf) vf.changeAt = now;
  if (i === TAB.lab) lab.changeAt = now;
  if (i === TAB.rec) recRender();
  if (i === TAB.tutor) tutor.sceneAt = now;
  if (prev !== i) {
    if (tutor.playing) tuPause();
    else spStop();
    if (demo.playing) { demo.playing = false; demoBtn(); }
  }
  window.scrollTo({ top: 0 });
}
function buildChips(elId, items, cur, onPick, colorOf) {
  var el = $(elId);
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
function sayBtn(key) {
  return key ? '<button class="say" title="聽英式發音" onclick="sayKey(this,\'' + key + '\')">🔊</button>' : '';
}

/* --- Tab 1：六大時態時間軸 --- */
function beNeg(be) { return be === 'am' ? 'am not' : be + "n't"; }
function buildParts(sk, vk, tk, form, goingTo) {
  var S = SUBJ[sk], f = forms(vk), P = [];
  function add(t, c) { P.push([t, c]); }
  var Sk = cap(sk);
  if (tk === 'ps') {
    if (form === 'aff') { add(Sk, 's'); add(S.third ? f.s : f.b, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add(S.third ? "doesn't" : "don't", 'v'); add(f.b, 'v'); }
    else { add(S.third ? 'Does' : 'Do', 'v'); add(sk, 's'); add(f.b, 'v'); }
  } else if (tk === 'pp' || tk === 'pastp') {
    var be = tk === 'pp' ? S.be : S.was;
    if (form === 'aff') { add(Sk, 's'); add(be, 'v'); add(f.ing, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add(beNeg(be), 'v'); add(f.ing, 'v'); }
    else { add(cap(be), 'v'); add(sk, 's'); add(f.ing, 'v'); }
  } else if (tk === 'past') {
    if (form === 'aff') { add(Sk, 's'); add(f.ed, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add("didn't", 'v'); add(f.b, 'v'); }
    else { add('Did', 'v'); add(sk, 's'); add(f.b, 'v'); }
  } else if (tk === 'perf') {
    if (form === 'aff') { add(Sk, 's'); add(S.have, 'v'); add('already', 't'); add(f.pp, 'v'); add(TL[vk].obj, 'r'); add('.', 'p'); }
    else if (form === 'neg') { add(Sk, 's'); add(S.have + "n't", 'v'); add(f.pp, 'v'); add(TL[vk].obj, 'r'); add('yet', 't'); add('.', 'p'); }
    else { add(cap(S.have), 'v'); add(sk, 's'); add(f.pp, 'v'); add(TL[vk].obj, 'r'); add('yet', 't'); add('?', 'p'); }
    return P;
  } else if (goingTo) {
    if (form === 'aff') { add(Sk, 's'); add(S.be + ' going to', 'v'); add(f.b, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add(beNeg(S.be) + ' going to', 'v'); add(f.b, 'v'); }
    else { add(cap(S.be), 'v'); add(sk, 's'); add('going to', 'v'); add(f.b, 'v'); }
  } else {
    if (form === 'aff') { add(Sk, 's'); add('will', 'v'); add(f.b, 'v'); }
    else if (form === 'neg') { add(Sk, 's'); add("won't", 'v'); add(f.b, 'v'); }
    else { add('Will', 'v'); add(sk, 's'); add(f.b, 'v'); }
  }
  add(TL[vk].obj, 'r'); add(TIMEW[tk], 't'); add(form === 'q' ? '?' : '.', 'p');
  return P;
}
function partsHtml(P) {
  var h = '';
  for (var i = 0; i < P.length; i++) {
    if (P[i][1] === 'p') { h += P[i][0]; continue; }
    h += (i > 0 ? ' ' : '') + '<span class="' + P[i][1] + '">' + P[i][0] + '</span>';
  }
  return h;
}
function tlRuleNote() {
  var sk = tl.subj, S = SUBJ[sk], f = forms(tl.verb), r;
  if (tl.tense === 'ps') {
    if (tl.form === 'aff') {
      if (S.third) { r = classify(f.b, f.s, 's'); return '主詞 <b>' + sk + '</b> 是第三人稱單數 → 動詞加 s／es：<b class="en">' + f.b + ' → ' + f.s + '</b>（' + r.rule + '）'; }
      return '主詞 <b>' + sk + '</b> 不是第三人稱單數 → 直接用原形動詞 <b class="en">' + f.b + '</b>';
    }
    return '否定句／疑問句借助動詞 <b>' + (S.third ? 'does' : 'do') + '</b>，後面的動詞要回到原形 <b class="en">' + f.b + '</b>' +
      (S.third ? '（不可寫成 ' + f.s + '）' : '');
  }
  if (tl.tense === 'pp' || tl.tense === 'pastp') {
    r = classify(f.b, f.ing, 'ing');
    var be = tl.tense === 'pp' ? S.be : S.was;
    return (tl.tense === 'pp' ? 'be 動詞' : 'was／were') + ' 跟著主詞變：<b>' + sk + ' → ' + be + '</b>；V-ing：<b class="en">' + f.b + ' → ' + f.ing + '</b>（' + r.rule + '）' +
      (tl.tense === 'pastp' ? '。常和 when、while 一起用。' : '');
  }
  if (tl.tense === 'past') {
    if (tl.form === 'aff') { r = classify(f.b, f.ed, 'ed'); return '過去式：<b class="en">' + f.b + ' → ' + f.ed + '</b>（' + r.rule + '）；過去式不分人稱，主詞是誰都一樣。'; }
    return "否定句／疑問句用 <b>did／didn't</b>，動詞回到原形 <b class=\"en\">" + f.b + '</b>（不可寫成 ' + f.ed + '）';
  }
  if (tl.tense === 'perf') {
    r = classify(f.b, f.pp, 'pp');
    return '主詞 <b>' + sk + '</b> → <b>' + S.have + '</b>；過去分詞：<b class="en">' + f.b + ' → ' + f.pp + '</b>（' + r.rule + '）' +
      (tl.form === 'aff' ? '。already 放在 have／has 和過去分詞中間。' : '。否定句、疑問句的句尾用 yet。');
  }
  return 'will 後面一律接原形動詞 <b class="en">' + f.b + '</b>，不管主詞是誰都一樣' + (tl.form === 'neg' ? "；won't ＝ will not" : '') + '。';
}
function tlRender() {
  buildChips('tlSubj', Object.keys(SUBJ).map(function (k) { return { k: k, label: '<span class="en">' + k + '</span> ' + SUBJ[k].zh }; }),
    tl.subj, function (k) { tl.subj = k; tlRender(); });
  buildChips('tlVerb', Object.keys(TL).map(function (k) { return { k: k, label: TL[k].emoji + ' <span class="en">' + k + '</span> ' + TL[k].zh }; }),
    tl.verb, function (k) { tl.verb = k; tlRender(); });
  buildChips('tlTense', TENSE_KEYS.map(function (k) { return { k: k, label: TENSES[k].name }; }),
    tl.tense, function (k) { setTense(k); }, function (k) { return TENSES[k].color; });
  buildChips('tlForm', [{ k: 'aff', label: '肯定句' }, { k: 'neg', label: '否定句' }, { k: 'q', label: '疑問句' }],
    tl.form, function (k) { tl.form = k; tlRender(); });
  var el = $('tlSentence');
  el.style.setProperty('--tc', TENSES[tl.tense].color);
  el.innerHTML = partsHtml(buildParts(tl.subj, tl.verb, tl.tense, tl.form, false));
  el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  $('tlAlt').innerHTML = tl.tense === 'fut' ? '📌 也可以說：' + partsHtml(buildParts(tl.subj, tl.verb, 'fut', tl.form, true)) : '';
  $('tlRule').innerHTML = '🔍 ' + tlRuleNote();
  $('tlSigs').innerHTML = sigHtml(tl.tense).replace('<div class="sigs">', '').replace(/<\/div>$/, '');
  $('tlAllBtn').textContent = tl.all ? '⏱ 回到單一時態' : '🗺 六種一起看';
}
function setTense(k) { tl.tense = k; tl.sixHl = k; tl.changeAt = performance.now(); tlRender(); }
function tlToggle() {
  tl.playing = !tl.playing;
  $('tlPlayBtn').textContent = tl.playing ? '⏸ 暫停' : '▶ 六種輪流示範';
  if (tl.playing) setTense(TENSE_KEYS[(TENSE_KEYS.indexOf(tl.tense) + 1) % 6]);
}
function tlToggleAll() {
  tl.all = !tl.all; tl.sixHl = 'all'; tl.changeAt = performance.now();
  tlRender();
}
function tlReset() {
  tl.subj = 'he'; tl.verb = 'play'; tl.form = 'aff'; tl.playing = false; tl.all = false;
  $('tlPlayBtn').textContent = '▶ 六種輪流示範';
  setTense('ps');
}
function hlVerb(s, tk) {
  var m = { ps: /\b(is|goes|feel)\b/, past: /\b(found)\b/, fut: /\b(will become)\b/, pp: /\b(are flying)\b/, pastp: /\b(were shaking)\b/, perf: /\b(have lived)\b/ }[tk];
  return esc(s).replace(m, '<b class="hl">$1</b>');
}
function renderTables() {
  $('sumTable').innerHTML = '<tr><th>時態</th><th>結構</th><th>用途</th><th>時間線索</th><th>例句</th></tr>' +
    TENSE_KEYS.map(function (k) {
      var T = TENSES[k];
      return '<tr><td class="tn" style="background:' + T.color + '">' + T.name + '</td><td class="en">' + T.struct + '</td><td>' + T.tag + '</td>' +
        '<td class="en">' + SIGNALS[k].join('、') + '</td><td class="en">' + sayBtn(EN_KEYS[SUM_EX[k]]) + ' ' + hlVerb(SUM_EX[k], k) + '</td></tr>';
    }).join('');
  $('pitTable').innerHTML = '<tr><th>常見錯誤</th><th>❌ 錯誤</th><th>✅ 正確</th><th>說明</th></tr>' +
    PITFALLS.map(function (p) {
      return '<tr><td>' + p[0] + '</td><td class="en ng">' + esc(p[1]) + '</td><td class="en ok">' + esc(p[2]) + '</td><td>' + p[3] + '</td></tr>';
    }).join('');
}

/* --- Tab 2：動詞五種形式 --- */
function vfRender() {
  buildChips('vfVerbs', Object.keys(VF).map(function (k) { return { k: k, label: '<span class="en">' + k + '</span>' }; }),
    vf.verb, function (k) { vf.verb = k; vf.changeAt = performance.now(); vfRender(); });
  buildChips('vfKinds', [{ k: 'all', label: '👕 五套一起看' }].concat(['s', 'ing', 'ed', 'pp'].map(function (k) {
    return { k: k, label: KIND[k].name + '（<span class="en">' + KIND[k].short + '</span>）' };
  })), vf.kind, function (k) { vf.kind = k; vf.changeAt = performance.now(); vfRender(); }, function (k) { return k === 'all' ? C.secondary : KIND[k].color; });
  var f = forms(vf.verb), box = $('vfRule');
  if (vf.kind === 'all') {
    box.style.borderLeftColor = C.secondary;
    box.innerHTML = '👕 <b class="en">' + f.b + '</b>（' + VZH[f.b] + '）的五種形式：' + KIND_KEYS.map(function (k) {
      return KIND[k].name + ' <b class="en">' + f[k] + '</b>';
    }).join('、') + '。' + (classify(f.b, f.pp, 'pp').irregular ? '<br>⚡ 不規則動詞：<b class="en">' + f.b + ' – ' + f.ed + ' – ' + f.pp + '</b>，三態成套背。' : '');
    return;
  }
  var info = classify(f.b, f[vf.kind], vf.kind);
  box.style.borderLeftColor = KIND[vf.kind].color;
  box.innerHTML = '🔍 <b class="en">' + f.b + ' → ' + f[vf.kind] + '</b>　' + info.rule;
}
function vfAdvance() {
  var i = VF_ORDER.indexOf(vf.kind);
  if (i === VF_ORDER.length - 1) {
    var keys = Object.keys(VF);
    vf.verb = keys[(keys.indexOf(vf.verb) + 1) % keys.length];
    vf.kind = 'all';
  } else vf.kind = VF_ORDER[i + 1];
  vf.changeAt = performance.now();
  vfRender();
}
function vfToggle() {
  vf.playing = !vf.playing;
  $('vfPlayBtn').textContent = vf.playing ? '⏸ 暫停' : '▶ 依序變身';
  if (vf.playing) vfAdvance();
}
function vfReplay() { vf.changeAt = performance.now(); vfRender(); }
function vfRandom() {
  var keys = Object.keys(VF), k;
  do { k = keys[Math.floor(Math.random() * keys.length)]; } while (k === vf.verb);
  vf.verb = k; vf.changeAt = performance.now(); vfRender();
}

/* --- Tab 3：互動圖解 --- */
var LAB_MODES = [
  { k: 'ww', label: '🕗 when／while' },
  { k: 'fs', label: '📏 for／since（可拖曳）' },
  { k: 'pb', label: '📍 一個點，還是一根長條？' }
];
function labRender() {
  buildChips('labSel', LAB_MODES, lab.mode, function (k) { lab.mode = k; lab.changeAt = performance.now(); spStop(); labRender(); });
  $('cvLab').classList.toggle('drag', lab.mode === 'fs');
  var ctrl = $('labCtrls'), txt = $('labText'), hint = $('labHint');
  if (lab.mode === 'ww') {
    ctrl.innerHTML = '<div class="chips" id="labWW"></div><button class="btn blue" onclick="labReplay()">🔁 再播一次</button>';
    buildChips('labWW', [{ k: 'when', label: 'when：被打斷' }, { k: 'while', label: 'while：同時進行' }], lab.ww,
      function (k) { lab.ww = k; lab.changeAt = performance.now(); labRender(); }, function () { return C.pastp; });
    var s = lab.ww === 'when' ? 'I was reading when he came in.' : 'While I was cooking, he was reading.';
    txt.style.borderLeftColor = C.pastp;
    txt.innerHTML = (lab.ww === 'when'
      ? '⏪ <b>長動作</b>（一直在進行）用<b style="color:' + C.pastp + '">過去進行式</b>；<b>插進來的短動作</b>用<b style="color:' + C.past + '">過去簡單式</b>，中間常用 <b class="en">when</b>。'
      : '⏪ <b>兩個長動作同時進行</b>，兩邊都用<b style="color:' + C.pastp + '">過去進行式</b>，中間常用 <b class="en">while</b>。') +
      '<br>' + sayBtn(EN_KEYS[s]) + ' <span class="en"><b>' + esc(s) + '</b></span>';
    hint.textContent = '💡 操作：點「when／while」切換情境，看長條（長動作）和箭頭（短動作）在時間軸上的位置；點 🔊 聽例句。';
  } else if (lab.mode === 'fs') {
    ctrl.innerHTML = '<button class="btn ghost" onclick="labYear(-1)">◀ 早一年</button><button class="btn ghost" onclick="labYear(1)">晚一年 ▶</button>';
    var n = FS_NOW - lab.year;
    txt.style.borderLeftColor = C.perf;
    txt.innerHTML = '📏 從 <b class="en">' + lab.year + '</b> 到現在（' + FS_NOW + '）：<b class="en">for ' + n + ' year' + (n > 1 ? 's' : '') + '</b> ＝ <b class="en">since ' + lab.year + '</b>。' +
      '<br><b class="en">for</b> + 一段時間，<b class="en">since</b> + 過去的時間點；說「' + n + ' 年前」用 <b class="en">' + n + ' year' + (n > 1 ? 's' : '') + ' ago</b>，要配<b style="color:' + C.past + '">過去簡單式</b>。';
    hint.textContent = '💡 操作：用滑鼠或手指拖曳時間軸上的圓點，改變開始的年份（也可以按「早一年／晚一年」），下面三句會跟著變。';
  } else {
    ctrl.innerHTML = '<div class="chips" id="labPair"></div><div class="chips" id="labHl"></div>';
    buildChips('labPair', PB_PAIRS.map(function (p, i) { return { k: i, label: '例句 ' + (i + 1) }; }), lab.pair,
      function (k) { lab.pair = k; lab.changeAt = performance.now(); labRender(); });
    buildChips('labHl', [{ k: 'point', label: '📍 看點' }, { k: 'bar', label: '📏 看長條' }, { k: 'both', label: '兩個一起比' }], lab.hl,
      function (k) { lab.hl = k; lab.changeAt = performance.now(); labRender(); }, function (k) { return k === 'point' ? C.past : k === 'bar' ? C.perf : C.secondary; });
    var P = PB_PAIRS[lab.pair];
    txt.style.borderLeftColor = C.perf;
    txt.innerHTML = '📍 <b style="color:' + C.past + '">過去簡單式</b>：' + sayBtn(EN_KEYS[P.p]) + ' <span class="en">' + esc(P.p) + '</span>（<b class="en">' + P.pl + '</b> 是過去的一個點）' +
      '<br>📏 <b style="color:' + C.perf + '">現在完成式</b>：' + sayBtn(EN_KEYS[P.b]) + ' <span class="en">' + esc(P.b) + '</span>（<b class="en">' + P.bl + '</b> 一直連到現在）';
    hint.textContent = '💡 判斷口訣：有 yesterday、ago、last、in + 過去年份 → 一個點，用過去簡單式；事情從過去持續到現在（for、since、so far）→ 一根長條，用現在完成式。';
  }
}
function labReplay() { lab.changeAt = performance.now(); }
function labYear(d) {
  lab.year = clamp(lab.year + d, FS_MIN, FS_MAX);
  lab.changeAt = performance.now() - 700;
  labRender();
}
function labPointer(e, type) {
  if (lab.mode !== 'fs' || !lab.geom) return;
  var r = $('cvLab').getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, g = lab.geom;
  if (type === 'down') {
    if (Math.abs(y - g.ay) > r.height * 0.25) return;
    lab.dragging = true;
    try { $('cvLab').setPointerCapture(e.pointerId); } catch (err) {}
  }
  if (!lab.dragging) return;
  if (type === 'up') { lab.dragging = false; return; }
  e.preventDefault();
  var yr = Math.round(FS_MIN + (x - g.x0) / (g.x1 - g.x0) * (FS_NOW - FS_MIN));
  yr = clamp(yr, FS_MIN, FS_MAX);
  if (yr !== lab.year) { lab.year = yr; lab.changeAt = performance.now() - 700; labRender(); }
}
