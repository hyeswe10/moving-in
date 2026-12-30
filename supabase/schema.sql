-- 이사 노트: Supabase SQL Editor에 통째로 붙여 넣고 한 번 실행합니다.
-- 다른 앱과 프로젝트를 같이 써도 되도록 모든 것을 moving_note 스키마에 넣습니다.
-- 중간에 오류가 나면 아무것도 바뀌지 않습니다.
begin;

create schema moving_note;
grant usage on schema moving_note to authenticated;

create table moving_note.houses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  apt_name text not null,
  dong text, ho text,
  floor int, total_floor int, pyeong numeric,
  direction text, built_year int, deposit int, maintenance_fee numeric,
  rooms int, bathrooms int, aircons int, closets int,
  balcony text, stove text, heating text,
  washer_w int, washer_d int, fridge_w int, fridge_d int,
  move_in_date date, move_in_now boolean not null default false,
  loan_status text, guarantee_status text,
  parking numeric, commute_min int,
  station_name text, station_min int,
  exclusive_area numeric,
  memo text,
  checks jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table moving_note.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  house_id uuid not null references moving_note.houses(id) on delete cascade,
  path text not null,
  label text,
  created_at timestamptz not null default now()
);

create table moving_note.papers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  stage int not null check (stage between 1 and 7),
  title text not null,
  hint text,
  days_before int,
  due_date date,
  is_done boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table moving_note.clauses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  default_key text,
  is_required boolean not null default false,
  title text not null,
  body text not null,
  is_agreed boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table moving_note.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('buy', 'take', 'toss')),
  name text not null,
  price int,
  memo text,
  is_done boolean not null default false,
  created_at timestamptz not null default now()
);

create table moving_note.furniture (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  room text,
  estimate int,
  actual int,
  status text not null default '보는 중',
  width_cm int, depth_cm int, height_cm int,
  shop text,
  delivery_date date,
  memo text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table moving_note.costs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null,
  name text not null,
  estimate int,
  actual int,
  is_paid boolean not null default false,
  memo text,
  created_at timestamptz not null default now()
);

create table moving_note.schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  days_before int,
  due_date date,
  done_date date,
  memo text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table moving_note.settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  move_date date,
  is_seeded boolean not null default false,
  furniture_budget int,
  max_deposit int default 30000,
  min_pyeong numeric default 21,
  max_pyeong numeric default 32
);

create index on moving_note.photos (house_id);

-- 본인 데이터만 읽고 쓰게 막는다
do $$
declare t text;
begin
  foreach t in array array['houses','photos','papers','clauses','items','furniture','costs','schedules','settings'] loop
    execute format('alter table moving_note.%I enable row level security', t);
    execute format('revoke all on moving_note.%I from anon', t);
    execute format('grant select, insert, update, delete on moving_note.%I to authenticated', t);
    execute format(
      'create policy %I on moving_note.%I for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid())',
      'own ' || t, t);
  end loop;
end $$;

-- 첫 로그인 때 기본 항목을 한 번만 채운다.
-- 한 트랜잭션이라 폰과 PC에서 동시에 열어도 두 번 들어가지 않고, 중간에 끊기면 전부 취소된다.
create function moving_note.seed_defaults(p_move_date date, p_schedules jsonb, p_papers jsonb, p_items jsonb, p_clauses jsonb, p_furniture jsonb, p_furniture_budget int)
returns void language plpgsql security invoker set search_path = moving_note as $$
begin
  insert into settings (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  update settings set is_seeded = true, move_date = coalesce(move_date, p_move_date),
    furniture_budget = coalesce(furniture_budget, p_furniture_budget)
    where user_id = auth.uid() and not is_seeded;
  if not found then return; end if;

  insert into schedules (title, days_before, sort_order)
    select title, days_before, sort_order
    from jsonb_to_recordset(p_schedules) as r(title text, days_before int, sort_order int);
  insert into papers (stage, title, hint, days_before, sort_order)
    select stage, title, hint, days_before, sort_order
    from jsonb_to_recordset(p_papers) as r(stage int, title text, hint text, days_before int, sort_order int);
  insert into clauses (default_key, is_required, title, body, sort_order)
    select default_key, is_required, title, body, sort_order
    from jsonb_to_recordset(p_clauses) as r(default_key text, is_required boolean, title text, body text, sort_order int);
  insert into items (kind, name, created_at)
    select kind, name, created_at
    from jsonb_to_recordset(p_items) as r(kind text, name text, created_at timestamptz);
  insert into furniture (name, room, estimate, memo, sort_order)
    select name, room, estimate, memo, sort_order
    from jsonb_to_recordset(p_furniture) as r(name text, room text, estimate int, memo text, sort_order int);
end $$;

revoke execute on function moving_note.seed_defaults(date, jsonb, jsonb, jsonb, jsonb, jsonb, int) from public, anon;
grant execute on function moving_note.seed_defaults(date, jsonb, jsonb, jsonb, jsonb, jsonb, int) to authenticated;

-- 비공개 사진 저장소. 경로는 user_id/house_id/랜덤이름.jpg
insert into storage.buckets (id, name, public) values ('house-photos', 'house-photos', false);

create policy "moving_note photo files" on storage.objects for all to authenticated
  using (bucket_id = 'house-photos' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'house-photos' and (storage.foldername(name))[1] = auth.uid()::text);

commit;

-- 데이터 API가 새 스키마를 바로 알아보게 한다
notify pgrst, 'reload schema';
