// =============================================================
// NAV — 스크롤 내리면 숨고, 올리면 다시 나타난다.
//
// 주의: sticky 요소의 offsetTop 은 고정값이 아니다.
//       상단에 붙은 뒤에는 scrollY 를 그대로 따라가므로
//       (y=2000 에서 offsetTop=2000) 캐싱해 두면 깨진다.
//       대신 getBoundingClientRect().top 으로 매번 실측한다.
// =============================================================

const nav = document.getElementById("nav");

let lastY = window.scrollY;

window.addEventListener("scroll", () => {
  const y = window.scrollY;

  // 붙었으면 0, 숨은 상태면 -(nav 높이) → 둘 다 0 이하
  const stuck = nav.getBoundingClientRect().top <= 0;

  nav.classList.toggle("nav__container--hidden", stuck && y > lastY);
  lastY = y;
});

const navList = document.querySelector(".nav__list");

navList.addEventListener("click", (e) => {
  const link = e.target.closest(".nav__link");
  if (!link) return; // 링크가 아닌 빈 곳을 눌렀으면 무시

  navList.querySelector(".pill--active")?.classList.remove("pill--active");
  link.classList.add("pill--active");
});
