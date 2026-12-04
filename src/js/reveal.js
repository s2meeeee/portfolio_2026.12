// =============================================================
// 스크롤 등장 (reveal)
//
// .reveal 이 붙은 요소가 화면에 들어오면 .is-visible 을 붙인다.
// 움직임(방향 / 속도 / 거리)은 전부 SCSS 의 .reveal 이 담당하고,
// JS 는 "지금 보이느냐"만 판단한다.
//
// scroll 이벤트 대신 IntersectionObserver 를 쓰는 이유:
// scroll 로 하면 프레임마다 getBoundingClientRect() 를 불러야 하는데
// 이건 브라우저가 레이아웃을 다시 계산하게 만든다. Observer 는
// 브라우저가 알아서 감시하다가 교차할 때만 콜백을 부른다.
// =============================================================

const THRESHOLD = 0.2; // 요소의 20% 가 보이면 시작 (_variables.scss 와 맞출 것)

const targets = document.querySelectorAll(".reveal");

if (targets.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target); // 한 번 나타나면 다시 감시하지 않는다
      }
    },
    { threshold: THRESHOLD }
  );

  targets.forEach((el) => observer.observe(el));
}
