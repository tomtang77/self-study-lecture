#!/usr/bin/env node
/*
 * 從英文課件的原始碼抽出「章節 → 知識點」對照表，存成 platform/data/english-topics.json。
 *
 * 為什麼需要它：課件記錄每一題時只存知識點代碼（例如 g06 的 "perf"），
 * 平台要把代碼翻成人看得懂的名稱（「現在完成式」），才能做弱點統計與 AI 出題。
 *
 * 用法（在 repo 根目錄執行）：
 *   node platform/tools/extract-topics.js
 * 課件新增章節或知識點後，重跑一次即可。
 */
const vm = require('vm');
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '../../English/build-國中英文文法');
const OUT = path.join(__dirname, '../data/english-topics.json');
const books = JSON.parse(fs.readFileSync(path.join(SRC, 'core/books.json'), 'utf8'));

// 一個「什麼都接受」的假物件：章節程式載入時會碰到畫面相關的東西（canvas、DOM），
// 我們只要它定義出來的資料，所以用這個假物件讓它不會出錯。
const stub = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => '' : stub),
  apply: () => stub,
  construct: () => stub,
});
const fakeDocument = {
  getElementById: () => null, createElement: () => stub, querySelector: () => null,
  querySelectorAll: () => [], addEventListener: () => 0, documentElement: stub,
};
const util = fs.readFileSync(path.join(SRC, 'core/10-util.js'), 'utf8');

function loadChapter(id) {
  const base = { CH: {}, document: fakeDocument, console, setTimeout: () => 0 };
  const ctx = vm.createContext(new Proxy(base, {
    has: () => true,
    get: (t, k) => (k in t ? t[k] : k in globalThis ? globalThis[k] : stub),
  }));
  vm.runInContext(util + '\n' + fs.readFileSync(path.join(SRC, 'chapters', id, 'ch.js'), 'utf8'), ctx);
  return ctx.CH[id];
}

// 「📘 文法（G1～G12）」→「文法」
const areaOf = (h) => h.replace(/^[^一-鿿]+/, '').replace(/[（(].*$/, '').trim();

// 各章共用的練習類型名稱（core/50-rec.js 的 REC_TYPES）
const out = {
  subject: 'english', courses: {}, chapters: {},
  types: { tutor: '講師小問題', mc: '會考選擇題', fill: '填空', cloze: '短文填空', set: '題組', ai: '補強作業', review: '間隔複習' },
};
for (const [courseId, book] of Object.entries(books)) {
  out.courses[courseId] = { title: book.title, recKey: book.keys.rec, file: 'English/' + book.out };
  for (const g of book.groups) {
    for (const c of g.chapters) {
      const ch = loadChapter(c.id);
      const topics = {};
      for (const [k, v] of Object.entries((ch && ch.topics) || {})) topics[k] = v.name || v.label || k;
      // 這一章特有的練習類型名稱（例如 g02 的 pl＝複數與序數自測），去掉開頭的 emoji
      const types = {};
      for (const [k, v] of Object.entries((ch && ch.recTypes) || {})) types[k] = String(v.label).replace(/^[^\u4e00-\u9fffA-Za-z]+/, '');
      out.chapters[c.id] = { no: c.no, title: c.title, course: courseId, area: c.id === 't06' ? '聽力' : areaOf(g.h), topics, types };
    }
  }
}
fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
const n = Object.values(out.chapters).reduce((s, c) => s + Object.keys(c.topics).length, 0);
console.log(`寫入 ${OUT}：${Object.keys(out.chapters).length} 章、${n} 個知識點`);
