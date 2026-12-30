import data from './notes-roadmap.json';

/**
 * The areas behind the Notes section, in order, each with its topics. The data
 * is JSON so scripts/postbuild.mjs can read it too (like pages.json).
 *
 * `section` decides where an area shows: "identity" areas are tiles on /notes
 * with their own page at /notes/<id>; "osint" areas are listed on /notes/osint.
 * A topic with a matching file in src/content/notes/<slug>.md is a link; one
 * without is shown as planned until the note is written.
 */

export type NotesSection = 'identity' | 'osint';

export interface RoadmapTopic {
  slug: string;
  title: string;
}

export interface RoadmapArea {
  id: string;
  section: NotesSection;
  name: string;
  /** One short sentence. */
  description: string;
  topics: RoadmapTopic[];
}

export const roadmap = data as RoadmapArea[];
export const identityAreas = roadmap.filter((area) => area.section === 'identity');
export const osintAreas = roadmap.filter((area) => area.section === 'osint');

/** The page that lists an area's notes. */
export function areaPath(area: RoadmapArea): string {
  return area.section === 'osint' ? `/notes/osint#${area.id}` : `/notes/${area.id}`;
}
