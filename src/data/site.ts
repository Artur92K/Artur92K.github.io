export const site = {
  name: 'Artur K',
  tagline: 'Software Engineer | AI Enthusiast | Problem Solver | Clarity Advocate | Philosophy Explorer',
  avatar: '/assets/img/avatar/avatar.jpg',
  github: 'https://github.com/Artur92K',
  linkedin: 'https://www.linkedin.com/in/arturkej/',
} as const;

/**
 * Section switches. `projects: false` hides the Projects section for now (tab, pages and old-URL redirects are not generated);
 * the code, content collection and `src/content/projects/*.md` stay, so turning it back on is this one flag.
 */
export const features = { projects: false } as const;

/** Canonical origin of the site; the single place the domain is written (astro.config.mjs reads it too). */
export const siteUrl = 'https://patodev.pl';
/** Canonical hostname of the site (links to it are internal). */
export const siteHost = new URL(siteUrl).hostname;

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
  'c401e00', // junit6-suspend .mdx -> .md, :::warn callout (format only)
];

/** Google Analytics 4 measurement ID (the same property the Jekyll blog used). */
export const gaId = 'G-CMZBRNR10H';
