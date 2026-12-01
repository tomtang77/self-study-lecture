(function () {
  var R = [], errs = window.__errs || [];
  function ok(name, cond, info) { R.push((cond ? 'PASS ' : 'FAIL ') + name + (info !== undefined ? ' :: ' + info : '')); }
  function waitFor(cond, ms, cb) {
    var t0 = Date.now();
    (function poll() { var v = false; try { v = cond(); } catch (e) {} if (v || Date.now() - t0 > ms) cb(v); else setTimeout(poll, 200); })();
  }
  window.__ok = ok; window.__R = R; window.__waitFor = waitFor;
  window.__finish = function () {
    ok('no JS errors', !errs.length, errs.join(' | '));
    var pre = document.createElement('pre'); pre.id = 'testOut'; pre.textContent = R.join('\n'); document.body.appendChild(pre);
  };
  try { localStorage.clear(); memStore = null; } catch (e) {}
  homeRender();
  ok('home lists all chapters (' + CHAPTERS.length + ')', $('chGrid').querySelectorAll('.ch-card').length === CHAPTERS.length && CHAPTERS.length >= 12);
  ok('home available cards', $('chGrid').querySelectorAll('.ch-card:not(.soon)').length === Object.keys(CH).length, Object.keys(CH).join(','));
  window.__chapterTests = [];
  var ids = Object.keys(CH);
  /* 共用檢查：每章 */
  ids.forEach(function (id) {
    openChapter(id);
    var ch = CH[id], b = ch.book, miss = [];
    b.lesson.forEach(function (s, i) {
      s.lines.forEach(function (l) { l.say.forEach(function (c) { if (!AUD[c[2]] || !DURS[c[2]]) miss.push(i + ':' + c[1].slice(0, 8)); }); if (l.board && l.board[0] === 'E' && !AUD[l.board[3]]) miss.push('E' + i); });
      s.quiz.sayQ.concat(s.quiz.why).forEach(function (c) { if (!AUD[c[2]]) miss.push('q' + i); });
      if (s.quiz.ans >= s.quiz.opts.length) miss.push('ans' + i);
      if (s.quiz.t && !ch.topics[s.quiz.t]) miss.push('topic' + i);
    });
    (b.demos || []).forEach(function (d, i) { if (d.q.indexOf('___') < 0) miss.push('demo' + i); d.steps.forEach(function (st) { st.say.forEach(function (c) { if (!AUD[c[2]]) miss.push('ds' + i); }); }); });
    Object.keys(b.enKeys).forEach(function (k) { if (!AUD[b.enKeys[k]]) miss.push('en:' + k.slice(0, 12)); });
    ok(id + ' audio + data complete', !miss.length, miss.slice(0, 6).join(','));
    var bk = ch.bank, bad = [];
    bk.mc.forEach(function (q, i) { if (!(q.a >= 0 && q.a < q.o.length) || !ch.topics[q.t]) bad.push('mc' + i); });
    bk.fill.forEach(function (q, i) { if (!q.a.length || !ch.topics[q.t]) bad.push('fill' + i); });
    (bk.clozes || []).forEach(function (z, j) {
      var used = z.parts.filter(function (p) { return typeof p === 'number'; });
      if (used.length !== z.blanks.length) bad.push('cz' + j + 'count');
      z.blanks.forEach(function (bb, i) { if (!ch.topics[bb.t]) bad.push('cz' + j + ':' + i); });
    });
    ok(id + ' bank valid (mc ' + bk.mc.length + ', fill ' + bk.fill.length + ', cloze ' + (bk.clozes || []).length + ')', !bad.length, bad.join(','));
    /* 繪圖冒煙：講師所有場景、兩種尺寸、不同時間點 */
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 420; var ctx = cv.getContext('2d'), de = [];
    var scenes = [];
    b.lesson.forEach(function (s) { scenes.push(s.scene); s.lines.forEach(function (l) { if (l.cue) scenes.push(l.cue); }); });
    [[900, 420], [360, 250]].forEach(function (sz) { scenes.forEach(function (sc) { [0, 500, 1500, 3000, 8000].forEach(function (dt) {
      try { ctx.clearRect(0, 0, 900, 420); ch.drawScene(ctx, sz[0], sz[1], sc, 0, dt, dt / 1000); } catch (e) { de.push((sc.type || '?') + ':' + e.message); }
    }); }); });
    ok(id + ' tutor scenes draw (' + scenes.length + ')', !de.length, de.slice(0, 3).join(' | '));
    /* 各分頁 frame */
    var fe = [];
    ch.tabs.forEach(function (t) { goTab(t.id); try { for (var k = 0; k < 5; k++) ch.frame(t.id, performance.now() + k * 700, k); } catch (e) { fe.push(t.id + ':' + e.message); } });
    ok(id + ' tab frames', !fe.length, fe.join(' | '));
    /* 演練：選擇題一題答對、一題答錯，填空一題 */
    goTab('pr');
    if (bk.mc.length) {
      prStart('mc', [{ type: 'mc', idx: 0 }, { type: 'mc', idx: 1 }]);
      $('prBody').querySelectorAll('.opt')[bk.mc[0].a].click(); prNext();
      $('prBody').querySelectorAll('.opt')[(bk.mc[1].a + 1) % bk.mc[1].o.length].click(); prNext();
      ok(id + ' mc round', pr.done && pr.score === 1);
    }
    if (bk.fill.length) {
      prStart('fill', [{ type: 'fill', idx: 0 }]);
      $('prInput').value = ' ' + bk.fill[0].a[0].toUpperCase() + ' '; prCheckFill();
      ok(id + ' fill accepts (case/space)', pr.score === 1, $('prFb').textContent.slice(0, 40));
    }
    (bk.clozes || []).forEach(function (z, j) {
      prStart('cloze' + j);
      z.blanks.forEach(function (bb, i) { $('cz' + i).value = bb.a[0]; });
      clozeCheck();
      ok(id + ' cloze' + j + ' full marks', $('prFb').textContent.indexOf(z.blanks.length + ' / ' + z.blanks.length) >= 0);
    });
    (bk.sets || []).forEach(function (z, j) {
      var bs = [];
      if (!(z.text || z.html) || !z.qs.length) bs.push('empty');
      z.qs.forEach(function (q, i) {
        if (q.o.length < 3 || q.o.length > 4 || !(q.a >= 0 && q.a < q.o.length)) bs.push('q' + i);
        if (!ch.topics[q.t]) bs.push('t' + i + q.t);
        if (!q.why) bs.push('why' + i);
        if (q.ev && (z.text ? z.text.indexOf(q.ev) : z.html.indexOf(esc(q.ev))) < 0) bs.push('ev' + i);
        if (z.kind === 'cloze' && z.text.indexOf('{' + (i + 1) + '}') < 0) bs.push('blank' + i);
      });
      ok(id + ' set' + j + ' valid', !bs.length, bs.join(','));
    });
    if ((bk.sets || []).length) {
      var z0 = bk.sets[0];
      prStart('set0');
      ok(id + ' set0 renders', $('setText').querySelectorAll('.czb').length === (z0.kind === 'cloze' ? z0.qs.length : 0) && $('prBody').querySelectorAll('.setq').length === z0.qs.length);
      var q0b = $('setq0').querySelectorAll('.opt'); q0b[z0.qs[0].a].click();
      var q1b = $('setq1').querySelectorAll('.opt'); q1b[(z0.qs[1].a + 1) % z0.qs[1].o.length].click();
      ok(id + ' set0 marks', $('setText').querySelectorAll('mark').length >= 1 && (z0.kind !== 'cloze' || ($('czb0').classList.contains('ok') && $('czb1').classList.contains('ng'))), $('setText').querySelectorAll('mark').length);
      ok(id + ' set0 feedback', /答對/.test($('setfb0').textContent) && /正確答案/.test($('setfb1').textContent));
      q0b[(z0.qs[0].a + 1) % z0.qs[0].o.length].click();
      ok(id + ' set0 locked after answer', pset.ans[0] === z0.qs[0].a);
      for (var qi = 2; qi < z0.qs.length; qi++) $('setq' + qi).querySelectorAll('.opt')[z0.qs[qi].a].click();
      ok(id + ' set0 final', /得分：/.test($('prFb').textContent) && $('prFb').textContent.indexOf((z0.qs.length - 1) + ' / ' + z0.qs.length) >= 0, $('prFb').textContent.slice(0, 30));
      var sr = chRecs(id).filter(function (r) { return r.type === 'set'; });
      ok(id + ' set0 record', sr.length === 1 && sr[0].items.length === z0.qs.length && sr[0].items.filter(function (it) { return !it.ok; }).length === 1);
    }
    if ((b.demos || []).length) {
      demo.i = 0; demo.step = -1; demoRender();
      for (var s = 0; s < b.demos[0].steps.length; s++) demoStep(1);
      ok(id + ' demo reveals answer', $('demoQ').textContent.indexOf(b.demos[0].ans) >= 0);
      spStop();
    }
    goTab('rec');
    if (bk.mc.length) {
      var p = wrongPool(chRecs(id));
      ok(id + ' wrong pool has mc[1]', (p.pr || []).some(function (d) { return d.type === 'mc' && d.idx === 1; }));
      recRetry('pr');
      ok(id + ' retry starts', activeTab === 'pr' && pr.retry);
    }
    if (CH[id].mindmap) __mmTest(ok, id);
    if (window.__chTest && window.__chTest[id]) { try { window.__chTest[id](ok); } catch (e) { ok(id + ' custom tests threw', false, e.message); } }
  });
  /* 講師（第一章，只看字幕模式） */
  var first = ids[0];
  openChapter(first, 'tutor');
  tuSetVoice(false);
  tuLoad(0, true);
  waitFor(function () { return tutor.state === 'quiz'; }, 400000, function (got) {
    ok(first + ' tutor reaches quiz', got);
    var q = LES()[0].quiz, btns = $('tuQuiz').querySelectorAll('.opt');
    btns[(q.ans + 1) % btns.length].click();
    ok('wrong1 hint', tutor.wrong === 1);
    btns[q.ans].click();
    ok('passed + unlocked', tutor.passed[0] && !$('tuNextBtn').disabled);
    ok('progress saved per chapter', tuProgress(first).passed[0] === true);
    tuGo(1);
    setTimeout(function () {
      var l0 = tutor.line, p0 = tutor.pi;
      tuPause(); ok('pause holds', tutor.held);
      setTimeout(function () {
        ok('no progress while paused', tutor.line === l0 && tutor.pi === p0);
        tuPlay();
        setTimeout(function () {
          ok('progress after resume', tutor.line > l0 || tutor.pi > p0);
          openHome();
          ok('home shows progress', /講師 1 \//.test($('chGrid').textContent));
          ok('resume button', /繼續上次/.test($('homeResume').textContent));
          location.hash = '#' + first + '/pr';
          setTimeout(function () {
            ok('hash routing', CUR && CUR.id === first && activeTab === 'pr');
            window.__finish();
          }, 300);
        }, 12000);
      }, 3000);
    }, 3000);
  });
})();
function __mmTest(ok, id) {
  var M = CH[id].mindmap, all = 0, ens = [];
  mmEach(M.root, '0', 0, function (n) { all++; if (n.en) ens.push(n.en); });
  goTab('mm');
  ok(id + ' mm tab', activeTab === 'mm' && $('tab-mm').classList.contains('active') && /思維導圖/.test($('mmTitle').textContent));
  mmFold(); mmFrame();
  ok(id + ' mm folded shows trunk', MM.boxes.length === 1 + M.root.kids.length, MM.boxes.length);
  var b = MM.boxes.filter(function (x) { return x.p === '0.0'; })[0], r = $('cvMind').getBoundingClientRect();
  $('cvMind').dispatchEvent(new MouseEvent('click', { clientX: r.left + b.x + b.w / 2, clientY: r.top + b.y + b.h / 2, bubbles: true }));
  mmFrame();
  ok(id + ' mm click opens branch', MM.open['0.0'] && MM.boxes.length === 1 + M.root.kids.length + M.root.kids[0].kids.length, MM.boxes.length);
  mmLevel(); mmFrame();
  ok(id + ' mm level opens next layer', M.root.kids.every(function (k, i) { return !k.kids || MM.open['0.' + i]; }));
  mmAll(); mmFrame();
  ok(id + ' mm all', MM.boxes.length === all && parseFloat($('cvMind').style.height) >= MM.boxes.reduce(function (m, x) { return Math.max(m, x.y + x.h); }, 0) - 1, MM.boxes.length + '/' + all);
  var ov = []; MM.boxes.forEach(function (x, i) { MM.boxes.forEach(function (y, j) { if (i < j && x.d === y.d && x.y < y.y + y.h && y.y < x.y + x.h) ov.push(x.p + '~' + y.p); }); });
  ok(id + ' mm no overlap', !ov.length, ov.slice(0, 3).join(','));
  var miss = ens.filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
  ok(id + ' mm audio (' + ens.length + ')', ens.length && !miss.length, miss.join(' | '));
  mmToggle('0.0'); mmFrame();
  ok(id + ' mm close branch', !MM.open['0.0'] && !Object.keys(MM.open).some(function (p) { return p.indexOf('0.0.') === 0; }));
  spStop();
}
