import { esc, isTyping, plain, ui } from './shared';

// Full-text search (Pagefind index built at `npm run build` / `npm run index`).
interface PfResult { data(): Promise<{ url: string; excerpt: string; meta: { title?: string } }> }
interface Pagefind { search(q: string): Promise<{ results: PfResult[] }>; debouncedSearch(q: string, o?: object, ms?: number): Promise<{ results: PfResult[] } | null> }
const dlg = document.getElementById('search');
const q = document.getElementById('q');
const out = document.getElementById('results');
const status = document.getElementById('sstatus');
let pf: Pagefind | undefined;
let sel = -1;
const rows = () => Array.from(out?.querySelectorAll<HTMLAnchorElement>('a') ?? []);
const mark = (i: number) => {
  const r = rows();
  sel = r.length ? (i + r.length) % r.length : -1;
  r.forEach((a, n) => a.setAttribute('aria-selected', String(n === sel)));
  r[sel]?.scrollIntoView({ block: 'nearest' });
  if (q) q.setAttribute('aria-activedescendant', r[sel]?.id ?? '');
};
const load = async () => {
  if (pf) return pf;
  try {
    // Loaded by the is:inline script below: Vite dev refuses to import files from /public.
    const loader = (window as unknown as { __loadPagefind?: () => Promise<Pagefind> }).__loadPagefind;
    if (!loader) throw new Error('pagefind loader missing');
    pf = await loader();
  } catch { if (status) status.textContent = ui.noIndex; }
  return pf;
};
const open = () => {
  if (!(dlg instanceof HTMLDialogElement) || dlg.open) return;
  dlg.showModal();
  if (q instanceof HTMLInputElement) q.select();
  void load();
};
document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', open));
document.addEventListener('keydown', (e) => {
  if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); return; }
  if (e.key === '/' && plain(e) && !isTyping(e.target)) { e.preventDefault(); open(); }
});
if (dlg instanceof HTMLDialogElement && q instanceof HTMLInputElement && out && status) {
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  q.addEventListener('input', async () => {
    const term = q.value.trim();
    if (!term) { out.innerHTML = ''; status.textContent = ''; q.setAttribute('aria-expanded', 'false'); return; }
    const lib = await load();
    if (!lib) return;
    const res = await lib.debouncedSearch(term, {}, 120);
    if (!res || q.value.trim() !== term) return;
    const docs = await Promise.all(res.results.slice(0, 8).map((r) => r.data()));
    out.innerHTML = docs
      .map((d, n) => `<li role="option"><a id="r${n}" href="${esc(d.url)}"><strong>${esc(d.meta.title ?? d.url)}</strong><span>${d.excerpt}</span></a></li>`)
      .join('');
    status.textContent = docs.length ? (res.results.length === 1 ? ui.one : ui.many).replace('{n}', String(res.results.length)) : ui.none;
    q.setAttribute('aria-expanded', String(docs.length > 0));
    mark(docs.length ? 0 : -1);
  });
  q.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); mark(sel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); mark(sel - 1); }
    else if (e.key === 'Enter') { const a = rows()[sel]; if (a) { e.preventDefault(); location.href = a.href; } }
  });
}
