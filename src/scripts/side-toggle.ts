import { isTyping, plain, ui } from './shared';

// Hide / show the list panel; state kept in localStorage, `b` toggles.
const root = document.documentElement;
const toggle = document.getElementById('side-toggle');
const sideEl = document.getElementById('side');
const syncToggle = () => {
  const hidden = root.dataset.side === 'hidden';
  if (!toggle) return;
  toggle.setAttribute('aria-expanded', String(!hidden));
  toggle.setAttribute('aria-label', hidden ? ui.show : ui.hide);
  const glyph = toggle.firstElementChild;
  if (glyph) glyph.textContent = hidden ? '›' : '‹';
  if (sideEl) sideEl.inert = hidden;
};
const setSide = (hidden: boolean) => {
  root.dataset.side = hidden ? 'hidden' : 'shown';
  // On posts the choice lasts only until navigation; the saved list preference is left alone.
  if (!location.pathname.startsWith(ui.postsPrefix) && document.body.dataset['section'] !== 'about') {
    try { localStorage.setItem('side', hidden ? 'hidden' : 'shown'); } catch { /* storage unavailable */ }
  }
  if (hidden && sideEl?.contains(document.activeElement)) toggle?.focus();
  syncToggle();
};
syncToggle();
toggle?.addEventListener('click', () => setSide(root.dataset.side !== 'hidden'));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'b' || !plain(e) || isTyping(e.target)) return;
  if (document.querySelector('dialog[open]')) return;
  e.preventDefault();
  setSide(root.dataset.side !== 'hidden');
});

// Home / Blog / Projects always open with the list panel visible: forget a saved "hidden" before navigating.
document.querySelectorAll<HTMLAnchorElement>('a[data-reveal-side]').forEach((a) =>
  a.addEventListener('click', (e) => {
    // Only a plain click navigates here; Cmd/Ctrl/Shift/middle clicks open elsewhere and must not touch this page.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try { localStorage.setItem('side', 'shown'); } catch { /* storage unavailable */ }
    if (root.dataset.side === 'hidden') setSide(false);
  }),
);
