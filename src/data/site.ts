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
