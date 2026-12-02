/*
 * 成績統計（純計算，不碰畫面也不碰資料庫）
 *
 * 一筆「作答紀錄 attempt」就是學生答一題的結果，長這樣：
 *   { id, key, subject, course, chapter, topic, type, ok, q, user, correct, tip, at, source }
 *   - key：題目本身的代碼（同一題重做 key 相同），用來判斷「這題後來有沒有答對」
 *   - topic：知識點代碼（例如 g06 的 perf＝現在完成式）
 *   - at：作答時間（毫秒時間戳）
 *
 * 這個檔案同時給瀏覽器（window.LPStats）和 Node 測試（require）使用。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LPStats = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var DAY = 86400000;

  // 把時間戳轉成當地日期字串 "2026-12-02"，用來按天分組
  function dayKey(ms) {
    var d = new Date(ms);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function startOfDay(ms) { var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function pct(a, b) { return b ? Math.round(a / b * 1000) / 10 : 0; }
  function byTime(list) { return list.slice().sort(function (a, b) { return a.at - b.at; }); }

  /* 每一題（key）的最新狀態：
   *   wrongEver：曾經答錯過
   *   lastOk：最近一次是否答對
   * 「已掌握」＝曾經錯過、最近一次答對；「未掌握」＝最近一次仍答錯。 */
  function itemStates(attempts) {
    var map = {};
    byTime(attempts).forEach(function (a) {
      var k = a.key || a.id, s = map[k];
      if (!s) s = map[k] = { key: k, wrongEver: false, lastOk: false, last: null, firstWrongAt: null, masteredAt: null };
      if (!a.ok) { s.wrongEver = true; if (s.firstWrongAt == null) s.firstWrongAt = a.at; s.masteredAt = null; }
      else if (s.wrongEver && !s.lastOk) s.masteredAt = a.at;
      s.lastOk = !!a.ok; s.last = a;
    });
    return map;
  }

  // 連續學習天數：從今天（或昨天，今天還沒寫也不算斷）往回數，每天至少答一題
  function streak(attempts, now) {
    var days = {};
    attempts.forEach(function (a) { days[dayKey(a.at)] = true; });
    var t = startOfDay(now), n = 0;
    if (!days[dayKey(t)]) t -= DAY;
    while (days[dayKey(t)]) { n++; t -= DAY; }
    return n;
  }

  // 首頁的統計卡片
  function summary(attempts, now) {
    now = now || Date.now();
    var states = itemStates(attempts), keys = Object.keys(states);
    var wrongEver = 0, mastered = 0, notMastered = 0;
    keys.forEach(function (k) {
      var s = states[k];
      if (!s.wrongEver) return;
      wrongEver++;
      if (s.lastOk) mastered++; else notMastered++;
    });
    var ok = attempts.filter(function (a) { return a.ok; }).length;
    var wk = now - 7 * DAY, pwk = now - 14 * DAY;
    var thisWeek = attempts.filter(function (a) { return a.at >= wk; });
    var lastWeek = attempts.filter(function (a) { return a.at >= pwk && a.at < wk; });
    var accW = pct(thisWeek.filter(function (a) { return a.ok; }).length, thisWeek.length);
    var accP = pct(lastWeek.filter(function (a) { return a.ok; }).length, lastWeek.length);
    return {
      total: attempts.length,
      correct: ok,
      accuracy: pct(ok, attempts.length),
      questions: keys.length,
      wrongEver: wrongEver,
      mastered: mastered,
      notMastered: notMastered,
      masteryRate: pct(mastered, wrongEver),
      streak: streak(attempts, now),
      weekTotal: thisWeek.length,
      weekAccuracy: accW,
      weekAccuracyDelta: lastWeek.length && thisWeek.length ? Math.round((accW - accP) * 10) / 10 : null,
      lastAt: attempts.length ? Math.max.apply(null, attempts.map(function (a) { return a.at; })) : null
    };
  }

  // 最近 N 天每天的作答數、答錯數、新掌握數、累計未掌握（給趨勢圖）
  function daily(attempts, days, now) {
    now = now || Date.now();
    var out = [], idx = {}, t0 = startOfDay(now) - (days - 1) * DAY;
    for (var i = 0; i < days; i++) {
      var k = dayKey(t0 + i * DAY + DAY / 2);
      idx[k] = out.length;
      out.push({ date: k, total: 0, wrong: 0, mastered: 0, open: 0 });
    }
    attempts.forEach(function (a) {
      var i = idx[dayKey(a.at)];
      if (i == null) return;
      out[i].total++; if (!a.ok) out[i].wrong++;
    });
    var states = itemStates(attempts);
    Object.keys(states).forEach(function (k) {
      var s = states[k];
      if (s.masteredAt != null && s.lastOk) { var i = idx[dayKey(s.masteredAt)]; if (i != null) out[i].mastered++; }
    });
    // 累計未掌握：逐日重算「到那天結束為止，最近一次仍答錯的題數」
    var sorted = byTime(attempts), p = 0, last = {}, open = 0;
    out.forEach(function (d, i) {
      var end = t0 + (i + 1) * DAY;
      while (p < sorted.length && sorted[p].at < end) {
        var a = sorted[p++], k = a.key || a.id, was = last[k];
        if (was === false) open--;
        if (!a.ok) open++;
        last[k] = !!a.ok;
      }
      d.open = open;
    });
    return out;
  }

  // 依知識點彙整：每個知識點答了幾題、錯幾題、錯誤率、最近答錯的題目
  // meta 是 english-topics.json 那種「章節 → 知識點名稱」對照表
  function byTopic(attempts, meta) {
    var map = {};
    byTime(attempts).forEach(function (a) {
      if (!a.topic) return;
      var id = a.chapter + ':' + a.topic, r = map[id];
      if (!r) {
        var ch = meta && meta.chapters && meta.chapters[a.chapter];
        r = map[id] = {
          id: id, subject: a.subject, chapter: a.chapter, topic: a.topic,
          label: (ch && ch.topics && ch.topics[a.topic]) || a.topic,
          chapterLabel: ch ? ch.no + ' ' + ch.title : a.chapter,
          area: ch ? ch.area : '其他',
          att: 0, wrong: 0, wrongs: []
        };
      }
      r.att++;
      if (!a.ok) { r.wrong++; r.wrongs.push(a); }
    });
    return Object.keys(map).map(function (k) {
      var r = map[k];
      r.errRate = pct(r.wrong, r.att);
      // 弱點分數：錯誤率加上「樣本少要打折」的平滑（只錯 1 題 1 錯不該排第一）
      r.score = (r.wrong + 1) / (r.att + 2);
      r.wrongs = r.wrongs.slice(-5).reverse();
      return r;
    }).sort(function (a, b) { return b.score - a.score || b.wrong - a.wrong; });
  }

  // 弱點清單：至少錯過 minWrong 題、依弱點分數排序，取前 n 個
  function weakTopics(attempts, meta, n, minWrong) {
    return byTopic(attempts, meta).filter(function (r) { return r.wrong >= (minWrong || 1); }).slice(0, n || 5);
  }

  // 依大分類（文法、會考題型、常考單字、寫作、聽力）的正確率（給雷達圖）
  function byArea(attempts, meta) {
    var map = {};
    attempts.forEach(function (a) {
      var ch = meta && meta.chapters && meta.chapters[a.chapter], area = ch ? ch.area : '其他';
      var r = map[area] = map[area] || { area: area, att: 0, ok: 0 };
      r.att++; if (a.ok) r.ok++;
    });
    return Object.keys(map).map(function (k) { var r = map[k]; r.accuracy = pct(r.ok, r.att); return r; });
  }

  // 練習類型的中文名稱：先找該章特有的類型，再找共用類型
  function typeLabel(a, meta) {
    var ch = meta && meta.chapters && meta.chapters[a.chapter], t = a.type || 'other';
    return (ch && ch.types && ch.types[t]) || (meta && meta.types && meta.types[t]) || t;
  }

  // 錯題依「練習類型」分布（會考選擇題、填空、聽力…；給錯因圓餅圖），名稱相同的合併
  function wrongByType(attempts, meta) {
    var map = {};
    attempts.forEach(function (a) { if (!a.ok) { var l = typeLabel(a, meta); map[l] = (map[l] || 0) + 1; } });
    return Object.keys(map).map(function (k) { return { label: k, n: map[k] }; })
      .sort(function (a, b) { return b.n - a.n; });
  }

  // 錯題本：最近一次仍答錯的題目，新的在前
  function wrongBook(attempts) {
    var states = itemStates(attempts);
    return Object.keys(states).map(function (k) { return states[k]; })
      .filter(function (s) { return s.wrongEver && !s.lastOk; })
      .map(function (s) { return s.last; })
      .sort(function (a, b) { return b.at - a.at; });
  }

  /* 間隔複習（spaced repetition）
   * 規則：一題答錯後進入複習排程。之後每「連續答對」一次就升一級，下一次複習間隔拉長；
   *       任何時候再答錯，就回到第 0 級（隔 1 天再複習）。連續答對 INTERVALS.length 次就「畢業」。
   *   第 0 級 → 1 天後複習，第 1 級 → 3 天，第 2 級 → 7 天，第 3 級 → 14 天，第 4 級 → 30 天
   * 類比：像 BGP 的 dampening 反過來用，表現越穩定，被「檢查」的間隔就越長。 */
  var INTERVALS = [1, 3, 7, 14, 30];

  function reviewQueue(attempts, now, intervals) {
    now = now || Date.now(); intervals = intervals || INTERVALS;
    var map = {};
    function dueOf(s) { return startOfDay(s.lastAt) + intervals[s.stage] * DAY; }
    byTime(attempts).forEach(function (a) {
      var k = a.key || a.id, s = map[k];
      if (!a.ok) {
        // 答錯：（重新）進入排程，從第 0 級開始；記下這次答錯的題目內容給複習卡片用
        s = map[k] = { key: k, stage: 0, wrongs: (s ? s.wrongs : 0) + 1, item: a, lastAt: a.at };
        return;
      }
      if (!s || s.stage >= intervals.length) return;   // 從沒錯過、或已畢業的題目不用管
      // 到期後答對才升級；還沒到期就答對（例如同一天在課件裡重做）不算，避免一天內連按幾次就畢業
      if (a.at >= dueOf(s)) { s.stage++; s.lastAt = a.at; }
    });
    return Object.keys(map).map(function (k) {
      var s = map[k];
      s.done = s.stage >= intervals.length;
      s.dueAt = s.done ? null : dueOf(s);
      s.due = !s.done && now >= s.dueAt;
      return s;
    }).filter(function (s) { return !s.done; })
      .sort(function (a, b) { return a.dueAt - b.dueAt; });
  }

  return {
    DAY: DAY, INTERVALS: INTERVALS, reviewQueue: reviewQueue, dayKey: dayKey, itemStates: itemStates, streak: streak, summary: summary, daily: daily,
    byTopic: byTopic, weakTopics: weakTopics, byArea: byArea, typeLabel: typeLabel, wrongByType: wrongByType, wrongBook: wrongBook
  };
});
