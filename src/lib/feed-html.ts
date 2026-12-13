/** Makes rendered post HTML self-contained for feed readers: absolute URLs, no scripts. */
export function feedHtml(html: string, origin: string, postUrl: string): string {
  const abs = (value: string): string => {
    if (value.startsWith('#')) return `${postUrl}${value}`;
    if (value.startsWith('//')) return `https:${value}`;
    if (value.startsWith('/')) return `${origin}${value}`;
    return value;
  };
  return html
    .replace(/<script\b[\s\S]*?<\/script\s*>/gi, '')
    // Only inside real tags: code samples are HTML-escaped, so their `<` never starts a tag here.
    .replace(/<[a-z][^>]*>/gi, (tag) =>
      tag
        .replace(/(\s(?:href|src|poster)=)(["'])(.*?)\2/gi, (_m, attr: string, q: string, v: string) => `${attr}${q}${abs(v)}${q}`)
        .replace(/(\ssrcset=)(["'])(.*?)\2/gi, (_m, attr: string, q: string, v: string) =>
          `${attr}${q}${v.split(',').map((c) => c.trim().replace(/^\S+/, abs)).join(', ')}${q}`));
}
