// Side-panel table of contents: collapsible sections and a tracker that highlights what is being read.
const nav = document.querySelector<HTMLElement>('.toc-side');
if (nav) {
  const label = (template: string | undefined, name: string): string => (template ?? '').replace('{name}', name);

  // Collapse / expand the sub-entries of a section (state is not remembered).
  nav.querySelectorAll<HTMLButtonElement>('.toc-fold-btn').forEach((btn) => {
    const list = document.getElementById(btn.getAttribute('aria-controls') ?? '');
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', label(open ? nav.dataset['collapse'] : nav.dataset['expand'], btn.dataset['name'] ?? ''));
      if (list) list.hidden = !open;
      track();
    });
  });

  // Tracker: mark the entry of the section being read; if it is folded away, mark its parent section instead.
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const heads = [...byId.keys()].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
  const visible = new Set<string>();
  function track(): void {
    const current = heads.find((h) => visible.has(h.id)) ?? [...heads].reverse().find((h) => h.getBoundingClientRect().top < 0);
    for (const a of links) a.removeAttribute('aria-current');
    nav?.querySelectorAll('.is-current-parent').forEach((li) => li.classList.remove('is-current-parent'));
    const link = current ? byId.get(current.id) : undefined;
    if (!link) return;
    const sub = link.closest<HTMLElement>('ol[hidden]');
    if (sub) {
      const parent = sub.closest('li');
      parent?.classList.add('is-current-parent');
      const parentLink = parent?.querySelector('.toc-row a');
      parentLink?.setAttribute('aria-current', 'true');
      parentLink?.scrollIntoView({ block: 'nearest' });
    } else {
      link.setAttribute('aria-current', 'true');
      link.scrollIntoView({ block: 'nearest' });
    }
  }
  if (heads.length > 0) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.add(e.target.id);
          else visible.delete(e.target.id);
        }
        track();
      },
      { rootMargin: '0px 0px -70% 0px' },
    );
    heads.forEach((h) => io.observe(h));
    track();
  }
}
