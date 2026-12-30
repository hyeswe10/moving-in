---
name: 이사 노트
description: 집을 보러 간 자리에서 한 손으로 기록하는 개인용 웹앱. 회색 바탕에 흰 카드, 또렷한 파랑 하나, 폰 한 화면에 알맞은 글자.
references:
  - id: ohouse
    source: https://oh-my-design.kr/ko/design-systems/ohouse
    read: 2026-12-30
    took: Pretendard Variable 한 가지 글꼴, 본문 15px, 모든 글자 -0.3px(약 -0.02em) 자간
  - id: toss
    source: https://oh-my-design.kr/ko/design-systems/toss
    read: 2026-12-30
    took: 회색 10단계 중 5단계(grey100·200·300·500·700·900), 글자 크기 단계(t3 22 · t4 20 · t5 17 · t6 15 · t7 13 · st13 11)와 줄 높이 1.5, 버튼 모서리 10~16px
  - note: 두 회사의 공개 화면을 oh-my-design이 측정한 값입니다. 회사가 만들거나 승인한 자료가 아니며, 로고·브랜드 색·글꼴(Toss Product Sans)은 쓰지 않습니다.
colors:
  primary: '#1D5BD8'
  primary-strong: '#1546AD'
  primary-soft: '#EBF1FD'
  on-primary: '#FFFFFF'
  surface-base: '#F2F4F6'
  surface-raised: '#FFFFFF'
  surface-sunken: '#F9FAFB'
  ink: '#191F28'
  ink-sub: '#4E5968'
  ink-faint: '#8B95A1'
  line: '#E5E8EB'
  line-strong: '#D1D6DB'
  danger: '#D22030'
  danger-soft: '#FFEEEE'
typography:
  display:
    fontFamily: Pretendard Variable
    fontSize: 40px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.03em
  page-title:
    fontFamily: Pretendard Variable
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: -0.02em
  price:
    fontFamily: Pretendard Variable
    fontSize: 20px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: -0.02em
  card-title:
    fontFamily: Pretendard Variable
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.5
    letterSpacing: -0.02em
  item:
    fontFamily: Pretendard Variable
    fontSize: 15px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: -0.02em
  body:
    fontFamily: Pretendard Variable
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: -0.02em
  sub:
    fontFamily: Pretendard Variable
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: -0.01em
  input:
    fontFamily: Pretendard Variable
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
  tab:
    fontFamily: Pretendard Variable
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: 6px
  md: 12px
  lg: 16px
  sheet: 20px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 24px
components:
  page:
    backgroundColor: '{colors.surface-base}'
    textColor: '{colors.ink}'
  card:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    padding: '{spacing.4}'
  dday-card:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    rounded: '{rounded.lg}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    rounded: '{rounded.md}'
    height: 52px
  button-primary-active:
    backgroundColor: '{colors.primary-strong}'
    textColor: '{colors.on-primary}'
  button-secondary:
    backgroundColor: '{colors.primary-soft}'
    textColor: '{colors.primary-strong}'
    rounded: '{rounded.md}'
    height: 46px
  button-danger:
    backgroundColor: '{colors.danger}'
    textColor: '{colors.on-primary}'
  choice:
    backgroundColor: '{colors.surface-base}'
    textColor: '{colors.ink-sub}'
    rounded: '{rounded.md}'
    height: 44px
  choice-good:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
  choice-ok:
    backgroundColor: '{colors.ink-sub}'
    textColor: '{colors.on-primary}'
  choice-bad:
    backgroundColor: '{colors.danger}'
    textColor: '{colors.on-primary}'
  chip:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink-sub}'
    rounded: '{rounded.full}'
    height: 36px
  chip-pressed:
    backgroundColor: '{colors.primary-soft}'
    textColor: '{colors.primary-strong}'
  fit-on:
    backgroundColor: '{colors.primary-soft}'
    textColor: '{colors.primary-strong}'
    rounded: '{rounded.sm}'
  fit-off:
    backgroundColor: '{colors.danger-soft}'
    textColor: '{colors.danger}'
    rounded: '{rounded.sm}'
  input:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink}'
    typography: '{typography.input}'
    rounded: '{rounded.md}'
    height: 48px
  checkbox:
    backgroundColor: '{colors.ink-faint}'
    rounded: '{rounded.sm}'
    size: 22px
  divider:
    backgroundColor: '{colors.line}'
    height: 1px
