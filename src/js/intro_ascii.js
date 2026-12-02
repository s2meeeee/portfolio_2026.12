// =============================================================
// intro ascii art
//
// 구조: 작은 "밑그림 캔버스"에 portfolio 를 한 번 그려두고,
//       불투명한 픽셀의 좌표만 뽑아서 화면 캔버스에 0/1 로 찍는다.
//       밑그림 1px = 화면 1칸(cell) 이므로
//       화면 글자 크기 = 밑그림 폰트 크기 × cell 이 된다.
// =============================================================

const TEXT = "portfolio";

// 히어로는 시안이 Roboto 로 지정한 디스플레이 영역이다.
// SCSS 의 $font-display 와 같은 값이지만, SCSS 변수는 JS 로 넘어오지 않으므로
// 실제 폰트 이름을 직접 적는다. 바꿀 때 _variables.scss 와 함께 고칠 것.
const FONT = "'Roboto', sans-serif";

// 시안 기준점 — 이 두 점 사이를 선형 보간한다
const DESIGN_MIN = { vw: 375, font: 80 }; //  mo 시안 Roboto Bold 160px @2x
const DESIGN_MAX = { vw: 1440, font: 240 }; // pc 시안 Roboto Bold 240px

const CELL_ROWS = 24; // 글자 높이를 몇 칸으로 쪼갤지 (시안 PC 240 ÷ 10)
const CELL_MIN = 5; // 0/1 이 보이는 최소 칸 크기(px)
const MAX_RATIO = 0.9; // 글자가 가로로 차지할 수 있는 최대 비율
const INTERVAL = 100; // 깜빡임 주기(ms)
const RESIZE_DELAY = 200; // 리사이즈 디바운스(ms)

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

let points = [];
let lastW = 0;
let lastH = 0;

// -------------------------------------------------------------
// 뷰포트 폭 → 시안 글자 크기
// 375 이하는 80px, 1440 이상은 240px 로 고정하고 그 사이만 비례
// -------------------------------------------------------------
function getFontSize(width) {
  const t = (width - DESIGN_MIN.vw) / (DESIGN_MAX.vw - DESIGN_MIN.vw);
  const ratio = Math.min(Math.max(t, 0), 1);

  return DESIGN_MIN.font + (DESIGN_MAX.font - DESIGN_MIN.font) * ratio;
}

// -------------------------------------------------------------
// 밑그림 → 좌표 추출
// -------------------------------------------------------------
function build() {
  // 창 전체가 아니라 CSS 가 잡아준 캔버스 박스를 쓴다 (아래 띠 공간 제외)
  const rect = canvas.getBoundingClientRect();
  const cssW = Math.round(rect.width);
  const cssH = Math.round(rect.height);
  if (!cssW || !cssH) return;

  lastW = cssW;
  lastH = cssH;

  // 레티나 대응 — 실제 픽셀 수만큼 그리고, 좌표는 CSS px 로 쓴다
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = cssW * dpr;
  canvas.height = cssH * dpr;

  // canvas 크기를 바꾸면 컨텍스트 설정이 초기화되므로 여기서 다시 잡는다
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  let fontPx = getFontSize(cssW);

  // 좁은 화면에서 글자가 잘리지 않게 보정
  ctx.font = `bold ${fontPx}px ${FONT}`;
  const maxW = cssW * MAX_RATIO;
  const textW = ctx.measureText(TEXT).width;
  if (textW > maxW) fontPx *= maxW / textW;

  // 칸 크기를 글자 크기에 연동 → 어떤 폭에서도 같은 칸 수로 쪼개진다
  const cell = Math.max(fontPx / CELL_ROWS, CELL_MIN);

  // 화면에 0/1 을 찍을 설정
  ctx.fillStyle = "black";
  ctx.font = `500 ${cell}px ${FONT}`;
  ctx.textBaseline = "top";

  // 밑그림 — 1px 이 화면 1칸
  const cols = Math.floor(cssW / cell);
  const rows = Math.floor(cssH / cell);

  const off = document.createElement("canvas");
  off.width = cols;
  off.height = rows;

  const offCtx = off.getContext("2d");
  offCtx.fillStyle = "#000";
  offCtx.font = `bold ${fontPx / cell}px ${FONT}`;
  offCtx.textAlign = "center";
  offCtx.textBaseline = "middle";
  offCtx.fillText(TEXT, cols / 2, rows / 2);

  // 알파값이 있는 픽셀만 추려서 화면 좌표로 미리 변환해 둔다
  const data = offCtx.getImageData(0, 0, cols, rows).data;

  points = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (data[(y * cols + x) * 4 + 3] > 128) {
        points.push({ x: x * cell, y: y * cell });
      }
    }
  }
}

// -------------------------------------------------------------
// 0 / 1 찍기
// -------------------------------------------------------------
function draw() {
  ctx.clearRect(0, 0, lastW, lastH);

  for (const p of points) {
    ctx.fillText(Math.random() < 0.5 ? "0" : "1", p.x, p.y);
  }
}

// -------------------------------------------------------------
// 리사이즈 대응
// 모바일에서 주소창이 숨고 나타날 때 height 만 바뀌며 resize 가 뜨는데,
// 이때까지 다시 그리면 글자가 깜빡여서 폭이 그대로면 무시한다.
// -------------------------------------------------------------
function handleResize() {
  const rect = canvas.getBoundingClientRect();
  const w = Math.round(rect.width);
  const h = Math.round(rect.height);

  if (w === lastW && Math.abs(h - lastH) < 120) return;

  build();
  draw();
}

function debounce(fn, delay) {
  let timer;
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

// -------------------------------------------------------------
// 시작 — Roboto 가 준비된 뒤에 밑그림을 떠야 폴백 폰트로 찍히지 않는다
// -------------------------------------------------------------
document.fonts.ready.then(() => {
  build();
  window.addEventListener("resize", debounce(handleResize, RESIZE_DELAY));

  // 모션 최소화 설정이면 깜빡이지 않고 한 번만 그린다
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    draw();
    return;
  }

  let last = 0;
  (function loop(now) {
    if (now - last >= INTERVAL) {
      draw();
      last = now;
    }
    requestAnimationFrame(loop);
  })(0);
});
