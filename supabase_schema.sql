-- ============================================
-- AURUMX SUPABASE DATABASE SCHEMA
-- Run this in Supabase → SQL Editor → New Query
-- ============================================

-- 1. PROFILES (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  email text,
  phone text,
  balance numeric default 0,
  profit numeric default 0,
  referral_bonus numeric default 0,
  referral_code text unique,
  referred_by text,
  status text default 'active', -- active | blocked
  withdrawal_unlocked boolean default false, -- admin unlocks after upgrade
  plan text default 'None',
  created_at timestamp with time zone default now()
);

-- 2. DEPOSITS
create table public.deposits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  user_name text,
  user_email text,
  amount numeric not null,
  method text not null,
  status text default 'pending', -- pending | approved | rejected
  created_at timestamp with time zone default now()
);

-- 3. WITHDRAWALS
create table public.withdrawals (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  user_name text,
  user_email text,
  amount numeric not null,
  method text not null,
  destination text, -- wallet address or bank details JSON
  status text default 'pending', -- pending | approved | rejected
  created_at timestamp with time zone default now()
);

-- 4. INVESTMENT PLANS
create table public.investments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  user_name text,
  plan_name text not null,
  amount numeric not null,
  roi_min numeric,
  roi_max numeric,
  duration text,
  status text default 'pending', -- pending | active | completed
  progress numeric default 0,
  maturity_date date,
  created_at timestamp with time zone default now()
);

-- 5. PROFIT CREDITS
create table public.profit_credits (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  user_name text,
  amount numeric not null,
  note text,
  created_at timestamp with time zone default now()
);

-- 6. NOTIFICATIONS
create table public.notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade,
  title text,
  message text,
  read boolean default false,
  created_at timestamp with time zone default now()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
alter table public.profiles enable row level security;
alter table public.deposits enable row level security;
alter table public.withdrawals enable row level security;
alter table public.investments enable row level security;
alter table public.profit_credits enable row level security;
alter table public.notifications enable row level security;

-- Profiles: users see only their own
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Deposits: users see/insert their own; admin sees all
create policy "Users manage own deposits" on public.deposits for all using (auth.uid() = user_id);
create policy "Users insert deposits" on public.deposits for insert with check (auth.uid() = user_id);

-- Withdrawals: users see/insert their own
create policy "Users manage own withdrawals" on public.withdrawals for all using (auth.uid() = user_id);
create policy "Users insert withdrawals" on public.withdrawals for insert with check (auth.uid() = user_id);

-- Investments: users see their own
create policy "Users manage own investments" on public.investments for all using (auth.uid() = user_id);
create policy "Users insert investments" on public.investments for insert with check (auth.uid() = user_id);

-- Profit credits: users see their own
create policy "Users view own profits" on public.profit_credits for select using (auth.uid() = user_id);

-- Notifications: users see their own
create policy "Users view own notifications" on public.notifications for all using (auth.uid() = user_id);

-- ============================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, email, referral_code)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email,
    upper(substring(md5(random()::text) from 1 for 8))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================
-- ADMIN HELPER: view all users with stats
-- ============================================
create or replace view public.admin_users as
select
  p.id, p.full_name, p.email, p.phone, p.balance,
  p.profit, p.referral_bonus, p.plan, p.status, p.created_at,
  (select count(*) from public.deposits d where d.user_id = p.id and d.status = 'approved') as total_deposits,
  (select coalesce(sum(amount),0) from public.deposits d where d.user_id = p.id and d.status = 'approved') as total_deposited,
  (select count(*) from public.withdrawals w where w.user_id = p.id) as total_withdrawals
from public.profiles p;

-- 7. CONTACT MESSAGES
create table public.contact_messages (
  id uuid default gen_random_uuid() primary key,
  name text,
  email text,
  phone text,
  department text,
  subject text,
  message text,
  status text default 'unread', -- unread | read | replied
  created_at timestamp with time zone default now()
);
alter table public.contact_messages enable row level security;
create policy "Anyone can insert contact messages" on public.contact_messages for insert with check (true);
create policy "Admin reads all messages" on public.contact_messages for select using (true);
