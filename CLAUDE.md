## 1. 작업 진행 방식

- 작업은 **섹션별로** 진행한다.

## 2. 디자인

- 디자인은 **Figma**로 작업한다.
  - 마진(margin), 패딩(padding)
  - 글자 폰트 Roboto - sans-serif / Noto Sans KR - Apple SD Gothic Neo - sans-serif / (point) Chewy
  - 간격 rem
  - 레이아웃 간격 rem
- 제시한 디자인을 바탕으로 **각 섹션마다** 작업한다.

## 3. HTML

- **시맨틱 태그를 우선**으로 사용한다.
- 클래스 네이밍 규칙은 **BEM**을 사용한다.

## 4. 컴포넌트별 파일

- 파일 분리는 큰 프로젝트가 아니어서 세부적으로 나누지 않는다.
- **SCSS 파일 구조**도 사용자가 나누는 범위에 포함된다.
- 완성된 컴포넌트별 파일에서도 Claude가 판단하기에 **더 나은 방향이 있으면, 직접 바꾸지 않고 설명하여 제안**한다.

## 5. SCSS

- **변수**로 값을 관리한다.
- **반복되는 패턴**은 **mixin 또는 공통 클래스**로 분리한다.
- **중첩은 최대 3단계**까지만 한다.
- **폰트 크기는 rem**을 사용한다.
- **레이아웃 간격은 상황에 맞게 rem / %**를 사용한다.
- SCSS 컴파일은 **Vite**를 사용한다.

## 6. 인터랙션 JS

- **바닐라 JS**를 사용한다.

## 7. claude와의 공통 작업 원칙

- 코드나 파일을 **임의로 수정하지 않는다**. 항상 수정에 대한 이유 설명 후 제안한다.
- 규칙과 **충돌하거나 판단이 필요한 부분**은 임의로 결정하지 않고 **사용자에게 질문**한다.
- **거짓이나 과장 없이 사실대로** 작성하고 답한다.

## 8. 체크포인트

Claude는 사용자가 확인해야 할 체크포인트를 **목록으로 정리**해 제공한다. 범위는 다음과 같다.

- 접근성
- 크로스브라우징
- 반응형

### 반응형 기준

| 구분   | 범위           |
| ------ | -------------- |
| PC     | 1200px 이상    |
| 태블릿 | 768px ~ 1199px |
| 모바일 | 767px 이하     |

### 지원 브라우저

- PC: 최신 Chrome, Safari, Edge
- 모바일: iOS Safari, Android Chrome

## 9. 구현 현황 (작업 기록)

> 이 장은 **규칙이 아니라 기록**입니다. 위 1~8장이 "어떻게 할지"라면, 이 장은 "실제로 어떻게 했는지"입니다.
> 새 섹션을 시작하거나 다음 작업을 이어받을 때, 이미 있는 것을 다시 만들지 않기 위한 참고용입니다.

### 9-1. 실행 / 빌드

| 명령              | 하는 일                               |
| ----------------- | ------------------------------------- |
| `npm run dev`     | 개발 서버 (localhost:5173, 자동 실행) |
| `npm run build`   | `dist/` 로 빌드                       |
| `npm run preview` | 빌드 결과 미리보기                    |

- 의존성은 **`vite` + `sass` 두 개뿐**입니다. 프레임워크·라이브러리·jQuery 없음.
- `vite.config.js` 는 포트/출력 폴더/CSS 소스맵만 지정합니다. 플러그인 없음.

### 9-2. 파일 구조

```
index.html              ← 전체 마크업 한 장 (SPA 아님, 페이지 1개)
vite.config.js
src/
  main.js               ← 진입점. style.scss 1개 + js 파일들을 import
  scss/
    _colors.scss        원시 색 → 역할 색 (의미 기반 변수)
    _variables.scss     rem() 함수 · 폰트 · 간격 · 레이아웃 · 브레이크포인트
    _mixins.scss        반응형 · 레이아웃 · 타이포 · 접근성 믹스인
    _base.scss          reset + 문서 기본 타이포
    _common.scss        .section / .inner / .t-* / .sr-only / .reveal / 상태 클래스
    _components.scss    .pill / .marquee / .skill-icon / .site-view / .project-card / .info-list / .sns-list
    style.scss          ← 진입 스타일시트. 여기서만 @use 로 조립
    sections/
      _intro.scss  _nav.scss  _about.scss  _project.scss  _design.scss  _footer.scss
  js/
    intro_ascii.js      히어로 "portfolio" 아스키 아트 (canvas)
    nav.js              스크롤 숨김 + 모바일 햄버거 메뉴
    reveal.js           스크롤 등장 (.reveal → .is-visible)
    design_detail.js    작업물 상세 모달 (<dialog>)
  img/
    about/ design/ footer/ intro/ project/
```

### 9-3. SCSS 를 조립한 방식

