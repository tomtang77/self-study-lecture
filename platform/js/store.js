/*
 * 資料層：帳號登入、讀寫作答紀錄、AI 作業。
 *
 * 有兩種實作，對外提供完全相同的功能（像同一組 CLI 指令，底層可以是不同型號的設備）：
 *   - LocalStore：資料存在這台裝置的瀏覽器裡（示範用，沒有真正的隱私）
 *   - SupabaseStore：資料存在 Supabase 雲端資料庫，靠 Row Level Security 讓學生只能讀自己的資料
 * config.js 有填 Supabase 連線資訊就用雲端，沒填就用本機。
 *
 * 所有功能都是 async（非同步）：雲端版要等網路回應，本機版為了介面一致也照做。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.LPStore = factory();
})(typeof self !== 'undefined' ? self : this, function () {

  /* ================= 本機示範模式 ================= */
  var LOCAL_KEY = 'lp-platform-v1';
  var DEFAULT_DB = {
    users: [
      { id: 'admin', name: '管理者', role: 'admin', pin: '0000' },
      { id: 's1', name: '學生 A', role: 'student', pin: '1111' },
      { id: 's2', name: '學生 B', role: 'student', pin: '2222' }
    ],
    attempts: {},   // { 使用者 id: [作答紀錄...] }
    homework: {},   // { 使用者 id: [作業...] }
    session: null
  };

  function LocalStore(storage) {
    this.mode = 'local';
    this.storage = storage || (typeof localStorage !== 'undefined' ? localStorage : null);
    this.mem = null;
  }
  LocalStore.prototype._load = function () {
    if (this.mem) return this.mem;
    var db = null;
    try { db = JSON.parse(this.storage.getItem(LOCAL_KEY) || 'null'); } catch (e) {}
    this.mem = db || JSON.parse(JSON.stringify(DEFAULT_DB));
    return this.mem;
  };
  LocalStore.prototype._save = function () {
    try { this.storage.setItem(LOCAL_KEY, JSON.stringify(this.mem)); } catch (e) {}
  };
  LocalStore.prototype._pub = function (u) { return u && { id: u.id, name: u.name, role: u.role, isTest: !!u.isTest }; };
  LocalStore.prototype._user = function (id) { return this._load().users.filter(function (u) { return u.id === id; })[0]; };
  LocalStore.prototype._me = function () { var s = this._load().session; return s ? this._user(s) : null; };
  // 權限檢查：學生只能動自己的資料，管理者可以動所有人
  LocalStore.prototype._can = function (userId) {
    var me = this._me();
    if (!me) throw new Error('請先登入');
    if (me.role !== 'admin' && me.id !== userId) throw new Error('沒有權限查看其他學生的資料');
  };

  LocalStore.prototype.init = async function () { this._load(); };
  LocalStore.prototype.session = async function () { return this._pub(this._me()); };
  LocalStore.prototype.loginChoices = async function () { return this._load().users.map(this._pub); };
  LocalStore.prototype.signIn = async function (id, pin) {
    var u = this._user(id);
    if (!u || String(u.pin) !== String(pin)) throw new Error('PIN 碼不正確');
    this._load().session = u.id; this._save();
    return this._pub(u);
  };
  LocalStore.prototype.signOut = async function () { this._load().session = null; this._save(); };
  LocalStore.prototype.listStudents = async function () {
    var me = this._me();
    if (!me || me.role !== 'admin') throw new Error('只有管理者可以查看學生清單');
    return this._load().users.filter(function (u) { return u.role === 'student'; }).map(this._pub);
  };
  LocalStore.prototype.updateUser = async function (id, patch) {
    var me = this._me();
    if (!me || me.role !== 'admin') throw new Error('只有管理者可以修改帳號');
    var u = this._user(id);
    if (!u) throw new Error('找不到這個帳號');
    if (patch.name != null && String(patch.name).trim()) u.name = String(patch.name).trim();
    if (patch.pin != null && /^\d{4,8}$/.test(String(patch.pin))) u.pin = String(patch.pin);
    this._save();
    return this._pub(u);
  };
  LocalStore.prototype.getAttempts = async function (userId) {
    this._can(userId);
    return (this._load().attempts[userId] || []).slice();
  };
  // 新增作答紀錄；id 已經存在的會略過（同一筆不會重複計算）。回傳實際新增幾筆
  LocalStore.prototype.addAttempts = async function (userId, list) {
    this._can(userId);
    var db = this._load(), cur = db.attempts[userId] = db.attempts[userId] || [], seen = {};
    cur.forEach(function (a) { seen[a.id] = true; });
    var added = 0;
    list.forEach(function (a) { if (!seen[a.id]) { seen[a.id] = true; cur.push(a); added++; } });
    if (added) this._save();
    return added;
  };
  // 移除示範資料（只有本機模式有示範資料）
  LocalStore.prototype.clearDemo = async function (userId) {
    this._can(userId);
    var db = this._load();
    db.attempts[userId] = (db.attempts[userId] || []).filter(function (a) { return a.source !== 'demo'; });
    this._save();
  };
  // 平台設定（例如下次段考日期）：所有登入的人都能讀，只有管理者能改
  LocalStore.prototype.getSettings = async function () { return Object.assign({}, this._load().settings || {}); };
  LocalStore.prototype.setSetting = async function (key, value) {
    var me = this._me();
    if (!me || me.role !== 'admin') throw new Error('只有管理者可以修改設定');
    var db = this._load(); db.settings = db.settings || {}; db.settings[key] = value; this._save();
  };
  LocalStore.prototype.getHomework = async function (userId) {
    this._can(userId);
    return (this._load().homework[userId] || []).slice().sort(function (a, b) { return b.createdAt - a.createdAt; });
  };
  LocalStore.prototype.saveHomework = async function (userId, hw) {
    this._can(userId);
    var db = this._load(), list = db.homework[userId] = db.homework[userId] || [];
    if (!hw.id) hw.id = 'hw' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    var i = list.map(function (h) { return h.id; }).indexOf(hw.id);
    if (i < 0) list.push(hw); else list[i] = hw;
    this._save();
    return hw;
  };
  LocalStore.prototype.deleteHomework = async function (userId, id) {
    this._can(userId);
    var db = this._load();
    db.homework[userId] = (db.homework[userId] || []).filter(function (h) { return h.id !== id; });
    this._save();
  };

  /* ================= Supabase 雲端模式 =================
   * 資料表與權限規則見 platform/supabase/schema.sql。
   * 欄位名稱用底線（user_id），平台內部用駝峰（userId），進出資料庫時在這裡轉換。 */
  function SupabaseStore(client) {
    this.mode = 'supabase';
    this.sb = client;
    this.me = null;
  }
  function check(res) { if (res.error) throw new Error(res.error.message); return res.data; }
  function toRow(userId, a) {
    return { id: a.id, user_id: userId, key: a.key, subject: a.subject, course: a.course, chapter: a.chapter, topic: a.topic,
      type: a.type, ok: a.ok, q: a.q, user_answer: a.user, correct: a.correct, tip: a.tip, at: a.at, source: a.source };
  }
  function fromRow(r) {
    return { id: r.id, key: r.key, subject: r.subject, course: r.course, chapter: r.chapter, topic: r.topic, type: r.type,
      ok: r.ok, q: r.q, user: r.user_answer, correct: r.correct, tip: r.tip, at: Number(r.at), source: r.source };
  }
  function hwFromRow(r) {
    return { id: r.id, title: r.title, items: r.items, createdAt: Date.parse(r.created_at), doneAt: r.done_at ? Date.parse(r.done_at) : null,
      score: r.score, answers: r.answers || null };
  }

  SupabaseStore.prototype.init = async function () {};
  SupabaseStore.prototype.session = async function () {
    var s = check(await this.sb.auth.getSession()).session;
    if (!s) return (this.me = null);
    var p = check(await this.sb.from('profiles').select('id, display_name, role').eq('id', s.user.id).single());
    return (this.me = { id: p.id, name: p.display_name, role: p.role });
  };
  SupabaseStore.prototype.loginChoices = async function () { return null; };   // 雲端模式用 email＋密碼登入
  SupabaseStore.prototype.signIn = async function (email, password) {
    check(await this.sb.auth.signInWithPassword({ email: String(email).trim(), password: password }));
    return this.session();
  };
  SupabaseStore.prototype.signOut = async function () { await this.sb.auth.signOut(); this.me = null; };
  SupabaseStore.prototype.listStudents = async function () {
    // is_test：測試帳號（schema.sql 新增的欄位）。還沒加欄位的資料庫會查詢失敗，就退回舊的查法
    var q = function (cols) { return this.sb.from('profiles').select(cols).eq('role', 'student').order('display_name'); }.bind(this);
    var res = await q('id, display_name, role, is_test');
    if (res.error) res = await q('id, display_name, role');
    return check(res).map(function (p) { return { id: p.id, name: p.display_name, role: p.role, isTest: !!p.is_test }; });
  };
  SupabaseStore.prototype.updateUser = async function (id, patch) {
    var row = check(await this.sb.from('profiles').update({ display_name: patch.name }).eq('id', id).select().single());
    return { id: row.id, name: row.display_name, role: row.role };
  };
  // Supabase 一次最多回 1000 筆，所以分頁讀到完
  SupabaseStore.prototype.getAttempts = async function (userId) {
    var out = [], size = 1000;
    for (var from = 0; ; from += size) {
      var rows = check(await this.sb.from('attempts').select('*').eq('user_id', userId).order('at').range(from, from + size - 1));
      out = out.concat(rows.map(fromRow));
      if (rows.length < size) break;
    }
    return out;
  };
  SupabaseStore.prototype.addAttempts = async function (userId, list) {
    var added = 0;
    for (var i = 0; i < list.length; i += 500) {
      var rows = list.slice(i, i + 500).map(function (a) { return toRow(userId, a); });
      // ignoreDuplicates：id 已存在就跳過（ON CONFLICT DO NOTHING）
      var data = check(await this.sb.from('attempts').upsert(rows, { onConflict: 'id', ignoreDuplicates: true }).select('id'));
      added += data ? data.length : 0;
    }
    return added;
  };
  // settings 資料表：key／value(jsonb)，見 schema.sql；舊專案還沒建表時回傳空設定，不讓整個平台壞掉
  SupabaseStore.prototype.getSettings = async function () {
    var res = await this.sb.from('settings').select('key, value');
    if (res.error) return {};
    var out = {}; res.data.forEach(function (r) { out[r.key] = r.value; }); return out;
  };
  SupabaseStore.prototype.setSetting = async function (key, value) {
    check(await this.sb.from('settings').upsert({ key: key, value: value }, { onConflict: 'key' }));
  };
  SupabaseStore.prototype.getHomework = async function (userId) {
    var rows = check(await this.sb.from('homework').select('*').eq('user_id', userId).order('created_at', { ascending: false }));
    return rows.map(hwFromRow);
  };
  SupabaseStore.prototype.saveHomework = async function (userId, hw) {
    var row = { user_id: userId, title: hw.title, items: hw.items, done_at: hw.doneAt ? new Date(hw.doneAt).toISOString() : null,
      score: hw.score == null ? null : hw.score, answers: hw.answers || null };
    var res = hw.id
      ? await this.sb.from('homework').update(row).eq('id', hw.id).select().single()
      : await this.sb.from('homework').insert(row).select().single();
    return hwFromRow(check(res));
  };
  SupabaseStore.prototype.deleteHomework = async function (userId, id) {
    check(await this.sb.from('homework').delete().eq('id', id));
  };

  // 依設定選擇用哪一種
  function create(config) {
    var c = config && config.supabase;
    if (c && c.url && c.anonKey && typeof supabase !== 'undefined') {
      return new SupabaseStore(supabase.createClient(c.url, c.anonKey));
    }
    return new LocalStore();
  }

  return { LocalStore: LocalStore, SupabaseStore: SupabaseStore, create: create, LOCAL_KEY: LOCAL_KEY };
});
