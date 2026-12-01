/* 列出某章 ch.js 裡所有要朗讀的英文句子（CH.<id>.enList()），供 build.py 錄音 */
var fs = require('fs'), vm = require('vm'), path = require('path');
var file = process.argv[2];
var core = ['10-util.js', '45-quiz.js', '46-write.js', '47-exam.js'].map(function (f) { return fs.readFileSync(path.join(__dirname, '..', 'core', f), 'utf8'); }).join('\n');
var ctx = { window: {}, console: console, document: { getElementById: function () { return null; } }, getComputedStyle: function () { return { getPropertyValue: function () { return ''; } }; } };
vm.createContext(ctx);
vm.runInContext(core + '\n' + fs.readFileSync(file, 'utf8'), ctx);
var out = [];
vm.runInContext('Object.keys(CH)', ctx).forEach(function (id) {
  var ch = ctx.CH[id];
  if (ch.enList) out = out.concat(ch.enList());
  if (ch.mindmap) (function walk(n) { if (n.en) out.push(n.en); (n.kids || []).forEach(walk); })(ch.mindmap.root);
});
process.stdout.write(JSON.stringify(out));