- **`@use` / `@forward`** 만 씁니다 (`@import` 는 폐기 예정 문법이라 쓰지 않음).
- `_variables.scss` 가 `_colors.scss` 를 `@forward` 합니다. 따라서 **다른 파일은 `@use "../variables" as v;` 한 줄이면 색까지 전부 쓸 수 있습니다.**
  ```scss
  @use "../variables" as v;
  @use "../mixins" as m;
  ```
- `style.scss` 는 **출력이 있는 파일만** 순서대로 불러옵니다 → `base` → `common` → `components` → `sections/*`.
  변수·믹스인은 출력이 없으므로 여기서 부르지 않고, 필요한 파일이 직접 `@use` 합니다. (중복 출력 방지)
- 섹션 파일은 **작업한 순서대로** `style.scss` 에 한 줄씩 추가했습니다.

### 9-4. 값을 정한 규칙

| 항목           | 정한 값                                                              | 근거                                                         |
| -------------- | -------------------------------------------------------------------- | ------------------------------------------------------------ |
| rem 기준       | **16px (브라우저 기본값 그대로)**                                    | 사용자가 브라우저 글자 크기를 키웠을 때 따라 커지게 — 접근성 |
| 폰트 크기      | `rem()` 함수로 변환 — `$fs-display` ~ `$fs-xs`                       | 시안 실측값을 유사값끼리 통합 (25px → 24px 등)               |
| 간격           | 8px 기반 스케일 `$sp-1`(4) ~ `$sp-12`(160)                           | 임의 수치 대신 스케일 안에서만 고름                          |
| 레이아웃 폭    | `$layout-max` 1440 / `$content-max` 1240                             | 시안 1920 아트보드 안 1440 프레임, 좌우 100px 여백           |
| 좌우 여백      | PC 80 / 태블릿 40 / 모바일 24                                        | `@mixin inner` 가 한 번에 처리                               |
| 섹션 상하 여백 | PC 120 / 태블릿 80 / 모바일 64                                       | `.section` 클래스 하나로 통일                                |
| 색             | 원시색(`$gray-600`)이 아니라 **역할색(`$color-text-sub`)** 을 씁니다 | 나중에 색을 바꿀 때 한 곳만 고치면 됨                        |

### 9-5. 반응형

- **데스크톱 퍼스트 / `max-width`** 입니다. PC 시안이 기준이라 PC 를 먼저 쓰고 아래로 줄여갑니다.
- 미디어쿼리는 직접 쓰지 않고 믹스인만 씁니다.
  ```scss
  @include m.tablet {
  } // 1199 이하
  @include m.mobile {
  } // 767 이하
  @include m.tablet-only {
  } // 768 ~ 1199
  ```
- 브레이크포인트 숫자는 `$bp-pc`(1200) / `$bp-tablet`(768) 한 곳에만 있습니다.

### 9-6. 새로 만들기 전에 먼저 찾아볼 것

중복을 막기 위해 **공통 클래스 → 믹스인 → 그래도 없으면 새로** 순서로 갑니다.

- 레이아웃: `.section` `.section--dark` `.inner` `.inner--wide` `.full-bleed` `.section-head`
- 타이포: `.t-display` `.t-title` `.t-num` `.t-body` `.t-sub` `.t-label` `.t-heading` `.t-signature`
- 접근성: `.sr-only` `.skip-nav`
- 모션: `.reveal` + `--left` / `--up` / `--right`
- 믹스인: `inner()` `section-space` `flex()` `center-abs` `ratio()` `display()` `body-text()` `ellipsis()` `sr-only` `reduce-motion`

### 9-7. JS 를 쓴 방식

- **바닐라 JS**, 기능 하나당 파일 하나, `main.js` 에서 import 만 합니다.
- 각 파일 맨 위에 **"왜 이렇게 했는지" 주석**을 답니다. 코드가 하는 일이 아니라 선택한 이유를 적습니다.
- 쓴 패턴
  - `reveal.js` — `IntersectionObserver`. `scroll` 이벤트로 매 프레임 `getBoundingClientRect()` 를 부르면 레이아웃이 다시 계산되므로 피했습니다.
  - `nav.js` — `matchMedia("(max-width: 767px)")` 로 JS 쪽 분기. SCSS 의 `@mixin mobile` 과 **같은 숫자를 양쪽에 따로** 들고 있으므로 바꿀 때 함께 고쳐야 합니다.
  - `design_detail.js` — `<dialog>` + `showModal()`. Esc 닫기 / 포커스 트랩 / 뒤 배경 비활성화를 브라우저가 해주므로 JS 는 "어느 상세를 열지"만 고릅니다.
  - 리스트 클릭은 항목마다 거는 대신 **부모에 한 번 걸고 `e.target.closest()`** 로 찾습니다 (이벤트 위임).
