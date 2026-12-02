/*
 * 把英文課件存在瀏覽器裡的「學習紀錄」轉成平台的作答紀錄（attempt）。
 *
 * 課件的紀錄格式（見 English/build-國中英文文法/core/50-rec.js）：
 *   一次練習 = { id, ch: 'g06', type: 'mc', items: [ { key, t, q, user, correct, ok, tip, at }, ... ] }
 * 平台要的是「一題一筆」，所以把每次練習裡的每一題攤平成一筆 attempt。
 *
 * 類比：課件的紀錄像一份 show tech（一次練習一大包），
 * 這裡做的事像用 parser 把它拆成一行一筆的 syslog，方便後面統計。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LPConvert = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  // 課件的提示文字有些帶 HTML 標籤（<b>、<span>），存進資料庫前去掉
  function plain(s) {
    return String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ').trim().slice(0, 500);
  }

  // records：課件 localStorage 裡的陣列；course：'grammar' 或 'skills'
  function recordsToAttempts(records, subject, course) {
    var out = [];
    (records || []).forEach(function (r) {
      if (!r || !Array.isArray(r.items)) return;
      r.items.forEach(function (it, i) {
        if (!it || typeof it.ok !== 'boolean') return;
        out.push({
          id: subject + ':' + r.id + ':' + i,          // 全平台唯一：同一筆不會重複上傳
          key: it.key || (r.ch + ':' + r.type + ':' + i),
          subject: subject,
          course: course,
          chapter: r.ch,
          topic: it.t || null,
          type: r.type === 'mix' ? 'mc' : r.type,
          ok: it.ok,
          q: plain(it.q),
          user: plain(it.user),
          correct: plain(it.correct),
          tip: plain(it.tip),
          at: it.at || r.end || r.start || Date.now(),
          source: 'course'
        });
      });
    });
    return out;
  }

  return { plain: plain, recordsToAttempts: recordsToAttempts };
});
