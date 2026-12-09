# FC TACTICS 디자인 가이드

> 화면을 고치거나 새 컴포넌트를 만들 때 이 문서를 기준으로 한다.
> AI 도구(Copilot, Claude Code 등)에 작업을 맡길 때도 이 파일을 함께 읽게 한다.
> 토큰 값의 정본은 `src/index.css`의 `:root`다. 이 문서와 다르면 코드를 따르고 문서를 고친다.

<br />

## 1. Brand & Style

**"어두운 경기장 위에 숫자만 빛난다."**

- **다크 단일 테마.** 게임 전적 사이트답게 어두운 캔버스를 기본으로 하고, 라이트 모드는 두지 않는다.
- **네온 그린은 신호다.** 1차 버튼, 선택된 탭, 승리, 핵심 숫자처럼 "여기를 보라"는 곳에만 쓴다.
- **깊이는 그림자가 아니라 면의 밝기로.** 캔버스 → 카드 → 타일 순서로 한 단계씩 밝아진다.
- **눌리는 것은 알약, 담는 것은 둥근 사각.** 버튼·탭·검색창은 알약, 카드·패널은 8~12px 모서리.

> 참고: 다크 캔버스 + 네온 강조 + 알약 버튼 + Pretendard 조합은 [치지직 design.md](https://www.getdesign.kr/services/chzzk)의 시각 처리를 참고했다. 색값과 컴포넌트는 FC TACTICS에 맞게 새로 정했고, 방송 전용 요소(LIVE 배지, 후원 등)는 가져오지 않았다.

<br />

## 2. Colors

Tailwind 클래스 이름은 `@theme`에서 연결해 두었다. 예: `bg-surface-1`, `text-fg-tertiary`, `border-line`, `text-brand`.

### 브랜드

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `brand` | `#2CF0A6` | 1차 버튼 면, 선택된 탭, 승리, 강조 글자, 차트 막대 |
| `brand-strong` | `#1FCB89` | 1차 버튼 hover, 입력창 포커스 테두리 |
| `brand-weak` | `#0F3D2D` | 브랜드 칩 hover 배경, 챗봇 아바타 배경 |
| `brand-weakest` | `#0B2A20` | 아주 옅은 브랜드 배경 |

브랜드 면 위의 글자는 흰색이 아니라 `primary-foreground`(`#06120D`, 거의 검정)를 쓴다.

### 면 (어두운 순서)

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `canvas` | `#0E1012` | 페이지 배경, 챗봇 메시지 영역 |
| `surface-1` | `#16181B` | 카드, 패널, 검색창 |
| `surface-2` | `#1E2124` | 카드 안 타일, 2차 버튼, 미선택 탭, 봇 말풍선 |
| `surface-3` | `#2A2E33` | hover, 출처 칩 |

### 글자

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `fg` | `#F5F7FA` | 제목, 핵심 숫자 |
| `fg-secondary` | `#D7DCE4` | 일반 텍스트 |
| `fg-tertiary` | `#9AA3B2` | 라벨, 날짜, 설명 (보조 정보는 여기까지) |
| `fg-weak` | `#6A7282` | placeholder, 비활성, 구분 기호. **읽어야 하는 정보에는 쓰지 않는다** |

### 테두리 · 결과

| 토큰 | 값 | 쓰는 곳 |
|---|---|---|
| `line` | `#26292E` | 카드 테두리, 구분선 |
| `line-strong` | `#383C42` | 입력창, 2차 버튼 외곽선 |
| `win` | = `brand` | 승 |
| `lose` | `#FF5C61` | 패, 에러 |
| `draw` | = `fg-tertiary` | 무 |

### 고정 색 (테마와 무관)

| 대상 | 값 |
|---|---|
| 잔디 줄무늬 | `#123F2B` / `#164A33` 번갈아 |
| 선수 카드 | `bg-black/60` + `border-white/10` |
| 포지션 배지 | GK `amber-500` · 수비 `blue-600` · 미드 `emerald-600` · 공격 `red-600` (`constants/position.ts`) |
| 평점 팀 내 최고 / 최저 | `amber-300` / `rose-400` |
| 서버 준비 중 점 | `amber-300` |

<br />

## 3. Typography

글꼴은 **Pretendard Variable** 하나만 쓴다 (`pretendard` 패키지, 가변 서브셋). 기본 자간 `-0.01em`.

| 단계 | 클래스 | 쓰는 곳 |
|---|---|---|
| Display | `text-3xl sm:text-5xl font-extrabold tracking-tight` | 홈 메인 문구 |
| Page title | `text-2xl sm:text-3xl font-extrabold tracking-tight` | 구단주 닉네임 |
| Section | `text-lg font-bold` | "플레이 스타일", "최근 매치 기록" |
| Body | `text-sm` ~ `text-[15px]` | 본문, 매치 상대 이름, 챗봇 |
| Caption | `text-xs text-fg-tertiary` | 날짜, 라벨, 섹션 옆 보조 설명 |
| Number | `font-bold`~`font-extrabold tabular-nums` | 스코어, 통계, 평점 |

- **최소 글자 크기는 12px(`text-xs`)이다.**
  - 예외: 경기장 위 선수 카드는 공간이 좁아 `text-[10px]`까지 허용한다. 그보다 작게는 쓰지 않는다.
- 나란히 바뀌는 숫자에는 `tabular-nums`를 붙여 자리가 흔들리지 않게 한다.

<br />

## 4. Layout & Spacing

### 컨테이너

- 헤더와 본문 모두 `mx-auto max-w-6xl px-4 sm:px-6` — **로고와 콘텐츠의 왼쪽 끝이 맞아야 한다.**
- 본문 세로 여백 `py-8 sm:py-10`, 헤더 높이 60px(`h-15`).
- 페이지 전체를 감싸는 큰 흰 카드는 두지 않는다. 섹션마다 필요한 카드만 쓴다.

### 간격

| 용도 | 값 |
|---|---|
| 아이콘과 글자 | `gap-1.5` ~ `gap-2` |
| 탭·칩 사이 | `gap-2` |
| 리스트 아이템 사이 | `space-y-2` |
| 카드 안쪽 | `p-4 sm:p-6` |
| 섹션 사이 | `space-y-8` |

<br />

## 5. Shape & Elevation

| 대상 | 모서리 |
|---|---|
| 버튼, 탭, 검색창, 칩 | `rounded-full` (알약) |
| 큰 패널 (챗봇 위젯) | `rounded-2xl` |
| 카드 (차트, 매치) | `rounded-xl` |
| 타일, 경기장 | `rounded-lg` |
| 등급·라벨 배지 | `rounded` (4px) |

- 그림자는 **떠 있는 요소에만**: 챗봇 위젯 `shadow-2xl shadow-black/60`, 챗봇 버튼 `shadow-lg shadow-brand/25`.
- 나머지는 `border-line` 테두리와 면 밝기로 구분한다.

<br />

## 6. Components

| 컴포넌트 | 규칙 |
|---|---|
| **1차 버튼** | `<Button>` 기본 variant. 브랜드 면 + 검정 글자, hover `brand-strong`. 한 화면에 하나 |
| **2차 버튼** | `<Button variant="secondary">`. `surface-2` 면, hover `surface-3` |
| **검색창** | 알약. `surface-1` + `line-strong` 테두리, 포커스 시 테두리 `brand-strong`. 오른쪽 끝에 1차 버튼 |
| **탭 (경기 유형)** | 알약 `h-9`. 선택 = 브랜드 면, 미선택 = `surface-2` + `fg-tertiary`. 모바일은 한 줄 가로 스크롤 |
| **라벨 배지** (등급, 홈 상단 문구) | 4px 모서리, `brand-strong/40` 외곽선 + `brand` 글자, 배경 없음 |
| **카드** | `bg-surface-1 border border-line rounded-xl` |
| **통계 타일** | `bg-surface-2 rounded-lg`, 라벨 `text-xs fg-tertiary` 위 / 값 `text-lg font-bold tabular-nums` 아래 |
| **매치 행** | 왼쪽 결과 색 띠(4px) → 결과 글자 → 상대·날짜 → 스코어 → 펼침 화살표. 행 전체가 `<button aria-expanded>` |
| **선수 카드** | 포지션·강화 / 사진 / 이름(마지막 단어) / 평점. **골·어시스트는 있을 때만** ⚽ 👟 로 표시. 전체 이름은 `title` |
| **경기 하이라이트** | 보드 위 4칸: 최고 평점 · 최다 득점 · 최다 어시 · 최다 수비(태클+블락). 양 팀 전체에서 뽑고, 내 팀 선수면 `ring-brand/40` 테두리 + 브랜드 색 수치. 0이면 "기록 없음" |
| **전술 보드** | 펼치면 보드 위치로 자동 스크롤. 내 팀 카드 테두리 `brand/50`, 상대 `white/10`. 보드 폭은 데스크톱 최대 920px(8:5) |
| **차트** | 막대 `brand`, 격자 `line`, 축 글자 `fg-tertiary`/`fg-weak`, 50% 점선 기준선 |
| **챗봇** | 패널 `surface-1`, 헤더 `surface-2`, 메시지 영역 `canvas`. 내 말풍선 = 브랜드 면, 봇 = `surface-2`. 추천 질문은 브랜드 외곽선 알약 |
| **로딩** | 자리 모양 그대로의 스켈레톤 `bg-surface-1 animate-pulse` |
| **빈 상태 / 에러** | 한 줄 설명 + 다음 행동 버튼(다시 검색 등) |

<br />

## 7. Do's and Don'ts

**Do**
- 브랜드 색은 "지금 선택된 것 / 눌러야 할 것 / 좋은 결과"에만 쓴다.
- 새 색이 필요하면 먼저 `index.css` 토큰에 추가하고 이 문서에 적은 다음 쓴다.
- 숫자는 굵게, 라벨은 작고 연하게 — 위계는 크기보다 밝기 차이로 만든다.
- 클릭되는 요소에는 `cursor-pointer`와 hover 상태를 준다.

**Don't**
- `emerald-*`, `gray-*`, `slate-*` 같은 Tailwind 기본 색을 컴포넌트에 직접 쓰지 않는다. 토큰 클래스(`brand`, `surface-*`, `fg-*`)를 쓴다.
- 브랜드 색을 넓은 배경이나 긴 본문 글자에 쓰지 않는다.
- 클릭되지 않는 요소를 알약 버튼처럼 꾸미지 않는다.
- 0이나 의미 없는 값("0골 0어시")을 반복해서 보여주지 않는다.
- `text-[8px]`, `text-[9px]`를 쓰지 않는다.

<br />

## 8. Responsive

Tailwind 기본 브레이크포인트를 쓴다.

| 구간 | 변화 |
|---|---|
| ~639px (모바일) | 탭 가로 스크롤, 통계 3열, 하이라이트 2×2, 기능 소개는 제목만 |
| `sm` 640px~ | 탭 줄바꿈, 통계 6열, 기능 소개 설명 표시 |
| ~1023px | 전술 보드는 **한 팀씩** 반쪽 코트(5:8)로 표시하고 팀 전환 탭으로 바꿔 본다 — 22명을 한 세로 보드에 넣으면 한 화면에 들어오지 않기 때문 |
| `lg` 1024px~ | 전술 보드 가로(나 왼쪽 / 상대 오른쪽, 8:5), 하이라이트 4열 |

- 챗봇 버튼은 화면 오른쪽 아래 고정. 모바일에서는 푸터 아래 여백(`pb-24`)으로 가리지 않게 한다.
- 챗봇 패널 높이는 `min(560px, 100dvh - 8rem)`으로 작은 화면에서도 넘치지 않게 한다.

<br />

## 9. 남은 과제

- [ ] 홈에 최근 검색어 (로컬 저장)
- [ ] 매치 행에 내 팀 주요 득점자 한 줄 요약
- [ ] 결과 페이지 상단에 최근 20경기 승/무/패 요약 바
- [ ] 차트에 내 평균과 비교 기준(전체 평균 등) 추가
- [ ] 선수 사진 로딩 전 스켈레톤
