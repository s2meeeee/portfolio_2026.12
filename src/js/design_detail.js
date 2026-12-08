// =============================================================
// DESIGN DETAIL — 작업물 칸을 누르면 상세 이미지 모달이 열린다.
//
// <dialog> 의 showModal() 을 쓰기 때문에 아래는 브라우저가 해준다.
//   - Esc 로 닫기
//   - 포커스 트랩 (Tab 이 모달 밖으로 나가지 않음)
//   - 뒤 배경 비활성화
// 그래서 JS 가 할 일은 "어느 상세를 보여줄지" 고르는 것뿐이다.
// =============================================================

const dialog = document.getElementById("designDetail");
const grid = document.querySelector(".design__grid");

// 상세 이미지가 아직 없는 칸(lotte / penguin)도 버튼은 있으므로,
// 짝이 되는 .design-detail__page 가 없으면 열지 않는다.
function findPage(name) {
  return dialog.querySelector(`.design-detail__page[data-detail="${name}"]`);
}

grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".design__open");
  if (!btn) return;

  const name = btn.dataset.detail;
  if (!findPage(name)) return; // 준비된 상세가 없으면 무시

  // 고른 것만 보이게. 나머지는 hidden 이라 내려받지도 않는다.
  for (const page of dialog.querySelectorAll(".design-detail__page")) {
    page.hidden = page.dataset.detail !== name;
  }

  dialog.scrollTop = 0; // 지난번에 내려둔 위치가 남지 않게
  dialog.showModal();
});

// 닫기 버튼
dialog.querySelector(".design-detail__close").addEventListener("click", () => {
  dialog.close();
});

// 배경(::backdrop) 클릭으로 닫기.
// 배경을 누르면 이벤트 타깃이 dialog 자신이 된다 — 안쪽을 누른 경우와 구분된다.
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) dialog.close();
});
