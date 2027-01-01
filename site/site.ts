import 'f4player';
import './vendor/canvasresize-element.js';
import 'droparea/element';
import '@goker/flipclock/element';
import 'donateme/element';
import './vendor/blackboard-element.js';
import './vendor/trust-version-element.js';

const ICON_SUN =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const ICON_MOON =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>';

const THEME_KEY = 'goker-ui-theme';
const rootEl = document.documentElement;
const themeBtn = document.getElementById('theme-toggle') as HTMLButtonElement | null;

function getEffectiveTheme(): 'light' | 'dark' {
  const explicit = rootEl.dataset.theme;
  if (explicit === 'light' || explicit === 'dark') return explicit;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function syncThemeButton(): void {
  if (!themeBtn) return;
  const active = getEffectiveTheme();
  themeBtn.innerHTML = active === 'dark' ? ICON_SUN : ICON_MOON;
  themeBtn.setAttribute('aria-label', `Switch to ${active === 'dark' ? 'light' : 'dark'} theme`);
}

const savedTheme = localStorage.getItem(THEME_KEY);
if (savedTheme === 'light' || savedTheme === 'dark') {
  rootEl.dataset.theme = savedTheme;
}
syncThemeButton();

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncThemeButton);

themeBtn?.addEventListener('click', () => {
  const next = getEffectiveTheme() === 'dark' ? 'light' : 'dark';
  rootEl.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  syncThemeButton();
});

for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-copy-text]')) {
  btn.addEventListener('click', async () => {
    const text = btn.dataset.copyText ?? '';
    if (!text) return;
    await navigator.clipboard.writeText(text);
    const prev = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(() => {
      btn.textContent = prev ?? 'Copy';
    }, 1400);
  });
}

// Mouse-tracking goker logo
const pupilL = document.querySelector<SVGCircleElement>('[data-pupil="left"]');
const pupilR = document.querySelector<SVGCircleElement>('[data-pupil="right"]');

if (pupilL && pupilR && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let pointerX = 0;
  let pointerY = 0;
  let rafPending = false;

  const updatePupil = (pupil: SVGCircleElement) => {
    const rect = pupil.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = pointerX - cx;
    const dy = pointerY - cy;
    const dist = Math.hypot(dx, dy);
    const scale = Math.min(Math.max(0.75 + (1 - Math.min(dist / 1600, 1)) * 0.75, 0.75), 1.5);
    const offset = Math.min(dist, 20);
    const angle = Math.atan2(dy, dx);
    pupil.style.transformOrigin = 'center';
    pupil.style.transformBox = 'fill-box';
    pupil.style.transform = `translate(${offset * Math.cos(angle)}px, ${offset * Math.sin(angle)}px) rotate(${angle * (180 / Math.PI) - 40}deg) scale(${scale})`;
  };

  const flush = () => {
    updatePupil(pupilL);
    updatePupil(pupilR);
    rafPending = false;
  };

  const onPointer = (e: MouseEvent | TouchEvent) => {
    if ('touches' in e && e.touches[0]) {
      pointerX = e.touches[0].clientX;
      pointerY = e.touches[0].clientY;
    } else if ('clientX' in e) {
      pointerX = e.clientX;
      pointerY = e.clientY;
    }
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(flush);
    }
  };

  document.addEventListener('mousemove', onPointer, { passive: true });
  document.addEventListener('touchmove', onPointer, { passive: true });
}
