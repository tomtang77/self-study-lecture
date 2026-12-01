window.__chTest = {
  g01: function (ok) {
    var _ = G01._;
    goTab('parts');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g01 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.SENTS.forEach(function (S, i) {
      var t = _.P(S.s);
      if (!t.some(function (k) { return k.r === 'V'; }) || !t.some(function (k) { return k.r === 'S'; })) bad.push('noSV' + i);
      t.forEach(function (k) { if (!k.t) bad.push('empty' + i); });
    });
    ['SV', 'SVC', 'SVO', 'SVOO', 'SVOC', 'there'].forEach(function (pk) { _.PATS[pk].ex.forEach(function (e, j) {
      var a = _.P(e.s, true).map(function (k) { return k.id; });
      if (a.length !== a.filter(function (x, i) { return a.indexOf(x) === i; }).length) bad.push('dupId ' + pk + j);
      if (e.alt) { var b = _.P(e.alt.s, true).map(function (k) { return k.id; }); if (b.length !== b.filter(function (x, i) { return b.indexOf(x) === i; }).length) bad.push('dupIdAlt ' + pk + j); }
    }); });
    _.BASES.forEach(function (B, i) { [B.s].concat(B.tr.map(function (t) { return t.s; })).forEach(function (s, j) {
      var a = _.P(s, true).map(function (k) { return k.id; });
      if (a.length !== a.filter(function (x, n) { return a.indexOf(x) === n; }).length) bad.push('dupKind ' + i + ':' + j);
      _.P(s, true).forEach(function (k) { if (!k.r || (k.r !== '.' && !/^(S|V|AUX|O|IO|DO|SC|OC|MA|MD|W|TAG|X)$/.test(k.r))) bad.push('role ' + i + ':' + j + ':' + k.r); });
    }); });
    ok('g01 token data valid', !bad.length, bad.join(','));
    ok('g01 core text', _.coreText(5) === 'Mom was cooking dinner.' && _.coreText(10) === 'The man walks his dog.', _.coreText(5) + ' / ' + _.coreText(10));
    /* 拆解步驟 */
    G01.ptStep(); G01.ptStep();
    ok('g01 parts step 2 note', /主詞/.test($('ptNote').textContent));
    for (var s = 0; s < 4; s++) G01.ptStep();
    ok('g01 parts step 6 core', /主幹/.test($('ptNote').textContent) && /My brother plays basketball/.test($('ptNote').textContent), $('ptNote').textContent);
    /* 找主幹自測：第一題全對，第二題故意錯 */
    G01.cqStart();
    var si = _.cq.round[0], toks = _.P(_.SENTS[si].s), btns = $('cqQ').querySelectorAll('.chunk'), bi = 0;
    toks.forEach(function (k) { if (k.r === '.') return; if (_.isMod(k.r)) btns[bi].click(); bi++; btns = $('cqQ').querySelectorAll('.chunk'); });
    var chips = $('cqPat').querySelectorAll('.chip'), PK = ['SV', 'SVC', 'SVO', 'SVOO', 'SVOC', 'there'];
    chips[PK.indexOf(_.SENTS[si].pat)].click();
    G01.cqCheck();
    ok('g01 core quiz correct', _.cq.score === 1, $('cqFb').textContent.slice(0, 50));
    G01.cqNext();
    var s2 = _.cq.round[1];
    $('cqPat').querySelectorAll('.chip')[(PK.indexOf(_.SENTS[s2].pat) + 1) % 6].click();
    G01.cqCheck();
    ok('g01 core quiz wrong logged', _.cq.score === 1 && (wrongPool(chRecs('g01')).core || []).some(function (d) { return d.i === s2; }));
    for (var n = 2; n < _.cq.round.length; n++) { G01.cqNext(); $('cqPat').querySelectorAll('.chip')[0].click(); G01.cqCheck(); }
    G01.cqNext();
    ok('g01 core round done', _.cq.done && /這一輪完成/.test($('cqQ').textContent));
    /* 句型、變身機 */
    goTab('pat');
    _.patSet('SVOO', 0, false); G01.patAlt();
    ok('g01 pat alt sentence', /for me/.test($('patSay').textContent) && /buy/.test($('patNote').textContent), $('patSay').textContent);
    ok('g01 pat tables', $('patTable').querySelectorAll('tr').length === 7 && $('pitTable').querySelectorAll('.say').length === 9);
    goTab('kind');
    _.kdSet(0, 'whs');
    ok('g01 kind who', /Who plays basketball after school\?/.test($('kdSay').textContent), $('kdSay').textContent);
    _.kdSet(4, 'exc');
    ok('g01 kind exclamation', /How fast he runs!/.test($('kdSay').textContent), $('kdSay').textContent);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 420; var ctx = cv.getContext('2d'), de = [];
    _.BASES.forEach(function (B, i) { ['base'].concat(B.tr.map(function (t) { return t.k; })).forEach(function (k) {
      [0, 300, 700, 2000].forEach(function (dt) { try { _.drawKindScene(ctx, 900, 420, i, 'base', k, 0, dt); _.drawKindScene(ctx, 360, 247, i, null, k, 0, dt); } catch (e) { de.push(i + k + e.message); } });
    }); });
    ['SV', 'SVC', 'SVO', 'SVOO', 'SVOC', 'there'].forEach(function (pk) { _.PATS[pk].ex.forEach(function (e, j) {
      [0, 400, 2000].forEach(function (dt) { try { _.drawPatScene(ctx, 900, 420, { k: pk, ex: j, alt: false }, { k: pk, ex: j, alt: !!e.alt }, 0, dt); } catch (er) { de.push(pk + j + er.message); } });
    }); });
    _.SENTS.forEach(function (S, i) { for (var st = 0; st <= 6; st++) try { _.drawPartsScene(ctx, 360, 247, i, st, 0, 400); } catch (er) { de.push('p' + i + er.message); } });
    ok('g01 all scenes draw', !de.length, de.slice(0, 3).join(' | '));
    recRetry('core');
    ok('g01 retry core', activeTab === 'parts' && _.cq.retry && _.cq.round.indexOf(s2) >= 0);
  },

  g02: function (ok) {
    var _ = G02._;
    goTab('pl');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g02 every English phrase has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.PL.forEach(function (r, i) { if (!_.CAT['pl:' + r[2]]) bad.push('plcat' + i); });
    _.ORD.forEach(function (r, i) { if (!_.CAT['ord:' + r[2]]) bad.push('ordcat' + i); });
    ok('g02 categories valid', !bad.length, bad.join(','));
    var spot = [['pl', 7, 'boxes'], ['pl', 10, 'cities'], ['pl', 16, 'leaves'], ['pl', 20, 'roofs'], ['pl', 21, 'tomatoes'], ['pl', 29, 'children'], ['pl', 34, 'sheep'], ['ord', 4, 'fifth'], ['ord', 7, 'ninth'], ['ord', 10, 'twentieth']];
    var sb = spot.filter(function (x) { return _.itemOf(x[0], x[1]).f !== x[2]; }).map(function (x) { return x[2] + '≠' + _.itemOf(x[0], x[1]).f; });
    ok('g02 plural/ordinal spot check', !sb.length, sb.join(','));
    var NI = function (w) { for (var i = 0; i < _.NOUNS.length; i++) if (_.NOUNS[i][0] === w) return i; };
    var QI = function (k) { for (var i = 0; i < _.QUANT.length; i++) if (_.QUANT[i].k === k) return i; };
    var r1 = _.quantResult(QI('many'), NI('water')), r2 = _.quantResult(QI('a few'), NI('apple')), r3 = _.quantResult(QI('much'), NI('apple')), r4 = _.quantResult(QI('a lot of'), NI('money'));
    ok('g02 quantity logic', !r1.ok && /much water/.test(r1.t) && r2.ok && r2.en === 'a few apples' && !r3.ok && /many apples/.test(r3.t) && r4.ok && r4.en === 'a lot of money', [r1.t, r2.en, r3.t, r4.en].join(' / '));
    /* 自測：第一題對、第二題錯 */
    G02.pqStart();
    var d0 = _.pq.round[0]; $('pqInput').value = ' ' + _.itemOf(d0.m, d0.i).f.toUpperCase(); G02.pqCheck();
    ok('g02 pq correct', _.pq.score === 1, $('pqFb').textContent.slice(0, 40));
    G02.pqNext(); var d1 = _.pq.round[1]; $('pqInput').value = 'zzz'; G02.pqCheck();
    ok('g02 pq wrong logged', (wrongPool(chRecs('g02')).pl || []).some(function (d) { return d.m === d1.m && d.i === d1.i; }));
    for (var n = 2; n < _.pq.round.length; n++) { G02.pqNext(); $('pqInput').value = 'x'; G02.pqCheck(); }
    G02.pqNext();
    ok('g02 pq round done', _.pq.done && /這一輪完成/.test($('pqQ').textContent));
    ok('g02 poss table', $('possTable').querySelectorAll('.say').length === 8);
    /* 分類遊戲 */
    goTab('cnt'); G02.cgStart();
    var c0 = _.cg.round[0]; G02.cgAnswer(_.NOUNS[c0][1] === 'u');
    ok('g02 cg correct', _.cg.score === 1);
    G02.cgNext(); var c1 = _.cg.round[1]; G02.cgAnswer(_.NOUNS[c1][1] !== 'u');
    ok('g02 cg wrong logged', (wrongPool(chRecs('g02')).cnt || []).some(function (d) { return d.i === c1; }));
    for (n = 2; n < _.cg.round.length; n++) { G02.cgNext(); G02.cgAnswer(true); }
    G02.cgNext();
    ok('g02 cg over', _.cg.over && /完成/.test($('cgFb').textContent));
    $('qtQ').value = String(QI('a little')); $('qtN').value = String(NI('advice')); G02.qtRender();
    ok('g02 quantity matcher UI', /a little advice/.test($('qtOut').textContent), $('qtOut').textContent);
    /* a/an */
    goTab('art'); G02.agStart();
    var a0 = _.ag.round[0];
    ok('g02 ag hides answer', _.ar.hold && $('arNote').textContent.indexOf(_.ART[a0].a + ' ' + _.ART[a0].w) < 0);
    G02.agAnswer(_.ART[a0].a);
    ok('g02 ag correct', _.ag.score === 1 && !_.ar.hold);
    G02.agNext(); var a1 = _.ag.round[1]; G02.agAnswer(_.ART[a1].a === 'a' ? 'an' : 'a');
    ok('g02 ag wrong logged', (wrongPool(chRecs('g02')).art || []).some(function (d) { return d.i === a1; }));
    for (n = 2; n < _.ag.round.length; n++) { G02.agNext(); G02.agAnswer('a'); }
    G02.agNext();
    ok('g02 ag over', _.ag.over && /完成/.test($('agFb').textContent));
    ok('g02 the tables', $('theTable').querySelectorAll('tr').length === 7 && $('zeroTable').querySelectorAll('tr').length === 6);
    /* 繪圖 */
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 420; var ctx = cv.getContext('2d'), de = [];
    [[900, 420], [360, 270]].forEach(function (sz) {
      ['pl', 'ord'].forEach(function (m) { (m === 'pl' ? _.PL : _.ORD).forEach(function (r, i) { [0, 400, 900, 1600, 3000].forEach(function (dt) { try { _.tileMorph(ctx, sz[0], sz[1], _.itemOf(m, i), 0, dt, '#36c'); } catch (e) { de.push(m + i + e.message); } }); }); });
      _.ART.forEach(function (A, i) { [0, 500, 1500, 3000].forEach(function (dt) { try { _.drawArt(ctx, sz[0], sz[1], A, 0, dt, false); } catch (e) { de.push('art' + i + e.message); } }); });
      [0, 1500].forEach(function (dt) { try { _.drawBaskets(ctx, sz[0], sz[1], [{ i: 0, ok: true }, { i: 13, ok: false }], { i: 14, ans: true, at: 0 }, 0, dt); _.drawBaskets(ctx, sz[0], sz[1], [], null, 0, dt); } catch (e) { de.push('bk' + e.message); } });
    });
    ok('g02 widget scenes draw', !de.length, de.slice(0, 3).join(' | '));
    recRetry('art');
    ok('g02 retry art', activeTab === 'art' && _.ag.retry && _.ag.round.indexOf(a1) >= 0);
    recRetry('cnt');
    ok('g02 retry cnt', activeTab === 'cnt' && _.cg.retry && _.cg.round.indexOf(c1) >= 0);
  },

  g03: function (ok) {
    var _ = G03._;
    goTab('case');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g03 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.CS.forEach(function (d, i) {
      if (d.s.split('___').length !== 2) bad.push('blank' + i);
      if (_.CASES.indexOf(d.c) < 0) bad.push('case' + i);
      var row = _.PR.filter(function (r) { return r[0] === d.b; })[0], forms = row && row.slice(0, 5).join(' / ').toLowerCase().split(' / ');
      if (!row || forms.indexOf(d.a.toLowerCase()) < 0) bad.push('form' + i + ':' + d.a);
      else if (forms[_.CASES.indexOf(d.c)] !== d.a.toLowerCase() && !(d.c === 'refl' && d.a === 'yourselves')) bad.push('col' + i + ':' + d.a);
      d.cl.forEach(function (w) { if (d.s.indexOf(w) < 0) bad.push('clue' + i + w); });
    });
    _.OQ.forEach(function (d, i) { if (_.OQ_OPTS.indexOf(d.a) < 0 || !_.OT[d.k] || d.s.indexOf('___') < 0) bad.push('oq' + i); });
    _.REF.forEach(function (R, i) {
      var t = _.refParse(R);
      if (!t.some(function (q) { return q.p; }) || !t.some(function (q) { return q.r; })) bad.push('ref' + i);
      if (R.a >= R.o.length) bad.push('refa' + i);
      if (/[\[\]{}]/.test(_.refPlain(R))) bad.push('refplain' + i);
    });
    ok('g03 data valid', !bad.length, bad.join(','));
    /* 自測：第一題對、第二題錯 */
    G03.cqStart();
    var d0 = _.CS[_.cq.round[0]]; $('cqInput').value = ' ' + d0.a.toUpperCase() + ' '; G03.cqCheck();
    ok('g03 cq correct', _.cq.score === 1 && _.cs.i === _.cq.round[0], $('cqFb').textContent.slice(0, 40));
    G03.cqNext(); var c1 = _.cq.round[1]; $('cqInput').value = 'zzz'; G03.cqCheck();
    ok('g03 cq wrong logged', (wrongPool(chRecs('g03'))['case'] || []).some(function (d) { return d.i === c1; }));
    for (var n = 2; n < _.cq.round.length; n++) { G03.cqNext(); $('cqInput').value = 'x'; G03.cqCheck(); }
    G03.cqNext();
    ok('g03 cq round done', _.cq.done && /這一輪完成/.test($('cqQ').textContent));
    ok('g03 pron table', $('pronTable').querySelectorAll('tr').length === 8 && $('pronTable').querySelectorAll('.say').length === 7);
    G03.csStep(1); G03.csStep(-1); G03.csPick(11);
    ok('g03 case browser', /yours/.test($('csRule').textContent) && /所有格代名詞/.test($('csRule').textContent), $('csRule').textContent.slice(0, 60));
    /* other 家族 */
    goTab('oth'); G03.oqStart();
    var q0 = _.OQ[_.oq.round[0]]; $('oqOpts').querySelectorAll('.opt')[_.OQ_OPTS.indexOf(q0.a)].click();
    ok('g03 oq correct + scene synced', _.oq.score === 1 && _.ot.k === q0.k);
    G03.oqNext(); var o1 = _.oq.round[1], q1 = _.OQ[o1];
    $('oqOpts').querySelectorAll('.opt')[(_.OQ_OPTS.indexOf(q1.a) + 1) % 5].click();
    ok('g03 oq wrong logged', (wrongPool(chRecs('g03')).other || []).some(function (d) { return d.i === o1; }) && $('oqOpts').querySelectorAll('.opt.right').length === 1);
    for (n = 2; n < _.oq.round.length; n++) { G03.oqNext(); $('oqOpts').querySelectorAll('.opt')[0].click(); }
    G03.oqNext();
    ok('g03 oq over', _.oq.over && /完成/.test($('oqFb').textContent));
    $('twNum').querySelectorAll('.chip')[0].click(); $('twMean').querySelectorAll('.chip')[2].click();
    ok('g03 two/more neither', /neither/.test($('twOut').textContent), $('twOut').textContent);
    $('twNum').querySelectorAll('.chip')[1].click();
    ok('g03 two/more none', /none/.test($('twOut').textContent) && /None of the answers/.test($('twOut').textContent), $('twOut').textContent);
    ok('g03 indef table', $('indefTable').querySelectorAll('.say').length === 9);
    /* 指代偵探 */
    goTab('ref'); G03.rfStart();
    var r0 = _.REF[_.rf.round[0]], bs = $('rfOpts').querySelectorAll('.opt');
    bs[_.rf.order.indexOf(r0.a)].click();
    ok('g03 rf correct', _.rf.score === 1 && $('rfOpts').querySelector('.opt.right'));
    G03.rfNext(); var f1 = _.rf.round[1], r1 = _.REF[f1];
    $('rfOpts').querySelectorAll('.opt')[_.rf.order.indexOf((r1.a + 1) % r1.o.length)].click();
    ok('g03 rf wrong logged', (wrongPool(chRecs('g03')).ref || []).some(function (d) { return d.i === f1; }));
    for (n = 2; n < _.rf.round.length; n++) { G03.rfNext(); $('rfOpts').querySelectorAll('.opt')[0].click(); }
    G03.rfNext();
    ok('g03 rf over', _.rf.over && /完成/.test($('rfFb').textContent));
    ok('g03 it tables', $('itTable').querySelectorAll('tr').length === 7 && $('oneTable').querySelectorAll('tr').length === 5);
    /* 繪圖 */
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 420; var ctx = cv.getContext('2d'), de = [];
    [[900, 420], [360, 360], [330, 248]].forEach(function (sz) {
      _.CS.forEach(function (d, i) { [0, 700, 1900, 3200].forEach(function (dt) { try { _.drawCase(ctx, sz[0], sz[1], d, 0, dt); } catch (e) { de.push('cs' + i + e.message); } }); });
      _.OT.forEach(function (O, i) { [0, 900, 2500, 6000].forEach(function (dt) { try { _.drawOther(ctx, sz[0], sz[1], O, 0, dt); } catch (e) { de.push('ot' + i + e.message); } }); });
      _.REF.forEach(function (R, i) { [0, 800, 2000].forEach(function (dt) { try { _.drawRef(ctx, sz[0], sz[1], R, 0, dt, false); _.drawRef(ctx, sz[0], sz[1], R, 0, dt, true); } catch (e) { de.push('rf' + i + e.message); } }); });
      [null, 0, 2, 4].forEach(function (c) { try { _.drawPronTable(ctx, sz[0], sz[1], { col: c }, 0, 3000); } catch (e) { de.push('pr' + e.message); } });
    });
    ok('g03 widget scenes draw', !de.length, de.slice(0, 3).join(' | '));
    recRetry('ref');
    ok('g03 retry ref', activeTab === 'ref' && _.rf.retry && _.rf.round.indexOf(f1) >= 0);
    recRetry('other');
    ok('g03 retry other', activeTab === 'oth' && _.oq.retry && _.oq.round.indexOf(o1) >= 0);
    recRetry('case');
    ok('g03 retry case', activeTab === 'case' && _.cq.retry && _.cq.round.indexOf(c1) >= 0);
  }

  ,g04: function (ok) {
    var _ = G04._, n;
    goTab('form');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g04 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.AJ.forEach(function (r, i) { if (!_.RULES[r[3]]) bad.push('rule' + i); if (r[3] === 'more' && r[1] !== 'more ' + r[0]) bad.push('more' + i); });
    _.AP.forEach(function (d, i) {
      if (d.s.split('___').length !== 2 || d.a > 1) bad.push('ap' + i);
      if (d.s.split(/[ .,?!]+/).indexOf(d.tg) < 0) bad.push('tg' + i + d.tg);
      if (!CH.g04.topics[d.t]) bad.push('apt' + i);
    });
    ok('g04 data valid', !bad.length, bad.join(','));
    ok('g04 sentences', _.bdSentence(2, 0, 'tall').s === 'Ken is taller than Tom.' && _.bdSentence(2, 1, 'tall').s === 'Ken is much taller than Amy.' &&
      _.bdSentence(1, 3, 'tall').s === 'Amy is as tall as Lisa.' && _.bdSentence(0, 2, 'tall').s === 'Tom is not as tall as Ken.' &&
      _.bdSentence(1, 0, 'short').s === 'Amy is shorter than Tom.' && _.bdSentence(0, 1, 'short').s === 'Tom is not as short as Amy.');
    /* 自測 */
    G04.fqStart();
    var it0 = _.fq.round[0], r0 = _.AJ[it0.i]; $('fqInput').value = ' ' + (it0.m === 2 ? 'the ' : '') + r0[it0.m].toUpperCase() + ' '; G04.fqCheck();
    ok('g04 fq correct (accepts the + caps)', _.fq.score === 1 && _.fm.i === it0.i && _.fm.m === it0.m, $('fqFb').textContent.slice(0, 40));
    G04.fqNext(); var it1 = _.fq.round[1]; $('fqInput').value = 'zzz'; G04.fqCheck();
    ok('g04 fq wrong logged', (wrongPool(chRecs('g04')).form || []).some(function (d) { return d.i === it1.i && d.m === it1.m; }));
    for (n = 2; n < _.fq.round.length; n++) { G04.fqNext(); $('fqInput').value = 'x'; G04.fqCheck(); }
    G04.fqNext();
    ok('g04 fq round done', _.fq.done && /這一輪完成/.test($('fqQ').textContent));
    G04.fmPick(7); $('fmMode').querySelectorAll('.chip')[1].click();
    ok('g04 form browser', _.fm.m === 2 && /big, bigger, biggest/.test($('fmNote').textContent), $('fmNote').textContent.slice(0, 50));
    ok('g04 form table', $('formTable').querySelectorAll('tr').length === 7 && $('formTable').querySelectorAll('.say').length === 17);
    /* 形容詞還是副詞 */
    goTab('pos'); G04.pqStart();
    var p0 = _.AP[_.pq.round[0]]; $('pqOpts').querySelectorAll('.opt')[p0.a].click();
    ok('g04 pq correct', _.pq.score === 1 && $('pqOpts').querySelector('.opt.right'));
    G04.pqNext(); var q1 = _.pq.round[1], p1 = _.AP[q1]; $('pqOpts').querySelectorAll('.opt')[1 - p1.a].click();
    ok('g04 pq wrong logged', (wrongPool(chRecs('g04')).pos || []).some(function (d) { return d.i === q1; }) && $('pqOpts').querySelector('.opt.wrong'));
    for (n = 2; n < _.pq.round.length; n++) { G04.pqNext(); $('pqOpts').querySelectorAll('.opt')[0].click(); }
    G04.pqNext();
    ok('g04 pq over', _.pq.over && /完成/.test($('pqFb').textContent));
    $('frChips').querySelectorAll('.chip')[3].click();
    ok('g04 freq chips', _.fr.k === 3 && /He is sometimes late/.test($('frNote').textContent));
    ok('g04 pos table', $('posTable').querySelectorAll('tr').length === 8);
    /* 比較句型 */
    goTab('cmp');
    $('bdA').querySelectorAll('.chip')[1].click();
    var bs = $('bdB').querySelectorAll('.chip'); bs[bs.length - 1].click();
    ok('g04 builder as…as', /Amy is as tall as Lisa/.test($('bdOut').textContent), $('bdOut').textContent);
    $('bdAdj').querySelectorAll('.chip')[1].click();
    ok('g04 builder short', /Amy is as short as Lisa/.test($('bdOut').textContent));
    G04.bdSup();
    ok('g04 builder superlative', _.bd.sup && /shortest of the four/.test($('bdOut').textContent));
    $('bdA').querySelectorAll('.chip')[2].click();
    ok('g04 builder leaves sup', !_.bd.sup && $('bdB').querySelectorAll('.chip').length === 3);
    ok('g04 struct table', $('structTable').querySelectorAll('.say').length === 10);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 420; var ctx = cv.getContext('2d'), de = [];
    [[900, 420], [360, 360], [330, 248]].forEach(function (sz) {
      _.AJ.forEach(function (r, i) { [1, 2].forEach(function (m) { [0, 700, 1300, 3000].forEach(function (dt) { try { _.drawForm(ctx, sz[0], sz[1], i, m, 0, dt); } catch (e) { de.push('fm' + i + e.message); } }); }); });
      _.AP.forEach(function (d, i) { [0, 600, 2000].forEach(function (dt) { try { _.drawAP(ctx, sz[0], sz[1], d, 0, dt, false); _.drawAP(ctx, sz[0], sz[1], d, 0, dt, true); } catch (e) { de.push('ap' + i + e.message); } }); });
      _.FQ.forEach(function (q, j) { [0, 900, 3000].forEach(function (dt) { try { _.drawFreq(ctx, sz[0], sz[1], j, 0, dt); } catch (e) { de.push('fr' + j + e.message); } }); });
      for (var a = 0; a < 4; a++) for (var b = 0; b < 4; b++) if (a !== b) { try { _.drawHeights(ctx, sz[0], sz[1], { a: a, b: b, adj: 'tall', sup: b === 3 }, 0, 3000); } catch (e) { de.push('h' + a + b + e.message); } }
    });
    ok('g04 widget scenes draw', !de.length, de.slice(0, 3).join(' | '));
    recRetry('pos');
    ok('g04 retry pos', activeTab === 'pos' && _.pq.retry && _.pq.round.indexOf(q1) >= 0);
    recRetry('form');
    ok('g04 retry form', activeTab === 'form' && _.fq.retry && _.fq.round.some(function (q) { return q.i === it1.i && q.m === it1.m; }));
  }

  ,g05: function (ok) {
    var _ = G05._, n;
    goTab('aoi');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g05 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.AOI.forEach(function (r, i) { if (['in', 'on', 'at', 'none'].indexOf(r[0]) < 0 || _.aoiQ(r).indexOf('___') < 0) bad.push('aoi' + i); });
    _.WH.forEach(function (W, i) { if (_.whBlank(W).indexOf('___') < 0) bad.push('wh' + i); });
    _.CJ.forEach(function (d, i) { if (_.CJ_OPTS.indexOf(d.c) < 0 || d.s.split('___').length !== 2) bad.push('cj' + i); });
    ok('g05 data valid', !bad.length, bad.join(','));
    ok('g05 phrases', _.aoiPhrase(_.AOI[15]) === 'last night' && _.aoiPhrase(_.AOI[32]) === 'go home' && _.aoiPhrase(_.AOI[0]) === 'in 2025');
    ok('g05 whBlank', _.whBlank(_.WH[0]) === 'The cat is ___ the box.' && _.whBlank(_.WH[6]) === 'The cat is ___ the box.' && _.whBlank(_.WH[12]) === 'The cat is jumping ___ the box.');
    ok('g05 pair sentences', _.pairSentence('neither', 0, 2) === 'Neither Tom nor I am good at math.' && _.pairSentence('both', 2, 0) === 'Both I and Tom are good at math.' && _.pairSentence('either', 1, 0) === 'Either you or Tom is going to clean the room.');
    ok('g05 cjFull capitalizes', _.cjFull(_.CJ[5]).indexOf('Although machines') === 0);
    /* at/on/in */
    $('aoMode').querySelectorAll('.chip')[1].click();
    ok('g05 aoi place mode', _.ao.k === 'p' && $('aoItems').querySelectorAll('.chip').length === 15);
    $('aoItems').querySelectorAll('.chip')[0].click();
    ok('g05 aoi pick', _.ao.i === 19 && /in Taiwan/.test($('aoNote').textContent), $('aoNote').textContent);
    G05.aqStart();
    var a0 = _.AOI[_.aq.round[0]]; $('aqOpts').querySelectorAll('.opt')[['in', 'on', 'at', 'none'].indexOf(a0[0])].click();
    ok('g05 aq correct + synced', _.aq.score === 1 && _.ao.i === _.aq.round[0]);
    G05.aqNext(); var i1 = _.aq.round[1], a1 = _.AOI[i1];
    $('aqOpts').querySelectorAll('.opt')[(['in', 'on', 'at', 'none'].indexOf(a1[0]) + 1) % 4].click();
    ok('g05 aq wrong logged', (wrongPool(chRecs('g05')).aoi || []).some(function (d) { return d.i === i1; }));
    for (n = 2; n < _.aq.round.length; n++) { G05.aqNext(); $('aqOpts').querySelectorAll('.opt')[0].click(); }
    G05.aqNext();
    ok('g05 aq over', _.aq.over && /完成/.test($('aqFb').textContent));
    ok('g05 aoi table', $('aoiTable').querySelectorAll('.say').length === 14);
    /* 位置方向 */
    goTab('where'); G05.whPick(11);
    ok('g05 where browser', /through the tunnel/.test($('whNote').textContent));
    G05.wqStart();
    var w0 = _.wq.round[0]; $('wqOpts').querySelectorAll('.opt')[_.wq.opts.indexOf(w0)].click();
    ok('g05 wq correct', _.wq.score === 1 && $('wqOpts').querySelectorAll('.opt').length === 4);
    G05.wqNext(); var w1 = _.wq.round[1]; $('wqOpts').querySelectorAll('.opt')[(_.wq.opts.indexOf(w1) + 1) % 4].click();
    ok('g05 wq wrong logged', (wrongPool(chRecs('g05')).where || []).some(function (d) { return d.i === w1; }));
    var uniq = true; for (n = 2; n < _.wq.round.length; n++) { G05.wqNext(); var ps = _.wq.opts.map(function (i) { return _.WH[i].p; }); if (ps.filter(function (p, q) { return ps.indexOf(p) === q; }).length !== 4) uniq = false; $('wqOpts').querySelectorAll('.opt')[0].click(); }
    G05.wqNext();
    ok('g05 wq over, options unique', _.wq.over && uniq);
    ok('g05 mix tables', $('mixTable').querySelectorAll('tr').length === 8 && $('collocTable').querySelectorAll('tr').length === 5);
    /* 連接詞 */
    goTab('conj'); G05.cqStart();
    var c0 = _.CJ[_.cq.round[0]]; $('cjOpts').querySelectorAll('.opt')[_.CJ_OPTS.indexOf(c0.c)].click();
    ok('g05 cj correct', _.cq.score === 1);
    G05.cqNext(); var j1 = _.cq.round[1], c1 = _.CJ[j1]; $('cjOpts').querySelectorAll('.opt')[(_.CJ_OPTS.indexOf(c1.c) + 1) % 6].click();
    ok('g05 cj wrong logged', (wrongPool(chRecs('g05')).conj || []).some(function (d) { return d.i === j1; }));
    for (n = 2; n < _.cq.round.length; n++) { G05.cqNext(); $('cjOpts').querySelectorAll('.opt')[0].click(); }
    G05.cqNext();
    ok('g05 cj over', _.cq.over && /完成/.test($('cjFb').textContent));
    $('pairP').querySelectorAll('.chip')[0].click(); $('pairA').querySelectorAll('.chip')[2].click();
    ok('g05 pair both', /Both I and Tom are/.test($('pairOut').textContent), $('pairOut').textContent);
    $('pairP').querySelectorAll('.chip')[1].click();
    ok('g05 pair either nearest', /Either I or Tom is/.test($('pairOut').textContent) && $('pairB').querySelectorAll('.chip').length === 2);
    ok('g05 conj table', $('conjTable').querySelectorAll('.say').length === 9);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 420; var ctx = cv.getContext('2d'), de = [];
    [[900, 420], [360, 360], [330, 248]].forEach(function (sz) {
      _.AOI.forEach(function (r, i) { [0, 600, 1200, 3000].forEach(function (dt) { try { _.drawAOI(ctx, sz[0], sz[1], { k: r[2], i: i }, 0, dt); } catch (e) { de.push('ao' + i + e.message); } }); });
      ['t', 'p'].forEach(function (m) { try { _.drawAOI(ctx, sz[0], sz[1], { k: m, i: -1 }, 0, 1000); } catch (e) { de.push('ao-' + e.message); } });
      _.WH.forEach(function (W, i) { [0, 500, 1400, 2500, 6100].forEach(function (dt) { try { _.drawWhere(ctx, sz[0], sz[1], i, 0, dt, false); _.drawWhere(ctx, sz[0], sz[1], i, 0, dt, true); } catch (e) { de.push('wh' + i + e.message); } }); });
      _.CJ.forEach(function (d, i) { [0, 600, 2000].forEach(function (dt) { try { _.drawConj(ctx, sz[0], sz[1], d, 0, dt, false); _.drawConj(ctx, sz[0], sz[1], d, 0, dt, true); } catch (e) { de.push('cj' + i + e.message); } }); });
      ['both', 'either', 'neither', 'notonly'].forEach(function (p) { try { _.drawPair(ctx, sz[0], sz[1], { p: p, a: 0, b: 2 }, 0, 3000); } catch (e) { de.push('pr' + p + e.message); } });
    });
    ok('g05 widget scenes draw', !de.length, de.slice(0, 3).join(' | '));
    recRetry('aoi'); ok('g05 retry aoi', activeTab === 'aoi' && _.aq.retry && _.aq.round.indexOf(i1) >= 0);
    recRetry('where'); ok('g05 retry where', activeTab === 'where' && _.wq.retry && _.wq.round.indexOf(w1) >= 0);
    recRetry('conj'); ok('g05 retry conj', activeTab === 'conj' && _.cq.retry && _.cq.round.indexOf(j1) >= 0);
  }
  ,g07: function (ok) {
    var _ = G07._, n;
    goTab('flip');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g07 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.FL.forEach(function (d, i) { var p = _.flPassive(d); if (p.indexOf(d.be + ' ' + d.pp) < 0 || (d.Sb && p.indexOf('by ' + d.Sb) < 0) || _.flKeys(d).length !== 4) bad.push('fl' + i); });
    _.JG.forEach(function (d, i) { if (d.s.split('___').length !== 2 || d.o.length !== 4 || d.a < 0 || d.a > 3 || d.s.indexOf(d.subj) < 0 || (d.clue && d.s.indexOf(d.clue) < 0) || ['act', 'pres', 'past', 'fut'].indexOf(d.cat) < 0) bad.push('jg' + i); });
    _.MC.forEach(function (q, i) { if (q.q.indexOf('___') < 0 || !q.o[q.a]) bad.push('mc' + i); });
    ok('g07 data valid', !bad.length, bad.join(','));
    ok('g07 bank sizes', _.MC.length === 25 && _.FILL.length === 16 && _.CLOZE.blanks.length === 9 && _.MC.filter(function (q) { return /會考/.test(q.src); }).length === 12);
    ok('g07 flPassive', _.flPassive(_.FL[0]) === 'The song was written by Wang Xin.' && _.flPassive(_.FL[7]) === 'I was invited to the party by her.' && _.flPassive(_.FL[4]) === 'English is spoken all over the world.', _.flPassive(_.FL[7]) + ' | ' + _.flPassive(_.FL[4]));
    ok('g07 flActive', _.flActive(_.FL[7]) === 'She invited me to the party.' && _.flActive(_.FL[1]) === 'The students clean the classroom every day.', _.flActive(_.FL[1]));
    ok('g07 tfSentence', _.tfSentence('pres', false) === 'The room is cleaned every day.' && _.tfSentence('perf', true) === 'The rooms have already been cleaned.' && _.tfSentence('fut', true) === 'The rooms will be cleaned tomorrow.');
    ok('g07 jgFull fills blank', _.jgFull(_.JG[0]).indexOf('___') < 0 && _.jgFull(_.JG[0]).indexOf('(take)') < 0 && /are taken/.test(_.jgFull(_.JG[0])), _.jgFull(_.JG[0]));
    /* 主動變被動 */
    G07.flPick(7);
    ok('g07 fl pick', _.fl.i === 7 && _.fl.step === 0 && /invited me/.test($('flNote').textContent) && /I was invited/.test($('flNote').textContent));
    G07.flStep(); G07.flStep(); G07.flStep();
    ok('g07 fl step to end', _.fl.step === 3 && $('flStepBtn').disabled && !_.fl.auto);
    G07.flStep(); ok('g07 fl step capped', _.fl.step === 3);
    G07.flReplay(); ok('g07 fl replay', _.fl.step === 0 && _.fl.auto && !$('flStepBtn').disabled);
    ok('g07 flSel options', $('flSel').options.length === 12);
    G07.fqStart();
    var f0 = _.FL[_.fq.round[0]]; $('fqInput').value = ' ' + f0.be.toUpperCase() + '  ' + f0.pp + ' '; G07.fqCheck();
    ok('g07 fq correct (normalized)', _.fq.score === 1 && _.fl.i === _.fq.round[0], $('fqFb').textContent);
    G07.fqNext(); var f1 = _.fq.round[1]; $('fqInput').value = 'xyz'; G07.fqCheck();
    ok('g07 fq wrong logged', _.fq.score === 1 && (wrongPool(chRecs('g07')).flip || []).some(function (d) { return d.i === f1; }) && /正確答案/.test($('fqFb').textContent));
    G07.fqNext(); $('fqInput').value = ''; G07.fqCheck();
    ok('g07 fq empty blocked', !_.fq.checked && /先輸入/.test($('fqFb').textContent));
    for (n = 2; n < _.fq.round.length; n++) { if (n > 2) G07.fqNext(); $('fqInput').value = 'a'; G07.fqCheck(); }
    G07.fqNext();
    ok('g07 fq over', _.fq.done && /完成/.test($('fqQ').textContent));
    ok('g07 pp table', $('ppTable').querySelectorAll('.say').length === 16 && $('ppTable').querySelectorAll('tr').length === 5);
    /* 主動還是被動 */
    goTab('judge'); G07.jqStart();
    var j0 = _.JG[_.jq.round[0]]; $('jqOpts').querySelectorAll('.opt')[j0.a].click();
    ok('g07 jq correct', _.jq.score === 1 && $('jqOpts').querySelectorAll('.opt.right').length === 1);
    G07.jqNext(); var j1 = _.jq.round[1], d1 = _.JG[j1]; $('jqOpts').querySelectorAll('.opt')[(d1.a + 1) % 4].click();
    ok('g07 jq wrong logged', (wrongPool(chRecs('g07')).judge || []).some(function (d) { return d.i === j1; }) && $('jqOpts').querySelectorAll('.opt.wrong').length === 1);
    for (n = 2; n < _.jq.round.length; n++) { G07.jqNext(); $('jqOpts').querySelectorAll('.opt')[0].click(); }
    G07.jqNext();
    ok('g07 jq over', _.jq.over && /完成/.test($('jqFb').textContent));
    ok('g07 trap table', $('trapTable').querySelectorAll('.say').length === 11);
    /* 各種時態 */
    goTab('forms');
    $('tfTense').querySelectorAll('.chip')[4].click();
    ok('g07 tf perf', _.tf.key === 'perf' && _.tf.prev === 'pres' && /has already been cleaned/.test($('tfOut').textContent), $('tfOut').textContent);
    $('tfNum').querySelectorAll('.chip')[1].click();
    ok('g07 tf plural', _.tf.pl && /The rooms have already been cleaned/.test($('tfOut').textContent));
    ok('g07 neg table', $('negTable').querySelectorAll('.say').length === 8);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.FL.forEach(function (d, i) { [0, 1, 2, 3].forEach(function (st) { [0, 300, 900, 3000].forEach(function (dt) { try { _.drawFlip(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('fl' + i + e.message); } }); }); });
      _.JG.forEach(function (d, i) { [0, 600, 2500].forEach(function (dt) { try { _.drawJudge(ctx, sz[0], sz[1], d, 0, dt, false); _.drawJudge(ctx, sz[0], sz[1], d, 0, dt, true); } catch (e) { de.push('jg' + i + e.message); } }); });
      _.TF_KEYS.forEach(function (q) { [0, 500, 2000].forEach(function (dt) { try { _.drawTF(ctx, sz[0], sz[1], { key: q, pl: true, prev: 'pres', prevPl: false }, 0, dt); _.drawTF(ctx, sz[0], sz[1], { key: q, pl: false }, 0, dt); } catch (e) { de.push('tf' + q + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { CH.g07.drawScene(ctx, sz[0], sz[1], { type: 'panel', p: p }, 0, 4000); } catch (e) { de.push('pn' + p + e.message); } });
      [{ type: 'flip', i: 3 }, { type: 'judge', i: 6 }, { type: 'tf', key: 'modal', pl: true }].forEach(function (s) { [0, 1000, 2500, 7000].forEach(function (dt) { try { CH.g07.drawScene(ctx, sz[0], sz[1], s, 0, dt); } catch (e) { de.push(s.type + e.message); } }); });
    });
    ok('g07 widget scenes draw', !de.length, de.slice(0, 3).join(' | '));
    recRetry('flip'); ok('g07 retry flip', activeTab === 'flip' && _.fq.retry && _.fq.round.indexOf(f1) >= 0);
    recRetry('judge'); ok('g07 retry judge', activeTab === 'judge' && _.jq.retry && _.jq.round.indexOf(j1) >= 0);
  }
  ,g08: function (ok) {
    var _ = G08._, n;
    goTab('verb');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g08 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.VB.forEach(function (d, i) { if (!_.VB_K[d.k] || (!d.df && (d.s.indexOf('___ (') < 0 || !d.a)) || (d.df && !_.DF[d.df])) bad.push('vb' + i); });
    Object.keys(_.DF).forEach(function (k) { ['to', 'ing'].forEach(function (f) { var D = _.DF[k][f]; if (D.s.indexOf(D.a) < 0) bad.push('df' + k + f); }); });
    _.OB.forEach(function (d, i) { if (d.s.indexOf('[___|x]') < 0 || d.s.indexOf('|v]') < 0 || (d.g === 'sense') !== !!d.ing) bad.push('ob' + i); });
    _.OQ.concat(_.MQ).forEach(function (d, i) { if (d.s.split('___').length !== 2 || !d.o[d.a] || d.o.length < 3) bad.push('q' + i); });
    _.MQ.forEach(function (d, i) { if (!_.MD.some(function (m) { return m.k === d.k; })) bad.push('mqk' + i); });
    _.MD.forEach(function (d, i) { if (d.s.indexOf('|m]') < 0 || d.s.indexOf('|v]') < 0) bad.push('md' + i); });
    ok('g08 data valid', !bad.length, bad.join(','));
    ok('g08 bank sizes', _.MC.length === 30 && _.FILL.length === 16 && _.CLOZE.blanks.length === 9 && _.MC.filter(function (q) { return /會考/.test(q.src); }).length === 18);
    ok('g08 vbFull', _.vbFull(_.VB[7])[0] === 'Dennis enjoys singing in public.' && _.vbFull(_.VB[14]).length === 2 && _.vbFull(_.VB[16])[1] === 'Tom stopped drinking cola.', _.vbFull(_.VB[7])[0]);
    ok('g08 obFull', _.obFull(_.OB[0], false) === 'The funny story made us laugh.' && _.obFull(_.OB[7], false) === 'Please ask Sarah to put on a jacket.' && _.obFull(_.OB[5], true) === 'I can hear someone singing in the next room.', _.obFull(_.OB[7], false));
    ok('g08 mdPlain', _.mdPlain(_.MD[1]) === 'I did not do my homework, so I had to stay after school.');
    /* to V 還是 V-ing */
    QZ.vq.start();
    var v0 = QZ.vq.cur(); $('vqOpts').querySelectorAll('.opt')[['tov', 'ving', 'both', 'diff'].indexOf(v0.k)].click();
    ok('g08 vq correct', QZ.vq.score === 1 && $('vqOpts').querySelectorAll('.opt').length === 4 && /答對/.test($('vqFb').textContent));
    QZ.vq.next(); var i1 = QZ.vq.round[1], d1 = _.VB[i1]; $('vqOpts').querySelectorAll('.opt')[(['tov', 'ving', 'both', 'diff'].indexOf(d1.k) + 1) % 4].click();
    ok('g08 vq wrong logged', (wrongPool(chRecs('g08')).verb || []).some(function (d) { return d.i === i1; }) && $('vqOpts').querySelectorAll('.opt.wrong').length === 1);
    for (n = 2; n < QZ.vq.round.length; n++) { QZ.vq.next(); $('vqOpts').querySelectorAll('.opt')[0].click(); }
    QZ.vq.next();
    ok('g08 vq over', QZ.vq.over && /完成/.test($('vqFb').textContent));
    $('dfVerb').querySelectorAll('.chip')[1].click(); $('dfForm').querySelectorAll('.chip')[1].click();
    ok('g08 diff chips', _.df.k === 'remember' && _.df.f === 'ing' && /I remember turning off the lights/.test($('dfOut').textContent), $('dfOut').textContent);
    ok('g08 vb table', $('vbTable').querySelectorAll('.say').length === 10);
    /* 受詞後面 */
    goTab('obj');
    $('obVerb').querySelectorAll('.chip')[5].click();
    ok('g08 ob sense shows ing row', _.ob.i === 5 && $('obIngRow').style.display === '' && /hear someone sing in/.test($('obOut').textContent), $('obOut').textContent);
    $('obIng').querySelectorAll('.chip')[1].click();
    ok('g08 ob ing', _.ob.ing && /someone singing/.test($('obOut').textContent));
    $('obVerb').querySelectorAll('.chip')[0].click();
    ok('g08 ob make hides ing row', $('obIngRow').style.display === 'none' && !_.ob.ing && /made us laugh/.test($('obOut').textContent));
    QZ.oq.start();
    var o0 = QZ.oq.cur(); $('oqOpts').querySelectorAll('.opt')[o0.a].click();
    ok('g08 oq correct', QZ.oq.score === 1 && QZ.oq.round.length === 8);
    QZ.oq.next(); var j1 = QZ.oq.round[1]; $('oqOpts').querySelectorAll('.opt')[(_.OQ[j1].a + 1) % 4].click();
    ok('g08 oq wrong logged', (wrongPool(chRecs('g08')).obj || []).some(function (d) { return d.i === j1; }));
    for (n = 2; n < 8; n++) { QZ.oq.next(); $('oqOpts').querySelectorAll('.opt')[0].click(); }
    QZ.oq.next(); ok('g08 oq over', QZ.oq.over);
    ok('g08 ob table', $('obTable').querySelectorAll('.say').length === 7);
    /* 助動詞 */
    goTab('modal');
    $('mdSel').querySelectorAll('.chip')[8].click();
    ok('g08 md pick', _.md.k === 'cantbe' && /can’t be Tom/.test($('mdOut').textContent), $('mdOut').textContent);
    QZ.mq.start();
    var m0 = QZ.mq.cur(); $('mqOpts').querySelectorAll('.opt')[m0.a].click();
    ok('g08 mq correct + syncs modal', QZ.mq.score === 1 && _.md.k === m0.k);
    QZ.mq.next(); var k1 = QZ.mq.round[1]; $('mqOpts').querySelectorAll('.opt')[(_.MQ[k1].a + 1) % 4].click();
    ok('g08 mq wrong logged', (wrongPool(chRecs('g08')).modal || []).some(function (d) { return d.i === k1; }));
    ok('g08 md table', $('mdTable').querySelectorAll('.say').length === 5);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.VB.forEach(function (d, i) { [0, 400, 1200, 3000].forEach(function (dt) { try { _.drawSort(ctx, sz[0], sz[1], d, 0, dt, false); _.drawSort(ctx, sz[0], sz[1], d, 0, dt, true); } catch (e) { de.push('vb' + i + e.message); } }); });
      Object.keys(_.DF).forEach(function (k) { ['to', 'ing'].forEach(function (f) { [0, 800, 1700, 3000].forEach(function (dt) { try { _.drawDiff(ctx, sz[0], sz[1], { k: k, f: f }, 0, dt); } catch (e) { de.push('df' + k + e.message); } }); }); });
      _.OB.forEach(function (d, i) { [0, 700, 2000].forEach(function (dt) { try { _.drawObj(ctx, sz[0], sz[1], { i: i, ing: false }, 0, dt); _.drawObj(ctx, sz[0], sz[1], { i: i, ing: true, prev: i, prevIng: false }, 0, dt); } catch (e) { de.push('ob' + i + e.message); } }); });
      _.MD.forEach(function (d) { [0, 600, 2000].forEach(function (dt) { try { _.drawModal(ctx, sz[0], sz[1], { k: d.k }, 0, dt); } catch (e) { de.push('md' + d.k + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { CH.g08.drawScene(ctx, sz[0], sz[1], { type: 'panel', p: p }, 0, 4000); } catch (e) { de.push('pn' + p + e.message); } });
      [{ type: 'sort', v: 'stop' }, { type: 'diff', k: 'try', f: 'ing' }, { type: 'obj', v: 'watch', ing: true }, { type: 'modal', k: 'used' }].forEach(function (s) { [0, 1000, 2500].forEach(function (dt) { try { CH.g08.drawScene(ctx, sz[0], sz[1], s, 0, dt); } catch (e) { de.push(s.type + e.message); } }); });
    });
    ok('g08 widget scenes draw', !de.length, de.slice(0, 3).join(' | '));
    recRetry('verb'); ok('g08 retry verb', activeTab === 'verb' && QZ.vq.retry && QZ.vq.round.indexOf(i1) >= 0);
    recRetry('obj'); ok('g08 retry obj', activeTab === 'obj' && QZ.oq.retry && QZ.oq.round.indexOf(j1) >= 0);
    recRetry('modal'); ok('g08 retry modal', activeTab === 'modal' && QZ.mq.retry && QZ.mq.round.indexOf(k1) >= 0);
  }

  ,g09: function (ok) {
    var _ = G09._, n;
    goTab('order');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g09 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.IQ.forEach(function (d, i) { if (d.f.length !== 3 || d.st.length !== 2 || d.f[2].indexOf('|w]') < 0 || d.f[2].indexOf('|m]') < 0 || !/[.?]$/.test(_.iqPlain(d, 2))) bad.push('iq' + i); });
    _.OR.forEach(function (d, i) { if (d.s.split('___').length !== 2 || !d.o[d.a] || d.o.length < 3) bad.push('or' + i); });
    _.LD.forEach(function (d, i) { if (!_.LK[d.k] || d.opts.indexOf(d.a) < 0 || d.s.split('___').length !== 2) bad.push('ld' + i); });
    _.TS.forEach(function (d, i) { if (d.now.indexOf('|v]') < 0 || d.past.indexOf('|v]') < 0 || d.past.indexOf('|m]') < 0) bad.push('ts' + i); });
    ok('g09 data valid', !bad.length, bad.join(','));
    ok('g09 bank sizes', _.MC.length === 26 && _.FILL.length === 16 && _.CLOZE.blanks.length === 9 && _.MC.filter(function (q) { return /會考/.test(q.src); }).length === 12, _.MC.length + '/' + _.MC.filter(function (q) { return /會考/.test(q.src); }).length);
    ok('g09 iqPlain', _.iqPlain(_.IQ[1], 2) === 'Can you tell me where the station is?' && _.iqPlain(_.IQ[9], 2) === 'Alan wants to know how his boss feels about him.' && _.iqPlain(_.IQ[8], 2) === 'He said (that) he would come.', _.iqPlain(_.IQ[8], 2));
    ok('g09 ldFull', _.ldFull(_.LD[0]).indexOf('___') < 0 && _.ldFull(_.LD[3]).indexOf('whether') >= 0, _.ldFull(_.LD[3]));
    ok('g09 tsPlain', _.tsPlain(_.TS[1], true) === 'He said he would come.' && /goes around the sun/.test(_.tsPlain(_.TS[6], true)), _.tsPlain(_.TS[1], true));
    /* 問句放進句子 */
    G09.ioPick(9);
    ok('g09 io pick', _.io.i === 9 && _.io.step === 0 && $('ioSel').options.length === 12 && /how his boss feels/.test($('ioNote').textContent), $('ioNote').textContent);
    G09.ioStep(); G09.ioStep();
    ok('g09 io step manual', _.io.step === 2 && !_.io.auto && $('ioStepBtn').disabled);
    G09.ioReplay();
    ok('g09 io replay', _.io.step === 0 && _.io.auto && !$('ioStepBtn').disabled);
    QZ.orq.start();
    var o0 = QZ.orq.cur(); $('orqOpts').querySelectorAll('.opt')[o0.a].click();
    ok('g09 orq correct', QZ.orq.score === 1 && QZ.orq.round.length === 8 && /答對/.test($('orqFb').textContent));
    QZ.orq.next(); var j1 = QZ.orq.round[1]; $('orqOpts').querySelectorAll('.opt')[(_.OR[j1].a + 1) % _.OR[j1].o.length].click();
    ok('g09 orq wrong logged', (wrongPool(chRecs('g09')).order || []).some(function (d) { return d.i === j1; }));
    for (n = 2; n < 8; n++) { QZ.orq.next(); $('orqOpts').querySelectorAll('.opt')[0].click(); }
    QZ.orq.next(); ok('g09 orq over', QZ.orq.over && /完成/.test($('orqFb').textContent));
    /* 選引導詞 */
    goTab('lead');
    QZ.ldq.start();
    var l0 = QZ.ldq.cur(); $('ldqOpts').querySelectorAll('.opt')[l0.opts.indexOf(l0.a)].click();
    ok('g09 ldq correct', QZ.ldq.score === 1 && QZ.ldq.round.length === 10 && $('ldqOpts').querySelectorAll('.opt').length === l0.opts.length);
    QZ.ldq.next(); var k1 = QZ.ldq.round[1], d1 = _.LD[k1]; $('ldqOpts').querySelectorAll('.opt')[(d1.opts.indexOf(d1.a) + 1) % d1.opts.length].click();
    ok('g09 ldq wrong logged', (wrongPool(chRecs('g09')).lead || []).some(function (d) { return d.i === k1; }) && $('ldqOpts').querySelectorAll('.opt.wrong').length === 1);
    ok('g09 ld table', $('ldTable').querySelectorAll('.say').length === 8);
    /* 時態一致 */
    goTab('tense');
    $('tsSel').querySelectorAll('.chip')[0].click();
    ok('g09 ts pick past', _.ts.i === 0 && _.ts.past && /was busy/.test($('tsOut').textContent), $('tsOut').textContent);
    $('tsMain').querySelectorAll('.chip')[0].click();
    ok('g09 ts present', !_.ts.past && /is busy/.test($('tsOut').textContent), $('tsOut').textContent);
    ok('g09 ts tables', $('tsTable').querySelectorAll('.say').length === 5 && $('wrTable').querySelectorAll('.say').length === 5);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.IQ.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { [0, 300, 900, 3000].forEach(function (dt) { try { _.drawOrder(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('iq' + i + e.message); } }); }); });
      _.LD.forEach(function (d, i) { [0, 600, 2000].forEach(function (dt) { try { _.drawLead(ctx, sz[0], sz[1], d, 0, dt, false); _.drawLead(ctx, sz[0], sz[1], d, 0, dt, true); } catch (e) { de.push('ld' + i + e.message); } }); });
      _.TS.forEach(function (d, i) { [0, 600, 2000].forEach(function (dt) { try { _.drawTense(ctx, sz[0], sz[1], { i: i, past: false, prev: null }, 0, dt); _.drawTense(ctx, sz[0], sz[1], { i: i, past: true, prev: false }, 0, dt); } catch (e) { de.push('ts' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('g09 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }

  ,g10: function (ok) {
    var _ = G10._, n;
    goTab('fut');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g10 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.FT.forEach(function (d, i) { if (d.w.indexOf('|x]') < 0 || d.r.indexOf('|x]') >= 0 || d.r.indexOf('|c]') < 0 || d.r.indexOf('|m]') < 0 || !d.ev.length) bad.push('ft' + i); });
    _.FQ.concat(_.SQ).forEach(function (d, i) { if (d.s.split('___').length !== 2 || !d.o[d.a] || d.o.length !== 4) bad.push('q' + i); });
    _.RQ.forEach(function (d, i) { if (!_.RK[d.k] || d.opts.indexOf(d.a) < 0 || d.s.split('___').length !== 2 || d.l.length !== 2) bad.push('rq' + i); });
    _.SO.forEach(function (d, i) { if (d.a.indexOf('|k]') < 0 || d.b.indexOf('|k]') < 0) bad.push('so' + i); });
    ok('g10 data valid', !bad.length, bad.join(','));
    ok('g10 bank sizes', _.MC.length === 28 && _.FILL.length === 16 && _.CLOZE.blanks.length === 9 && _.MC.filter(function (q) { return /會考/.test(q.src); }).length === 12, _.MC.length);
    ok('g10 ftPlain', _.ftPlain(_.FT[0], true) === 'I will call you when I get home.' && _.ftPlain(_.FT[0], false) === 'I will call you when I will get home.' && _.ftPlain(_.FT[1], true) === 'If it rains tomorrow, we will stay at home.', _.ftPlain(_.FT[1], true));
    ok('g10 ftToks strike', _.ftToks(_.FT[0], false).some(function (q) { return q.id === 'x' && q.x; }) && !_.ftToks(_.FT[0], true).some(function (q) { return q.id === 'x'; }));
    ok('g10 soPlain', _.soPlain(_.SO[0], 1) === 'The box is too heavy for me to carry.' && _.soPlain(_.SO[1], 1) === 'Tom is tall enough to touch the ceiling.');
    /* 主將從現 */
    _.ftPick(3);
    ok('g10 ft pick starts wrong', _.ft.i === 3 && !_.ft.ok && _.ft.auto && /until I finish the work/.test($('ftOut').textContent), $('ftOut').textContent);
    $('ftForm').querySelectorAll('.chip')[1].click();
    ok('g10 ft form ok', _.ft.ok && !_.ft.auto && _.ft.prev === false);
    $('ftSel').querySelectorAll('.chip')[6].click();
    ok('g10 ft chip pick', _.ft.i === 6 && !_.ft.ok && /finds an apartment/.test($('ftOut').textContent));
    QZ.fq.start();
    var f0 = QZ.fq.cur(), fa = QZ.fq.opts.indexOf(f0.o[f0.a]); $('fqOpts').querySelectorAll('.opt')[fa].click();
    ok('g10 fq correct', QZ.fq.score === 1 && QZ.fq.round.length === 8 && /答對/.test($('fqFb').textContent));
    QZ.fq.next(); var j1 = QZ.fq.round[1], d1 = _.FQ[j1]; $('fqOpts').querySelectorAll('.opt')[(QZ.fq.opts.indexOf(d1.o[d1.a]) + 1) % 4].click();
    ok('g10 fq wrong logged', (wrongPool(chRecs('g10')).fut || []).some(function (d) { return d.i === j1; }));
    for (n = 2; n < 8; n++) { QZ.fq.next(); $('fqOpts').querySelectorAll('.opt')[0].click(); }
    QZ.fq.next(); ok('g10 fq over', QZ.fq.over && /完成/.test($('fqFb').textContent));
    ok('g10 ft table', $('ftTable').querySelectorAll('.say').length === 9);
    /* 選連接詞 */
    goTab('rel');
    QZ.rlq.start();
    var r0 = QZ.rlq.cur(); $('rlqOpts').querySelectorAll('.opt')[QZ.rlq.opts.indexOf(r0.a)].click();
    ok('g10 rlq correct', QZ.rlq.score === 1 && QZ.rlq.round.length === 10);
    QZ.rlq.next(); var k1 = QZ.rlq.round[1], e1 = _.RQ[k1]; $('rlqOpts').querySelectorAll('.opt')[(QZ.rlq.opts.indexOf(e1.a) + 1) % 4].click();
    ok('g10 rlq wrong logged with cat', (wrongPool(chRecs('g10')).rel || []).some(function (d) { return d.i === k1; }) && chRecs('g10').some(function (r) { return r.items && r.items.some(function (it) { return it.cat === 'rl:' + e1.k; }); }));
    ok('g10 rl table', $('rlTable').querySelectorAll('.say').length === 8);
    /* 句型轉換 */
    goTab('so');
    $('soSel').querySelectorAll('.chip')[2].click();
    ok('g10 so pick', _.so.i === 2 && _.so.f === 0 && /such an interesting movie/.test($('soOut').textContent));
    $('soForm').querySelectorAll('.chip')[1].click();
    ok('g10 so form', _.so.f === 1 && _.so.prev === 0);
    QZ.sq.start();
    var s0 = QZ.sq.cur(); $('sqOpts').querySelectorAll('.opt')[QZ.sq.opts.indexOf(s0.o[s0.a])].click();
    ok('g10 sq correct', QZ.sq.score === 1);
    QZ.sq.next(); var m1 = QZ.sq.round[1], g1 = _.SQ[m1]; $('sqOpts').querySelectorAll('.opt')[(QZ.sq.opts.indexOf(g1.o[g1.a]) + 1) % 4].click();
    ok('g10 sq wrong logged', (wrongPool(chRecs('g10')).so || []).some(function (d) { return d.i === m1; }));
    ok('g10 so table', $('soTable').querySelectorAll('.say').length === 6);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.FT.forEach(function (d, i) { [0, 500, 1500, 3000].forEach(function (dt) { try { _.drawFut(ctx, sz[0], sz[1], { i: i, ok: false, prev: null }, 0, dt); _.drawFut(ctx, sz[0], sz[1], { i: i, ok: true, prev: false }, 0, dt); } catch (e) { de.push('ft' + i + e.message); } }); });
      _.RQ.forEach(function (d, i) { [0, 600, 2000].forEach(function (dt) { try { _.drawRel(ctx, sz[0], sz[1], d, 0, dt, false); _.drawRel(ctx, sz[0], sz[1], d, 0, dt, true); } catch (e) { de.push('rq' + i + e.message); } }); });
      _.SO.forEach(function (d, i) { [0, 600, 2000].forEach(function (dt) { try { _.drawSo(ctx, sz[0], sz[1], { i: i, f: 0, prev: null }, 0, dt); _.drawSo(ctx, sz[0], sz[1], { i: i, f: 1, prev: 0 }, 0, dt); } catch (e) { de.push('so' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('g10 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,g11: function (ok) {
    var _ = G11._, n;
    goTab('combine');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g11 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.CB.forEach(function (d, i) { if (d.f.length !== 2 || d.f[1].indexOf('|p]') < 0 || d.f[1].indexOf('|a]') < 0 || !d.zh) bad.push('cb' + i); });
    _.CQ.concat(_.VQ).forEach(function (d, i) { if (!d.o[d.a] || d.o.length !== 4) bad.push('q' + i); });
    _.VQ.forEach(function (d, i) { if (d.s.split('___').length !== 2) bad.push('vq' + i); });
    _.PK.forEach(function (d, i) { if (!_.RP[d.k] || d.opts.indexOf(d.a) < 0 || d.s.split('___').length !== 2) bad.push('pk' + i); });
    _.OM.forEach(function (d, i) { if (d.s.indexOf('|r]') < 0) bad.push('om' + i); });
    ok('g11 data valid', !bad.length, bad.join(','));
    ok('g11 bank sizes', _.MC.length === 25 && _.FILL.length === 16 && _.CLOZE.blanks.length === 9 && _.MC.filter(function (q) { return /會考/.test(q.src); }).length === 8, _.MC.length + '/' + _.MC.filter(function (q) { return /會考/.test(q.src); }).length);
    ok('g11 cbPlain', _.cbPlain(_.CB[3], 2) === 'This is the book that I bought yesterday.' || /that/.test(_.cbPlain(_.CB[3], 2)), _.cbPlain(_.CB[3], 2));
    ok('g11 omPlain', _.omPlain(_.OM[0], true) === 'The book I bought yesterday is interesting.' && _.omPlain(_.OM[0], false) === 'The book that I bought yesterday is interesting.', _.omPlain(_.OM[0], true));
    ok('g11 pkFull', _.pkFull(_.PK[0]) === 'The girl who answered the phone was Candy.');
    G11.cbPick(5);
    ok('g11 cb pick', _.cb.i === 5 && _.cb.step === 0 && /whose/.test($('cbNote').textContent), $('cbNote').textContent);
    G11.cbStep(); G11.cbStep(); G11.cbStep();
    ok('g11 cb steps cap', _.cb.step === 2 && !_.cb.auto && $('cbStepBtn').disabled);
    G11.cbReplay(); ok('g11 cb replay', _.cb.step === 0 && _.cb.auto && !$('cbStepBtn').disabled);
    QZ.cbq.start();
    var c0 = QZ.cbq.cur(); $('cbqOpts').querySelectorAll('.opt')[QZ.cbq.opts.indexOf(c0.o[c0.a])].click();
    ok('g11 cbq correct', QZ.cbq.score === 1 && QZ.cbq.round.length === 8 && /答對/.test($('cbqFb').textContent));
    QZ.cbq.next(); var j1 = QZ.cbq.round[1], d1 = _.CQ[j1]; $('cbqOpts').querySelectorAll('.opt')[(QZ.cbq.opts.indexOf(d1.o[d1.a]) + 1) % 4].click();
    ok('g11 cbq wrong logged', (wrongPool(chRecs('g11')).combine || []).some(function (d) { return d.i === j1; }));
    for (n = 2; n < 8; n++) { QZ.cbq.next(); $('cbqOpts').querySelectorAll('.opt')[0].click(); }
    QZ.cbq.next(); ok('g11 cbq over', QZ.cbq.over && /完成/.test($('cbqFb').textContent));
    goTab('pick');
    QZ.pkq.start();
    var p0 = QZ.pkq.cur(); $('pkqOpts').querySelectorAll('.opt')[QZ.pkq.opts.indexOf(p0.a)].click();
    ok('g11 pkq correct', QZ.pkq.score === 1 && QZ.pkq.round.length === 10);
    QZ.pkq.next(); var k1 = QZ.pkq.round[1], e1 = _.PK[k1]; $('pkqOpts').querySelectorAll('.opt')[(QZ.pkq.opts.indexOf(e1.a) + 1) % 4].click();
    ok('g11 pkq wrong logged with cat', (wrongPool(chRecs('g11')).pick || []).some(function (d) { return d.i === k1; }) && chRecs('g11').some(function (r) { return r.items && r.items.some(function (it) { return it.cat === 'rp:' + e1.k; }); }));
    ok('g11 pk table', $('pkTable').querySelectorAll('.say').length === 9, $('pkTable').querySelectorAll('.say').length);
    goTab('omit');
    $('omSel').querySelectorAll('.chip')[3].click();
    ok('g11 om pick', _.om.i === 3 && !_.om.cut && /不能省略/.test($('omOut').textContent), $('omOut').textContent);
    $('omSel').querySelectorAll('.chip')[0].click(); $('omCut').querySelectorAll('.chip')[1].click();
    ok('g11 om cut', _.om.cut && _.om.prev === false && /可以省略/.test($('omOut').textContent));
    QZ.vbq.start();
    var v0 = QZ.vbq.cur(); $('vbqOpts').querySelectorAll('.opt')[QZ.vbq.opts.indexOf(v0.o[v0.a])].click();
    ok('g11 vbq correct', QZ.vbq.score === 1);
    QZ.vbq.next(); var m1 = QZ.vbq.round[1], g1 = _.VQ[m1]; $('vbqOpts').querySelectorAll('.opt')[(QZ.vbq.opts.indexOf(g1.o[g1.a]) + 1) % 4].click();
    ok('g11 vbq wrong logged', (wrongPool(chRecs('g11')).verb || []).some(function (d) { return d.i === m1; }));
    ok('g11 om table', $('omTable').querySelectorAll('.say').length === 6, $('omTable').querySelectorAll('.say').length);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.CB.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { [0, 500, 2500].forEach(function (dt) { try { _.drawCombine(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('cb' + i + e.message); } }); }); });
      _.PK.forEach(function (d, i) { [0, 600, 2500].forEach(function (dt) { try { _.drawPick(ctx, sz[0], sz[1], d, 0, dt, false); _.drawPick(ctx, sz[0], sz[1], d, 0, dt, true); } catch (e) { de.push('pk' + i + e.message); } }); });
      _.OM.forEach(function (d, i) { [0, 600, 2500].forEach(function (dt) { try { _.drawOmit(ctx, sz[0], sz[1], { i: i, cut: false, prev: null }, 0, dt); _.drawOmit(ctx, sz[0], sz[1], { i: i, cut: true, prev: false }, 0, dt); } catch (e) { de.push('om' + i + e.message); } }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('g11 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
  ,g12: function (ok) {
    var _ = G12._, n;
    goTab('agree');
    var miss = _.allEn().filter(function (s) { return !enKey(s) || !AUD[enKey(s)]; });
    ok('g12 every English sentence has audio (' + _.allEn().length + ')', !miss.length, miss.slice(0, 4).join(' | '));
    var bad = [];
    _.AG.forEach(function (d, i) { if (d.s.indexOf('|k]') < 0 || !_.RL[d.r] || (d.n !== 'sg' && d.n !== 'pl') || !d.why) bad.push('ag' + i); });
    _.AQ.concat(_.SQ).forEach(function (d, i) { if (d.s.split('___').length !== 2 || !d.o[d.a] || d.o.length !== 4) bad.push('q' + i); });
    _.AQ.forEach(function (d, i) { if (!_.RL[d.r] || !d.t) bad.push('aq' + i); });
    _.FS.forEach(function (d, i) { if (d.s.indexOf('|S]') < 0 || d.s.indexOf('|V]') < 0) bad.push('fs' + i); });
    _.LS.forEach(function (d, i) { if (d.s.indexOf('|S]') < 0 || d.s.indexOf('|V]') < 0 || !d.core) bad.push('ls' + i); });
    _.LQ.forEach(function (d, i) { if (!d.o[d.a] || d.s.indexOf(d.o[d.a]) < 0) bad.push('lq' + i); });
    ok('g12 data valid', !bad.length, bad.join(','));
    ok('g12 bank sizes', _.MC.length === 28 && _.FILL.length === 16 && _.CLOZE.blanks.length === 9 && _.MC.filter(function (q) { return /會考/.test(q.src); }).length === 11, _.MC.length + '/' + _.MC.filter(function (q) { return /會考/.test(q.src); }).length);
    ok('g12 agFull', _.agFull(_.AG[1]) === 'Tom and Amy are good friends.' && _.agFull(_.AG[9]) === 'There is a book and two pens on the desk.' && _.agFull(_.AG[4]) === 'Ten dollars is not enough for lunch.', _.agFull(_.AG[1]) + ' | ' + _.agFull(_.AG[9]));
    $('agSel').querySelectorAll('.chip')[7].click();
    ok('g12 ag pick', _.ag.i === 7 && /Either Tom or his friends are/.test($('agOut').textContent), $('agOut').textContent);
    QZ.agq.start();
    var a0 = QZ.agq.cur(); $('agqOpts').querySelectorAll('.opt')[QZ.agq.opts.indexOf(a0.o[a0.a])].click();
    ok('g12 agq correct', QZ.agq.score === 1 && QZ.agq.round.length === 10 && /答對/.test($('agqFb').textContent));
    QZ.agq.next(); var j1 = QZ.agq.round[1], d1 = _.AQ[j1]; $('agqOpts').querySelectorAll('.opt')[(QZ.agq.opts.indexOf(d1.o[d1.a]) + 1) % 4].click();
    ok('g12 agq wrong logged with cat', (wrongPool(chRecs('g12')).agree || []).some(function (d) { return d.i === j1; }) && chRecs('g12').some(function (r) { return r.items && r.items.some(function (it) { return it.cat === 'ag:' + d1.r; }); }));
    for (n = 2; n < 10; n++) { QZ.agq.next(); $('agqOpts').querySelectorAll('.opt')[0].click(); }
    QZ.agq.next(); ok('g12 agq over', QZ.agq.over && /完成/.test($('agqFb').textContent));
    ok('g12 ag table', $('agTable').querySelectorAll('.say').length >= 6, $('agTable').querySelectorAll('.say').length);
    goTab('subj');
    G12.fsPick(10);
    ok('g12 fs pick', _.fs.i === 10 && _.fs.step === 0 && /price of these shoes/.test($('fsNote').textContent), $('fsNote').textContent);
    G12.fsStep(); G12.fsStep(); G12.fsStep();
    ok('g12 fs steps cap', _.fs.step === 2 && !_.fs.auto && $('fsStepBtn').disabled);
    G12.fsReplay(); ok('g12 fs replay', _.fs.step === 0 && _.fs.auto);
    QZ.fsq.start();
    var s0 = QZ.fsq.cur(); $('fsqOpts').querySelectorAll('.opt')[QZ.fsq.opts.indexOf(s0.o[s0.a])].click();
    ok('g12 fsq correct', QZ.fsq.score === 1);
    QZ.fsq.next(); var m1 = QZ.fsq.round[1], g1 = _.SQ[m1]; $('fsqOpts').querySelectorAll('.opt')[(QZ.fsq.opts.indexOf(g1.o[g1.a]) + 1) % 4].click();
    ok('g12 fsq wrong logged', (wrongPool(chRecs('g12')).subj || []).some(function (d) { return d.i === m1; }));
    goTab('split');
    G12.lsPick(4);
    ok('g12 ls pick', _.ls.i === 4 && /Doraemon has hated mice/.test($('lsNote').textContent), $('lsNote').textContent);
    for (n = 0; n < 6; n++) G12.lsStep();
    ok('g12 ls steps cap', _.ls.step === 4 && $('lsStepBtn').disabled);
    QZ.lsq.start();
    var l0 = QZ.lsq.cur(); $('lsqOpts').querySelectorAll('.opt')[QZ.lsq.opts.indexOf(l0.o[l0.a])].click();
    ok('g12 lsq correct', QZ.lsq.score === 1);
    QZ.lsq.next(); var k1 = QZ.lsq.round[1], e1 = _.LQ[k1]; $('lsqOpts').querySelectorAll('.opt')[(QZ.lsq.opts.indexOf(e1.o[e1.a]) + 1) % 4].click();
    ok('g12 lsq wrong logged', (wrongPool(chRecs('g12')).split || []).some(function (d) { return d.i === k1; }));
    var lt = _.lsToks(_.LS[0], 4), lt1 = _.lsToks(_.LS[0], 0);
    ok('g12 lsToks', lt.length > 3 && lt1.length === lt.length);
    var cv = document.createElement('canvas'); cv.width = 900; cv.height = 620; var ctx = cv.getContext('2d'), de = [];
    [[900, 620], [360, 360], [330, 248]].forEach(function (sz) {
      _.AG.forEach(function (d, i) { [0, 400, 1200, 3000].forEach(function (dt) { try { _.drawAgree(ctx, sz[0], sz[1], { i: i }, 0, dt); } catch (e) { de.push('ag' + i + e.message); } }); });
      _.FS.forEach(function (d, i) { [0, 1, 2].forEach(function (st) { [0, 600, 2500].forEach(function (dt) { try { _.drawSubj(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('fs' + i + e.message); } }); }); });
      _.LS.forEach(function (d, i) { [0, 1, 2, 3, 4].forEach(function (st) { [0, 600, 2500].forEach(function (dt) { try { _.drawSplit(ctx, sz[0], sz[1], d, st, 0, dt); } catch (e) { de.push('ls' + i + e.message); } }); }); });
      Object.keys(_.PANELS).forEach(function (p) { try { drawPanel(ctx, sz[0], sz[1], _.PANELS[p], 0, 3000); } catch (e) { de.push('pn' + p + e.message); } });
    });
    ok('g12 all draws ok', !de.length, de.slice(0, 3).join(' | '));
  }
};
