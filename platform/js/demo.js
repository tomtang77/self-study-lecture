/*
 * 示範資料產生器：在「本機示範模式」下，讓管理者一鍵產生假的作答紀錄，
 * 先看看儀表板、弱點分析長什麼樣子。不會碰到真正的課件紀錄。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LPDemo = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // 固定種子的亂數：同樣的種子每次產生一樣的資料，方便測試
  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  }

  // meta：english-topics.json；opts：{ seed, days, now, weak: 0~1 這位學生的整體弱度 }
  function generate(meta, opts) {
    opts = opts || {};
    var R = rng(opts.seed || 7), now = opts.now || Date.now(), days = opts.days || 45, out = [];
    var topics = [];
    Object.keys(meta.chapters).forEach(function (cid) {
      var ch = meta.chapters[cid];
      Object.keys(ch.topics).forEach(function (t) { topics.push({ ch: cid, t: t, course: ch.course, label: ch.topics[t], diff: R() }); });
    });
    // 每位學生挑一部分知識點練習，其中幾個特別弱
    var picked = topics.filter(function () { return R() < 0.35; });
    var base = opts.weak == null ? 0.3 : opts.weak;
    for (var d = days - 1; d >= 0; d--) {
      if (R() < 0.18) continue;                      // 有些天沒讀書
      var n = 3 + Math.floor(R() * 9);
      for (var i = 0; i < n; i++) {
        var tp = picked[Math.floor(R() * picked.length)], qi = Math.floor(R() * 6);
        var progress = (days - d) / days;           // 越後面越進步
        var pWrong = Math.max(0.03, base * (0.4 + tp.diff * 1.4) * (1.1 - progress * 0.6));
        var ok = R() > pWrong;
        var at = now - d * 86400000 - Math.floor(R() * 8 * 3600000);
        out.push({
          id: 'demo:' + (opts.seed || 7) + ':' + d + ':' + i, key: tp.ch + ':demo:' + tp.t + ':' + qi,
          subject: meta.subject, course: tp.course, chapter: tp.ch, topic: tp.t, type: R() < 0.7 ? 'mc' : 'fill',
          ok: ok, q: '（示範題）' + tp.label + ' 第 ' + (qi + 1) + ' 題', user: ok ? '正確答案' : '錯誤答案', correct: '正確答案',
          tip: '這是示範資料，用來預覽儀表板。', at: at, source: 'demo'
        });
      }
    }
    return out.sort(function (a, b) { return a.at - b.at; });
  }
  return { generate: generate };
});
