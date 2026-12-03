const nav = document.getElementById("nav");

let navTop = nav.offsetTop; // 문서 상단 기준 nav 자리
let lastY = window.scrollY;

// 100svh 라서 창 크기가 바뀌면 기준값도 바뀐다
window.addEventListener("resize", () => {
  navTop = nav.offsetTop;
});

window.addEventListener("scroll", () => {
  const y = window.scrollY;
  const stuck = y >= navTop; // nav 가 상단에 붙었는가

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
