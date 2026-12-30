---
name: 이사 노트
description: 집을 보러 간 자리에서 한 손으로 기록하는 개인용 웹앱. 흰 카드, 또렷한 파랑, 큰 글자.
colors:
  primary: '#1D5BD8'
  primary-strong: '#1546AD'
  primary-soft: '#E8EFFD'
  on-primary: '#FFFFFF'
  surface-base: '#F3F5F9'
  surface-raised: '#FFFFFF'
  ink: '#16181D'
  ink-sub: '#535A67'
  line: '#E4E7ED'
  control: '#8A919E'
  danger: '#C92A2A'
  danger-soft: '#FDECEC'
typography:
  display:
    fontFamily: Pretendard Variable
    fontSize: 52px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.02em
  page-title:
    fontFamily: Pretendard Variable
    fontSize: 26px
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: -0.02em
  price:
    fontFamily: Pretendard Variable
    fontSize: 23px
    fontWeight: 800
    lineHeight: 1.3
    letterSpacing: -0.01em
  card-title:
    fontFamily: Pretendard Variable
    fontSize: 19px
    fontWeight: 700
    lineHeight: 1.4
  item:
    fontFamily: Pretendard Variable
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.45
  body:
    fontFamily: Pretendard Variable
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.5
  sub:
    fontFamily: Pretendard Variable
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 8px
  md: 12px
  lg: 20px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 12px
  '4': 16px
  '5': 20px
  '6': 28px
components:
  page:
    backgroundColor: '{colors.surface-base}'
    textColor: '{colors.ink}'
  card:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink}'
    rounded: '{rounded.lg}'
    padding: '{spacing.5}'
  card-note:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink-sub}'
    typography: '{typography.sub}'
  dday-card:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    rounded: '{rounded.lg}'
  button-primary:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
    typography: '{typography.item}'
    rounded: '{rounded.md}'
    height: 54px
  button-primary-active:
    backgroundColor: '{colors.primary-strong}'
    textColor: '{colors.on-primary}'
  button-danger:
    backgroundColor: '{colors.danger}'
    textColor: '{colors.on-primary}'
  choice:
    backgroundColor: '{colors.surface-base}'
    textColor: '{colors.ink-sub}'
    rounded: '{rounded.md}'
    height: 48px
  choice-good:
    backgroundColor: '{colors.primary}'
    textColor: '{colors.on-primary}'
  choice-ok:
    backgroundColor: '{colors.ink-sub}'
    textColor: '{colors.on-primary}'
  choice-bad:
    backgroundColor: '{colors.danger}'
    textColor: '{colors.on-primary}'
  badge-good:
    backgroundColor: '{colors.primary-soft}'
    textColor: '{colors.primary-strong}'
    rounded: '{rounded.sm}'
  badge-bad:
    backgroundColor: '{colors.danger-soft}'
    textColor: '{colors.danger}'
    rounded: '{rounded.sm}'
  input:
    backgroundColor: '{colors.surface-raised}'
    textColor: '{colors.ink}'
    typography: '{typography.body}'
    rounded: '{rounded.md}'
    height: 52px
  checkbox:
    backgroundColor: '{colors.control}'
    rounded: '{rounded.sm}'
    size: 26px
  divider:
    backgroundColor: '{colors.line}'
    height: 1px
---

## Brand & Style

집을 보는 자리는 바쁘고, 한 손은 비어 있지 않습니다. 그래서 이 앱은 **누를 곳이 바로 보이고, 흘깃 봐도 읽히는 것**을 먼저 챙깁니다. 회색 바탕 위에 흰 카드를 놓아 내용을 나누고, 색은 파랑 하나만 씁니다.

예쁨은 장식이 아니라 정돈에서 나옵니다. 넉넉한 여백, 크기 차이가 분명한 글자, 직접 찍은 집 사진이 화면을 채웁니다. 뜻 없는 그림이나 무늬는 넣지 않습니다.

## Colors

