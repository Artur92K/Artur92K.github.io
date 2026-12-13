const ZONE = 'Europe/Warsaw';

/** Calendar day (YYYY-MM-DD) of an instant in Europe/Warsaw; the blog shows days in the author's zone. */
export function warsawDay(date: Date): string {
  const p: Record<string, string> = {};
  for (const { type, value } of new Intl.DateTimeFormat('en-US', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(date)) p[type] = value;
  return `${p.year}-${p.month}-${p.day}`;
}
