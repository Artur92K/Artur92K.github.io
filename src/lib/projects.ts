import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

/** Published projects, newest start date first. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection('projects', ({ data }) => data.published);
  return projects.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
}
