import { site } from './site';
export type ProjectStatus = 'active' | 'idea' | 'archived';
export type ProjectKind = 'mod' | 'tool' | 'oss' | 'experiment';

export interface Project {
  slug: string;
  name: string;
  description: string;
  status: ProjectStatus;
  kind: ProjectKind;
  href: string;
  repo?: string;
  tags: string[];
}

export const GITHUB_URL = site.github;
export const LINKEDIN_URL = site.linkedin;

/**
 * PLACEHOLDERS: every entry below is a stand-in until real projects exist.
 * All hrefs point at the GitHub profile, since no repo URLs are known yet.
 */
export const projects: Project[] = [
  {
    slug: 'herdr-mod-example',
    name: 'herdr-mod-example',
    description: 'Placeholder: a mod for the herdr tool.',
    status: 'active',
    kind: 'mod',
    href: GITHUB_URL,
    tags: ['herdr', 'placeholder'],
  },
  {
    slug: 'herdr-mod-second',
    name: 'herdr-mod-second',
    description: 'Placeholder: another herdr mod idea.',
    status: 'idea',
    kind: 'mod',
    href: GITHUB_URL,
    tags: ['herdr', 'placeholder'],
  },
  {
    slug: 'junit-helpers-example',
    name: 'junit-helpers-example',
    description: 'Placeholder: small testing utilities for JUnit and Kotlin.',
    status: 'idea',
    kind: 'tool',
    href: GITHUB_URL,
    tags: ['kotlin', 'junit', 'placeholder'],
  },
  {
    slug: 'oss-contrib-example',
    name: 'oss-contrib-example',
    description: 'Placeholder: open-source contributions log.',
    status: 'active',
    kind: 'oss',
    href: GITHUB_URL,
    tags: ['oss', 'placeholder'],
  },
  {
    slug: 'old-experiment-example',
    name: 'old-experiment-example',
    description: 'Placeholder: an archived experiment.',
    status: 'archived',
    kind: 'experiment',
    href: GITHUB_URL,
    tags: ['placeholder'],
  },
];

export interface ActivityItem {
  date: string;
  repo: string;
  text: string;
  href: string;
}

/**
 * PLACEHOLDER static data for "recent activity".
 *
 * To make it live at build time, fetch public events in this module (top-level await
 * works in Astro frontmatter and in modules imported by pages):
 *
 *   const res = await fetch('https://api.github.com/users/Artur92K/events/public');
 *   const events: unknown = await res.json();
 *
 * validate the shape (e.g. with zod), map PushEvent/PullRequestEvent to ActivityItem,
 * and slice to 5. Send an Authorization header from import.meta.env.GITHUB_TOKEN to
 * avoid rate limits, and rebuild on a schedule (cron deploy) to refresh it.
 */
export const recentActivity: ActivityItem[] = [
  { date: '2026-12-01', repo: 'herdr-mod-example', text: 'Placeholder: pushed 3 commits', href: GITHUB_URL },
  { date: '2026-11-24', repo: 'oss-contrib-example', text: 'Placeholder: opened a pull request', href: GITHUB_URL },
  { date: '2026-11-10', repo: 'junit-helpers-example', text: 'Placeholder: created repository', href: GITHUB_URL },
];
