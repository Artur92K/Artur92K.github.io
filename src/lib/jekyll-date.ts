const ZONE = 'Europe/Warsaw';

const warsaw = new Intl.DateTimeFormat('en-US', {
  timeZone: ZONE,
  hourCycle: 'h23',
  year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', minute: 'numeric', second: 'numeric',
});

/** Offset (ms) of Europe/Warsaw from UTC at the given instant. */
function warsawOffset(instant: number): number {
  const p: Record<string, number> = {};
  for (const { type, value } of warsaw.formatToParts(new Date(instant))) p[type] = Number(value);
  const f = (k: string): number => p[k] ?? 0;
  return Date.UTC(f('year'), f('month') - 1, f('day'), f('hour'), f('minute'), f('second')) - Math.floor(instant / 1000) * 1000;
}

/** Instant for a wall-clock time (given as UTC fields) in Europe/Warsaw, DST-aware. */
function warsawWallToInstant(wallAsUtc: number): number {
  let t = wallAsUtc - warsawOffset(wallAsUtc);
  t = wallAsUtc - warsawOffset(t);
  return t;
}

const JEKYLL = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*(Z|[+-]\d{2}:?\d{2}|\+\/-\d{4})?$/;

/**
 * Jekyll `date:` value -> Date. Accepts `2026-10-18 09:00:00 +0200`, `... +/-0200`, no zone, date only, ISO.
 * A real numeric offset or Z is honoured; `+/-0200` (Jekyll placeholder), no zone and date-only mean Europe/Warsaw.
 * YAML may already have turned zone-less values into a Date (read as UTC): its fields are the wall time.
 */
export function parseJekyllDate(value: unknown): unknown {
  if (value instanceof Date) {
    return Number.isNaN(value.valueOf()) ? value : new Date(warsawWallToInstant(value.valueOf()));
  }
  if (typeof value !== 'string') return value;
  const m = JEKYLL.exec(value.trim());
  if (!m) return value; // let zod report it
  const [, y = '0', mo = '1', d = '1', h = '0', mi = '0', s = '0', zone] = m;
  const wall = Date.UTC(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s));
  if (zone && zone !== '+/-0000' && !zone.startsWith('+/-')) {
    if (zone === 'Z') return new Date(wall);
    const sign = zone.startsWith('-') ? -1 : 1;
    const digits = zone.slice(1).replace(':', '');
    return new Date(wall - sign * (Number(digits.slice(0, 2)) * 60 + Number(digits.slice(2))) * 60_000);
  }
  return new Date(warsawWallToInstant(wall));
}

/** Calendar day (YYYY-MM-DD) of an instant in Europe/Warsaw. */
export function warsawDay(date: Date): string {
  const p: Record<string, string> = {};
  for (const { type, value } of new Intl.DateTimeFormat('en-US', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)) p[type] = value;
  return `${p.year}-${p.month}-${p.day}`;
}
