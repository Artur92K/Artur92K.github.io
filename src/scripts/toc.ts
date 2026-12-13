// Side-panel table of contents. Sections start folded; the section being read opens by itself (and closes again when
// you move on, unless you opened it yourself); "Expand all" opens everything.
const nav = document.querySelector<HTMLElement>('.toc-side');
if (nav) {
  const fillName = (template: string | undefined, name: string): string => (template ?? '').replace('{name}', name);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const buttons = [...nav.querySelectorAll<HTMLButtonElement>('.toc-fold-btn')];
  const listOf = (btn: HTMLButtonElement): HTMLElement | null => document.getElementById(btn.getAttribute('aria-controls') ?? '');
  const isOpen = (btn: HTMLButtonElement): boolean => btn.getAttribute('aria-expanded') === 'true';
  /** Sections opened by the tracker (not by the reader): these fold again when the reader moves on. */
  const auto = new Set<HTMLButtonElement>();

  function setOpen(btn: HTMLButtonElement, open: boolean): void {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', fillName(open ? nav?.dataset['collapse'] : nav?.dataset['expand'], btn.dataset['name'] ?? ''));
    const list = listOf(btn);
    if (list) {
      list.dataset['open'] = String(open);
      list.inert = !open; // folded entries are out of the tab order and the accessibility tree; the height animates in CSS
    }
  }

  // Per-section arrow: the reader's choice sticks.
  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      auto.delete(btn);
      setOpen(btn, !isOpen(btn));
      track();
    }),
  );

  // "Expand all" / "Collapse all".
  const all = nav.querySelector<HTMLButtonElement>('.toc-all');
  all?.addEventListener('click', () => {
    const open = all.getAttribute('aria-pressed') !== 'true';
    all.setAttribute('aria-pressed', String(open));
    all.textContent = open ? nav.dataset['collapseAll'] ?? '' : nav.dataset['expandAll'] ?? '';
    auto.clear();
    buttons.forEach((b) => setOpen(b, open));
    track();
  });

  // Tracker: mark the entry of the section being read and open only the section that contains it.
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const heads = [...byId.keys()].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
  const visible = new Set<string>();
  function track(): void {
    const current = heads.find((h) => visible.has(h.id)) ?? [...heads].reverse().find((h) => h.getBoundingClientRect().top < 0);
    for (const a of links) a.removeAttribute('aria-current');
    const link = current ? byId.get(current.id) : undefined;
    // The section that owns the current entry: its own row when the heading itself (e.g. "Experience") is current, else its parent.
    const parentBtn = link?.closest('li.has-children')?.querySelector<HTMLButtonElement>('.toc-fold-btn') ?? null;
    // Fold what the tracker opened earlier, then open the section being read if it is still folded.
    for (const b of [...auto]) {
      if (b !== parentBtn) { setOpen(b, false); auto.delete(b); }
    }
    const justOpened = parentBtn !== null && !isOpen(parentBtn);
    if (parentBtn && justOpened) { setOpen(parentBtn, true); auto.add(parentBtn); }
    if (link) {
      link.setAttribute('aria-current', 'true');
      // A section that is still unfolding has no height yet: scroll once the animation is done.
      const reveal = (): void => link.scrollIntoView({ block: 'nearest' });
      if (justOpened && !reduceMotion.matches) window.setTimeout(reveal, 340);
      else reveal();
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