- **파랑 `primary`**: 누를 수 있는 것, 고른 것, 끝난 만큼 찬 막대. 단순히 꾸미려고 쓰지 않습니다. 홈의 D-day 카드만 예외로, 화면에서 가장 중요한 한 가지를 보여줍니다.
- **연파랑 `primary-soft`**: 아이콘 바탕, "좋음" 배지, 비교 표에서 서로 다른 줄.
- **빨강 `danger`**: "나쁨", 기한이 지난 일, 저장 실패, 삭제. 이 네 가지에만 씁니다.
- **회색 `ink-sub`**: 설명 글자. 흰 카드와 회색 바탕 양쪽에서 대비 4.5:1을 넘는 색이라 더 흐린 회색으로 바꾸지 않습니다.
- **`control`**: 체크 상자와 입력 칸의 테두리. 누를 곳의 윤곽이라 `line`보다 진합니다.

## Typography

글꼴은 Pretendard 하나이고, 역할은 크기와 굵기로 구분합니다. 본문은 17px, 설명은 15px이며 **하단 탭 이름(14px)을 빼고 15px보다 작은 글자는 쓰지 않습니다.** 숫자가 세로로 나란한 곳은 폭이 같은 숫자를 씁니다.

`display`는 홈의 D-day에만 씁니다. 집 카드에서는 이름보다 가격이 큽니다. 집끼리 견줄 때 먼저 찾는 값이기 때문입니다.

## Layout & Spacing

간격은 4 / 8 / 12 / 16 / 20 / 28px만 씁니다. 화면 옆 여백은 16px, 카드 안쪽은 20px, 카드 사이는 12px입니다.

폰은 한 줄로 쌓고, 폭 900px부터 왼쪽 메뉴와 2~3단 배치로 바뀝니다. 폭 360px에서 옆으로 밀리지 않아야 합니다. 화면의 주된 버튼은 엄지가 닿는 아래쪽에 고정합니다.

## Elevation & Depth

그림자는 쓰지 않습니다. 회색 바탕과 흰 카드의 밝기 차이로 층을 나눕니다. 화면 위에 뜨는 창은 뒤를 어둡게 덮어 구분합니다.

## Shapes

- `lg` 20px: 카드와 창
- `md` 12px: 버튼, 입력 칸, 사진
- `sm` 8px: 배지, 체크 상자
- `full`: 진행 막대에만

안쪽 모서리는 바깥쪽보다 항상 덜 둥급니다.

## Components

- **D-day 카드**: 파란 바탕에 남은 날을 `display`로, 아래에 전체 할 일의 진행 막대를 둡니다.
- **진행 줄**: 연파랑 아이콘, 이름, 막대, `끝낸 수/전체 수`. 줄 전체를 눌러 이동합니다.
- **집 카드**: 왼쪽에 첫 사진(없으면 집 아이콘), 오른쪽에 이름, 가격, 동·호수, 배지.
- **배지**: 개수가 0이면 색을 빼고 회색으로 둡니다. 빨강은 실제로 나쁜 점이 있을 때만 보입니다.
- **고르기 버튼**: 좋음은 파랑, 보통은 회색, 나쁨은 빨강. 색만으로 구분하지 않도록 글자를 항상 함께 둡니다.
- **할 일 줄**: 체크 상자를 포함해 높이 56px 이상. 끝낸 일은 회색 글자로 바뀝니다.
- **빈 화면**: 무엇을 하면 되는지 한 문장과 버튼 하나.

## Do's and Don'ts

- 누를 수 있는 것은 높이 44px 이상으로 만든다.
- 한 화면에 꽉 찬 파란 버튼은 하나만 둔다.
- 입력 글자는 16px 이상으로 둔다. 더 작으면 아이폰에서 화면이 확대된다.
- 카드 안에 카드를 넣지 않는다.
- 장식용 그림, 그러데이션, 그림자를 넣지 않는다.
- 설명 글자를 더 흐리게 하지 않는다.
- 새 색이 필요하면 화면에 바로 쓰지 말고 이 파일과 `src/styles/main.scss`의 값을 함께 고친다.
