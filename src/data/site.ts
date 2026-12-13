export const site = {
  name: 'Artur K',
  tagline: 'Software Engineer | AI Enthusiast | Problem Solver | Clarity Advocate | Philosophy Explorer',
  avatar: '/assets/img/avatar/avatar.jpg',
  github: 'https://github.com/Artur92K',
  linkedin: 'https://www.linkedin.com/in/arturkej/',
} as const;

/** Intrinsic pixel size of cover images in public/ (keeps <img> width/height accurate, no layout shift). */
export const coverSizes: Record<string, { w: number; h: number }> = {
  '/assets/images/junit6-suspend-img.png': { w: 1024, h: 1024 },
  '/assets/images/legacy-greenfield-img.png': { w: 723, h: 624 },
  '/assets/images/umiejetnosci-jutra-ai-intro.png': { w: 1024, h: 572 },
  '/assets/images/benefits-cover-placeholder.png': { w: 1024, h: 572 },
};

/** Canonical hostname of the site (links to it are internal). */
export const siteHost = 'patodev.pl';

/** External hosts (and their subdomains) whose links in post bodies get `rel="nofollow"`. */
export const nofollowHosts: readonly string[] = ['bairesdev.com'];

/**
 * Commits ignored when computing a post's last modification from git (like .git-blame-ignore-revs):
 * migration to Astro and cosmetic commits that touched the post files without editing the writing.
 * Entries are SHA prefixes.
 */
export const lastModifiedIgnoreRevs: readonly string[] = [
  '0e65e69', // Scaffold Astro project and migrate posts to content collection
  'ea4bab2', // Restore Jekyll post structure (dated filenames, front matter)
  'e6ac0bb', // placeholder cover for benefits
  '388cd9b', // diagrams colour pass (touched anatomy-of-a-green-test)
];

/** Google Analytics 4 measurement ID (the same property the Jekyll blog used). */
export const gaId = 'G-CMZBRNR10H';
