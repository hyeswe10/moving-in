-- 이사 노트 2차 변경: 계약·서류의 '언제까지' 날짜와 특약 문구.
-- 이미 schema.sql을 실행한 프로젝트에서 Supabase SQL Editor에 통째로 붙여 넣고 한 번 실행합니다.
-- 중간에 오류가 나면 아무것도 바뀌지 않습니다. 새로 만드는 프로젝트는 schema.sql만 실행하면 됩니다.
begin;

-- 1. 계약·서류에 마감일 칸을 더한다 (일정과 같은 방식: 비어 있으면 이사 날짜에서 계산)
alter table moving_note.papers add column days_before int, add column due_date date;

-- 이미 채워 둔 기본 항목에 날짜를 넣는다. 직접 고친 이름의 항목은 날짜 없이 남는다
update moving_note.papers p set days_before = d.days_before
from (values
  (1, '해지 통보 기록', 57),
  (1, '계약 종료일', 57),
  (1, '보증금 반환 약속', 57),
  (1, '기존 전세대출', 49),
  (1, '보증금을 못 받을 때', null),
  (2, '등기부등본', 43),
  (2, '건축물대장', 43),
  (2, '주변 시세', 43),
  (2, '집주인 세금 체납', 43),
  (2, '선순위 보증금', 43),
  (2, '은행 대출 상담', 43),
  (3, '내 신분증·도장', 43),
  (3, '등기부 다시 확인', 42),
  (3, '집주인 본인 확인', 42),
  (3, '중개사 서류', 42),
  (3, '대출 특약', 42),
  (3, '근저당 특약', 42),
  (3, '계약금 이체', 42),
  (4, '임대차 신고', 39),
  (4, '확정일자', 39),
  (4, '국세·지방세 열람', 39),
  (4, '전세대출 신청', 37),
  (4, '대출 서류', 37),
  (4, 'HUG 사전한도심사', 14),
  (5, '이사업체 견적', 37),
  (5, '엘리베이터·사다리차', 21),
  (5, '가구 치수', 21),
  (5, '인터넷·에어컨 이전', 21),
  (5, '입주청소', 21),
  (5, '대형폐기물 신고', 7),
  (5, '도시가스', 7),
  (5, '이체 한도', 7),
  (5, '냉장고 비우기', 1),
  (6, '등기부 마지막 확인', 0),
  (6, '빈 집 상태 촬영', 0),
  (6, '지금 집 정산', 0),
  (6, '잔금 영수증', 0),
  (6, '열쇠·비밀번호', 0),
  (6, '계량기 사진', 0),
  (6, '짐 파손 확인', 0),
  (6, '전입신고', 0),
  (7, '등기부 다시 확인', -4),
  (7, '보증보험 신청', -7),
  (7, '하자 알리기', -4),
  (7, '현관 비밀번호 변경', -1),
  (7, '우편물 주소 이전', -7),
  (7, '관리비 명의 변경', -7),
  (7, '주소 변경', -7)
) as d(stage, title, days_before)
where p.stage = d.stage and p.title = d.title;

-- 2. 특약 문구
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

alter table moving_note.clauses enable row level security;
revoke all on moving_note.clauses from anon;
grant select, insert, update, delete on moving_note.clauses to authenticated;
create policy "own clauses" on moving_note.clauses for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 이미 기본 항목을 받은 사용자에게 특약 문구 8개를 채운다
insert into moving_note.clauses (user_id, default_key, is_required, title, body, sort_order)
select s.user_id, c.default_key, c.is_required, c.title, c.body, c.sort_order
from moving_note.settings s
cross join (values
  ('no_new_mortgage', true, '근저당 금지', '임대인은 계약일부터 임차인의 전입신고일 다음 날까지 이 주택에 근저당권 등 새로운 권리를 설정하지 않는다. 이를 어기면 임차인은 계약을 해제할 수 있고, 임대인은 받은 돈 전액을 즉시 반환하고 손해를 배상한다.', 1),
  ('loan_denied', true, '대출이 안 될 때', '임차인의 전세자금대출이 승인되지 않으면 이 계약은 해제되며, 임대인은 계약금 전액을 O일 안에 반환한다.', 2),
  ('guarantee_denied', true, '보증보험이 안 될 때', '임대인은 전세보증금 반환보증 가입에 협조한다. 임대인 또는 주택의 사유로 가입이 거절되면 임차인은 계약을 해제할 수 있고, 임대인은 받은 돈 전액을 즉시 반환한다.', 3),
  ('hidden_debt', true, '세금 체납·숨은 보증금', '임대인이 알리지 않은 세금 체납이나 선순위 보증금이 확인되면, 임차인은 위약금 없이 계약을 해제할 수 있다.', 4),
  ('clear_mortgage', false, '기존 근저당 말소', '임대인은 잔금을 받는 즉시 기존 근저당권(채권최고액 O원)을 전액 상환하고 말소를 신청하며, 접수증을 당일 임차인에게 준다.', 5),
  ('repair_before', false, '입주 전 수리', '임대인은 입주 전까지 OO을 임대인 비용으로 수리한다.', 6),
  ('repair_after', false, '입주 후 고장', '보일러, 누수, 배관 등 주요 설비의 고장은 임차인의 잘못이 아니면 임대인이 수리한다.', 7),
  ('return_deposit', false, '나갈 때 보증금', '임대인은 계약이 끝나면 새 임차인을 구했는지와 관계없이 보증금을 반환한다.', 8)
) as c(default_key, is_required, title, body, sort_order)
where s.is_seeded;

-- 3. 첫 로그인 때 특약 문구도 함께 채우도록 바꾼다
drop function moving_note.seed_defaults(date, jsonb, jsonb, jsonb);

create function moving_note.seed_defaults(p_move_date date, p_schedules jsonb, p_papers jsonb, p_items jsonb, p_clauses jsonb)
returns void language plpgsql security invoker set search_path = moving_note as $$
begin
  insert into settings (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  update settings set is_seeded = true, move_date = coalesce(move_date, p_move_date)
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
end $$;

revoke execute on function moving_note.seed_defaults(date, jsonb, jsonb, jsonb, jsonb) from public, anon;
grant execute on function moving_note.seed_defaults(date, jsonb, jsonb, jsonb, jsonb) to authenticated;

commit;

notify pgrst, 'reload schema';