---

## Overview

집을 보는 자리는 바쁘고, 한 손은 비어 있지 않습니다. 그래서 이 앱은 **누를 곳이 바로 보이고, 흘깃 봐도 읽히는 것**을 먼저 챙깁니다. 회색 바탕 위에 흰 카드를 놓아 내용을 나누고, 색은 파랑 하나만 씁니다.

예쁨은 장식이 아니라 정돈에서 나옵니다. 넉넉한 여백, 크기보다 굵기와 색으로 나눈 글자, 직접 찍은 집 사진이 화면을 채웁니다.

### 참고한 디자인 (oh-my-design)

[oh-my-design](https://oh-my-design.kr)이 실제 서비스의 공개 화면에서 측정한 값 가운데, 폰에서 오래 읽기 좋은 두 곳의 값을 골라 썼습니다. 어느 한 회사처럼 보이게 하지 않으려고 **측정된 크기와 회색만** 가져오고, 브랜드 색과 로고, 전용 글꼴은 가져오지 않았습니다.

| 가져온 것 | 참고한 곳 | 이 앱에서 |
| --- | --- | --- |
| 글꼴 한 가지와 본문 크기 | 오늘의집: Pretendard Variable, 본문 15px, 자간 -0.3px | 같은 글꼴, 본문 15px, 자간 -0.02em |
| 글자 크기 단계와 줄 높이 | 토스 TDS: 22 / 20 / 17 / 15 / 13 / 11px, 줄 높이 1.5 | 화면 제목 22, 가격 20, 카드 제목 17, 본문 15, 설명 13, 탭 11 |
| 회색 단계 | 토스 TDS grey 100·200·300·500·700·900 | 바탕, 줄, 입력 칸 테두리, 아이콘, 설명, 본문 |
| 버튼 모서리 | 토스 TDS 버튼 10~16px | 버튼과 입력 칸 12px, 카드 16px |

**파랑은 우리 것을 그대로 둡니다.** 참고한 두 곳의 파랑(`#3182F6`, `#00A1FF`)은 흰 바탕 위 글자로 쓰면 대비가 3.7:1, 2.8:1이라, 글자 버튼과 링크가 많은 이 앱에는 약 6:1인 `#1D5BD8`이 맞습니다.

## Colors

- **파랑 `primary`**: 누를 수 있는 것, 고른 것, 끝난 만큼 찬 막대. 꾸밈으로 쓰지 않습니다. 홈의 D-day 카드만 예외로, 화면에서 가장 중요한 한 가지를 보여줍니다.
- **연파랑 `primary-soft`**: 아이콘 바탕, 좋음 배지, 조건에 맞음, 합의한 특약, 비교 표에서 서로 다른 줄.
- **빨강 `danger`**: 나쁨, 기한이 지난 일, 조건을 벗어난 이유, 예산 초과, 저장 실패, 삭제. 이 여섯 가지에만 씁니다. 토스의 red700 단계로, 흰 바탕 위 글자 대비가 5:1을 넘습니다.
- **`ink-sub`**: 설명 글자. 흰 카드에서 7:1, 회색 바탕에서 6.4:1입니다. 더 흐리게 바꾸지 않습니다.
- **`ink-faint`**: 아이콘, 체크 상자 테두리, 입력 칸 안내 글자처럼 **읽지 않아도 되는 것**에만 씁니다. 대비가 3:1이라 뜻이 있는 글자에는 쓰지 않습니다.
- **`line` / `line-strong`**: 줄 나누기와 입력 칸 테두리. 누를 곳의 윤곽은 `line-strong`으로 조금 진하게 둡니다.

## Typography

글꼴은 Pretendard 하나이고, 역할은 **크기보다 굵기와 색**으로 먼저 구분합니다. 모든 글자를 크고 진하게 하면 무엇이 중요한지 보이지 않습니다.

| 역할 | 크기 / 굵기 | 쓰는 곳 |
| --- | --- | --- |
| `display` | 40px / 700 (PC 52px) | 홈의 D-day 하나 |
| `page-title` | 22px / 700 (PC 24px) | 화면 맨 위 제목 |
| `price` | 20px / 700 | 집 카드의 보증금, 남은 예산 같은 큰 금액 |
| `card-title` | 17px / 700 | 카드와 접는 묶음의 제목 |
| `item`, `body` | 15px / 500·400 | 할 일·항목 이름, 본문 |
| `sub` | 13px / 400, `ink-sub` | 날짜, 설명, 개수 |
| `input` | 16px / 400 | 입력 칸 |
| `tab` | 11px / 500 | 하단 탭 이름 |

- **입력 칸만 16px**입니다. 더 작으면 아이폰에서 입력할 때 화면이 확대됩니다.
- 13px보다 작은 글자는 하단 탭 이름(11px), 배지·태그(11~12px), 화면 맨 아래 안내(12px)에만 씁니다.
- 굵기는 700이 가장 진합니다. 800은 쓰지 않습니다.
- 금액처럼 세로로 견주는 숫자는 폭이 같은 숫자(`tabular-nums`)를, 홀로 큰 금액 하나는 기본 숫자를 씁니다.
- 한글은 띄어쓰기에서만 줄을 바꿉니다 (`word-break: keep-all`).
- 끝낸 일은 회색 글자에 가운데 줄을 긋습니다.

집 카드에서는 이름보다 가격이 큽니다. 집끼리 견줄 때 먼저 찾는 값이기 때문입니다.

## Layout

간격은 4 / 8 / 12 / 16 / 20 / 24px을 씁니다. 화면 옆 여백은 16px, 카드 안쪽은 16px, 카드 사이는 10px입니다. 폰 한 화면에 할 일이 6~7줄은 보이도록 줄 높이를 48px 안팎으로 둡니다.

폰은 한 줄로 쌓고, 폭 900px부터 왼쪽 메뉴와 2~3단 배치로 바뀝니다. **폭 360px에서 옆으로 밀리지 않고, 하단 탭 글자가 겹치지 않아야 합니다.** 화면의 주된 버튼은 엄지가 닿는 아래쪽에 고정합니다.

하단 탭은 홈, 집, 계약, 물건, 비용 5개입니다. 좁은 폰에 맞게 탭 이름은 두 글자 안으로 줄입니다. 가구는 이사 물건과 함께 **물건** 탭 안에 있습니다. 한 번에 사는 물건을 한곳에서 보려는 것이고, 데이터는 가구와 물건으로 따로 저장합니다.

## Elevation & Depth

그림자는 쓰지 않습니다. 회색 바탕과 흰 카드의 밝기 차이로 층을 나눕니다. 화면 위에 뜨는 창은 뒤를 어둡게 덮어 구분합니다.

## Shapes

- `sheet` 20px: 아래에서 올라오는 창
- `lg` 16px: 카드
- `md` 12px: 버튼, 입력 칸, 사진, 카드 안의 칸(특약 문구)
- `sm` 6px: 배지, 태그, 체크 상자
- `full`: 진행 막대와 칩

안쪽 모서리는 바깥쪽보다 항상 덜 둥급니다.

## Components

- **D-day 카드**: 파란 바탕에 남은 날을 `display`로, 아래에 전체 할 일의 진행 막대를 둡니다.
- **진행 줄**: 연파랑 아이콘, 이름, 막대, `끝낸 수/전체 수`. 줄 전체를 눌러 이동합니다.
- **집 카드**: 왼쪽에 첫 사진(없으면 집 아이콘), 오른쪽에 이름, 가격, 동·호수, 평수·전용면적, 조건 태그, 배지.
- **조건 태그**: 우리 조건에 모두 맞으면 연파랑 `✓ 조건에 맞음`, 벗어나면 빨강으로 `보증금 2,000만 원 초과`, `3평 작음`처럼 이유를 하나씩. 전용면적이 85㎡를 넘으면 `버팀목 면적 기준 초과`. 보증금이나 평수가 비어 있으면 아무것도 보이지 않습니다.
- **우리 조건 줄**: 집 목록 맨 위의 흰 줄 하나. `보증금 3억 원 이하 · 21~32평`을 보여주고, 누르면 고치는 창이 뜹니다. 옆의 칩으로 조건에 맞는 집만 거릅니다.
- **배지**: 개수가 0이면 색을 빼고 회색으로 둡니다. 빨강은 실제로 나쁜 점이 있을 때만 보입니다.
- **고르기 버튼**: 좋음은 파랑, 보통은 회색, 나쁨은 빨강. 색만으로 구분하지 않도록 글자를 항상 함께 둡니다.
- **보기 고르기** (일정의 남은 일 / 완료 / 전체, 물건의 가구 / 살 것 / 가져갈 것 / 버릴 것): 회색 홈 안에서 흰 칸이 움직이는 모양. 고른 보기는 주소(`/items?view=buy`)에 남아 다른 화면에서 바로 그 보기로 들어올 수 있습니다.
- **할 일 줄**: 체크 상자를 포함해 높이 48px 이상. 끝낸 일은 회색 글자에 가운데 줄.
- **계약·서류 줄**: 설명 줄 맨 앞에 `1/14까지`를 조금 진하게 붙입니다. 지난 항목은 날짜만 빨강, 날짜가 없으면 `필요할 때`. 묶음 제목 아래에는 그 단계에서 가장 늦은 날짜를 둡니다.
- **특약 문구**: 회색 칸 하나가 문구 하나. 왼쪽 체크로 골라 한 번에 복사하고, 아래 칩으로 `합의됨`과 `복사`를 누릅니다. 합의한 문구는 연파랑 바탕이 됩니다.
- **예산 카드** (물건 탭의 가구): 맨 위에 남은 예산을 `price` 크기로, 아래에 가구 예산과 가구 합계, 진행 막대. 예산을 넘으면 `120,000원 초과`처럼 빨강으로 적고 막대도 빨강이 됩니다. 예산이 없으면 `예산 정하기` 버튼만 둡니다.
- **가구 줄**: 이름 옆에 상태 태그(보는 중 회색, 결정 연파랑, 구매 완료 파랑), 아래에 크기·배송일·메모, 오른쪽에 금액. 금액이 없으면 파랑 `금액 적기`.
- **빠른 추가**: 이름 칸과 금액 칸, `추가` 버튼을 한 줄에. Enter로 바로 추가됩니다.
- **칩**: 높이 36px의 둥근 작은 버튼. 눌린 상태는 연파랑. 터치 영역은 위아래로 넓혀 44px을 지킵니다.
- **빈 화면**: 무엇을 하면 되는지 한 문장과 버튼 하나.

## Do's and Don'ts

- 누를 수 있는 것은 높이(터치 영역) 44px 이상으로 만든다.
- 한 화면에 꽉 찬 파란 버튼은 하나만 둔다.
- 입력 글자는 16px 이상으로 둔다.
- 카드 안에 카드를 넣지 않는다. 카드 안을 나눌 때는 회색 칸(`surface-base`)을 쓴다.
- 장식용 그림, 그러데이션, 그림자를 넣지 않는다.
- 설명 글자를 `ink-faint`로 흐리게 하지 않는다.
- 참고한 회사의 로고, 브랜드 색, 전용 글꼴, 문구를 가져오지 않는다.
- 새 색이 필요하면 화면에 바로 쓰지 말고 이 파일과 `src/styles/main.scss`의 값을 함께 고친다.
