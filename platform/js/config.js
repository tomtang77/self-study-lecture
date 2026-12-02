/*
 * 平台設定檔：之後要改的東西都集中在這裡，類似設備的 running-config。
 *
 * ▶ 接上 Supabase（雲端帳號＋資料庫）：把 url 和 anonKey 填上，就會自動從「本機示範模式」切到雲端模式。
 *   兩個值在 Supabase 專案的 Project Settings → API 頁面。anonKey 本來就是公開的，可以放在網頁裡；
 *   真正的權限控管在資料庫的 Row Level Security（見 platform/supabase/schema.sql）。
 *   絕對不要把 service_role key 放進來。
 *
 * ▶ 新增科目：在 subjects 多加一筆，並準備該科的知識點對照表（格式同 data/english-topics.json）。
 */
window.LP_CONFIG = {
  appName: '個人學習平台',

  supabase: {
    url: 'https://cfqjmykgiznpamdjmplu.supabase.co',
    anonKey: 'sb_publishable_BuAYwxoFhXgPzffqpvH99g_iVPJ18bc'   // Publishable key：設計給網頁公開使用
  },

  // 登入時只輸入帳號，平台自動補上這個網域（wilson → wilson@learn.local）
  loginDomain: 'learn.local',

  // 會考日期：側邊欄倒數用。請依教育部公告調整（日期未確認）
  examDate: '2027-05-15',

  subjects: [
    {
      id: 'english',
      name: '英文',
      icon: '🔤',
      color: '#5b6ef5',
      meta: 'platform/data/english-topics.json'   // 章節、知識點、課件檔案的對照表
    },
    {
      id: 'physics',
      name: '物理',
      icon: '🔭',
      color: '#14a3b8',
      meta: 'platform/data/physics-topics.json'   // 目前只有教材連結，還沒有作答紀錄與出題
    }
    // 之後新增科目，例如：
    // { id: 'math', name: '數學', icon: '📐', color: '#22a06b', meta: 'platform/data/math-topics.json' }
  ]
};
