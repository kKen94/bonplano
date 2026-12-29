/** An address that a site lists for programs, with the last day it changed: "" when the site does not say it. */
export interface SitemapEntry {
  readonly url: string;
  readonly date: string;
}

/** A map of a site: of its pages, or of other maps. */
export interface Sitemap {
  readonly lists: 'pages' | 'maps';
  readonly entries: readonly SitemapEntry[];
}
