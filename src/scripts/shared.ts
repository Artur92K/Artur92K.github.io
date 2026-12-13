/** True while the user is typing in a field (single-key shortcuts must not fire). */
export const isTyping = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
export const plain = (e: KeyboardEvent) => !e.metaKey && !e.ctrlKey && !e.altKey;
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c);

export interface Ui { postsPrefix: string; hide: string; show: string; noIndex: string; none: string; one: string; many: string }
/** Server-rendered strings from the `#ui` JSON block. */
export const ui: Ui = JSON.parse(document.getElementById('ui')?.textContent ?? '{}');
