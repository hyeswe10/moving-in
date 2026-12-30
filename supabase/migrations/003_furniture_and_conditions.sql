-- 이사 노트 3차 변경 (추가사항 1~3): 가구 탭, 집 조건, 우리 상황에 맞춘 기본 항목.
-- 002를 실행한 프로젝트에서 SQL Editor에 통째로 붙여 넣고 한 번 실행합니다. 오류가 나면 아무것도 바뀌지 않습니다.
-- 새로 만드는 프로젝트는 schema.sql만 실행하면 됩니다.
begin;

-- 1. 가구 탭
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

alter table moving_note.furniture enable row level security;
revoke all on moving_note.furniture from anon;
grant select, insert, update, delete on moving_note.furniture to authenticated;
create policy "own furniture" on moving_note.furniture for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 2. 가구 예산과 집 조건 (max_deposit은 deposit과 같은 만 원 단위), 전용면적
alter table moving_note.settings
  add column furniture_budget int,
  add column max_deposit int default 30000,
  add column min_pyeong numeric default 21,
  add column max_pyeong numeric default 32;

alter table moving_note.houses add column exclusive_area numeric;

-- 3. 이미 기본 항목을 받은 사용자의 데이터를 추가사항에 맞춘다.
--    기본 이름 그대로인 항목만 고치고, 직접 이름을 바꾼 항목은 건드리지 않는다.

-- 3-1. 가구 예산 600만 원과 처음 가구 10개
update moving_note.settings set furniture_budget = 6000000 where is_seeded and furniture_budget is null;

insert into moving_note.furniture (user_id, name, room, estimate, memo, sort_order)
select s.user_id, f.name, f.room, f.estimate, f.memo, f.sort_order
from moving_note.settings s
cross join (values
  ('침대 프레임', '침실', 600000, '입주 전', 1),
  ('매트리스', '침실', 1200000, '입주 전', 2),
  ('옷장', '침실', 900000, '입주 전. 붙박이장이 있으면 빼기', 3),
  ('화장대', '침실', 200000, '살아 보고', 4),
  ('소파', '거실', 1000000, '입주 전후', 5),
  ('TV장', '거실', 200000, '살아 보고', 6),
  ('식탁·의자', '주방', 500000, '입주 전후', 7),
  ('책상', '작은방', 300000, '살아 보고', 8),
  ('신발장', '현관·기타', null, '붙박이인지 확인', 9),
  ('배송·설치비', '현관·기타', 100000, '주문할 때', 10)
) as f(name, room, estimate, memo, sort_order)
where s.is_seeded;

-- 3-2. 계약·서류: 2개 삭제, 이름 1개 변경, 설명 12개 수정, 3개 추가 (48 → 49개)
delete from moving_note.papers
where (stage, title) in ((1, '기존 전세대출'), (2, '선순위 보증금'));

update moving_note.papers set title = '신분증·도장' where stage = 3 and title = '내 신분증·도장';

update moving_note.papers p set hint = d.hint, days_before = d.days_before
from (values
  (2, '건축물대장', '세움터·정부24에서 발급. 전용면적이 85㎡ 이하인지, 용도가 아파트인지 확인', 43, 4),
  (2, '주변 시세', '국토부 실거래가에서 같은 단지, 같은 평형의 매매가와 전세가 비교', 43, 5),
  (2, '은행 대출 상담', '남자친구가 상담. 마음에 드는 아파트 주소로 가능한 금액과 보증보험 가입 확인', 43, 7),
  (3, '신분증·도장', '계약자인 남자친구의 신분증과 도장, 계약금 이체 한도 확인', 43, 1),
  (3, '계약금 이체', '계약자인 남자친구 계좌에서 등기부 소유자 계좌로 보증금의 5% 이상 보내고 영수증 받기', 42, 7),
  (4, '대출 서류', '남자친구의 신분증, 등본, 건강보험 자격득실, 재직·소득 서류와 확정일자 계약서, 등기부', 37, 5),
  (5, '가구 치수', '가구를 보러 가기 전에 방, 현관, 엘리베이터 크기 재기. 살고 있는 사람과 방문 날짜 정하기', 40, 3),
  (6, '지금 집 정산', '보증금이 내 계좌에 들어오면 보태기로 한 금액을 보내고 열쇠 반납. 관리비, 공과금, 장기수선충당금 정산', 0, 3),
  (6, '전입신고', '남자친구가 세대주로 당일 신고. 내 전입 방법은 은행 답변대로. 대항력은 다음 날 0시부터', 0, 8),
  (7, '보증보험 신청', '계약자인 남자친구 이름으로 신청. 대출과 함께 가입됐는지 먼저 확인', -7, 2),
  (7, '관리비 명의 변경', '관리사무소에 입주자 카드 작성, 차량 등록', -7, 6),
  (7, '주소 변경', '둘 다 은행, 카드, 회사, 통신사, 쇼핑몰 주소 바꾸기', -7, 7)
) as d(stage, title, hint, days_before, sort_order)
where p.stage = d.stage and p.title = d.title;

insert into moving_note.papers (user_id, stage, title, hint, days_before, sort_order)
select s.user_id, d.stage, d.title, d.hint, d.days_before, d.sort_order
from moving_note.settings s
cross join (values
  (2, '대출 종류와 명의', '계약과 대출 모두 남자친구 이름으로. 나이, 소득, 무주택 조건과 둘이 살아도 되는지 은행에 확인', 49, 1),
  (2, '둘의 돈 나누기', '내가 보태는 보증금은 금액과 돌려받는 방법을 문서로 적고 계좌이체로 보내기', 49, 2),
  (2, '관리사무소 확인', '겨울 관리비, 밀린 관리비, 주차 등록 대수, 이사 날 엘리베이터 사용 규칙 묻기', 43, 8)
) as d(stage, title, hint, days_before, sort_order)
where s.is_seeded
  and not exists (select 1 from moving_note.papers p where p.user_id = s.user_id and p.stage = d.stage and p.title = d.title);

-- 3-3. 일정: 이름 1개 변경, 가구 일정 4개 추가 (18 → 22개)
update moving_note.schedules set title = '은행 대출 상담 예약 (신혼부부·청년 버팀목 비교)'
where title = '은행 대출 상담 예약';

insert into moving_note.schedules (user_id, title, days_before, sort_order)
select s.user_id, d.title, d.days_before, d.sort_order
from moving_note.settings s
cross join (values
  ('새 집 방, 현관, 엘리베이터 치수 재기', 40, 6),
  ('가구 보러 다니기, 가구 예산 정하기', 26, 11),
  ('가구 주문, 배송일 정하기 (설 연휴 전)', 21, 14),
  ('가구 배송받고 흠집 확인', -7, 22)
) as d(title, days_before, sort_order)
where s.is_seeded
  and not exists (select 1 from moving_note.schedules x where x.user_id = s.user_id and x.title = d.title);

-- 4. 첫 로그인 때 가구와 가구 예산도 함께 채우도록 바꾼다
drop function moving_note.seed_defaults(date, jsonb, jsonb, jsonb, jsonb);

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

commit;

notify pgrst, 'reload schema';
