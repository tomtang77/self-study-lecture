-- =====================================================================
-- 個人學習平台：Supabase 資料表與權限規則
-- 用法：Supabase 專案 → SQL Editor → 貼上整份 → Run（重跑也不會出錯）
--
-- 權限設計（Row Level Security，類似每一列資料都套一條 ACL）：
--   學生：只能讀寫 user_id = 自己 的資料 → 看不到另一位學生的成績
--   管理者：可以讀所有學生的資料、幫學生派 AI 作業
-- =====================================================================

-- 1. 帳號資料：每個登入帳號對應一筆，記錄顯示名稱與角色
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  role text not null default 'student' check (role in ('student', 'admin'))
);
-- 測試帳號：設成 true 的學生，管理者畫面預設不顯示（學生管理頁底部可以打開）
alter table public.profiles add column if not exists is_test boolean not null default false;

-- 2. 作答紀錄：一題一筆
create table if not exists public.attempts (
  id text primary key,                -- 平台產生的唯一代碼，重複上傳會被略過
  user_id uuid not null references public.profiles (id) on delete cascade,
  key text,                           -- 題目代碼（同一題重做相同）
  subject text not null,              -- 科目，例如 english
  course text,                        -- 課件，例如 grammar
  chapter text,                       -- 章節，例如 g06
  topic text,                         -- 知識點，例如 perf
  type text,                          -- 練習類型，例如 mc
  ok boolean not null,                -- 是否答對
  q text, user_answer text, correct text, tip text,
  at bigint not null,                 -- 作答時間（毫秒時間戳）
  source text                         -- course＝課件、ai＝AI 補強作業
);
create index if not exists attempts_user_at on public.attempts (user_id, at);

-- 3. AI 補強作業
create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  items jsonb not null,
  answers jsonb,
  score int,
  done_at timestamptz,
  created_at timestamptz not null default now()
);

-- 4. 平台設定（例如下次段考日期）：key／value
create table if not exists public.settings (
  key text primary key,
  value jsonb
);

-- 判斷「目前登入的人是不是管理者」
-- security definer：用建立者權限執行，避免 profiles 的權限規則查自己時無限遞迴
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.attempts enable row level security;
alter table public.homework enable row level security;

-- 資料表存取權（GRANT）：新版 Supabase 專案不會自動開放 SQL 建立的資料表給網頁使用，
-- 沒有這段會出現「permission denied for table ...」。
-- 類比：GRANT 決定「這個角色能不能碰這張表」，下面的 RLS policy 再決定「能碰到哪幾列」。
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert on public.attempts to authenticated;
grant select, insert, update, delete on public.homework to authenticated;
grant execute on function public.is_admin() to authenticated;
grant select, insert, update on public.settings to authenticated;

alter table public.settings enable row level security;
-- settings：登入的人都能讀；只有管理者能新增、修改
drop policy if exists settings_select on public.settings;
create policy settings_select on public.settings for select using (auth.uid() is not null);
drop policy if exists settings_insert on public.settings;
create policy settings_insert on public.settings for insert with check (public.is_admin());
drop policy if exists settings_update on public.settings;
create policy settings_update on public.settings for update using (public.is_admin());

-- profiles：自己看得到自己；管理者看得到、改得到所有人（學生不能改自己的角色）
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update on public.profiles for update using (public.is_admin());

-- attempts：學生只能讀、新增自己的紀錄；管理者可讀全部
drop policy if exists attempts_select on public.attempts;
create policy attempts_select on public.attempts for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists attempts_insert on public.attempts;
create policy attempts_insert on public.attempts for insert with check (user_id = auth.uid() or public.is_admin());

-- homework：只有管理者能派作業；學生只能讀、交（更新）自己的作業
drop policy if exists homework_select on public.homework;
create policy homework_select on public.homework for select using (user_id = auth.uid() or public.is_admin());
drop policy if exists homework_insert on public.homework;
create policy homework_insert on public.homework for insert with check (public.is_admin());
drop policy if exists homework_update on public.homework;
create policy homework_update on public.homework for update using (user_id = auth.uid() or public.is_admin());
drop policy if exists homework_delete on public.homework;
create policy homework_delete on public.homework for delete using (public.is_admin());

-- =====================================================================
-- 建立帳號（每個帳號做一次）：
--   1. Authentication → Users → Add user → 填 email 與密碼（勾 Auto Confirm User）
--   2. 回到 SQL Editor 執行下面這行（換成實際的 email、名稱、角色）：
--
-- insert into public.profiles (id, display_name, role)
--   select id, '<顯示名稱>', '<student 或 admin>' from auth.users where email = '<email>';
-- =====================================================================
