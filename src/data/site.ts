export const site = {
  name: 'Artur K',
  /** Current role line (About page, left of the tagline facts). */
  role: 'Senior Software Engineer | Tech Lead',
  stack: 'Java/Kotlin · Spring · Distributed Systems',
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

/** Google Analytics 4 measurement ID (the same property the Jekyll blog used). */
export const gaId = 'G-CMZBRNR10H';
