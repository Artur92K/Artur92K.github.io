import { esc } from './shared';
import { visibleItems } from './list-nav';

// Filter: empty = the current page as rendered; with text, search all titles (JSON inlined in the page).
const input = document.getElementById('filter');
const pageList = document.getElementById('page-list');
const filterList = document.getElementById('filter-list');
const empty = document.getElementById('filter-empty');
const pager = document.getElementById('pager');
type Title = { t: string; h: string; d: string };
let titles: Title[] | undefined;
/** The inlined titles JSON is parsed on first use, not on every page load. */
const allTitles = (): Title[] => (titles ??= JSON.parse(document.getElementById('titles')?.textContent ?? '[]') as Title[]);
if (input instanceof HTMLInputElement && pageList && empty) {
  // Projects panel: every entry is in the DOM, filter by text. Posts panel: search all titles (JSON) in a separate list.
  const rowsAll = Array.from(pageList.querySelectorAll('li'));
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (filterList) {
      const active = q.length > 0;
      const hits = active ? allTitles().filter((p) => p.t.toLowerCase().includes(q)) : [];
      filterList.innerHTML = hits
        .map((p) => `<li><a class="item" href="${p.h}"><span class="t">${esc(p.t)}</span><time class="mono muted">${p.d}</time></a></li>`)
        .join('');
      pageList.hidden = active;
      filterList.hidden = !active;
      empty.hidden = !(active && hits.length === 0);
      if (pager) pager.hidden = active;
    } else {
      let n = 0;
      for (const li of rowsAll) { const hit = !q || (li.textContent ?? '').toLowerCase().includes(q); li.hidden = !hit; if (hit) n++; }
      empty.hidden = n > 0;
    }
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) { input.value = ''; input.dispatchEvent(new Event('input')); e.stopPropagation(); }
    if (e.key === 'ArrowDown') { visibleItems()[0]?.focus(); e.preventDefault(); }
  });
}
