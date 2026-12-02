# 個人學習平台

給國中生自學用的平台：課程入口、學習概覽、錯題本、弱點分析、AI 補強作業，以及管理者視角。
網址根目錄的 `index.html` 就是平台，GitHub Pages 打開網站就會看到它。

## 檔案結構

| 檔案 | 作用 |
|---|---|
| `index.html`（repo 根目錄） | 平台入口頁 |
| `platform/js/config.js` | **設定檔**：Supabase 連線資訊、會考日期、科目清單 |
| `platform/js/stats.js` | 成績統計（已掌握／未掌握、連續天數、知識點錯誤率…） |
| `platform/js/convert.js` | 把課件的作答紀錄轉成平台格式 |
| `platform/js/ai.js` | 產生 AI 出題指令、檢查 AI 回傳的作業 JSON |
| `platform/js/store.js` | 資料層：本機示範模式／Supabase 雲端模式 |
| `platform/js/app.js` | 畫面與流程 |
| `platform/data/english-topics.json` | 英文 25 章、175 個知識點的對照表（由工具自動產生） |
| `platform/supabase/schema.sql` | 雲端資料表與權限規則 |
| `platform/tests/` | 單元測試與瀏覽器實測 |

## 兩種模式

| 模式 | 啟用方式 | 資料存在哪 | 隱私 |
|---|---|---|---|
| 本機示範 | `config.js` 的 Supabase 欄位留空（預設） | 這台裝置的瀏覽器 | 只有 PIN 碼，懂技術的人可以繞過 |
| Supabase 雲端 | 填好 `config.js` 的 `url`、`anonKey` | Supabase 資料庫 | 資料庫層級的權限控管（RLS）：學生只能讀自己的資料 |

### 接上 Supabase（約 10 分鐘）

1. 到 supabase.com 註冊並建立一個免費專案（Region 選 Tokyo 或 Singapore 比較快）。
2. 左側 **SQL Editor** → 貼上 `platform/supabase/schema.sql` 全部內容 → **Run**。
3. **Authentication → Users → Add user**：建立 3 個帳號（管理者、學生 A、學生 B），勾選 *Auto Confirm User*。
4. 回到 SQL Editor，每個帳號執行一次（把 `<…>` 換成實際值）：
   ```sql
   insert into public.profiles (id, display_name, role)
     select id, '<顯示名稱>', '<student 或 admin>' from auth.users where email = '<email>';
   ```
5. **Project Settings → API**：複製 *Project URL* 和 *anon public* key，填進 `platform/js/config.js`。
   `anon` key 本來就設計成公開的；**不要**填 `service_role` key。
6. 建議到 **Authentication → Sign In / Providers** 關閉 *Allow new users to sign up*，只讓你建立的帳號登入。

### 測試帳號

管理者想實際操作課件、又不想弄髒學生紀錄時，可以建一個學生帳號專門測試，並標記成測試帳號：

```sql
update public.profiles set is_test = true
  where id = (select id from auth.users where email = '<帳號>@learn.local');
```

標記後，上方學生切換列、下次段考、學生卡片都不會顯示它；到「學生管理」頁底部勾選「顯示測試帳號」就會出現。

## 成績怎麼來

- 學生在課件（`English/*.html`）作答時，課件會把每一題存在瀏覽器裡。
- 學生登入平台時，平台會讀取這些紀錄並上傳到自己的帳號（從課件分頁切回平台時也會自動同步）。
  平台和課件放在同一個網站，所以讀得到；同一台裝置兩個人輪流用時，先同步的人會「認領」那些紀錄。
  **建議每位學生用自己的裝置，或至少用不同的瀏覽器設定檔。**
- AI 補強作業交卷後，成績也會記進統計。

## 間隔複習（今日複習）

答錯的題目會依「隔 1、3、7、14、30 天」再出現：到期時答對就進到下一輪、答錯就回到隔 1 天；連續答對 5 輪就完成。
學生在「今日複習」先想答案、再看正解，自評「我會了／還不會」，結果記進成績統計。規則在 `stats.js` 的 `reviewQueue()`。

## 物理

`Physics/` 放了三份互動立體書（八上、八下、九上），平台「課程」頁可直接開啟；目前沒有作答紀錄與出題。已轉成繁體與台灣用語（壓強→壓力、壓力→正向力、勢能→位能、內能→熱能、電流表→安培計等）。
三份原本共用同一個進度儲存名稱，已改成 `physics-book-8a.v1`、`physics-book-8b.v1`、`physics-book-9a.v1`，彼此不會互相覆蓋。

## 管理者：成績報表與 AI 補強作業（學生看不到這兩頁）

- 「成績報表」：選期間（近 7／30／90 天、全部）看該學生的練習紀錄，按「複製成績摘要給 AI」貼給 Claude 討論。
- 「AI 補強作業」：勾選弱點 → 產生出題指令 → 貼到 Claude → 把回覆的 JSON 貼回平台，作業就派給目前檢視的學生。
- 學生在「我的作業」作答、交卷，成績記進統計，下一輪弱點分析就會反映。

## 安全性

- 網頁程式和 publishable key 本來就是公開的；資料靠 Supabase 的 GRANT＋RLS 保護（見 schema.sql）。
- 請在 Supabase **Authentication → Sign In / Providers** 關閉 *Allow new users to sign up*，只讓你建立的帳號能登入。
- 學生交作業時分數由瀏覽器計算後寫入，懂技術的學生理論上能竄改自己的分數（看不到也改不了別人的）。

之後可以改成用 Supabase Edge Function 直接呼叫 Claude API，API key 存在雲端，不用手動複製貼上。

## 新增科目

1. 準備該科的對照表 `platform/data/<科目>-topics.json`（格式同 `english-topics.json`）。
2. 在 `config.js` 的 `subjects` 加一筆。

英文課件新增章節或知識點後，重新產生對照表：

```bash
node platform/tools/extract-topics.js
```

## 測試

```bash
# 單元測試（統計、轉換、AI 作業格式、權限）
node --test platform/tests/*.test.js

# 瀏覽器實測（需要 Playwright）
node platform/tests/e2e-smoke.js
```
