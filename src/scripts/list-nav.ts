import { isTyping, plain } from './shared';

// Optional keyboard nav: j / k move focus through the list, Enter opens (plain links).
export const visibleItems = () => Array.from(document.querySelectorAll<HTMLAnchorElement>('#list a.item')).filter((a) => !a.closest('[hidden]'));
const cur = document.querySelector<HTMLAnchorElement>('#list a[aria-current="page"]');
cur?.scrollIntoView({ block: 'nearest' });
document.addEventListener('keydown', (e) => {
  if ((e.key !== 'j' && e.key !== 'k') || !plain(e) || isTyping(e.target)) return;
  const items = visibleItems();
  if (document.querySelector('dialog[open]') || items.length === 0) return;
  const i = items.findIndex((a) => a === document.activeElement);
  const start = i >= 0 ? i : cur ? items.indexOf(cur) : -1;
  const next = e.key === 'j' ? Math.min(items.length - 1, start + 1) : Math.max(0, start < 0 ? 0 : start - 1);
  items[next]?.focus();
  e.preventDefault();
});
