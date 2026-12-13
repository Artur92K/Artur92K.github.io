/** URL slug for a name (lowercase, non-alphanumerics collapsed to '-'), as Jekyll/Chirpy did; also used for anchor ids. */
export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
}
