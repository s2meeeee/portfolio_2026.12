// =============================================================
// NAV
//
// 1) PC / 태블릿 — 스크롤 내리면 바가 숨고, 올리면 다시 나타난다.
// 2) 모바일      — 햄버거 버튼으로 전체화면 메뉴를 열고 닫는다.
//
// 주의: sticky 요소의 offsetTop 은 고정값이 아니다.
//       상단에 붙은 뒤에는 scrollY 를 그대로 따라가므로
//       (y=2000 에서 offsetTop=2000) 캐싱해 두면 깨진다.
//       대신 getBoundingClientRect().top 으로 매번 실측한다.
// =============================================================

const nav = document.getElementById("nav");
const navToggle = document.getElementById("navToggle");
const navList = document.querySelector(".nav__list");

// _mixins.scss 의 @mixin mobile 과 같은 기준 (CLAUDE.md: 767 이하)
const mobile = window.matchMedia("(max-width: 767px)");

// -------------------------------------------------------------
// 1. 스크롤 방향에 따라 바 숨기기 / 보이기
// -------------------------------------------------------------
let lastY = window.scrollY;

window.addEventListener("scroll", () => {
  const y = window.scrollY;

  // 모바일은 바가 아니라 오버레이라서 숨길 대상이 없다
  if (mobile.matches) {
    lastY = y;
    return;
  }

  // 붙었으면 0, 숨은 상태면 -(nav 높이) → 둘 다 0 이하
  const stuck = nav.getBoundingClientRect().top <= 0;

  nav.classList.toggle("nav__container--hidden", stuck && y > lastY);
  lastY = y;
});

// -------------------------------------------------------------
// 2. 모바일 메뉴
// 상태는 버튼의 aria-expanded 하나만 본다 (SCSS 도 이 속성을 선택자로 쓴다)
// -------------------------------------------------------------
function isMenuOpen() {
  return navToggle.getAttribute("aria-expanded") === "true";
}

function setMenu(open) {
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");

  nav.classList.toggle("nav__container--open", open);

  // 열려 있는 동안 뒤 배경 스크롤 잠금 (_common.scss 의 .is-nav-open)
  document.documentElement.classList.toggle("is-nav-open", open);
  document.body.classList.toggle("is-nav-open", open);
}

navToggle.addEventListener("click", () => {
  setMenu(!isMenuOpen());
});

// Esc 로 닫기 — 키보드만 쓰는 사용자가 빠져나올 길
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && isMenuOpen()) setMenu(false);
});

// 모바일 구간을 벗어나면 닫는다.
// 안 닫으면 PC 로 넓혔을 때 스크롤 잠금이 그대로 남는다.
mobile.addEventListener("change", (e) => {
  if (!e.matches && isMenuOpen()) setMenu(false);
});

// -------------------------------------------------------------
// 3. 메뉴 링크 클릭
// -------------------------------------------------------------
navList.addEventListener("click", (e) => {
  const link = e.target.closest(".nav__link");
  if (!link) return; // 링크가 아닌 빈 곳을 눌렀으면 무시

  navList.querySelector(".pill--active")?.classList.remove("pill--active");
  link.classList.add("pill--active");

  if (isMenuOpen()) setMenu(false); // 이동할 섹션이 보이게 메뉴를 닫는다
});
