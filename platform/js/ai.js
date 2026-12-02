/*
 * AI 弱點補強作業
 *
 * 第一版不直接呼叫 AI（純靜態網頁放 API key 會被任何人看到），流程是：
 *   1. buildPrompt()：把學生的弱點整理成一段「出題指令」→ 複製貼到 Claude
 *   2. Claude 回傳 JSON 格式的作業題 → 貼回平台
 *   3. parseHomework()：檢查格式、轉成平台能出題的資料；學生作答後照樣記進成績統計
 * 這樣「錯題 → 弱點 → 新作業 → 再統計」就形成循環。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LPAI = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  var TYPE_LABEL = { mc: '選擇題', fill: '填空題' };

  // weak：stats.weakTopics() 的結果；opts：{ studentName, grade, subjectName, count }
  function buildPrompt(weak, opts) {
    opts = opts || {};
    var n = opts.count || 10;
    var lines = [];
    lines.push('你是台灣國中' + (opts.subjectName || '英文') + '老師，請針對下面這位學生的弱點，出一份補強作業。');
    lines.push('');
    lines.push('## 學生資料');
    lines.push('- 年級：' + (opts.grade || '國中') + '（準備國中教育會考）');
    lines.push('- 以下是他最常錯的知識點（依弱點程度排序），以及最近答錯的題目：');
    lines.push('');
    weak.forEach(function (w, i) {
      lines.push((i + 1) + '. 【' + w.chapterLabel + '】' + w.label + '：作答 ' + w.att + ' 題、錯 ' + w.wrong + ' 題（錯誤率 ' + w.errRate + '%）');
      lines.push('   知識點代碼：' + w.chapter + ':' + w.topic);
      w.wrongs.slice(0, 3).forEach(function (a) {
        lines.push('   - 題目：' + a.q);
        lines.push('     學生答：' + (a.user || '（空白）') + '／正解：' + a.correct);
      });
    });
    lines.push('');
    lines.push('## 出題要求');
    lines.push('- 共 ' + n + ' 題，依弱點程度分配題數，最弱的知識點出最多題。');
    lines.push('- 難度貼近會考；情境用台灣國中生的日常生活。');
    lines.push('- 題型以四選一選擇題（mc）為主，可加少量填空題（fill，答案只有一個字或片語）。');
    lines.push('- 不要直接重複上面答錯的原題，要換句子、換情境，考同一個觀念。');
    lines.push('- 每題附繁體中文解析（why），說明判斷線索，用國中生聽得懂的話。');
    lines.push('');
    lines.push('## 輸出格式');
    lines.push('只輸出一個 JSON（不要其他文字），格式如下：');
    lines.push('```json');
    lines.push('{');
    lines.push('  "title": "作業名稱",');
    lines.push('  "items": [');
    lines.push('    { "type": "mc", "topic": "g06:perf", "q": "題目（空格用 ___）", "options": ["A", "B", "C", "D"], "answer": 1, "why": "解析" },');
    lines.push('    { "type": "fill", "topic": "g02:plural", "q": "題目", "answer": "正解", "accept": ["其他可接受答案"], "why": "解析" }');
    lines.push('  ]');
    lines.push('}');
    lines.push('```');
    lines.push('- mc 的 answer 是正確選項的索引（從 0 開始）。');
    lines.push('- topic 一定要用上面列出的「知識點代碼」。');
    return lines.join('\n');
  }

  // 從 AI 回覆中取出 JSON（AI 常常會包在 ```json ... ``` 裡，或前後多講幾句話）
  function extractJson(text) {
    var s = String(text || '').trim();
    var fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fence) s = fence[1].trim();
    var a = s.indexOf('{'), b = s.lastIndexOf('}');
    if (a < 0 || b < a) throw new Error('找不到 JSON：請把 AI 回覆的整段 JSON 貼上來。');
    return JSON.parse(s.slice(a, b + 1));
  }

  // 檢查每一題的格式，回傳 { title, items, skipped }；有問題的題目略過並說明原因
  function parseHomework(text) {
    var data;
    try { data = extractJson(text); }
    catch (e) { throw new Error(e instanceof SyntaxError ? 'JSON 格式有誤：' + e.message : e.message); }
    var items = [], skipped = [];
    (Array.isArray(data.items) ? data.items : []).forEach(function (it, i) {
      var why = function (m) { skipped.push('第 ' + (i + 1) + ' 題：' + m); };
      if (!it || typeof it.q !== 'string' || !it.q.trim()) return why('沒有題目');
      var tp = String(it.topic || '').split(':');
      var base = { n: items.length, q: it.q.trim(), why: String(it.why || ''), chapter: tp[0] || null, topic: tp[1] || null };
      if (it.type === 'mc') {
        if (!Array.isArray(it.options) || it.options.length < 2) return why('選項不足');
        var ans = Number(it.answer);
        if (!(ans >= 0 && ans < it.options.length)) return why('answer 不是有效的選項索引');
        base.type = 'mc'; base.options = it.options.map(String); base.answer = ans;
      } else if (it.type === 'fill') {
        if (it.answer == null || String(it.answer).trim() === '') return why('沒有答案');
        base.type = 'fill'; base.answer = String(it.answer).trim();
        base.accept = [base.answer].concat(Array.isArray(it.accept) ? it.accept.map(String) : []);
      } else return why('不支援的題型 ' + it.type);
      items.push(base);
    });
    if (!items.length) throw new Error('沒有可用的題目。' + (skipped.length ? skipped.join('；') : ''));
    return { title: String(data.title || 'AI 補強作業'), items: items, skipped: skipped };
  }

  // 填空題對答案：忽略大小寫、前後空白、句尾標點、多個空白
  function normalize(s) { return String(s || '').trim().toLowerCase().replace(/[’']/g, "'").replace(/[.!?。！？]+$/, '').replace(/\s+/g, ' ').trim(); }
  function checkFill(item, input) {
    var v = normalize(input);
    return item.accept.some(function (a) { return normalize(a) === v; });
  }

  return { TYPE_LABEL: TYPE_LABEL, buildPrompt: buildPrompt, extractJson: extractJson, parseHomework: parseHomework, checkFill: checkFill, normalize: normalize };
});
