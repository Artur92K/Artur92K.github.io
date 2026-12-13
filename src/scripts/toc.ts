// Side-panel table of contents. Sections start folded (CSS, once scripts run); the section being read opens by
// itself and closes again when you move on, unless you opened it yourself; "Expand all" opens everything.
import { prefersReducedMotion } from '../lib/motion';

const nav = document.querySelector<HTMLElement>('.toc-side');
if (nav) {
  const fillName = (template: string | undefined, name: string): string => (template ?? '').replace('{name}', name);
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
      // Keyboard focus must not be lost into a section that is about to become inert.
      if (!open && list.contains(document.activeElement)) btn.focus();
      list.dataset['open'] = String(open);
      list.inert = !open; // folded entries are out of the tab order and the accessibility tree; the height animates in CSS
    }
  }

  // "Expand all" / "Collapse all": the label always follows the real state of the sections.
  const all = nav.querySelector<HTMLButtonElement>('.toc-all');
  function syncAll(): void {
    if (!all) return;
    all.textContent = buttons.every(isOpen) ? nav?.dataset['collapseAll'] ?? '' : nav?.dataset['expandAll'] ?? '';
  }

  // Initial state: every section folded.
  buttons.forEach((b) => setOpen(b, false));

  // Per-section arrow: the reader's choice sticks and the tracker leaves it alone.
  buttons.forEach((btn) =>
    btn.addEventListener('click', () => {
      auto.delete(btn);
      setOpen(btn, !isOpen(btn));
      syncAll();
    }),
  );
  all?.addEventListener('click', () => {
    const open = !buttons.every(isOpen);
    auto.clear();
    buttons.forEach((b) => setOpen(b, open));
    syncAll();
  });

  // Tracker: mark the entry of the section being read and open only the section that owns it. It acts when the
  // current entry changes, so folding the active section by hand is not undone.
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const byId = new Map(links.map((a) => [decodeURIComponent(a.hash.slice(1)), a]));
  const heads = [...byId.keys()].map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
  const visible = new Set<string>();
  let lastLink: HTMLAnchorElement | undefined;
  let revealTimer: number | undefined;
  function track(): void {
    const current = heads.find((h) => visible.has(h.id)) ?? [...heads].reverse().find((h) => h.getBoundingClientRect().top < 0);
    const link = current ? byId.get(current.id) : undefined;
    if (link === lastLink) return;
    lastLink = link;
    for (const a of links) a.removeAttribute('aria-current');
    window.clearTimeout(revealTimer);
    // The section that owns the current entry: its own row when the heading itself (e.g. "Experience") is current, else its parent.
    const ownerBtn = link?.closest('li.has-children')?.querySelector<HTMLButtonElement>('.toc-fold-btn') ?? null;
    // Fold what the tracker opened earlier, then open the section being read if it is still folded.
    for (const b of [...auto]) {
      if (b !== ownerBtn) { setOpen(b, false); auto.delete(b); }
    }
    const justOpened = ownerBtn !== null && !isOpen(ownerBtn);
    if (ownerBtn && justOpened) { setOpen(ownerBtn, true); auto.add(ownerBtn); }
    syncAll();
    if (link) {
      link.setAttribute('aria-current', 'true');
      // A section that is still unfolding has no height yet: scroll once the animation is done.
      const reveal = (): void => link.scrollIntoView({ block: 'nearest' });
      if (justOpened && !prefersReducedMotion()) revealTimer = window.setTimeout(reveal, 340);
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
