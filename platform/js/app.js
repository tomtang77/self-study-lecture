/*
 * 個人學習平台：畫面與流程
 *
 * 結構（由上而下）：
 *   1. 共用小工具與狀態
 *   2. 啟動、登入、登出
 *   3. 同步課件紀錄
 *   4. 外框（側邊選單、上方列）與路由（網址 # 後面決定顯示哪一頁）
 *   5. 各頁面：學習概覽、弱點分析、錯題本、AI 補強作業、課程、學生管理
 */
(function () {
  'use strict';
  var CFG = window.LP_CONFIG, ST = window.LPStats, AI = window.LPAI;
  var CLAIM_KEY = 'lp-claimed-v1';   // 這台裝置上，哪些課件紀錄已經歸到哪位學生

  /* ================= 1. 共用小工具與狀態 ================= */
  var S = {
    store: null,
    me: null,            // 登入的人 { id, name, role }
    students: [],        // 管理者才有（含測試帳號）
    showTest: false,     // 管理者是否顯示測試帳號（學生管理頁底部的開關）
    view: null,          // 目前檢視的學生 { id, name }
    subject: 'all',      // 'all'＝全部科目，或某一科的 id（記住上次的選擇，見 boot）
    meta: {},            // 各科目的章節／知識點對照表
    attempts: [],        // 目前檢視學生、目前科目的作答紀錄
    allAttempts: [],
    homework: [],
    settings: {},        // 平台設定（下次段考名稱與日期）
    range: 30,
    charts: []
  };

  function $(id) { return document.getElementById(id); }
  // 畫面上要列出的學生：測試帳號（profiles.is_test）預設藏起來
  function shownStudents() { return S.students.filter(function (st) { return S.showTest || !st.isTest; }); }
  // 目前檢視的學生被藏起來時，改看第一位顯示中的學生
  function pickView(preferId) {
    var list = shownStudents();
    S.view = list.filter(function (s) { return preferId && s.id === preferId; })[0] || list[0] || null;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function readJSON(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var ALL = { id: 'all', name: '全部科目', icon: '📚' };
  function subj() { return CFG.subjects.filter(function (s) { return s.id === S.subject; })[0] || ALL; }
  // 「全部科目」時，把各科的章節、教材、練習類型對照表合併成一份
  function meta() {
    if (S.subject !== 'all') return S.meta[S.subject];
    if (!S.meta.all) {
      var m = { subject: 'all', courses: {}, chapters: {}, types: {} };
      CFG.subjects.forEach(function (x) { var y = S.meta[x.id]; if (!y) return; ['courses', 'chapters', 'types'].forEach(function (k) { Object.assign(m[k], y[k] || {}); }); });
      S.meta.all = m;
    }
    return S.meta.all;
  }
  // 這一科有沒有作答紀錄可以統計（物理目前只有教材）
  function tracked(id) { var m = S.meta[id]; return !!(m && Object.keys(m.chapters || {}).length); }
  // 依章節代碼找出它屬於哪一科（AI 作業的題目會帶章節代碼）
  function subjectOfChapter(ch) { var hit = CFG.subjects.filter(function (x) { return S.meta[x.id] && S.meta[x.id].chapters[ch]; })[0]; return hit ? hit.id : null; }
  function subjName() { return S.subject === 'all' ? null : subj().name; }
  function fmtDate(ms) { var d = new Date(ms); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function isAdmin() { return S.me && S.me.role === 'admin'; }
  function viewingSelf() { return S.view && S.me && S.view.id === S.me.id; }

  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.add('hidden'); }, 3200);
  }
  function loadScript(src) {
    return new Promise(function (ok, fail) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = fail; document.head.appendChild(s); });
  }
  async function loadMeta(s) {
    if (S.meta[s.id]) return S.meta[s.id];
    var r = await fetch(s.meta);
    if (!r.ok) throw new Error('讀不到 ' + s.meta);
    return (S.meta[s.id] = await r.json());
  }

  /* ================= 2. 啟動、登入、登出 ================= */
  async function boot() {
    document.title = CFG.appName;
    // 有設定 Supabase 才去載入它的程式庫（沒設定就不用連外）
    if (CFG.supabase && CFG.supabase.url && CFG.supabase.anonKey) {
      try { await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js'); }
      catch (e) { toast('無法載入雲端模組，改用本機模式'); }
    }
    S.store = LPStore.create(CFG);
    await S.store.init();
    await Promise.all(CFG.subjects.map(loadMeta));
    var sv = readJSON('lp-subject', 'all');
    S.subject = sv === 'all' || CFG.subjects.some(function (x) { return x.id === sv; }) ? sv : 'all';
    try { S.me = await S.store.session(); } catch (e) { S.me = null; }
    if (S.me) await enter(); else showLogin();
  }

  async function showLogin() {
    $('app').classList.add('hidden'); $('login').classList.remove('hidden');
    var choices = await S.store.loginChoices(), picked = null;
    var box = $('loginBox');
    if (choices) {
      // 本機模式：點選身分 + PIN 碼
      box.innerHTML =
        '<div class="who">' + choices.map(function (u) {
          return '<button type="button" data-id="' + esc(u.id) + '"><span class="avatar">' + esc(u.name.slice(-1)) + '</span>' + esc(u.name) +
            '<span class="small muted">' + (u.role === 'admin' ? '管理者' : '學生') + '</span></button>';
        }).join('') + '</div>' +
        '<input class="input" id="pin" type="password" inputmode="numeric" placeholder="PIN 碼" autocomplete="off">' +
        '<button class="btn" id="loginBtn" disabled>登入</button>' +
        '<div class="note warn">目前是「本機示範模式」：資料只存在這台裝置的瀏覽器裡，PIN 碼只能防君子。接上 Supabase 後才有真正的帳號與隱私保護。預設 PIN：管理者 0000、學生 A 1111、學生 B 2222。</div>';
      box.querySelectorAll('.who button').forEach(function (b) {
        b.onclick = function () {
          picked = b.dataset.id;
          box.querySelectorAll('.who button').forEach(function (x) { x.classList.toggle('on', x === b); });
          $('loginBtn').disabled = false; $('pin').focus();
        };
      });
    } else {
      box.innerHTML =
        '<input class="input" id="email" type="text" placeholder="帳號（例如 wilson）" autocomplete="username" autocapitalize="off" spellcheck="false">' +
        '<input class="input" id="pin" type="password" placeholder="密碼" autocomplete="current-password">' +
        '<button class="btn" id="loginBtn">登入</button>';
    }
    var go = async function () {
      $('loginErr').classList.add('hidden');
      try {
        S.me = await S.store.signIn(choices ? picked : toEmail($('email').value), $('pin').value);
        await enter();
      } catch (e) { $('loginErr').textContent = e.message; $('loginErr').classList.remove('hidden'); }
    };
    $('loginBtn').onclick = go;
    $('pin').onkeydown = function (e) { if (e.key === 'Enter') go(); };
  }

  // 只輸入帳號（例如 wilson）時，自動補上 @learn.local；輸入完整 email 也可以
  function toEmail(v) {
    v = String(v || '').trim().toLowerCase();
    return !v || v.indexOf('@') >= 0 ? v : v + '@' + (CFG.loginDomain || 'learn.local');
  }

  async function enter() {
    $('login').classList.add('hidden'); $('app').classList.remove('hidden');
    try { S.settings = await S.store.getSettings(); } catch (e) { S.settings = {}; }
    if (isAdmin()) {
      S.students = await S.store.listStudents();
      S.showTest = !!readJSON('lp-show-test', false);
      pickView(readJSON('lp-admin-view', null));
    } else {
      S.view = { id: S.me.id, name: S.me.name };
      await syncCourses(true);
    }
    await reload();
    shell();
    route();
  }

  async function logout() {
    await S.store.signOut();
    S.me = null; S.view = null; S.allAttempts = []; S.attempts = [];
    location.hash = '';
    showLogin();
  }

  // 重新讀取目前檢視學生的資料
  async function reload() {
    if (!S.view) { S.allAttempts = []; S.attempts = []; S.homework = []; return; }
    S.allAttempts = await S.store.getAttempts(S.view.id);
    S.attempts = S.subject === 'all' ? S.allAttempts.slice() : S.allAttempts.filter(function (a) { return a.subject === S.subject; });
    S.homework = await S.store.getHomework(S.view.id);
  }

  /* ================= 3. 同步課件紀錄 =================
   * 課件（English/*.html）把作答紀錄存在瀏覽器的 localStorage。
   * 平台和課件放在同一個網站（GitHub Pages 同一個網域），所以讀得到。
   * 同一台裝置若有兩位學生輪流用，先登入同步的人會「認領」那些紀錄，另一位不會重複拿到。 */
  async function syncCourses(silent) {
    if (!S.me || isAdmin()) return 0;
    var claimed = readJSON(CLAIM_KEY, {}), mine = [];
    CFG.subjects.forEach(function (s) {
      var m = S.meta[s.id];
      if (!m) return;
      Object.keys(m.courses).forEach(function (cid) {
        if (!m.courses[cid].recKey) return;   // 這份教材還沒有作答紀錄可同步（例如物理）
        var recs = readJSON(m.courses[cid].recKey, []);
        LPConvert.recordsToAttempts(recs, s.id, cid).forEach(function (a) {
          if (!claimed[a.id] || claimed[a.id] === S.me.id) mine.push(a);
        });
      });
    });
    var added = 0;
    try { added = await S.store.addAttempts(S.me.id, mine); }
    catch (e) { if (!silent) toast('同步失敗：' + e.message); return 0; }
    mine.forEach(function (a) { claimed[a.id] = S.me.id; });
    writeJSON(CLAIM_KEY, claimed);
    if (added && silent) toast('已同步 ' + added + ' 筆新的課件作答紀錄');
    if (!silent) toast(added ? '已同步 ' + added + ' 筆新的作答紀錄' : '沒有新的紀錄');
    return added;
  }

  /* ================= 4. 外框與路由 ================= */
  var NAV = [
    { h: '學習' },
    { id: 'courses', ic: '📚', label: '課程' },
    { id: 'overview', ic: '📊', label: '學習概覽' },
    { id: 'review', ic: '🔁', label: '今日複習', badge: function () { return ST.reviewQueue(S.attempts).filter(function (r) { return r.due; }).length; } },
    { id: 'wrong', ic: '📕', label: '錯題本', badge: function () { return ST.summary(S.attempts).notMastered; } },
    { h: '提升' },
    { id: 'weak', ic: '🎯', label: '弱點分析' },
    { id: 'homework', ic: '📝', label: '我的作業', student: true, badge: function () { return S.homework.filter(function (h) { return !h.doneAt; }).length; } },
    { h: '管理', admin: true },
    { id: 'report', ic: '📋', label: '成績報表', admin: true },
    { id: 'ai', ic: '🤖', label: 'AI 補強作業', admin: true, badge: function () { return S.homework.filter(function (h) { return !h.doneAt; }).length; } },
    { id: 'admin', ic: '👥', label: '學生管理', admin: true }
  ];

  function shell() {
    var s = subj();
    $('navBox').innerHTML = NAV.filter(function (n) { return n.admin ? isAdmin() : n.student ? !isAdmin() : true; }).map(function (n) {
      if (n.h) return '<div class="nav-h">' + n.h + '</div>';
      var b = n.badge ? n.badge() : 0;
      return '<a href="#/' + n.id + '" data-nav="' + n.id + '"><span>' + n.ic + '</span>' + n.label + (b ? '<span class="badge">' + b + '</span>' : '') + '</a>';
    }).join('');
    // 上方列：科目切換、（管理者）學生切換、使用者
    // 科目頁籤：全部／英文／物理…，切換後目前這一頁立刻只顯示該科
    $('subjectSeg').innerHTML = [ALL].concat(CFG.subjects).map(function (x) {
      return '<button data-sub="' + x.id + '" class="' + (x.id === S.subject ? 'on' : '') + '">' + x.icon + ' ' + esc(x.id === 'all' ? '全部' : x.name) + '</button>';
    }).join('');
    $('subjectSeg').querySelectorAll('button').forEach(function (b) {
      b.onclick = async function () { S.subject = b.dataset.sub; writeJSON('lp-subject', S.subject); await reload(); shell(); route(); };
    });
    $('studentSeg').classList.toggle('hidden', !isAdmin() || !shownStudents().length);
    $('studentSeg').innerHTML = shownStudents().map(function (st) {
      return '<button data-sid="' + esc(st.id) + '" class="' + (S.view && S.view.id === st.id ? 'on' : '') + (st.isTest ? ' test' : '') + '"' + (st.isTest ? ' title="測試帳號"' : '') + '>' + esc(st.name) + '</button>';
    }).join('');
    $('studentSeg').querySelectorAll('button').forEach(function (b) {
      b.onclick = async function () {
        S.view = S.students.filter(function (x) { return x.id === b.dataset.sid; })[0];
        writeJSON('lp-admin-view', S.view.id);
        await reload(); shell(); route();
      };
    });
    $('userName').textContent = S.me.name + (isAdmin() && S.me.name.indexOf('管理') < 0 ? '（管理者）' : '');
    $('userAvatar').textContent = S.me.name.slice(-1);
    $('modeTag').textContent = S.store.mode === 'supabase' ? '雲端' : '本機示範';
    $('modeTag').classList.toggle('cloud', S.store.mode === 'supabase');
    $('syncBtn').classList.toggle('hidden', isAdmin());
    // 側邊欄底部：今天日期、會考倒數
    var now = new Date(), exam = new Date(CFG.examDate + 'T00:00:00');
    $('todayBox').innerHTML = '<div class="k">今天</div><div class="v" style="font-size:20px">' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日</div><div class="k">星期' + '日一二三四五六'[now.getDay()] + '</div>';
    var left = Math.ceil((exam - now) / 86400000);
    // 段考倒數（管理者在「學生管理」設定）＋會考倒數
    var ne = S.view && S.settings['nextExam:' + S.view.id], box = '';
    if (ne && ne.date) {
      var dl = Math.ceil((new Date(ne.date + 'T00:00:00') - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
      if (dl >= 0) box += '<div class="k">距離' + esc(ne.name || '段考') + '</div><div class="v" style="color:var(--orange)">' + (dl === 0 ? '今天' : dl) + '</div><div class="k">' + (dl === 0 ? '加油！' : '天（' + ne.date.slice(5).replace('-', '/') + '）') + '</div>';
    }
    if (left >= 0) box += (box ? '<div style="height:10px"></div>' : '') + '<div class="k">距離會考還有</div><div class="v">' + left + '</div><div class="k">天</div>';
    $('examBox').innerHTML = box;
    $('examBox').classList.toggle('hidden', !box);
  }

  var PAGES = {};
  function route() {
    S.charts.forEach(function (c) { c.destroy(); }); S.charts = [];
    var h = (location.hash || '#/overview').slice(2).split('/'), id = h[0] || 'overview';
    // 管理者專用頁面：學生直接輸入網址也進不去（資料本身另有資料庫權限保護）
    if (!PAGES[id] || (PAGES[id].admin && !isAdmin())) id = 'overview';
    document.querySelectorAll('[data-nav]').forEach(function (a) { a.classList.toggle('on', a.dataset.nav === id || (id === 'hw' && a.dataset.nav === (isAdmin() ? 'ai' : 'homework'))); });
    $('side').classList.remove('open');
    var p = PAGES[id];
    $('crumb').textContent = '首頁 › ' + (p.group || '學習') + ' › ' + p.title;
    $('pageTitle').textContent = p.title;
    var hr = new Date().getHours();
    $('greet').innerHTML = '<b>' + (hr < 11 ? '早安' : hr < 18 ? '午安' : '晚上好') + '，' + esc(S.me.name) + '</b><br>' +
      (isAdmin() && S.view ? '正在查看 ' + esc(S.view.name) + ' 的資料' : '每天進步一點點');
    var c = $('content');
    if (!S.view && id !== 'admin') { c.innerHTML = '<div class="card empty">還沒有學生帳號。' + (isAdmin() ? '請到「學生管理」新增。' : '') + '</div>'; return; }
    c.innerHTML = '';
    p.render(c, h.slice(1));
    window.scrollTo(0, 0);
  }

  /* ---------- 圖表共用設定 ---------- */
  function chart(canvas, cfg) {
    if (typeof Chart === 'undefined') { canvas.outerHTML = '<div class="empty small">圖表元件載入失敗（需要網路）</div>'; return; }
    Chart.defaults.color = css('--muted');
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    Chart.defaults.borderColor = css('--line');
    var c = new Chart(canvas, cfg); S.charts.push(c); return c;
  }
  function spark(canvas, data, color) {
    chart(canvas, {
      type: 'line',
      data: { labels: data.map(function (_, i) { return i; }), datasets: [{ data: data, borderColor: color, backgroundColor: color + '22', fill: true, tension: .4, pointRadius: 0, borderWidth: 2 }] },
      options: { responsive: false, animation: false, plugins: { legend: { display: false }, tooltip: { enabled: false } }, scales: { x: { display: false }, y: { display: false } } }
    });
  }
  var PALETTE = ['#5b6ef5', '#22b07d', '#f29a2e', '#e5484d', '#8b5cf6', '#14a3b8', '#d9468f', '#8a9a2b'];

  /* ================= 5. 各頁面 ================= */

  // ---------- 學習概覽 ----------
  PAGES.overview = {
    title: '學習概覽',
    render: function (c) {
      if (S.subject !== 'all' && !tracked(S.subject)) {
        c.innerHTML = '<div class="card empty">' + subj().icon + ' ' + esc(subj().name) + '目前只有教材，還沒有作答紀錄與統計。<div class="row" style="justify-content:center;margin-top:12px"><a class="btn" href="#/courses">去看' + esc(subj().name) + '教材</a></div></div>';
        return;
      }
      var A = S.attempts, sm = ST.summary(A), d30 = ST.daily(A, 14), today = ST.daily(A, 1)[0];
      var todo = ST.reviewQueue(A).filter(function (r) { return r.due; }).length;
      c.innerHTML =
        '<div class="banner"><div><div class="big">今日待複習 ' + todo + ' 題 · 今天已作答 ' + today.total + ' 題</div>' +
          '<div class="bar"><i style="width:' + Math.min(100, today.total / 20 * 100) + '%"></i></div><div class="small" style="opacity:.85;margin-top:6px">每日目標 20 題</div></div>' +
          '<div class="streak"><div class="small">連續學習</div><div class="n">' + sm.streak + ' 天 🔥</div></div>' +
          '<a class="btn white" href="#/review">▶ 開始複習</a></div>' +
        (S.subject === 'all' ? subjectCards() : '') +
        '<div class="kpis">' +
          kpi('c-blue', '📝', '作答總數', sm.total, '題', '本週 +' + sm.weekTotal, 'k1') +
          kpi('c-green', '✅', '已掌握錯題', sm.mastered, '題', '錯過後又答對', 'k2') +
          kpi('c-orange', '⏳', '錯題總數', sm.wrongEver, '題', '曾經答錯的題目', 'k3') +
          kpi('c-red', '❌', '未掌握', sm.notMastered, '題', '最近一次仍答錯', 'k4') +
          kpi('c-green', '％', '正確率', sm.accuracy, '%', sm.weekAccuracyDelta == null ? '本週 ' + sm.weekAccuracy + '%' : (sm.weekAccuracyDelta >= 0 ? '<span class="up">↑' : '<span class="down">↓') + Math.abs(sm.weekAccuracyDelta) + '%</span> 與上週比', 'k5') +
          kpi('c-purple', '🎯', '錯題掌握率', sm.masteryRate, '%', '已掌握 ÷ 錯題總數', 'k6') +
          kpi('c-teal', '📅', '本週作答', sm.weekTotal, '題', '本週正確率 ' + sm.weekAccuracy + '%', 'k7') +
          kpi('c-orange', '🔥', '連續學習', sm.streak, '天', sm.lastAt ? '最近 ' + fmtDate(sm.lastAt) : '還沒有紀錄', 'k8') +
        '</div>' +
        (A.length ? '' : '<div class="note">' + (isAdmin() ? '這位學生還沒有作答紀錄。' + (S.store.mode === 'local' ? '可以到「學生管理」載入示範資料先預覽。' : '') : '還沒有作答紀錄。到「課程」開始練習，回來平台就會自動同步。') + '</div>') +
        (S.subject === 'all' ? '<div class="note">知識點弱點、能力雷達等分析請點上面的科目卡片查看（不同科目混在一起比較沒有意義）。</div>' : '<div class="grid-2">' +
          '<div class="card"><h2>📈 錯題新增 vs 掌握趨勢<span class="seg" id="rangeSeg">' + [7, 30, 90].map(function (n) { return '<button data-n="' + n + '" class="' + (S.range === n ? 'on' : '') + '">近 ' + n + ' 天</button>'; }).join('') + '</span></h2><div class="chart-box"><canvas id="trend"></canvas></div></div>' +
          '<div class="card"><h2>🍩 答錯分布（依類別）</h2><div class="chart-box"><canvas id="areaDonut"></canvas></div></div>' +
        '</div>' +
        '<div class="grid-3">' +
          '<div class="card"><h2>🧩 錯因分析（依練習類型）</h2><div class="chart-box sm"><canvas id="typePie"></canvas></div></div>' +
          '<div class="card"><h2>📊 知識點掌握度（最弱 8 項）</h2><div class="chart-box sm"><canvas id="topicBar"></canvas></div></div>' +
          '<div class="card"><h2>🕸️ 能力雷達（各類別正確率）</h2><div class="chart-box sm"><canvas id="radar"></canvas></div></div>' +
        '</div>');

      // 卡片右下角的小折線：最近 14 天
      var cum = 0;
      spark($('k1'), d30.map(function (d) { return (cum += d.total); }), '#5b6ef5');
      cum = 0; spark($('k2'), d30.map(function (d) { return (cum += d.mastered); }), '#22b07d');
      spark($('k3'), d30.map(function (d) { return d.wrong; }), '#f29a2e');
      spark($('k4'), d30.map(function (d) { return d.open; }), '#e5484d');
      spark($('k5'), d30.map(function (d) { return d.total ? (d.total - d.wrong) / d.total : null; }), '#22b07d');
      spark($('k6'), d30.map(function (d) { return d.mastered; }), '#8b5cf6');
      spark($('k7'), d30.map(function (d) { return d.total; }), '#14a3b8');
      spark($('k8'), d30.map(function (d) { return d.total ? 1 : 0; }), '#f29a2e');

      if (S.subject === 'all') return;   // 全部科目只顯示跨科摘要，不畫分析圖
      $('rangeSeg').querySelectorAll('button').forEach(function (b) { b.onclick = function () { S.range = +b.dataset.n; route(); }; });

      var days = ST.daily(A, S.range);
      chart($('trend'), {
        data: {
          labels: days.map(function (d) { return d.date.slice(5).replace('-', '/'); }),
          datasets: [
            { type: 'bar', label: '答錯', data: days.map(function (d) { return d.wrong; }), backgroundColor: '#5b6ef5', borderRadius: 4, yAxisID: 'y' },
            { type: 'line', label: '新掌握', data: days.map(function (d) { return d.mastered; }), borderColor: '#22b07d', backgroundColor: '#22b07d', tension: .3, yAxisID: 'y' },
            { type: 'line', label: '累計未掌握', data: days.map(function (d) { return d.open; }), borderColor: '#f29a2e', borderDash: [6, 4], pointRadius: 0, tension: .3, yAxisID: 'y2' }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
          plugins: { legend: { position: 'top' } },
          scales: { y: { beginAtZero: true, title: { display: true, text: '題數' }, ticks: { precision: 0 } },
            y2: { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false }, title: { display: true, text: '累計未掌握' }, ticks: { precision: 0 } } } }
      });

      var areas = {};
      A.forEach(function (a) { if (!a.ok) { var ch = meta().chapters[a.chapter], k = ch ? ch.area : '其他'; areas[k] = (areas[k] || 0) + 1; } });
      var ak = Object.keys(areas), total = ak.reduce(function (s, k) { return s + areas[k]; }, 0);
      chart($('areaDonut'), {
        type: 'doughnut',
        data: { labels: ak, datasets: [{ data: ak.map(function (k) { return areas[k]; }), backgroundColor: PALETTE, borderWidth: 2, borderColor: css('--panel') }] },
        options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'bottom' } } },
        plugins: [{ id: 'center', afterDraw: function (ch) {
          var x = ch.ctx, a = ch.chartArea; x.save(); x.textAlign = 'center'; x.fillStyle = css('--muted'); x.font = '12px sans-serif';
          x.fillText('答錯次數', (a.left + a.right) / 2, (a.top + a.bottom) / 2 - 12);
          x.fillStyle = css('--text'); x.font = 'bold 26px sans-serif'; x.fillText(total, (a.left + a.right) / 2, (a.top + a.bottom) / 2 + 18); x.restore();
        } }]
      });

      var types = ST.wrongByType(A, meta()).slice(0, 8);
      chart($('typePie'), {
        type: 'polarArea',
        data: { labels: types.map(function (t) { return t.label; }), datasets: [{ data: types.map(function (t) { return t.n; }), backgroundColor: PALETTE.map(function (c) { return c + 'cc'; }) }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10 } } }, scales: { r: { ticks: { display: false } } } }
      });

      var tp = ST.byTopic(A, meta()).slice(0, 8);
      chart($('topicBar'), {
        type: 'bar',
        data: { labels: tp.map(function (t) { return t.label; }), datasets: [
          { label: '答錯', data: tp.map(function (t) { return t.wrong; }), backgroundColor: '#e5484d' },
          { label: '答對', data: tp.map(function (t) { return t.att - t.wrong; }), backgroundColor: '#22b07d' }] },
        options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } },
          scales: { x: { stacked: true, ticks: { precision: 0 } }, y: { stacked: true } } }
      });

      var ar = ST.byArea(A, meta()), last30 = A.filter(function (a) { return a.at >= Date.now() - 30 * ST.DAY; });
      var prev = ST.byArea(A.filter(function (a) { return a.at < Date.now() - 30 * ST.DAY; }), meta());
      var prevMap = {}; prev.forEach(function (p) { prevMap[p.area] = p.accuracy; });
      var curMap = {}; ST.byArea(last30, meta()).forEach(function (p) { curMap[p.area] = p.accuracy; });
      chart($('radar'), {
        type: 'radar',
        data: { labels: ar.map(function (a) { return a.area; }), datasets: [
          { label: '近 30 天', data: ar.map(function (a) { return curMap[a.area] || 0; }), borderColor: '#5b6ef5', backgroundColor: '#5b6ef533' },
          { label: '更早', data: ar.map(function (a) { return prevMap[a.area] || 0; }), borderColor: '#8b5cf6', borderDash: [5, 4], backgroundColor: 'transparent' }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } }, scales: { r: { min: 0, max: 100, ticks: { stepSize: 25, backdropColor: 'transparent' } } } }
      });
    }
  };
  // 「全部科目」概覽最上面的各科摘要卡：點一下就切到那一科
  function subjectCards() {
    return '<div class="grid-3" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">' + CFG.subjects.map(function (x) {
      var A = S.allAttempts.filter(function (a) { return a.subject === x.id; }), sm = ST.summary(A), due = ST.reviewQueue(A).filter(function (r) { return r.due; }).length;
      var body = tracked(x.id)
        ? '<div class="row small"><span class="tag">作答 ' + sm.total + '</span><span class="tag green">正確率 ' + sm.accuracy + '%</span><span class="tag orange">待複習 ' + due + '</span></div>'
        : '<div class="small muted">目前只有教材（' + Object.keys(S.meta[x.id].courses).length + ' 冊）</div>';
      return '<div class="card" style="cursor:pointer" data-gosub="' + x.id + '"><h2>' + x.icon + ' ' + esc(x.name) + '<span class="small muted" style="margin-left:auto;font-weight:400">查看 ›</span></h2>' + body + '</div>';
    }).join('') + '</div>';
  }
  document.addEventListener('click', async function (e) {
    var el = e.target.closest && e.target.closest('[data-gosub]');
    if (!el) return;
    S.subject = el.dataset.gosub; writeJSON('lp-subject', S.subject); await reload(); shell(); route();
  });
  function kpi(cls, ic, k, v, unit, d, id) {
    return '<div class="card kpi ' + cls + '"><div class="ic">' + ic + '</div><div><div class="k">' + k + '</div><div class="v">' + v + '<small>' + unit + '</small></div><div class="d muted">' + d + '</div></div><canvas id="' + id + '" width="76" height="34"></canvas></div>';
  }

  // ---------- 弱點分析 ----------
  PAGES.weak = {
    title: '弱點分析', group: '提升',
    render: function (c) {
      var rows = ST.byTopic(S.attempts, meta());
      if (!rows.length) { c.innerHTML = '<div class="card empty">還沒有作答紀錄，無法分析弱點。</div>'; return; }
      c.innerHTML = '<div class="card"><h2>🎯 各知識點錯誤率</h2>' +
        '<div class="note" style="margin-bottom:12px">排序依「弱點分數」：錯誤率高、而且錯的題數多的排前面（只錯過 1 題的不會被誇大）。點一列可以看最近答錯的題目。</div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>知識點</th><th>章節</th><th>類別</th><th>作答</th><th>答錯</th><th style="min-width:140px">錯誤率</th></tr></thead><tbody>' +
        rows.map(function (r, i) {
          var tag = r.errRate >= 50 ? 'red' : r.errRate >= 25 ? 'orange' : 'green';
          return '<tr class="click" data-i="' + i + '"><td>' + (i + 1) + '</td><td><b>' + esc(r.label) + '</b></td><td class="small">' + esc(r.chapterLabel) + '</td><td><span class="tag">' + esc(r.area) + '</span></td>' +
            '<td>' + r.att + '</td><td>' + r.wrong + '</td><td><div class="row" style="flex-wrap:nowrap"><div class="meter" style="flex:1"><i style="width:' + r.errRate + '%"></i></div><span class="tag ' + tag + '">' + r.errRate + '%</span></div></td></tr>' +
            '<tr class="hidden" id="wk' + i + '"><td></td><td colspan="6"><div class="qlist">' + (r.wrongs.length ? r.wrongs.map(qcard).join('') : '<span class="muted">沒有答錯的題目 👍</span>') + '</div></td></tr>';
        }).join('') + '</tbody></table></div>' +
        (isAdmin() ? '<div class="row" style="margin-top:14px"><a class="btn" href="#/ai">🤖 針對前幾名弱點產生 AI 補強作業</a><a class="btn ghost" href="#/report">📋 成績報表</a></div>' : '') + '</div>';
      c.querySelectorAll('tr.click').forEach(function (tr) { tr.onclick = function () { $('wk' + tr.dataset.i).classList.toggle('hidden'); }; });
    }
  };
  function qcard(a) {
    var ch = meta().chapters[a.chapter];
    return '<div class="qcard"><div class="small muted">' + fmtDate(a.at) + '・' + esc(ch ? ch.no + ' ' + ch.title : a.chapter) + '・' + esc(ST.typeLabel(a, meta())) + '</div>' +
      '<div class="q">' + esc(a.q) + '</div>' +
      '<div class="ans">你的答案：<span class="no">' + esc(a.user || '（空白）') + '</span>　正確答案：<span class="yes">' + esc(a.correct) + '</span></div>' +
      (a.tip ? '<div class="tip">💡 ' + esc(a.tip) + '</div>' : '') + '</div>';
  }

  // ---------- 今日複習（間隔複習） ----------
  PAGES.review = {
    title: '今日複習',
    render: function (c) {
      var m = meta(), q = ST.reviewQueue(S.attempts), due = q.filter(function (r) { return r.due; }), later = q.filter(function (r) { return !r.due; });
      var canDo = viewingSelf();
      function chLabel(a) { var ch = m.chapters[a.chapter]; return ch ? ch.no + ' ' + (ch.topics[a.topic] || ch.title) : (a.chapter || ''); }
      function dayStr(ms) { var d = Math.round((ms - Date.now()) / ST.DAY); return d <= 1 ? '明天' : d + ' 天後'; }
      c.innerHTML =
        '<div class="note">錯題會依照「隔 ' + ST.INTERVALS.join('、') + ' 天」的節奏再出現：到期時答對就延長間隔，答錯就從隔 1 天重新開始；連續答對 ' + ST.INTERVALS.length + ' 次就完成。' +
          (canDo ? '先自己想答案，再按「看答案」對照，誠實選「我會了」或「還不會」。' : '這裡顯示學生的複習排程；複習要由學生本人登入進行。') + '</div>' +
        '<div class="card"><h2>🔁 今天要複習 <span class="tag ' + (due.length ? 'orange' : 'green') + '">' + due.length + ' 題</span></h2>' +
          (due.length > 20 ? '<div class="note" style="margin-bottom:10px">到期的題目比較多，今天先複習最早到期的 20 題，其餘會留到明天。</div>' : '') +
          (due.length ? '<div class="qlist">' + due.slice(0, 20).map(function (r, i) {
            var a = r.item;
            return '<div class="qcard" id="rv' + i + '"><div class="small muted">' + esc(chLabel(a)) + '・第 ' + (r.stage + 1) + ' 輪・答錯過 ' + r.wrongs + ' 次</div>' +
              '<div class="q">' + esc(a.q) + '</div>' +
              '<div class="rv-ans hidden"><div class="ans">當時的答案：<span class="no">' + esc(a.user || '（空白）') + '</span>　正確答案：<span class="yes">' + esc(a.correct) + '</span></div>' +
              (a.tip ? '<div class="tip">💡 ' + esc(a.tip) + '</div>' : '') + '</div>' +
              (canDo ? '<div class="row" style="margin-top:6px"><button class="btn sm ghost" data-show="' + i + '">👀 看答案</button>' +
                '<button class="btn sm hidden" data-ok="' + i + '">✅ 我會了</button><button class="btn sm danger hidden" data-ng="' + i + '">❌ 還不會</button></div>' : '') + '</div>';
          }).join('') + '</div>' : '<div class="empty">🎉 今天沒有要複習的題目。</div>') + '</div>' +
        '<div class="card"><h2>📅 之後的複習排程 <span class="tag">' + later.length + ' 題</span></h2>' +
          (later.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>題目</th><th>知識點</th><th>輪次</th><th>下次複習</th></tr></thead><tbody>' +
            later.slice(0, 50).map(function (r) {
              return '<tr><td>' + esc(r.item.q) + '</td><td class="small">' + esc(chLabel(r.item)) + '</td><td>' + (r.stage + 1) + ' / ' + ST.INTERVALS.length + '</td><td>' + dayStr(r.dueAt) + '</td></tr>';
            }).join('') + '</tbody></table></div>' : '<div class="empty">目前沒有排程中的題目。</div>') + '</div>';
      if (!canDo) return;
      c.querySelectorAll('[data-show]').forEach(function (b) {
        b.onclick = function () {
          var i = b.dataset.show, card = $('rv' + i);
          card.querySelector('.rv-ans').classList.remove('hidden'); b.classList.add('hidden');
          card.querySelector('[data-ok]').classList.remove('hidden'); card.querySelector('[data-ng]').classList.remove('hidden');
        };
      });
      async function grade(i, ok) {
        var a = due[i].item, now = Date.now();
        await S.store.addAttempts(S.view.id, [{
          id: 'rv:' + a.key + ':' + now, key: a.key, subject: a.subject, course: a.course, chapter: a.chapter, topic: a.topic,
          type: 'review', ok: ok, q: a.q, user: ok ? '（複習自評：會了）' : '（複習自評：還不會）', correct: a.correct, tip: a.tip, at: now, source: 'review'
        }]);
        await reload(); shell(); route();
        toast(ok ? '很好！這題下次會隔更久再出現' : '沒關係，明天再複習一次');
      }
      c.querySelectorAll('[data-ok]').forEach(function (b) { b.onclick = function () { grade(+b.dataset.ok, true); }; });
      c.querySelectorAll('[data-ng]').forEach(function (b) { b.onclick = function () { grade(+b.dataset.ng, false); }; });
    }
  };

  // ---------- 錯題本 ----------
  PAGES.wrong = {
    title: '錯題本',
    render: function (c) {
      var list = ST.wrongBook(S.attempts), m = meta();
      if (!list.length) { c.innerHTML = '<div class="card empty">🎉 目前沒有未掌握的錯題。</div>'; return; }
      var byCh = {};
      list.forEach(function (a) { (byCh[a.chapter] = byCh[a.chapter] || []).push(a); });
      c.innerHTML = '<div class="note">這裡列出「最近一次仍答錯」的題目。回到課件把它答對，下次同步後就會從錯題本移除，算進「已掌握」。</div>' +
        Object.keys(byCh).sort().map(function (cid) {
          var ch = m.chapters[cid], course = ch && m.courses[ch.course];
          return '<div class="card"><h2>' + esc(ch ? ch.no + ' ' + ch.title : cid) + ' <span class="tag red">' + byCh[cid].length + ' 題</span>' +
            (course ? '<a class="btn sm ghost" style="margin-left:auto" target="_blank" rel="noopener" href="' + esc(course.file) + '#' + cid + '">開啟這一章</a>' : '') + '</h2>' +
            '<div class="qlist">' + byCh[cid].map(qcard).join('') + '</div></div>';
        }).join('');
    }
  };

  // ---------- 課程 ----------
  PAGES.courses = {
    title: '課程',
    render: function (c) {
      c.innerHTML = CFG.subjects.filter(function (s) { return S.subject === 'all' || s.id === S.subject; }).map(function (s) {
        var m = S.meta[s.id];
        return '<div class="card"><h2>' + s.icon + ' ' + esc(s.name) + '</h2><div class="qlist">' +
          Object.keys(m.courses).map(function (cid) {
            var co = m.courses[cid], chs = Object.keys(m.chapters).filter(function (k) { return m.chapters[k].course === cid; });
            var n = S.allAttempts.filter(function (a) { return a.subject === s.id && a.course === cid; }).length;
            return '<div class="qcard course"><div class="ic">' + (co.icon || (cid === 'grammar' ? '📘' : '🧭')) + '</div><div><div class="q">' + esc(co.title) + '</div>' +
              '<div class="small muted">' + (chs.length ? chs.length + ' 章：' + chs.map(function (k) { return m.chapters[k].no; }).join('、') + '・已同步 ' + n + ' 筆作答' : esc(co.desc || '')) + '</div></div>' +
              '<a class="btn" target="_blank" rel="noopener" href="' + esc(co.file) + '">開始上課</a></div>';
          }).join('') + '</div></div>';
      }).join('') +
      (S.subject !== 'all' && !tracked(S.subject) ? '' : '<div class="card"><h2>🔄 作答紀錄同步</h2><div class="note">課件會把作答紀錄存在這台裝置。每次打開平台、或從課件切回平台時會自動同步；也可以按右上角的「同步」。' +
      (isAdmin() ? '管理者帳號不會同步課件紀錄，請用學生帳號登入作答。' : '') + '</div></div>');
    }
  };

  // ---------- AI 補強作業 ----------
  PAGES.ai = {
    title: 'AI 補強作業', group: '管理', admin: true,
    render: function (c) {
      var weak = ST.weakTopics(S.attempts, meta(), 10);
      var hw = S.homework;
      c.innerHTML =
        '<div class="card"><h2>① 選擇要補強的弱點</h2>' +
          (weak.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>知識點</th><th>章節</th><th>錯誤率</th></tr></thead><tbody>' +
          weak.map(function (w, i) {
            return '<tr><td><input type="checkbox" class="wk" data-i="' + i + '"' + (i < 5 ? ' checked' : '') + '></td><td><b>' + esc(w.label) + '</b></td><td class="small">' + esc(w.chapterLabel) + '</td><td>' + w.wrong + ' / ' + w.att + '（' + w.errRate + '%）</td></tr>';
          }).join('') + '</tbody></table></div>' +
          '<div class="row" style="margin-top:12px"><label>題數 <select class="input" id="hwN" style="width:auto">' + [5, 10, 15, 20].map(function (n) { return '<option' + (n === 10 ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label>' +
          '<label>年級 <select class="input" id="hwG" style="width:auto"><option>國一</option><option>國二</option><option selected>國三</option></select></label>' +
          '<button class="btn" id="mkPrompt">產生出題指令</button></div>'
          : '<div class="empty">還沒有答錯的紀錄，先去課程練習吧。</div>') +
        '</div>' +
        '<div class="card hidden" id="promptCard"><h2>② 複製指令，貼到 Claude</h2>' +
          '<textarea class="input" id="promptTxt" readonly></textarea>' +
          '<div class="row" style="margin-top:10px"><button class="btn" id="copyPrompt">📋 複製</button><a class="btn ghost" href="https://claude.ai/new" target="_blank" rel="noopener">開啟 Claude ↗</a></div></div>' +
        '<div class="card"><h2>③ 把 Claude 回覆的 JSON 貼回來，建立作業</h2>' +
          '<textarea class="input" id="hwJson" placeholder="把 AI 回覆的整段貼在這裡（包含 ```json 也沒關係）"></textarea>' +
          '<div class="row" style="margin-top:10px"><button class="btn" id="mkHw">建立作業</button><span id="hwMsg"></span></div></div>' +
        '<div class="card"><h2>📋 作業清單</h2>' +
          (hw.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>作業</th><th>建立時間</th><th>題數</th><th>狀態</th><th></th></tr></thead><tbody>' +
            hw.map(function (h) {
              return '<tr><td><b>' + esc(h.title) + '</b></td><td class="small">' + fmtDate(h.createdAt) + '</td><td>' + h.items.length + '</td>' +
                '<td>' + (h.doneAt ? '<span class="tag green">得分 ' + h.score + ' / ' + h.items.length + '</span>' : '<span class="tag orange">待完成</span>') + '</td>' +
                '<td class="row"><a class="btn sm" href="#/hw/' + esc(h.id) + '">' + (h.doneAt || !viewingSelf() ? '檢視' : '作答') + '</a>' +
                (isAdmin() ? '<button class="btn sm danger" data-del="' + esc(h.id) + '">刪除</button>' : '') + '</td></tr>';
            }).join('') + '</tbody></table></div>' : '<div class="empty">還沒有作業。</div>') +
        '</div>';

      if (weak.length) $('mkPrompt').onclick = function () {
        var sel = []; c.querySelectorAll('.wk').forEach(function (cb) { if (cb.checked) sel.push(weak[+cb.dataset.i]); });
        if (!sel.length) { toast('至少選一個知識點'); return; }
        $('promptTxt').value = AI.buildPrompt(sel, { count: +$('hwN').value, grade: $('hwG').value, subjectName: subjName() });
        $('promptCard').classList.remove('hidden');
        $('promptCard').scrollIntoView({ behavior: 'smooth' });
      };
      $('copyPrompt').onclick = function () {
        var t = $('promptTxt');
        (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(function () { toast('已複製'); }, function () { t.select(); document.execCommand('copy'); toast('已複製'); });
      };
      $('mkHw').onclick = async function () {
        var msg = $('hwMsg');
        try {
          var parsed = AI.parseHomework($('hwJson').value);
          await S.store.saveHomework(S.view.id, { title: parsed.title, items: parsed.items, createdAt: Date.now(), subject: S.subject });
          S.homework = await S.store.getHomework(S.view.id);
          toast('已建立作業：' + parsed.items.length + ' 題' + (parsed.skipped.length ? '（略過 ' + parsed.skipped.length + ' 題格式有誤）' : ''));
          shell(); route();
        } catch (e) { msg.innerHTML = '<span class="note err">' + esc(e.message) + '</span>'; }
      };
      c.querySelectorAll('[data-del]').forEach(function (b) {
        b.onclick = async function () {
          if (!confirm('確定刪除這份作業？')) return;
          await S.store.deleteHomework(S.view.id, b.dataset.del);
          S.homework = await S.store.getHomework(S.view.id); shell(); route();
        };
      });
    }
  };

  function hwBack() { return isAdmin() ? '#/ai' : '#/homework'; }

  // ---------- 我的作業（學生） ----------
  PAGES.homework = {
    title: '我的作業',
    render: function (c) {
      var hw = S.homework;
      c.innerHTML = '<div class="card"><h2>📝 我的作業</h2>' +
        (hw.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>作業</th><th>派發時間</th><th>題數</th><th>狀態</th><th></th></tr></thead><tbody>' +
          hw.map(function (h) {
            return '<tr><td><b>' + esc(h.title) + '</b></td><td class="small">' + fmtDate(h.createdAt) + '</td><td>' + h.items.length + '</td>' +
              '<td>' + (h.doneAt ? '<span class="tag green">得分 ' + h.score + ' / ' + h.items.length + '</span>' : '<span class="tag orange">待完成</span>') + '</td>' +
              '<td><a class="btn sm" href="#/hw/' + esc(h.id) + '">' + (h.doneAt ? '檢視' : '作答') + '</a></td></tr>';
          }).join('') + '</tbody></table></div>' : '<div class="empty">目前沒有作業 🎉</div>') + '</div>';
    }
  };

  // ---------- 成績報表（管理者） ----------
  var REPORT_RANGES = [{ d: 7, label: '近 7 天' }, { d: 30, label: '近 30 天' }, { d: 90, label: '近 90 天' }, { d: 0, label: '全部' }];
  PAGES.report = {
    title: '成績報表', group: '管理', admin: true,
    render: function (c) {
      var R = REPORT_RANGES.filter(function (r) { return r.d === (S.reportDays == null ? 30 : S.reportDays); })[0];
      var since = R.d ? Date.now() - R.d * ST.DAY : 0;
      var A = S.attempts.filter(function (a) { return a.at >= since; }), m = meta();
      var sm = ST.summary(A), rows = ST.byTopic(A, m);
      // 每一次練習：同一天、同一章、同一種練習合併成一列
      var sess = {};
      A.forEach(function (a) {
        var k = ST.dayKey(a.at) + '|' + a.chapter + '|' + a.type, r = sess[k];
        if (!r) r = sess[k] = { day: ST.dayKey(a.at), chapter: a.chapter, type: ST.typeLabel(a, m), att: 0, ok: 0, last: 0 };
        r.att++; if (a.ok) r.ok++; r.last = Math.max(r.last, a.at);
      });
      var sl = Object.keys(sess).map(function (k) { return sess[k]; }).sort(function (a, b) { return b.last - a.last; });
      var wrongs = A.filter(function (a) { return !a.ok; }).sort(function (a, b) { return b.at - a.at; }).map(function (a) {
        var ch = m.chapters[a.chapter];
        return Object.assign({ label: ch ? ch.no + ' ' + (ch.topics[a.topic] || ch.title) : '' }, a);
      });
      c.innerHTML =
        '<div class="card"><h2>📋 ' + esc(S.view.name) + ' 的成績<span class="seg" id="repSeg">' + REPORT_RANGES.map(function (r) {
          return '<button data-d="' + r.d + '" class="' + (r === R ? 'on' : '') + '">' + r.label + '</button>'; }).join('') + '</span></h2>' +
          '<div class="row small"><span class="tag">作答 ' + sm.total + ' 題</span><span class="tag green">正確率 ' + sm.accuracy + '%</span>' +
          '<span class="tag orange">答錯過 ' + sm.wrongEver + ' 題</span><span class="tag red">未掌握 ' + sm.notMastered + ' 題</span><span class="tag">連續 ' + sm.streak + ' 天</span></div>' +
          '<div class="row" style="margin-top:12px"><button class="btn" id="copyRep">📋 複製成績摘要給 AI</button>' +
          '<a class="btn ghost" href="https://claude.ai/new" target="_blank" rel="noopener">開啟 Claude ↗</a><a class="btn ghost" href="#/ai">建立補強作業</a></div>' +
          '<div class="note" style="margin-top:10px">摘要包含整體成績、弱點知識點（含代碼）、表現穩定的知識點、最近答錯的題目。貼給 AI 後可以請它出新的測驗題；若要匯入平台讓學生線上作答，請用「AI 補強作業」頁的出題指令，AI 才會回傳平台讀得懂的格式。</div></div>' +
        '<div class="card"><h2>🗓️ 練習紀錄</h2>' + (sl.length ? '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>日期</th><th>章節</th><th>練習</th><th>題數</th><th>答對</th><th>正確率</th></tr></thead><tbody>' +
          sl.slice(0, S.repAll ? sl.length : 50).map(function (r) {
            var ch = m.chapters[r.chapter], acc = Math.round(r.ok / r.att * 100), tag = acc >= 80 ? 'green' : acc >= 60 ? 'orange' : 'red';
            return '<tr><td class="small">' + r.day.slice(5).replace('-', '/') + '</td><td>' + esc(ch ? ch.no + ' ' + ch.title : (r.chapter || 'AI 作業')) + '</td><td class="small">' + esc(r.type) + '</td>' +
              '<td>' + r.att + '</td><td>' + r.ok + '</td><td><span class="tag ' + tag + '">' + acc + '%</span></td></tr>';
          }).join('') + '</tbody></table></div>' + (sl.length > 50 && !S.repAll ? '<div class="row" style="margin-top:10px"><button class="btn ghost sm" id="repMore">顯示全部 ' + sl.length + ' 筆</button></div>' : '')
          : '<div class="empty">這段期間沒有作答紀錄。</div>') + '</div>';
      if ($('repMore')) $('repMore').onclick = function () { S.repAll = true; route(); };
      $('repSeg').querySelectorAll('button').forEach(function (b) { b.onclick = function () { S.reportDays = +b.dataset.d; route(); }; });
      $('copyRep').onclick = function () {
        var txt = AI.buildReport(sm, rows, wrongs, { studentName: S.view.name, subjectName: subjName(), periodLabel: R.label });
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('已複製成績摘要'); }, function () {
          var t = document.createElement('textarea'); t.value = txt; document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove(); toast('已複製成績摘要');
        });
      };
    }
  };

  // ---------- 寫作業 ----------
  PAGES.hw = {
    title: '作業', group: '學習',
    render: function (c, args) {
      var h = S.homework.filter(function (x) { return x.id === args[0]; })[0];
      if (!h) { c.innerHTML = '<div class="card empty">找不到這份作業。<a href="' + hwBack() + '">回作業清單</a></div>'; return; }
      var canAnswer = !h.doneAt && viewingSelf(), picks = {};
      var done = !!h.doneAt, ans = h.answers || {};
      function lbl(it) { var ch = meta().chapters[it.chapter]; return ch ? (ch.topics[it.topic] || it.topic) : ''; }
      c.innerHTML = '<div class="card"><h2>📝 ' + esc(h.title) + (done ? ' <span class="tag green">得分 ' + h.score + ' / ' + h.items.length + '</span>' : '') + '</h2>' +
        (!canAnswer && !done ? '<div class="note">這份作業要由學生本人登入作答。</div>' : '') +
        '<div class="qlist">' + h.items.map(function (it, i) {
          var a = ans[i], body;
          if (it.type === 'mc') {
            body = '<div class="opts">' + it.options.map(function (o, j) {
              var cls = done ? (j === it.answer ? 'right' : a && a.v === j ? 'wrong' : '') : '';
              return '<button class="opt ' + cls + '" data-q="' + i + '" data-j="' + j + '"' + (canAnswer ? '' : ' disabled') + '>' + String.fromCharCode(65 + j) + '. ' + esc(o) + '</button>';
            }).join('') + '</div>';
          } else {
            body = '<input class="input" data-fill="' + i + '" placeholder="填入答案"' + (canAnswer ? '' : ' disabled') + ' value="' + esc(a ? a.v : '') + '">' +
              (done ? '<div class="ans">' + (a && a.ok ? '<span class="yes">✔ 正確</span>' : '<span class="no">✘</span> 正確答案：<span class="yes">' + esc(it.answer) + '</span>') + '</div>' : '');
          }
          return '<div class="hw-q"><div class="small muted">第 ' + (i + 1) + ' 題・' + (AI.TYPE_LABEL[it.type] || '') + (lbl(it) ? '・' + esc(lbl(it)) : '') + '</div>' +
            '<div class="q"><b>' + esc(it.q) + '</b></div>' + body + (done && it.why ? '<div class="tip small muted">💡 ' + esc(it.why) + '</div>' : '') + '</div>';
        }).join('') + '</div>' +
        '<div class="row" style="margin-top:14px">' + (canAnswer ? '<button class="btn" id="submitHw">交卷</button>' : '') + '<a class="btn ghost" href="' + hwBack() + '">回作業清單</a></div></div>';

      if (!canAnswer) return;
      c.querySelectorAll('.opt').forEach(function (b) {
        b.onclick = function () {
          picks[b.dataset.q] = +b.dataset.j;
          c.querySelectorAll('.opt[data-q="' + b.dataset.q + '"]').forEach(function (x) { x.classList.toggle('pick', x === b); });
        };
      });
      $('submitHw').onclick = async function () {
        var answers = {}, attempts = [], score = 0, now = Date.now(), missing = 0;
        h.items.forEach(function (it, i) {
          var v, ok;
          if (it.type === 'mc') { v = picks[i]; ok = v === it.answer; if (v == null) missing++; }
          else { v = c.querySelector('[data-fill="' + i + '"]').value; ok = AI.checkFill(it, v); if (!String(v).trim()) missing++; }
          if (ok) score++;
          answers[i] = { v: v == null ? null : v, ok: ok };
          attempts.push({
            id: 'ai:' + h.id + ':' + i, key: 'ai:' + h.id + ':' + i, subject: subjectOfChapter(it.chapter) || (h.subject !== 'all' && h.subject) || CFG.subjects[0].id, course: 'ai', chapter: it.chapter, topic: it.topic,
            type: 'ai', ok: ok, q: it.q, user: it.type === 'mc' ? (v == null ? '' : it.options[v]) : v,
            correct: it.type === 'mc' ? it.options[it.answer] : it.answer, tip: it.why, at: now, source: 'ai'
          });
        });
        if (missing && !confirm('還有 ' + missing + ' 題沒作答，確定交卷？')) return;
        await S.store.addAttempts(S.view.id, attempts);
        h.answers = answers; h.score = score; h.doneAt = now;
        await S.store.saveHomework(S.view.id, h);
        await reload(); shell(); route();
        toast('交卷完成：' + score + ' / ' + h.items.length + '，成績已記入統計');
      };
    }
  };

  // ---------- 學生管理（管理者） ----------
  PAGES.admin = {
    title: '學生管理', group: '管理', admin: true,
    render: async function (c) {
      c.innerHTML = '<div class="empty">讀取中…</div>';
      var list = shownStudents(), testCount = S.students.length - S.students.filter(function (st) { return !st.isTest; }).length;
      var cards = await Promise.all(list.map(async function (st) {
        var A = (await S.store.getAttempts(st.id)).filter(function (a) { return S.subject === 'all' || a.subject === S.subject; }), sm = ST.summary(A), wk = ST.weakTopics(A, meta(), 3);
        return '<div class="card"><h2><span class="avatar">' + esc(st.name.slice(-1)) + '</span>' + esc(st.name) + (st.isTest ? '<span class="tag">測試帳號</span>' : '') + '</h2>' +
          '<div class="row small"><span class="tag">作答 ' + sm.total + '</span><span class="tag green">正確率 ' + sm.accuracy + '%</span><span class="tag red">未掌握 ' + sm.notMastered + '</span><span class="tag orange">連續 ' + sm.streak + ' 天</span></div>' +
          '<div class="small muted" style="margin:8px 0">最近作答：' + (sm.lastAt ? fmtDate(sm.lastAt) : '—') + '</div>' +
          '<div class="small"><b>前三大弱點：</b>' + (wk.length ? wk.map(function (w) { return esc(w.label) + '（' + w.errRate + '%）'; }).join('、') : '—') + '</div>' +
          '<div class="row" style="margin-top:12px"><button class="btn sm" data-view="' + esc(st.id) + '">查看儀表板</button>' +
          (S.store.mode === 'local' ? '<button class="btn sm ghost" data-demo="' + esc(st.id) + '">載入示範資料</button><button class="btn sm ghost" data-undemo="' + esc(st.id) + '">清除示範資料</button>' : '') + '</div></div>';
      }));
      var local = S.store.mode === 'local';
      // 下次段考：每位學生各自設定（不同學校、年級的段考日期不同）
      var examCard = '<div class="card"><h2>📅 下次段考</h2><div class="qlist">' + list.map(function (st) {
        var ne = S.settings['nextExam:' + st.id] || {};
        return '<div class="row"><b style="min-width:80px">' + esc(st.name) + '</b>' +
          '<input class="input" data-nen="' + esc(st.id) + '" style="width:200px" placeholder="名稱，例如 第二次段考" value="' + esc(ne.name || '') + '">' +
          '<input class="input" data-ned="' + esc(st.id) + '" type="date" style="width:180px" value="' + esc(ne.date || '') + '">' +
          '<button class="btn sm" data-nes="' + esc(st.id) + '">儲存</button>' + (ne.date ? '<button class="btn sm ghost" data-nec="' + esc(st.id) + '">清除</button>' : '') + '</div>';
      }).join('') + '</div><div class="small muted" style="margin-top:8px">儲存後，學生的側邊欄會顯示自己的段考倒數；管理者切換學生時也會看到該學生的倒數。</div></div>';
      c.innerHTML = examCard + '<div class="note">學生登入後只看得到自己的資料；管理者可以在上方切換要查看的學生。' + (local ? '目前是本機示範模式，隱私保護要接上 Supabase 才有效（見 platform/README.md）。' : '') + '</div>' +
        '<div class="grid-2" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">' + cards.join('') + '</div>' +
        (local ? '<div class="card"><h2>🔐 帳號設定（本機模式）</h2><div class="tbl-wrap"><table class="tbl"><thead><tr><th>角色</th><th>顯示名稱</th><th>新 PIN（4～8 位數字，留空不改）</th><th></th></tr></thead><tbody>' +
          (await S.store.loginChoices()).map(function (u) {
            return '<tr><td>' + (u.role === 'admin' ? '管理者' : '學生') + '</td><td><input class="input" data-name="' + esc(u.id) + '" value="' + esc(u.name) + '"></td>' +
              '<td><input class="input" data-pin="' + esc(u.id) + '" inputmode="numeric" placeholder="••••"></td><td><button class="btn sm" data-save="' + esc(u.id) + '">儲存</button></td></tr>';
          }).join('') + '</tbody></table></div></div>' : '') +
        (testCount ? '<label class="small muted row" style="gap:6px;cursor:pointer"><input type="checkbox" id="showTest"' + (S.showTest ? ' checked' : '') + '>顯示測試帳號（' + testCount + ' 個；勾選後上方切換列、段考與學生卡片都會出現）</label>' : '');

      async function saveExam(id, v) {
        try { await S.store.setSetting('nextExam:' + id, v); S.settings['nextExam:' + id] = v; toast(v ? '已儲存段考日期' : '已清除段考日期'); shell(); route(); }
        catch (e) { toast('儲存失敗：' + e.message + '（雲端模式請先執行 schema.sql 的 settings 段落）'); }
      }
      c.querySelectorAll('[data-nes]').forEach(function (b) {
        b.onclick = function () {
          var id = b.dataset.nes, d = c.querySelector('[data-ned="' + id + '"]').value;
          if (!d) { toast('請選擇日期'); return; }
          saveExam(id, { name: c.querySelector('[data-nen="' + id + '"]').value.trim() || '段考', date: d });
        };
      });
      if ($('showTest')) $('showTest').onchange = async function () {
        S.showTest = this.checked; writeJSON('lp-show-test', S.showTest);
        var before = S.view && S.view.id; pickView(before);
        if ((S.view && S.view.id) !== before) { if (S.view) writeJSON('lp-admin-view', S.view.id); await reload(); }
        shell(); route();
      };
      c.querySelectorAll('[data-nec]').forEach(function (b) { b.onclick = function () { saveExam(b.dataset.nec, null); }; });
      c.querySelectorAll('[data-view]').forEach(function (b) {
        b.onclick = async function () { S.view = S.students.filter(function (x) { return x.id === b.dataset.view; })[0]; writeJSON('lp-admin-view', S.view.id); await reload(); shell(); location.hash = '#/overview'; };
      });
      c.querySelectorAll('[data-demo]').forEach(function (b) {
        b.onclick = async function () {
          var idx = S.students.map(function (x) { return x.id; }).indexOf(b.dataset.demo);
          var n = await S.store.addAttempts(b.dataset.demo, LPDemo.generate(S.meta[CFG.subjects[0].id], { seed: 11 + idx * 31, weak: idx ? 0.45 : 0.28 }));
          toast('已載入 ' + n + ' 筆示範資料'); await reload(); shell(); route();
        };
      });
      c.querySelectorAll('[data-undemo]').forEach(function (b) {
        b.onclick = async function () { await S.store.clearDemo(b.dataset.undemo); toast('已清除示範資料'); await reload(); shell(); route(); };
      });
      c.querySelectorAll('[data-save]').forEach(function (b) {
        b.onclick = async function () {
          var id = b.dataset.save, pin = c.querySelector('[data-pin="' + id + '"]').value.trim();
          if (pin && !/^\d{4,8}$/.test(pin)) { toast('PIN 要是 4～8 位數字'); return; }
          var u = await S.store.updateUser(id, { name: c.querySelector('[data-name="' + id + '"]').value, pin: pin || null });
          S.students = await S.store.listStudents();
          if (S.me.id === id) S.me.name = u.name;
          if (S.view && S.view.id === id) S.view.name = u.name;
          toast('已儲存'); shell(); route();
        };
      });
    }
  };

  /* ================= 事件綁定 ================= */
  window.addEventListener('hashchange', function () { if (S.me) route(); });
  // 從課件分頁切回來時自動同步
  document.addEventListener('visibilitychange', async function () {
    if (document.visibilityState === 'visible' && S.me && !isAdmin()) {
      if (await syncCourses(true)) { await reload(); shell(); route(); }
    }
  });
  document.addEventListener('DOMContentLoaded', function () {
    $('logoutBtn').onclick = logout;
    $('menuBtn').onclick = function () { $('side').classList.toggle('open'); };
    $('syncBtn').onclick = async function () { await syncCourses(false); await reload(); shell(); route(); };
    boot().catch(function (e) { document.body.innerHTML = '<div class="login-wrap"><div class="card note err">啟動失敗：' + esc(e.message) + '</div></div>'; });
  });
})();
