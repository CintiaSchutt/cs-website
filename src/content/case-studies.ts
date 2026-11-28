import { parseFrontMatter, render } from './notes';

/**
 * Project write-ups, one Markdown file per project in src/content/case-studies/.
 * The file name is the slug: fin-tracker.md is /projects/fin-tracker. The header has
 * `title` and `summary`, like notes. Link a project card to it with `caseStudy` in projects.ts.
 * The Markdown may contain plain HTML (figures, the architecture diagram): it is the site's own content.
 */
export interface CaseStudy {
  slug: string;
  title: string;
  summary: string;
  html: string;
}

const files = import.meta.glob('./case-studies/*.md', { query: '?raw', import: 'default', eager: true }) as Record<
  string,
  string
>;

const bySlug = new Map<string, CaseStudy>(
  Object.entries(files).map(([file, source]) => {
    const slug = file.replace(/^.*\/|\.md$/g, '');
    const { data, body } = parseFrontMatter(source);
    return [slug, { slug, title: data.title ?? slug, summary: data.summary ?? '', html: render(body) }];
  }),
);

export function caseStudyForSlug(slug: string): CaseStudy | undefined {
  return bySlug.get(slug);
}
