function __quizRound(ok, p, label, rightOf, pool, idOf, chId, catOf) {
  var Q = QZ[p];
  Q.start();
  var a = Q.cur(); $(p + 'Opts').querySelectorAll('.opt')[Q.opts.indexOf(rightOf(a))].click();
  ok(label + ' correct', Q.score === 1 && /答對/.test($(p + 'Fb').textContent), $(p + 'Fb').textContent.slice(0, 40));
  Q.next(); var j = Q.round[1], d = Q.cur(), ri = Q.opts.indexOf(rightOf(d));
  $(p + 'Opts').querySelectorAll('.opt')[(ri + 1) % Q.opts.length].click();
  var wp = wrongPool(chRecs(chId))[pool] || [];
  ok(label + ' wrong logged', wp.some(function (x) { return x.i === j; }), JSON.stringify(wp.slice(0, 2)));
  if (catOf) ok(label + ' cat logged', chRecs(chId).some(function (r) { return r.items && r.items.some(function (it) { return it.cat === catOf(d); }); }));
  for (var n = 2; n < Q.round.length; n++) { Q.next(); $(p + 'Opts').querySelectorAll('.opt')[0].click(); }
  Q.next(); ok(label + ' over', Q.over && /完成/.test($(p + 'Fb').textContent));
}
window.__chTest = {
  t01: function (ok) {
    var _ = T01._;
    goTab('kind');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('t01 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.KD.forEach(function (d, i) {
      if (d.o.length !== 4 || !d.o[d.a] || !_.KIND[d.k] || !d.why) bad.push('kd' + i);
      if (d.root && d.o.filter(function (o) { return o.indexOf(d.root) >= 0; }).length < 2) bad.push('kdroot' + i);
      if (d.q.split('___').length !== 2) bad.push('kdq' + i);
    });
    _.CL.forEach(function (d, i) {
      if (d.s.indexOf('[___|b]') < 0 || d.s.indexOf('|k]') < 0 || d.c.length !== 4) bad.push('cl' + i);
      if (_.clPlain(d, true).indexOf(d.ans) < 0 || _.clPlain(d, false).indexOf('___') < 0) bad.push('clp' + i);
    });
    _.EL.forEach(function (d, i) {
      if (d.r[d.a] !== null || d.n.length !== 4 || d.o.length !== 4) bad.push('el' + i);
      d.r.forEach(function (r, j) { if (j !== d.a && !_.WHY[r]) bad.push('elr' + i + ':' + j); });
    });
    _.MC.forEach(function (q, i) { if (q.q.split('___').length !== 2 || q.o.length !== 4) bad.push('mc' + i); });
    ok('t01 data valid', !bad.length, bad.join(','));
    ok('t01 bank sizes', _.MC.length === 34 && _.KD.length === 13 && _.CL.length === 13 && _.EL.length === 8 && _.EQ.length === 24, _.MC.length + '/' + _.EQ.length);
    $('kdSel').querySelectorAll('.chip')[4].click();
    ok('t01 kd pick', _.kd.i === 4 && /robot/.test($('kdOut').textContent), $('kdOut').textContent);
    __quizRound(ok, 'kdq', 't01 kdq', function (d) { return _.KIND[d.k].lab; }, 'kind', null, 't01', function (d) { return 'kd:' + d.k; });
    goTab('clue');
    T01.clPick(5);
    ok('t01 cl pick', _.cl.i === 5 && /shy/.test($('clNote').textContent), $('clNote').textContent);
    T01.clStep(); T01.clStep(); T01.clStep();
    ok('t01 cl steps cap', _.cl.step === 2 && !_.cl.auto && $('clStepBtn').disabled);
    T01.clReplay(); ok('t01 cl replay', _.cl.step === 0 && _.cl.auto);
    __quizRound(ok, 'clq', 't01 clq', function (d) { return d.c[0]; }, 'clue', null, 't01');
    goTab('elim');
    T01.elPick(2);
    for (var n = 0; n < 8; n++) T01.elStep();
    ok('t01 el steps cap', _.el.step === _.elOrder(_.EL[2]).length + 1 && $('elStepBtn').disabled);
    __quizRound(ok, 'elq', 't01 elq', function (x) { return _.WHY[_.EL[x.e].r[x.j]]; }, 'elim', null, 't01', function (x) { return 'el:' + _.EL[x.e].r[x.j]; });
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.KD.forEach(function (d, i) { [0, 1500, 3000].forEach(function (dt) { try { _.drawKind(ctx, sz[0], sz[1], d, 0, dt); } catch (e) { de.push('kd' + i + e.message); } }); });
      _.CL.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { [0, 900].forEach(function (dt) { try { _.drawClue(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('cl' + i + e.message); } }); }); });
      _.EL.forEach(function (d, i) { for (var st = 0; st <= _.elOrder(d).length + 1; st++) [0, 900].forEach(function (dt) { try { _.drawElim(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('el' + i + e.message); } }); });
      _.PIC.forEach(function (d, i) { [0, 2500].forEach(function (dt) { try { _.drawPic(ctx, sz[0], sz[1], d, 0, dt); } catch (e) { de.push('pic' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('t01 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,t02: function (ok) {
    var _ = T02._;
    goTab('side');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('t02 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.CZ.forEach(function (d, i) {
      if (d.cur.split('___').length !== 2 || !_.SIDE[d.side] || !CH.t02.topics[d.t] || !d.zh) bad.push('cz' + i);
      var src = d.side === 'pre' ? d.pre : d.side === 'post' ? d.nxt : d.cur;
      d.clue.forEach(function (c) { if (src.indexOf(c) < 0) bad.push('czclue' + i + ':' + c); });
      if (_.czFull(d).indexOf(d.ans) < 0) bad.push('czans' + i);
    });
    _.CN.forEach(function (d, i) { if (d.b.split('___').length !== 2 || !d.o[d.ans] || !_.REL[d.rel] || d.o.length !== 4) bad.push('cn' + i); });
    _.EL.forEach(function (d, i) {
      if (d.r[d.a] !== null || d.n.length !== 4 || d.o.length !== 4 || !d.ctx) bad.push('el' + i);
      d.r.forEach(function (r, j) { if (j !== d.a && !_.WHY[r]) bad.push('elr' + i + ':' + j); });
    });
    ok('t02 data valid', !bad.length, bad.join(','));
    var keys = _.SETS.map(function (z) { return z.qs.map(function (q) { return 'ABCD'[q.a]; }).join(''); }).join(' ');
    ok('t02 set answers match official key', keys === 'CAB CAC DAC AC CBB BBBC BCAA', keys);
    ok('t02 set sizes', _.SETS.length === 7 && _.SETS.reduce(function (s, z) { return s + z.qs.length; }, 0) === 22 && _.EQ.length === 27);
    T02.czPick(3);
    ok('t02 cz pick', _.cz.i === 3 && /Northbank/.test($('czNote').textContent) && /好幾句/.test($('czNote').textContent), $('czNote').textContent);
    T02.czStep(); T02.czStep(); T02.czStep();
    ok('t02 cz steps cap', _.cz.step === 2 && !_.cz.auto && $('czStepBtn').disabled);
    T02.czReplay(); ok('t02 cz replay', _.cz.step === 0 && _.cz.auto);
    var mk = _.czMarks(_.CZ[0], 'post', 1), mk2 = _.czMarks(_.CZ[0], 'cur', 2), mk0 = _.czMarks(_.CZ[0], 'cur', 0);
    ok('t02 czMarks', mk.length === 2 && mk0.length === 1 && mk0[0].blank && mk2.length === 1 && !mk2[0].blank && mk2[0].e - mk2[0].s === 'changed a lot'.length);
    __quizRound(ok, 'czq', 't02 czq', function (d) { return _.SIDE[d.side]; }, 'side', null, 't02', function (d) { return 'cz:' + d.side; });
    goTab('conn');
    $('cnSel').querySelectorAll('.chip')[6].click();
    ok('t02 cn pick', _.cn.i === 6 && /However, both cities/.test($('cnOut').textContent), $('cnOut').textContent);
    ok('t02 cnFull caps', _.cnFull(_.CN[7]) === 'Having a long commute means you’ll get fewer hours of sleep. You’ll also have less time for friends and family.' && /^The movie starts at two o’clock\. So, let’s/.test(_.cnFull(_.CN[3])), _.cnFull(_.CN[7]));
    __quizRound(ok, 'cnq', 't02 cnq', function (d) { return d.o[d.ans]; }, 'conn', null, 't02', function (d) { return 'cn:' + d.rel; });
    goTab('cmp');
    T02.elPick(2);
    for (var n = 0; n < 8; n++) T02.elStep();
    ok('t02 el steps cap', _.el.step === 4 && $('cmStepBtn').disabled && /how it will change your life/.test($('cmNote').textContent));
    __quizRound(ok, 'cmq', 't02 cmq', function (x) { return _.WHY[_.EL[x.e].r[x.j]]; }, 'cmp', null, 't02', function (x) { return 'cm:' + _.EL[x.e].r[x.j]; });
    goTab('rec');
    ok('t02 rec has set type', /題組/.test($('recList') ? $('recList').textContent : document.body.textContent));
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.CZ.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { [0, 400, 1500].forEach(function (dt) { try { _.drawThree(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('cz' + i + e.message); } }); }); });
      _.CN.forEach(function (d, i) { [0, 1000, 2500].forEach(function (dt) { try { _.drawConn(ctx, sz[0], sz[1], d, 0, dt); } catch (e) { de.push('cn' + i + e.message); } }); });
      _.EL.forEach(function (d, i) { for (var st = 0; st <= 4; st++) [0, 900].forEach(function (dt) { try { _.drawElim(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('el' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('t02 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,t03: function (ok) {
    var _ = T03._;
    goTab('qtype');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('t03 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.QS.forEach(function (d, i) { if (!_.QT[d.k] || !d.why) bad.push('qs' + i); d.kw.forEach(function (k) { if (d.q.indexOf(k) < 0) bad.push('qskw' + i + k); }); });
    _.EV.forEach(function (d, i) {
      if (!(d.ev >= 0 && d.ev < d.sents.length) || !CH.t03.topics[d.t] || d.para.length !== 2) bad.push('ev' + i);
      d.match.forEach(function (m) { if (d.sents[d.ev].indexOf(m) < 0) bad.push('evm' + i + m); });
      d.kw.forEach(function (k) { if (d.q.indexOf(k) < 0) bad.push('evkw' + i + k); });
    });
    _.MN.forEach(function (d, i) {
      if (d.r[d.a] !== null || d.n.length !== 4 || d.o.length !== 4 || !d.ctx || !CH.t03.topics[d.t]) bad.push('mn' + i);
      d.r.forEach(function (r, j) { if (j !== d.a && !_.WHY[r]) bad.push('mnr' + i + ':' + j); });
    });
    ok('t03 data valid', !bad.length, bad.join(','));
    var keys = _.SETS.map(function (z) { return z.qs.map(function (q) { return 'ABCD'[q.a]; }).join(''); }).join(' ');
    ok('t03 set answers match official key', keys === 'DC BB BCB CAD CDBC CB', keys);
    ok('t03 sets are reading, no blanks', _.SETS.every(function (z) { return z.kind === 'read' && !/\{\d\}/.test(z.text) && z.qs.every(function (q) { return q.q && q.ev; }); }));
    ok('t03 no private-use chars', !/[\ue000-\uf8ff]/.test(JSON.stringify(_.SETS)));
    $('qtSel').querySelectorAll('.chip')[10].click();
    ok('t03 qt pick', _.qt.i === 10 && /NOT suggest/.test($('qtOut').textContent) && /是非題/.test($('qtOut').textContent), $('qtOut').textContent);
    __quizRound(ok, 'qtq', 't03 qtq', function (d) { return _.QT[d.k].lab; }, 'qtype', null, 't03', function (d) { return 'qt:' + d.k; });
    goTab('evid');
    T03.evPick(4);
    ok('t03 ev pick', _.ev.i === 4 && /brought back to the days/.test($('evNote').textContent), $('evNote').textContent);
    for (var n = 0; n < 5; n++) T03.evStep();
    ok('t03 ev steps cap', _.ev.step === 3 && !_.ev.auto && $('evStepBtn').disabled);
    T03.evReplay(); ok('t03 ev replay', _.ev.step === 0 && _.ev.auto);
    __quizRound(ok, 'evq', 't03 evq', function (d) { return QZ.evq.opts[d.ev]; }, 'evid', null, 't03');
    goTab('main');
    T03.mnPick(7);
    for (n = 0; n < 8; n++) T03.mnStep();
    ok('t03 mn steps cap', _.mn.step === 4 && $('mnStepBtn').disabled && /Mother Bird Fights Weather Changes/.test($('mnNote').textContent));
    __quizRound(ok, 'mnq', 't03 mnq', function (x) { return _.WHY[_.MN[x.e].r[x.j]]; }, 'main', null, 't03', function (x) { return 'mn:' + _.MN[x.e].r[x.j]; });
    goTab('pr');
    prStart('set4');
    var z = _.SETS[4];
    ok('t03 set4 direction gloss', /melt 融化/.test($('prBody').textContent) && $('setText').querySelectorAll('p').length === 4);
    $('setq3').querySelectorAll('.opt')[z.qs[3].a].click();
    ok('t03 set4 evidence marked', $('setText').querySelector('mark') && $('setText').querySelector('mark').textContent === z.qs[3].ev, ($('setText').querySelector('mark') || {}).textContent);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.QS.forEach(function (d, i) { [0, 1000, 2000, 3500].forEach(function (dt) { try { _.drawQType(ctx, sz[0], sz[1], d, 0, dt); } catch (e) { de.push('qs' + i + e.message); } }); });
      _.EV.forEach(function (d, i) { [0, 1, 2, 3].forEach(function (st) { [0, 400, 1500].forEach(function (dt) { try { _.drawEv(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('ev' + i + e.message); } }); }); });
      _.MN.forEach(function (d, i) { for (var st = 0; st <= 4; st++) [0, 900].forEach(function (dt) { try { _.drawElim(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('mn' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('t03 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,t04: function (ok) {
    var _ = T04._;
    goTab('word');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('t04 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.WD.forEach(function (d, i) {
      if (d.ctx.indexOf(d.w) < 0 || !_.CT[d.ct] || d.o.length !== 4 || !d.o[d.a] || !d.zh || !d.why) bad.push('wd' + i);
      d.clue.forEach(function (c) { if (d.ctx.indexOf(c) < 0) bad.push('wdc' + i + c); });
    });
    _.RF.forEach(function (d, i) {
      var P = _.proRange(d);
      if (!P || !_.RK[d.kind] || d.o.length !== 4 || !d.o[d.a] || !d.back) bad.push('rf' + i);
      d.cand.forEach(function (c) { var j = d.text.indexOf(c); if (j < 0 || !P || j >= P.s) bad.push('rfc' + i + c); });
      d.ante.forEach(function (a) { if (!d.cand[a]) bad.push('rfa' + i); });
    });
    _.IF.forEach(function (d, i) { if (!_.IK[d.kind] || d.o.length !== 4 || !d.o[d.a] || !d.think || d.clues.length < 2) bad.push('if' + i); });
    ok('t04 data valid', !bad.length, bad.join(','));
    var keys = _.SETS.map(function (z) { return z.qs.map(function (q) { return 'ABCD'[q.a]; }).join(''); }).join(' ');
    ok('t04 set answers match official key', keys === 'ACC BA DAC ADC BABC BBCC AC', keys);
    ok('t04 sets valid', _.SETS.every(function (z) { return z.kind === 'read' && z.qs.every(function (q) { return CH.t04.topics[q.t] && z.text.indexOf(q.ev) >= 0; }); }));
    ok('t04 no private-use or control chars', !/[\ue000-\uf8ff\x00-\x08\x0b-\x1f]/.test(_.SETS.map(function (z) { return z.text + JSON.stringify(z.qs); }).join('')));
    T04.wdPick(7);
    ok('t04 wd pick', _.wd.i === 7 && /otherwise/.test($('wdNote').textContent) && /前後相反/.test($('wdNote').textContent), $('wdNote').textContent);
    for (var n = 0; n < 6; n++) T04.wdStep();
    ok('t04 wd steps cap', _.wd.step === 3 && !_.wd.auto && $('wdStepBtn').disabled);
    T04.wdReplay(); ok('t04 wd replay', _.wd.step === 0 && _.wd.auto);
    __quizRound(ok, 'wdq', 't04 wdq', function (d) { return d.o[d.a]; }, 'word', null, 't04', function (d) { return 'wd:' + d.ct; });
    goTab('ref');
    T04.rfPick(2);
    ok('t04 rf pick', _.rf.i === 2 && /without the horse/.test($('rfNote').textContent), $('rfNote').textContent);
    ok('t04 rf pronoun is the last one', _.RF.every(function (d) { var P = _.proRange(d); return d.text.slice(P.s, P.e) === d.pro; }));
    for (n = 0; n < 6; n++) T04.rfStep();
    ok('t04 rf steps cap', _.rf.step === 3 && $('rfStepBtn').disabled);
    __quizRound(ok, 'rfq', 't04 rfq', function (d) { return d.o[d.a]; }, 'ref', null, 't04', function (d) { return 'rf:' + d.kind; });
    goTab('infer');
    T04.ifPick(4);
    for (n = 0; n < 9; n++) T04.ifStep();
    ok('t04 if steps cap', _.nf.step === _.ifLast(_.IF[4]) && $('ifStepBtn').disabled && /don’t like to share/.test($('ifNote').textContent), $('ifNote').textContent);
    __quizRound(ok, 'ifq', 't04 ifq', function (d) { return d.o[d.a]; }, 'infer', null, 't04', function (d) { return 'if:' + d.kind; });
    goTab('pr');
    prStart('set6');
    var z = _.SETS[6];
    ok('t04 set6 dialogue lines', $('setText').querySelectorAll('p').length >= 1 && /Marina: Oh, sorry/.test($('setText').textContent), $('setText').textContent.slice(0, 80));
    $('setq1').querySelectorAll('.opt')[z.qs[1].a].click();
    ok('t04 set6 evidence marked', $('setText').querySelector('mark') && $('setText').querySelector('mark').textContent === z.qs[1].ev, ($('setText').querySelector('mark') || {}).textContent);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.WD.forEach(function (d, i) { [0, 1, 2, 3].forEach(function (st) { [0, 400, 1500].forEach(function (dt) { try { _.drawWord(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('wd' + i + e.message); } }); }); });
      _.RF.forEach(function (d, i) { [0, 1, 2, 3].forEach(function (st) { [0, 400, 1500].forEach(function (dt) { try { _.drawRef(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('rf' + i + e.message); } }); }); });
      _.IF.forEach(function (d, i) { for (var st = 0; st <= _.ifLast(d); st++) [0, 900].forEach(function (dt) { try { _.drawInfer(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('if' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('t04 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,t05: function (ok) {
    var _ = T05._;
    goTab('doc');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('t05 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    function base(d, tag) {
      if (d.o.length !== 4 || !d.o[d.a] || d.say.length !== 3 || !d.why) bad.push(tag);
      d.kw.forEach(function (k) { if (d.q.indexOf(k) < 0) bad.push(tag + 'kw:' + k); });
    }
    _.DOC.forEach(function (d, i) {
      base(d, 'dc' + i);
      if (!CH.t05.topics[d.t]) bad.push('dct' + i);
      var nc = (d.hdr || d.rows[0]).length;
      d.rows.forEach(function (r) { if (r.length !== nc) bad.push('dcw' + i); });
      d.hit.forEach(function (h) {
        var m = /^r(\d+)(?:c(\d+))?$|^c(\d+)$|^n(\d+)$/.exec(h);
        if (!m || (m[1] && +m[1] >= d.rows.length) || (m[2] && +m[2] >= nc) || (m[3] && +m[3] >= nc) || (m[4] && !(d.notes && d.notes[+m[4]]))) bad.push('dch' + i + h);
      });
    });
    _.CHT.forEach(function (d, i) { base(d, 'ct' + i); });
    _.MAP.forEach(function (d, i) {
      base(d, 'mp' + i);
      if (d.type === 'net') d.hit.forEach(function (e) { if (_.NET.edges.indexOf(e) < 0) bad.push('mpe' + i + e); });
      if (d.type === 'grid') d.hit.forEach(function (b) { if (!_.GRID.blocks.some(function (x) { return x[0] === b; })) bad.push('mpb' + i + b); });
    });
    _.CQ.forEach(function (d, i) { if (!_.CHT[d.c] || d.o.length < 3 || !d.o[d.a] || !d.why) bad.push('cq' + i); });
    _.MQ.forEach(function (d, i) { if (!_.MAP[d.m] || d.o.length < 3 || !d.o[d.a] || !d.why) bad.push('mq' + i); });
    ok('t05 data valid', !bad.length, bad.join(','));
    ok('t05 chart facts', _.CHT[0].groups[1].join() === '4,9,29' && _.CHT[3].B.every(function (v, i) { return v < _.CHT[3].A[i]; }) && _.CHT[4].B[3] < _.CHT[4].A[3] && _.CHT[2].rows[3][1] < _.CHT[2].rows[6][1]);
    ok('t05 grape town has no direct line', _.NET.edges.indexOf('Apple City|Grape Town') < 0 && _.NET.edges.indexOf('Apple City|Orange Island') >= 0);
    var keys = _.SETS.map(function (z) { return z.qs.map(function (q) { return 'ABCD'[q.a]; }).join(''); }).join(' ');
    ok('t05 set answers match official key', keys === 'BD CC DB CB DC DD DCDC BDB DC DDB', keys);
    ok('t05 sets valid', _.SETS.every(function (z) { return z.kind === 'read' && z.html && z.qs.every(function (q) { return CH.t05.topics[q.t] && (!q.ev || z.html.indexOf(esc(q.ev)) >= 0); }); }));
    ok('t05 no private-use or control chars', !/[\ue000-\uf8ff\x00-\x08\x0b-\x1f]/.test(JSON.stringify(_.SETS)));
    T05.dcPick(2);
    ok('t05 dc pick', _.dc.i === 2 && /Which day/.test($('dcNote').textContent) && !/Wednesday/.test($('dcNote').textContent), $('dcNote').textContent);
    for (var n = 0; n < 7; n++) T05.dcStep();
    ok('t05 dc steps cap', _.dc.step === 4 && $('dcStepBtn').disabled && /Wednesday/.test($('dcNote').textContent));
    T05.dcReplay(); ok('t05 dc replay', _.dc.step === 0 && _.dc.auto);
    __quizRound(ok, 'dcq', 't05 dcq', function (d) { return d.o[d.a]; }, 'doc', null, 't05', function (d) { return 'dc:' + d.t; });
    ok('t05 dcq shows table', $('dcqQ').querySelector('table') || QZ.dcq.over);
    goTab('chart');
    T05.ctPick(1); for (n = 0; n < 7; n++) T05.ctStep();
    ok('t05 ct steps cap', _.ct.step === 4 && $('ctStepBtn').disabled);
    QZ.ctq.start();
    var img = $('ctqQ').querySelector('img');
    ok('t05 ctq shows chart image', img && /^data:image\/png/.test(img.getAttribute('src')));
    __quizRound(ok, 'ctq', 't05 ctq', function (d) { return d.o[d.a]; }, 'chart', null, 't05', function (d) { return 'ct:' + _.CHT[d.c].kind; });
    goTab('map');
    T05.mpPick(4); for (n = 0; n < 7; n++) T05.mpStep();
    ok('t05 mp steps cap', _.mp.step === 4 && $('mpStepBtn').disabled && /Guava Town or Banana Town/.test($('mpNote').textContent));
    QZ.mpq.start();
    img = $('mpqQ').querySelector('img');
    ok('t05 mpq shows map image', img && /^data:image\/png/.test(img.getAttribute('src')));
    __quizRound(ok, 'mpq', 't05 mpq', function (d) { return d.o[d.a]; }, 'map', null, 't05', function (d) { return 'mp:' + _.MAP[d.m].kind; });
    goTab('pr');
    prStart('set7');
    ok('t05 set7 charts drawn', $('setText').querySelectorAll('svg').length === 2 && $('setText').querySelector('table') === null);
    prStart('set1');
    ok('t05 set1 table and lead', $('setText').querySelector('table') && $('setq1').querySelector('.lead') && /Mr. Reed/.test($('setq1').textContent));
    var z = _.SETS[1];
    $('setq0').querySelectorAll('.opt')[z.qs[0].a].click();
    ok('t05 set1 evidence marked', $('setText').querySelector('mark') && $('setText').querySelector('mark').textContent === z.qs[0].ev, ($('setText').querySelector('mark') || {}).textContent);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      [0, 1, 2, 3, 4].forEach(function (st) {
        _.DOC.forEach(function (d, i) { try { _.drawDocScene(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('dc' + i + e.message); } });
        _.CHT.forEach(function (d, i) { try { _.drawChartScene(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('ct' + i + e.message); } });
        _.MAP.forEach(function (d, i) { try { _.drawMapScene(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('mp' + i + e.message); } });
      });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('t05 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,t06: function (ok) {
    var _ = T06._, ABC = ['(A)', '(B)', '(C)'];
    goTab('pic');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('t06 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    ok('t06 male lines marked (' + _.allEn().filter(function (s) { return /^♂ /.test(s); }).length + ')', _.allEn().filter(function (s) { return /^♂ /.test(s); }).length > 90);
    var bad = [];
    _.P1.forEach(function (d, i) { if (d.d.length !== 3 || !(d.a < 3) || !d.why) bad.push('p1-' + i); d.kw.forEach(function (k) { if (d.s.indexOf(k) < 0) bad.push('p1kw' + i); }); [0, 1, 2].forEach(function (j) { if (!/^data:image\/jpeg/.test(_.PICS[d.y + '-' + d.n + 'ABC'[j]] || '')) bad.push('p1pic' + i); }); });
    _.P2.forEach(function (d, i) { if (d.o.length !== 3 || d.x.length !== 3 || d.x[d.a] !== '' || d.x.filter(Boolean).length !== 2 || !d.tag || !d.why) bad.push('p2-' + i); });
    _.P3.forEach(function (d, i) {
      if (d.o.length !== 3 || !(d.a < 3) || !d.tip || !d.why || !CH.t06.topics[d.k] || !d.L.length) bad.push('p3-' + i);
      d.key.forEach(function (k) { if (!d.L[k]) bad.push('p3key' + i); });
      if (d.pic && (d.d.length !== 3 || [0, 1, 2].some(function (j) { return !_.PICS[d.y + '-' + d.n + 'ABC'[j]]; }))) bad.push('p3pic' + i);
    });
    ok('t06 data valid (9 / 21 / 33)', !bad.length && _.P1.length === 9 && _.P2.length === 21 && _.P3.length === 33 && Object.keys(_.PICS).length === 33, bad.join(','));
    var key = {};
    _.SETS.forEach(function (z) { var y = z.src.slice(0, 3); key[y] = (key[y] || '') + z.qs.map(function (q) { return 'ABC'[q.a]; }).join(''); });
    ok('t06 answers match official key', key['107'] === 'BBAACACBACBBCAACCCABC' && key['108'] === 'ABACABCABBCCCBABCCAAC' && key['110'] === 'BCBBABACABACACCCCACAA', JSON.stringify(key));
    ok('t06 sets valid', _.SETS.length === 9 && _.SETS.every(function (z) { return z.kind === 'listen' && z.qs.every(function (q) { return CH.t06.topics[q.t] && z.html.indexOf(esc(q.ev)) >= 0; }); }));
    tuSubRender([['en', '♂ Hello there.', 'x'], ['zh', '你好', 'y']], 0);
    ok('t06 subtitle shows man icon, hides marker', /👨 Hello there\./.test($('tuSubText').textContent) && !/♂/.test($('tuSubText').textContent), $('tuSubText').textContent);
    T06.pcPick(1);
    ok('t06 pc hides sentence before listening', _.pc.step === 0 && !/too short/.test($('pcNote').textContent), $('pcNote').textContent);
    for (var n = 0; n < 6; n++) T06.pcStep();
    ok('t06 pc steps cap', _.pc.step === 3 && $('pcStepBtn').disabled && /too short/.test($('pcNote').textContent) && /\(B\)/.test($('pcNote').textContent), $('pcNote').textContent.slice(0, 80));
    T06.pcReplay(); ok('t06 pc replay', _.pc.step === 0);
    var lb = document.querySelector('#tab-pic .lis');
    T06.pcListen(lb);
    ok('t06 listen plays audio', SP.mode === 'audio' && lb.classList.contains('playing'), SP.mode);
    spStop();
    ok('t06 stop clears button', !lb.classList.contains('playing'));
    QZ.pcq.start();
    ok('t06 pcq shows play button and 3 pictures', $('pcqQ').querySelector('.lis') && $('pcqQ').querySelectorAll('.lpics img').length === 3);
    __quizRound(ok, 'pcq', 't06 pcq', function (d) { return ABC[d.a]; }, 'pic', null, 't06', function () { return 'pc'; });
    goTab('resp');
    T06.baPick(3);
    ok('t06 ba hides sentence', !/something else/.test($('baNote').textContent));
    for (n = 0; n < 6; n++) T06.baStep();
    ok('t06 ba steps cap', _.ba.step === 3 && /something else/.test($('baNote').textContent) && /What do you want to watch/.test($('baNote').textContent));
    QZ.baq.start();
    var d0 = QZ.baq.cur(); $('baqOpts').querySelectorAll('.opt')[d0.a].click();
    ok('t06 baq shows script after answer', $('baqFb').querySelector('.lscr') && $('baqFb').textContent.indexOf(d0.s) >= 0);
    __quizRound(ok, 'baq', 't06 baq', function (d) { return d.o[d.a]; }, 'resp', null, 't06', function (d) { return 'ba:' + d.fn; });
    goTab('talk');
    T06.ltPick(9);
    for (n = 0; n < 6; n++) T06.ltStep();
    ok('t06 lt steps cap (weather)', _.lt.step === 3 && /北晴、東雨、西多雲/.test($('ltNote').textContent), $('ltNote').textContent.slice(-60));
    __quizRound(ok, 'ltq', 't06 ltq', function (d) { return d.pic ? ABC[d.a] : d.o[d.a]; }, 'talk', null, 't06', function (d) { return 'lt:' + d.k; });
    goTab('pr');
    ok('t06 practice tab label', /會考聽力演練/.test(document.querySelector('.tab-btn[data-tab="pr"]').textContent) && /思維導圖/.test(document.querySelector('.tab-btn[data-tab="mm"]').textContent));
    prStart('set0');
    ok('t06 set0 play buttons and pictures', $('prBody').querySelectorAll('.setq .lis').length === 3 && $('setq0').querySelectorAll('.lpics img').length === 3);
    var bl = $('setText').querySelectorAll('.lscript');
    ok('t06 set0 scripts hidden', bl.length === 3 && [].every.call(bl, function (b) { return b.style.display === 'none'; }));
    var z = _.SETS[0];
    $('setq1').querySelectorAll('.opt')[z.qs[1].a].click();
    bl = $('setText').querySelectorAll('.lscript');
    ok('t06 set0 answered script shown', bl[1].style.display === '' && bl[0].style.display === 'none' && bl[1].querySelector('mark'), bl[1].innerHTML.slice(0, 80));
    prStart('set2');
    ok('t06 set2 weather pictures', $('setq9').querySelectorAll('.lpics img').length === 3 && $('prBody').querySelectorAll('.setq').length === 11);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [900, 420], [360, 360], [330, 248]].forEach(function (sz) {
      [0, 1, 2, 3].forEach(function (st) {
        _.P1.forEach(function (d, i) { try { _.drawPicScene(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('pc' + i + e.message); } });
        _.P2.forEach(function (d, i) { try { _.drawRespScene(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('ba' + i + e.message); } });
        _.P3.forEach(function (d, i) { try { _.drawTalkScene(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('lt' + i + e.message); } });
      });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('t06 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,v01: function (ok) {
    var _ = V01._, bad = [], n;
    ok('v01 data sizes', _.TH_KEYS.length === 8 && _.ALL.length === 64 && _.ODD.length === 16 && _.CX.length === 12 && _.MC.length === 30, [_.ALL.length, _.ODD.length, _.CX.length, _.MC.length].join(','));
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('v01 all en recorded', !miss.length, miss.slice(0, 3).join(' | '));
    _.ALL.forEach(function (d) { if (d.s.toLowerCase().indexOf(d.w.toLowerCase().slice(0, 3)) < 0) bad.push('w:' + d.w); });
    _.ODD.forEach(function (d, i) { if (d.o.length !== 4 || !d.o[d.a]) bad.push('odd' + i); });
    _.CX.forEach(function (d, i) { if ((d.s.match(/\[___\|b\]/g) || []).length !== 1 || !_.TH[d.th]) bad.push('cx' + i); });
    _.MC.forEach(function (q, i) { if (q.q.split('___').length !== 2 || q.o.length !== 4 || !_.TH[q.t]) bad.push('mc' + i); });
    ok('v01 data consistent', !bad.length, bad.slice(0, 5).join(' '));
    goTab('card');
    V01.cdPick(3);
    ok('v01 card note', $('cdNote').querySelector('.say') && /\d+ 年會考/.test($('cdNote').textContent), $('cdNote').textContent.slice(0, 60));
    __quizRound(ok, 'cdq', 'v01 cdq', function (d) { return d.w; }, 'card', null, 'v01', function (d) { return 'cd:' + d.th; });
    goTab('odd');
    V01.odPick(2); for (n = 0; n < 6; n++) V01.odStep();
    ok('v01 od steps cap', _.od.step === 2, _.od.step);
    __quizRound(ok, 'odq', 'v01 odq', function (d) { return d.o[d.a]; }, 'odd', null, 'v01', function (d) { return 'od:' + d.th; });
    goTab('ctx');
    V01.cxPick(1); for (n = 0; n < 6; n++) V01.cxStep();
    ok('v01 cx steps cap', _.cx.step === 2, _.cx.step);
    __quizRound(ok, 'cxq', 'v01 cxq', function (d) { return _.TH[d.th].em + ' ' + _.TH[d.th].name; }, 'ctx', null, 'v01', function (d) { return 'cx:' + d.th; });
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 560], [900, 480], [360, 360], [330, 248]].forEach(function (sz) {
      _.TH_KEYS.forEach(function (t) { [-1, 0, 5].forEach(function (f) { try { _.drawCards(ctx, sz[0], sz[1], t, f, 0, 900, []); } catch (e) { de.push('cd' + t + e.message); } }); });
      _.ODD.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { try { _.drawOdd(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('od' + i + e.message); } }); });
      _.CX.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { try { _.drawCtx(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('cx' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('v01 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,v02: function (ok) {
    var _ = V02._, bad = [], n;
    ok('v02 data sizes', _.FAM.length === 20 && _.SL.length === 13 && _.PF.length === 15 && _.MC.length === 14 && _.FILL.length === 16 && _.FQ.length >= 40, [_.FAM.length, _.FQ.length, _.SL.length, _.PF.length].join(','));
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('v02 all en recorded', !miss.length, miss.slice(0, 3).join(' | '));
    _.FQ.forEach(function (q) { if (!_.POS[q.x.p] || /undefined/.test(_.formWhy(q.x))) bad.push('fq:' + q.x.w); });
    _.SL.forEach(function (d, i) { if (d.a < 0 || (d.s.match(/\[___\|b\]/g) || []).length !== 1) bad.push('sl' + i); });
    _.PF.forEach(function (d) { if (d.s.toLowerCase().indexOf(d.w) < 0 || !_.PRE[d.pre]) bad.push('pf:' + d.w); });
    _.MC.forEach(function (q, i) { if (q.q.split('___').length !== 2 || q.o.length !== 4) bad.push('mc' + i); });
    _.FILL.forEach(function (q, i) { if (q.q.split('___').length !== 2 || !q.a.length || !/改寫|自編|會考/.test(q.src)) bad.push('fill' + i); });
    ok('v02 data consistent', !bad.length, bad.slice(0, 5).join(' '));
    ok('v02 friendly trap', /陷阱/.test(_.formWhy({ m: 'friend[ly]', w: 'friendly', p: 'adj' })));
    goTab('fam');
    var fi = _.famIdx('success');
    V02.fmPick(fi); for (n = 0; n < 10; n++) V02.fmStep();
    ok('v02 fm steps cap', _.fm.step === _.FAM[fi].f.length + 1, _.fm.step);
    ok('v02 fm note lists forms', $('fmNote').querySelectorAll('.say').length >= _.FAM[fi].f.length && /successfully/.test($('fmNote').textContent));
    __quizRound(ok, 'fmq', 'v02 fmq', function (q) { return _.POS[q.x.p].lab; }, 'form', null, 'v02', function (q) { return 'fm:' + q.x.p; });
    goTab('slot');
    V02.slPick(2); for (n = 0; n < 6; n++) V02.slStep();
    ok('v02 sl steps cap', _.sl.step === 2 && /terribly/.test($('slNote').textContent), _.sl.step);
    __quizRound(ok, 'slq', 'v02 slq', function (d) { return d.o[d.a][0]; }, 'slot', null, 'v02', function (d) { return 'sl:' + d.p; });
    goTab('pre');
    V02.pfPick(_.preIdx('impossible')); for (n = 0; n < 6; n++) V02.pfStep();
    ok('v02 pf steps cap', _.pf.step === 2 && /impossible/.test($('pfNote').textContent), _.pf.step);
    __quizRound(ok, 'pfq', 'v02 pfq', function (d) { return d.w; }, 'pre', null, 'v02', function (d) { return 'pf:' + d.pre; });
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 560], [900, 480], [360, 360], [330, 248]].forEach(function (sz) {
      _.FAM.forEach(function (d, i) { for (var st = 0; st <= d.f.length + 1; st++) [0, 900].forEach(function (dt) { try { _.drawFam(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('fm' + i + e.message); } }); });
      _.SL.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { try { _.drawSlot(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('sl' + i + e.message); } }); });
      _.PF.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { try { _.drawPre(ctx, sz[0], sz[1], d, st, 0, 900); } catch (e) { de.push('pf' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('v02 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,v03: function (ok) {
    var _ = V03._, bad = [], n;
    ok('v03 data sizes', _.PV.length === 16 && _.PR.length === 16 && _.FX.length === 15 && _.MC.length === 16 && _.FILL.length === 14, [_.PV.length, _.PR.length, _.FX.length, _.MC.length, _.FILL.length].join(','));
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('v03 all en recorded', !miss.length, miss.slice(0, 3).join(' | '));
    function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).length === a.length; }
    _.PV.forEach(function (d, i) { if (_.blankTag(d.s, 'p').split('___').length !== 2 || d.o.length !== 3 || !uniq([d.p].concat(d.o)) || !_.PART[d.p] || d.o.some(function (p) { return !_.PART[p]; })) bad.push('pv' + i); });
    _.PR.forEach(function (d, i) { if (_.blankTag(d.s, 'p').split('___').length !== 2 || d.o.length !== 3 || !uniq(d.opts)) bad.push('pr' + i); });
    _.FX.forEach(function (d, i) { if (d.q.split('___').length !== 2 || d.o.length !== 4 || !uniq(d.o) || _.mk(d.s, {}).m.length < 1) bad.push('fx' + i); });
    _.MC.forEach(function (q, i) { if (q.q.split('___').length !== 2 || q.o.length !== 4 || ['pv', 'prep', 'fx', 'pp'].indexOf(q.t) < 0) bad.push('mc' + i); });
    _.FILL.forEach(function (q, i) { if (q.q.split('___').length !== 2 || !q.a.length || !/改寫|自編/.test(q.src)) bad.push('fill' + i); });
    ok('v03 data consistent', !bad.length, bad.slice(0, 5).join(' '));
    goTab('pv');
    V03.pvPick(_.pvIdx('leave', 'on')); for (n = 0; n < 6; n++) V03.pvStep();
    ok('v03 pv steps cap', _.pv.step === 2 && /leave … on/.test($('pvNote').textContent) && $('pvNote').querySelectorAll('.say').length === 2, _.pv.step);
    __quizRound(ok, 'pvq', 'v03 pvq', function (d) { return d.p; }, 'pv', null, 'v03', function (d) { return 'pv:' + d.p; });
    goTab('prep');
    V03.prPick(_.prIdx('be proud')); for (n = 0; n < 6; n++) V03.prStep();
    ok('v03 pr steps cap', _.pr.step === 2 && /be proud of/.test($('prNote').textContent), _.pr.step);
    __quizRound(ok, 'prq', 'v03 prq', function (d) { return d.p; }, 'prep', null, 'v03', function (d) { return 'pr:' + d.p; });
    goTab('fx');
    V03.fxPick(_.fxIdx('take')); for (n = 0; n < 6; n++) V03.fxStep();
    ok('v03 fx steps cap', _.fx.step === 2 && /It takes/.test($('fxNote').textContent), _.fx.step);
    __quizRound(ok, 'fxq', 'v03 fxq', function (d) { return d.o[0]; }, 'fx', null, 'v03', function (d) { return 'fx:' + d.t; });
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 560], [900, 480], [360, 360], [330, 248]].forEach(function (sz) {
      [0, 1, 2].forEach(function (st) { [0, 400, 900].forEach(function (dt) {
        _.PV.forEach(function (d, i) { try { _.drawPv(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('pv' + i + e.message); } });
        _.PR.forEach(function (d, i) { try { _.drawPr(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('pr' + i + e.message); } });
        _.FX.forEach(function (d, i) { try { _.drawFx(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('fx' + i + e.message); } });
      }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('v03 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,v04: function (ok) {
    var _ = V04._, bad = [], n;
    ok('v04 data sizes', _.GR.length === 10 && _.UQ.length === 28 && _.TW.length === 11 && _.TQ.length === 23 && _.MW.length === 9 && _.MC.length === 19 && _.FILL.length === 12, [_.GR.length, _.UQ.length, _.TW.length, _.TQ.length, _.MW.length, _.MQ.length, _.MC.length].join(','));
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('v04 all en recorded', !miss.length, miss.slice(0, 3).join(' | '));
    _.GR.forEach(function (g) { g.rows.forEach(function (r) { if (!_.hitMark(r.s, r.h, '').length) bad.push('gr:' + r.w); }); });
    _.UQ.forEach(function (d, i) { if (d.q.split('___').length !== 2 || d.o.length < 2 || !d.t) bad.push('uq' + i); });
    _.TQ.forEach(function (d, i) { if (d.q.split('___').length !== 2 || d.o.indexOf(d.w) < 0) bad.push('tq' + i); });
    _.MW.forEach(function (d) { d.ms.forEach(function (m) { if (!_.hitMark(m.s, m.h, '').length) bad.push('mw:' + d.w + ':' + m.h); }); });
    _.MC.forEach(function (q, i) { if (q.q.split('___').length !== 2 || q.o.length !== 4) bad.push('mc' + i); });
    ok('v04 data consistent', !bad.length, bad.slice(0, 5).join(' '));
    ok('v04 twin diff letters', _.diffMask('quiet', 'quite').join() === 'false,false,false,true,false' && _.twMask(_.TW[_.twIdx('though')], 1).filter(Boolean).length === 1 && _.twMask(_.TW[_.twIdx('desert')], 1).filter(Boolean).length === 1,
      _.diffMask('quiet', 'quite').join());
    goTab('cmp');
    var gi = _.grIdx('cost');
    V04.cmPick(gi); for (n = 0; n < 9; n++) V04.cmStep();
    ok('v04 cm steps cap', _.cm.step === 5 && /主詞是人/.test($('cmNote').textContent) && $('cmNote').querySelectorAll('.say').length === 4, _.cm.step);
    __quizRound(ok, 'usq', 'v04 usq', function (d) { return d.o[0]; }, 'use', null, 'v04', function (d) { return 'us:' + d.g; });
    goTab('twin');
    V04.twPick(_.twIdx('though')); for (n = 0; n < 6; n++) V04.twStep();
    ok('v04 tw steps cap', _.tw.step === 2 && /through/.test($('twNote').textContent), _.tw.step);
    __quizRound(ok, 'twq', 'v04 twq', function (d) { return d.w; }, 'twin', null, 'v04', function (d) { return 'tw:' + _.TW[d.ti].k; });
    goTab('multi');
    V04.muPick(_.mwIdx('save')); for (n = 0; n < 9; n++) V04.muStep();
    ok('v04 mu steps cap', _.mu.step === 4 && /挽救/.test($('muNote').textContent), _.mu.step);
    __quizRound(ok, 'muq', 'v04 muq', function (d) { return d.zh; }, 'multi', null, 'v04', function (d) { return 'mu:' + d.w; });
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 580], [900, 480], [360, 400], [330, 248]].forEach(function (sz) {
      [0, 900].forEach(function (dt) {
        _.GR.forEach(function (g, i) { for (var st = 0; st <= g.rows.length + 1; st++) try { _.drawCmp(ctx, sz[0], sz[1], g, st, 0, dt); } catch (e) { de.push('cm' + i + e.message); } });
        _.TW.forEach(function (d, i) { for (var st = 0; st <= 2; st++) try { _.drawTwin(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('tw' + i + e.message); } });
        _.MW.forEach(function (d, i) { for (var st = 0; st <= d.ms.length; st++) try { _.drawMulti(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('mu' + i + e.message); } });
      });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('v04 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,w01: function (ok) {
    var _ = W01._, bad = [], n;
    ok('w01 data sizes', _.CBS.length === 16 && _.TRS.length === 15 && _.ORS.length === 15 && _.CQ.length === 16 && _.TQ.length === 15 && _.MC.length === 14 && _.FILL.length === 12,
      [_.CBS.length, _.TRS.length, _.ORS.length, _.CQ.length, _.TQ.length, _.MC.length, _.FILL.length].join(','));
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('w01 all en recorded (' + _.allEn().length + ')', !miss.length, miss.slice(0, 3).join(' | '));
    _.CBS.concat(_.TRS).forEach(function (d) {
      var T = wPrep(d);
      if (T.N.length > 4) bad.push('new:' + d.id + ':' + T.N.map(function (k) { return k.t; }).join('/'));
      if (!/[.!?]$/.test(wPlain(d.out))) bad.push('end:' + d.id);
    });
    _.CQ.forEach(function (d, i) { if (d.q.split('___').length !== 2 || d.o.length < 3 || !d.t) bad.push('cq' + i); });
    _.TQ.forEach(function (d, i) { if (!/^(.*?)（(.*)）$/.test(d.q) || d.o.length < 3) bad.push('tq' + i); });
    _.ORS.forEach(function (d, i) { if (!/[.!?]$/.test(wJoin(d.ch)) || d.ch.length < 4) bad.push('or' + i); });
    ok('w01 data consistent', !bad.length, bad.slice(0, 5).join(' '));
    goTab('comb');
    W01.cbPick(_.idx(_.CBS, 'who')); for (n = 0; n < 6; n++) W01.cbStep();
    ok('w01 cb steps cap', _.cb.step === 3 && /who/.test($('cbNote').textContent) && $('cbNote').querySelectorAll('.say').length === 3 && $('cbStepBtn').disabled, _.cb.step);
    __quizRound(ok, 'wcq', 'w01 wcq', function (d) { return d.o[0]; }, 'comb', null, 'w01', function (d) { return 'cb:' + d.t; });
    goTab('tf');
    W01.trPick(_.idx(_.TRS, 'p1')); for (n = 0; n < 6; n++) W01.trStep();
    ok('w01 tr steps cap', _.tr.step === 3 && /by/.test($('trNote').textContent), _.tr.step);
    __quizRound(ok, 'wtq', 'w01 wtq', function (d) { return d.o[0]; }, 'trans', null, 'w01', function (d) { return 'tr:' + d.t; });
    goTab('order');
    __buildRound(ok, 'wor', 'w01 wor', 'w01', 'order', 'or:');
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 540], [900, 420], [360, 420], [330, 248]].forEach(function (sz) {
      [0, 400, 5000].forEach(function (dt) {
        _.CBS.concat(_.TRS).forEach(function (d) { for (var st = 0; st <= 3; st++) try { drawWMorph(ctx, sz[0], sz[1], d, _.sty(), st, 0, dt); } catch (e) { de.push('mo' + d.id + e.message); } });
      });
      for (var st = 0; st <= 4; st++) [0, 0.5, 1].forEach(function (a) { try { drawPlanMap(ctx, sz[0], sz[1], _.PLAN, st, a); } catch (e) { de.push('plan' + st + e.message); } });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('w01 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,w02: function (ok) {
    var _ = W02._, bad = [], n;
    ok('w02 data sizes', _.TSS.length === 11 && _.XTS.length === 16 && _.TLS.length === 16 && _.SQS.length === 14 && _.XQS.length === 16 && _.MC.length === 14 && _.FILL.length === 12,
      [_.TSS.length, _.XTS.length, _.TLS.length, _.SQS.length, _.XQS.length, _.MC.length, _.FILL.length].join(','));
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('w02 all en recorded (' + _.allEn().length + ')', !miss.length, miss.slice(0, 3).join(' | '));
    _.TSS.forEach(function (d) {
      if (d.order.length !== d.ch.length || d.order.slice().sort().join() !== d.ch.map(function (c, i) { return i; }).join()) bad.push('ord:' + d.id);
      if (!/[.!?]$/.test(_.tsSent2(d)) || !/^[A-Z]/.test(_.tsSent2(d))) bad.push('sent:' + d.id);
    });
    _.XTS.forEach(function (d) { if (wPrep(d).N.length > 5) bad.push('new:' + d.id); });
    _.XQS.forEach(function (d, i) { if (!d.ch[d.err] || d.ch.indexOf(d.ch[d.err]) !== d.err || !/[.!?]$/.test(d.fix)) bad.push('xq' + i); });
    _.TLS.forEach(function (d, i) { if (!d.extra || !d.extra.length || d.extra.some(function (x) { return d.ch.indexOf(x) >= 0; })) bad.push('tl' + i); });
    ok('w02 data consistent', !bad.length, bad.slice(0, 5).join(' '));
    goTab('step');
    var d0 = _.TSS[_.idx(_.TSS, 'park')];
    W02.tsPick(_.idx(_.TSS, 'park')); for (n = 0; n < 6; n++) W02.tsStep();
    ok('w02 ts steps cap', _.ts.step === 3 && $('tsNote').textContent.indexOf(_.tsSent2(d0)) >= 0 && $('tsStepBtn').disabled, _.ts.step);
    __quizRound(ok, 'wsq', 'w02 wsq', function (d) { return d.o[0]; }, 'step', null, 'w02', function (d) { return 'ts:' + d.t; });
    goTab('trap');
    W02.xtPick(_.idx(_.XTS, 'busy')); for (n = 0; n < 6; n++) W02.xtStep();
    ok('w02 xt steps cap', _.xt.step === 3 && /I am very busy\./.test($('xtNote').textContent), _.xt.step);
    __quizRound(ok, 'wxq', 'w02 wxq', function (d) { return d.ch[d.err]; }, 'trap', null, 'w02', function (d) { return 'xq:' + d.t; });
    goTab('tile');
    __buildRound(ok, 'wtl', 'w02 wtl', 'w02', 'tile', 'tl:');
    var B = BZ.wtl; B.start(); ok('w02 wtl has trap tiles', B.tiles.some(function (x) { return x.bad; }) && $('wtlQ').textContent.indexOf('陷阱') >= 0);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 540], [900, 420], [360, 420], [330, 248]].forEach(function (sz) {
      [0, 400, 5000].forEach(function (dt) {
        _.TSS.forEach(function (d) { for (var st = 0; st <= 3; st++) try { _.drawStep(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('ts' + d.id + e.message); } });
        _.XTS.forEach(function (d) { for (var st = 0; st <= 3; st++) try { drawWMorph(ctx, sz[0], sz[1], d, _.xs(), st, 0, dt); } catch (e) { de.push('xt' + d.id + e.message); } });
      });
      for (var st = 0; st <= 4; st++) [0, 0.5, 1].forEach(function (a) { try { drawPlanMap(ctx, sz[0], sz[1], _.PLAN, st, a); } catch (e) { de.push('plan' + st + e.message); } });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('w02 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,w03: function (ok) {
    var _ = W03._, bad = [], n;
    ok('w03 data sizes', _.PLANS.length === 5 && _.BURGERS.length === 4 && _.PICS.length === 3 && _.BQ.length === 18 && _.PQ.length === 12 && _.MC.length === 12 && _.FILL.length === 8 && _.CLOZES.length === 2,
      [_.PLANS.length, _.BURGERS.length, _.PICS.length, _.BQ.length, _.PQ.length, _.MC.length, _.FILL.length].join(','));
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('w03 all en recorded (' + _.allEn().length + ')', !miss.length, miss.slice(0, 3).join(' | '));
    _.PLANS.forEach(function (P) {
      if (P.br.length !== 6 || P.st.length !== 6) bad.push('br:' + P.id);
      P.br.forEach(function (b) { if (b.p && P.para.indexOf(b.p) < 0) bad.push('pmark:' + P.id + ':' + b.w); });
      if (planMarks(P).length < P.br.filter(function (b) { return b.p; }).length + P.conns.length) bad.push('pmarks:' + P.id);
      P.conns.forEach(function (c) { if (P.para.indexOf(c) < 0) bad.push('pconn:' + P.id + ':' + c); });
    });
    _.BURGERS.forEach(function (d) { if (_.bgLayers(d).length !== d.fills.length + 2) bad.push('bg:' + d.id); });
    _.PICS.forEach(function (S) { if (S.panels.length !== 4 || _.picMarks(S).length !== S.panels.length + S.conns.length) bad.push('pic:' + S.id + ':' + _.picMarks(S).length); });
    _.BQ.forEach(function (d, i) { if (d.o.length < 3 || !d.t || !d.why) bad.push('bq' + i); });
    _.PQ.forEach(function (d, i) { if (d.o.length < 3 || !d.e.length) bad.push('pq' + i); });
    ok('w03 data consistent', !bad.length, bad.slice(0, 5).join(' '));
    var good = _.wsCheck(['Amy is my best friend.', 'We met in seventh grade.', 'She is kind and funny.', 'She helps me when I have problems.', 'I am lucky to have her.']);
    var poor = _.wsCheck(['amy is my friend', 'she is kind', '', '', '', '']);
    ok('w03 wsCheck', good.every(function (c) { return c[1]; }) && poor.filter(function (c) { return c[1]; }).length === 0, JSON.stringify(poor));
    goTab('plan');
    $('plSel').querySelectorAll('.chip')[0].click();
    for (n = 0; n < 8; n++) W03.plStep();
    ok('w03 pl steps cap', _.pl.step === 4 && $('plStepBtn').disabled && $('plNote').querySelectorAll('.say').length === 7, _.pl.step);
    ok('w03 worksheet rendered', $('wsGrid').querySelectorAll('input').length === 6 && /My Best Friend/.test($('wsTopic').textContent));
    ['amy is my best friend', 'We met in seventh grade.', '', 'We sit together in class because we are classmates', 'She always helps me with math.', ''].forEach(function (v, i) { $('wsIn' + i).value = v; });
    W03.wsBuild();
    ok('w03 worksheet build', /Amy is my best friend\. We met in seventh grade\. We sit together in class because we are classmates\. She always helps/.test($('wsOut').textContent) && $('wsChk').textContent.split('✅').length - 1 === 2, $('wsOut').textContent + ' | ' + $('wsChk').textContent.slice(0, 80));
    W03.wsModel();
    ok('w03 worksheet model', $('wsChk').textContent.indexOf(_.PLANS[0].para) >= 0);
    $('plSel').querySelectorAll('.chip')[2].click();
    ok('w03 worksheet follows topic', $('wsTopic').textContent.indexOf(_.PLANS[2].topic) === 0 && $('wsIn0').value === '' && $('wsIn0').placeholder === _.PLANS[2].st[0], $('wsTopic').textContent);
    goTab('bone');
    var bi = _.idx(_.BURGERS, 'sandwich'); W03.bgPick(bi); for (n = 0; n < 12; n++) W03.bgStep();
    ok('w03 bg steps cap', _.bg.step === _.bgSteps(_.BURGERS[bi]) && $('bgStepBtn').disabled && $('bgNote').querySelectorAll('.badge').length === 4, _.bg.step);
    __quizRound(ok, 'wbq', 'w03 wbq', function (d) { return d.o[0]; }, 'bone', null, 'w03', function (d) { return 'bq:' + d.t; });
    goTab('pic');
    W03.pcPick(1); for (n = 0; n < 8; n++) W03.pcStep();
    ok('w03 pc steps cap', _.pc.step === 5 && $('pcStepBtn').disabled && /In the end/.test($('pcNote').textContent), _.pc.step);
    __quizRound(ok, 'wpq', 'w03 wpq', function (d) { return d.o[0]; }, 'pic', null, 'w03', function () { return 'pq:pic'; });
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 600], [900, 460], [360, 420], [330, 248]].forEach(function (sz) {
      _.PLANS.forEach(function (P) { for (var st = 0; st <= 4; st++) [0, 0.5, 1].forEach(function (a) { try { drawPlanMap(ctx, sz[0], sz[1], P, st, a); } catch (e) { de.push('pl' + P.id + e.message); } }); });
      [0, 400, 5000].forEach(function (dt) {
        _.BURGERS.forEach(function (d) { for (var st = 0; st <= _.bgSteps(d); st++) try { _.drawBurger(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('bg' + d.id + e.message); } });
        _.PICS.forEach(function (S) { for (var st = 0; st <= 5; st++) try { _.drawPic(ctx, sz[0], sz[1], S, st, 0, dt); } catch (e) { de.push('pc' + S.id + e.message); } });
      });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('w03 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
};
function __buildRound(ok, p, label, chId, pool, catPre) {
  var B = BZ[p], bank = function () { return $(p + 'Bank').querySelectorAll('.tile'); };
  B.start();
  var right = B.full(B.cur()), order = [];
  ok(label + ' no punct tile', B.tiles.every(function (x) { return !/^[.,!?]$/.test(x.t); }));
  var want = B.tiles.map(function (x, j) { return j; }).filter(function (j) { return !B.tiles[j].bad; }), left = want.slice();
  while (left.length) {
    var hit = -1;
    for (var q = 0; q < left.length && hit < 0; q++) {
      var cand = order.concat([left[q]]).map(function (j) { return B.tiles[j].t; });
      if (wNorm(right).indexOf(wNorm(wJoin(cand))) === 0) hit = q;
    }
    if (hit < 0) break;
    order.push(left[hit]); left.splice(hit, 1);
  }
  order.forEach(function (j) { bank()[j].click(); });
  ok(label + ' tiles picked', B.picked.length === want.length && $(p + 'Ans').querySelectorAll('.tile').length === want.length, B.picked.length + '/' + want.length + ' ' + B.user());
  $(p + 'CheckBtn').click();
  ok(label + ' correct', B.score === 1 && /排對了/.test($(p + 'Fb').textContent), B.user() + ' vs ' + right);
  $(p + 'NextBtn').click();
  var j = B.round[1];
  var rev = B.tiles.map(function (x, k) { return k; }).filter(function (k) { return !B.tiles[k].bad; }).reverse();
  rev.forEach(function (k) { B.pick(k); });
  B.unpick(0); B.pick(rev[0]);
  B.check();
  var wp = wrongPool(chRecs(chId))[pool] || [];
  ok(label + ' wrong logged', !B.lastOk && wp.some(function (x) { return x.i === j; }) && /正確是/.test($(p + 'Fb').textContent), B.user());
  ok(label + ' cat logged', chRecs(chId).some(function (r) { return r.items && r.items.some(function (it) { return it.cat && it.cat.indexOf(catPre) === 0; }); }));
  for (var n = 2; n < B.round.length; n++) { B.next(); B.pick(0); B.check(); }
  B.next();
  ok(label + ' over', B.over && /完成/.test($(p + 'Fb').textContent));
}