- 움직임의 값(속도·거리·이징)은 SCSS 가 갖고, JS 는 **클래스만 붙였다 뗍니다**. (`.is-visible`, `.nav__container--hidden`, `.is-nav-open`)

### 9-8. 경로에서 겪은 문제 (중요)

실제로 빌드가 깨졌던 부분입니다. 같은 실수를 반복하지 않기 위해 적어둡니다.

1. **Sass 는 `url()` 경로를 다시 계산하지 않습니다.**
   파셜(`sections/_design.scss`) 안에 써도 기준은 **진입 파일 `src/scss/style.scss`** 입니다.
   → `src/img/...` 를 가리키려면 `..` **한 번**입니다. (`../../` 아님)
2. **Vite 는 `index.html` 의 `src` / `srcset` 은 해시 경로로 바꿔주지만, JS 문자열로 만든 경로는 바꾸지 않습니다.**
   → 이미지 경로는 가급적 HTML 에 둡니다. 상세 모달 이미지를 JS 가 아니라 HTML 에 `hidden` 으로 미리 넣어둔 이유입니다.
3. 열지 않은 상세 이미지를 미리 받지 않도록 `hidden`(= `display:none`) + `loading="lazy"` 를 함께 걸었습니다.

### 9-9. 접근성으로 챙긴 것

- `<header> <nav> <main> <section> <footer> <figure>` 등 시맨틱 태그, 섹션마다 `<h2>`(보이지 않아도 `.sr-only` 로 넣음)
- 본문 바로가기 `.skip-nav`
- 장식용 이미지는 `alt=""`, 장식 영역은 `aria-hidden="true"` (롤링 띠)
- 터치 타깃 최소 44×44 (`$nav-toggle-size`) — WCAG 2.5.5
- 텍스트 대비 4.5:1 이상 — WCAG AA (어두운 배경에는 `$color-text-sub`(#666, 3.66:1) 대신 `$color-text-on-dark`(#d4d4d4, 14.17:1))
- 햄버거 버튼은 `aria-expanded` 로 상태를 알리고, **그 속성을 CSS 선택자로도** 씁니다 (상태를 두 군데 두지 않음)
- `prefers-reduced-motion: reduce` 면 애니메이션을 끕니다 (`@mixin reduce-motion`)

### 9-10. 확인한 방법

눈대중 대신 실제로 돌려서 확인한 것들입니다.

- `npx vite build` 로 경고 없이 빌드되는지 (경로 미해결은 여기서 경고로 잡힘)
- 빌드된 `dist/` 를 로컬 서버로 띄우고 **헤드리스 Chrome 스크린샷**으로 PC(1440) / 모바일(375) 렌더 확인
- 컴파일된 CSS 를 직접 열어 선택자와 미디어쿼리가 의도대로 나왔는지 확인
- 색 대비는 계산해서 수치로 확인

### 9-11. 남은 일

**에셋**

- [ ] `design/` 상세 이미지 용량 — `_m` 750px / `_d` 1440px 로 줄이기 (현재 합계 약 40MB)
- [ ] `marshall_m.jpg` 1500×12442 = 18.7MP → **iOS Safari 디코드 한계(약 16.7MP) 초과**. 세로를 줄여야 함 (압축률이 아니라 가로×세로 문제)
- [ ] `penguin_d/m` 이 `one_d/m` 과 **완전히 같은 파일**(MD5 일치) — 실제 이미지로 교체
- [ ] 안 쓰는 `src/img/footer/github.png` 삭제

**코드**

- [ ] 안 쓰는 변수 `$color-column-left` / `$color-column-right` 삭제 여부
- [ ] 모바일 메뉴 오버레이에 포커스 트랩 없음 (본문에 `inert` 를 걸어야 함)
- [ ] 햄버거 버튼에 배경이 없어 어두운 이미지 위에서 안 보일 수 있음
- [ ] design 그리드에 `.reveal` 미적용 (한꺼번에 띄울지 순차로 띄울지 미정)

**내용**

- [ ] 카카오 오픈채팅 링크 (현재 `href` 없음 → 클릭 안 됨)
- [ ] `.design__desc` 문구가 project 01 의 것과 같음
- [ ] project 01 SITE VIEW 링크 (공개 주소 미정이라 주석 처리됨)
- [ ] design 섹션 끝 OLED 띠가 project 03 의 띠와 중복 — 유지 여부

---

## 확인 필요

아래는 아직 정해지지 않은 부분입니다. 정해지기 전까지 Claude는 임의로 결정하지 않고 질문합니다.

1. **세부 디자인 제시 방식**: 수치 표, 이미지, SCSS 변수 초안 등 어떤 형태로 제시할지
2. **rem 기준값**: html 기본 font-size를 16px 그대로 쓸지
3. **이 파일의 위치와 이름**: 프로젝트 루트에 `CLAUDE.md`로 둘지
