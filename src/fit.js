import { h, render } from 'preact';

// يكبّر أو يصغّر التصميم عشان يملأ الشاشة بدون ما يتقص
export function mount(Screen, width, height) {
  const app = document.getElementById('app');
  app.style.width = width + 'px';
  app.style.height = height + 'px';
  const fit = () => {
    const s = Math.min(window.innerWidth / width, window.innerHeight / height);
    app.style.transform = `translate(-50%, -50%) scale(${s})`;
  };
  fit();
  window.addEventListener('resize', fit);
  render(h(Screen, {}), app);
}
