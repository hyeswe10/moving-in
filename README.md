# 이사 노트

집을 보러 간 자리에서 폰으로 기록하고, 계약 서류와 이사 물건까지 챙기는 개인용 웹앱입니다.
React(Vite), TypeScript, SCSS, Supabase를 씁니다.

## 실행

```
npm install
npm run dev
```

Supabase를 연결하지 않으면 기록은 지금 쓰는 브라우저에만 저장됩니다. 연결한 뒤에 자동으로 옮겨지지 않습니다.

## Supabase 연결

무료 프로젝트를 아끼려고 money-tracker(우리 집 가계부)의 Supabase 프로젝트를 같이 씁니다. 웹앱은 따로이고,
이사 노트의 테이블은 모두 `moving_note` 스키마에 들어가 가계부 테이블과 섞이지 않습니다.

1. Supabase에서 **우리 집 가계부** 프로젝트를 엽니다. 엄마 가계부 프로젝트가 아닌지 확인합니다.
2. SQL Editor에 `supabase/schema.sql`을 통째로 붙여 넣고 한 번 실행합니다.
3. 프로젝트 설정의 Data API에서 **Exposed schemas**에 `moving_note`를 추가하고 저장합니다. 원래 있던 `public`은 지우지 않습니다.
4. `.env.example`을 `.env`로 복사하고, money-tracker의 `.env`에 있는 두 값을 그대로 넣습니다.
5. 가계부에서 쓰는 이메일과 비밀번호로 로그인합니다. 앱에는 가입 화면이 없고, 새 계정은 대시보드의 Authentication > Users에서 만듭니다.

로그인은 되는데 "기록을 불러오지 못했어요"가 나오면 2번과 3번을 먼저 확인하세요.

### 이미 schema.sql을 실행했다면

`supabase/migrations/` 안의 파일을 번호 순서대로 SQL Editor에 붙여 넣고 한 번씩 실행합니다. **앱을 새로 올리기 전에** 실행해야 합니다. 실행하지 않으면 새 앱이 특약 문구 테이블을 찾지 못해 기록을 불러오지 못합니다.

- `002_paper_deadlines_and_clauses.sql`: 계약·서류의 '언제까지' 날짜와 특약 문구 8개
- `003_furniture_and_conditions.sql`: 가구 탭과 가구 예산, 집 조건과 전용면적. 기본 이름 그대로인 계약·서류와 일정 항목도 추가사항 1~3에 맞게 고칩니다 (직접 이름을 바꾼 항목은 그대로 둡니다)

로그인 계정, 인증 설정, 무료 용량은 두 앱이 함께 씁니다. 가계부 프로젝트를 지우면 이사 노트 기록도 사라집니다.

## 디자인

색, 글자, 간격, 버튼 모양의 기준은 `DESIGN.md`에 있습니다. 화면을 고칠 때 먼저 읽고, 값을 바꾸면 `src/styles/main.scss` 맨 위의 값도 함께 고칩니다.

## 확인

```
npm test        # 날짜, 금액, 자동 저장 규칙
npm run lint
npm run build
```

Windows에서 `Vitest failed to find the runner` 오류가 나면 터미널 경로가 소문자 `c:`로 시작하는지 보세요.
`cd C:\...`처럼 대문자로 다시 들어가면 됩니다.

## 배포

`main` 브랜치에 push하면 GitHub Actions가 검사하고 빌드해서 GitHub Pages에 올립니다. 처음 한 번만 저장소에서 아래를 설정합니다.

1. Settings > Pages > Source를 **GitHub Actions**로 바꿉니다.
2. Settings > Secrets and variables > Actions에 `.env`의 두 값을 `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`라는 이름으로 등록합니다.
