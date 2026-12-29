import data from './pages.json';

export interface PageMeta {
  path: string;
  nav: string;
  title: string;
  description: string;
}

export const siteMeta = data.site;
export const pages: PageMeta[] = data.pages;
/** Pages that are not in the main navigation. */
const subpages: PageMeta[] = data.subpages;
export const notFoundPage: PageMeta = data.notFound;

export function pageForPath(path: string): PageMeta | undefined {
  return [...pages, ...subpages].find((page) => page.path === path);
}
