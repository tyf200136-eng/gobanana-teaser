import { h, render } from 'preact';

// يكبر أو يصغر التصميم عشان يملأ الشاشة بدون ما يتقص.
// وعلى الجوال: لما ينفتح اللابتوب، الكاميرا تقرب على شاشته لين تملأ الجوال.

const MOBILE_MAX = 900; // أي شاشة أعرض من كذا تعتبر كمبيوتر، وما يصير فيها تقريب
let app, W, H;
let cur = { s: 1, x: 0, y: 0 };
let zoomed = false;
let hint;

function apply(s, x, y) {
  cur = { s, x, y };
  app.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
}

function fit() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const el = zoomed && vw < MOBILE_MAX ? document.getElementById('lt-screen') : null;
  if (el) {
    // مكان شاشة اللابتوب داخل التصميم (قبل التكبير)
    const r = el.getBoundingClientRect();
    const bx = (r.left - cur.x) / cur.s, by = (r.top - cur.y) / cur.s;
    const bw = r.width / cur.s, bh = r.height / cur.s;
    const s = Math.min(vw / bw, vh / bh) * 0.97;
    apply(s, vw / 2 - (bx + bw / 2) * s, vh / 2 - (by + bh / 2) * s);
  } else {
    const s = Math.min(vw / W, vh / H);
    apply(s, (vw - W * s) / 2, (vh - H * s) / 2);
  }
  // إذا الجوال بالطول والشاشة مقربة، نقترح يلفه بالعرض
  if (hint) hint.style.opacity = el && vh > vw ? '1' : '0';
}

// تنادى من اللابتوب: true بعد ما ينفتح، و false أول ما يبدأ يتسكر
export function setZoom(on) {
  zoomed = on;
  fit();
}

export function mount(Screen, width, height) {
  app = document.getElementById('app');
  W = width; H = height;
  app.style.width = width + 'px';
  app.style.height = height + 'px';

  hint = document.createElement('div');
  hint.textContent = 'لف جوالك بالعرض عشان تشوف أوضح ↻';
  hint.className = 'rotate-hint';
  document.body.appendChild(hint);

  render(h(Screen, {}), app);
  fit();
  window.addEventListener('resize', fit);
}