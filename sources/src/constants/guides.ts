/** How a site lists its pages for programs. */
export const SITEMAP = {
  /** In a robots.txt: "Sitemap: https://www.a-guide.example/sitemap.xml". */
  inRobots: /^\s*sitemap:\s*(\S+)/gim,
  usual: ['/sitemap_index.xml', '/sitemap.xml', '/wp-sitemap.xml'],
  ofMaps: /<sitemapindex\b/i,
  entry: /<(?:url|sitemap)>(.*?)<\/(?:url|sitemap)>/gis,
  address: /<loc>\s*(?:<!\[CDATA\[)?\s*([^<\]]+)/i,
  date: /<lastmod>\s*(\d{4}-\d\d-\d\d)/i,
  /** The maps that list no articles, by their names. */
  notOfArticles: /(?:tag|author|image|video|product|categor|page|news|event)[^/]*\.xml/i,
} as const;

/**
 * How much of a guide is read for a city: so many maps, so many of the newest pages of its sections, and until so many do
 * not answer in the minutes that each has. At a page a second a guide takes ten minutes, and its maps are good for the
 * next city too. The ones that ask for longer pauses are read for as many minutes as the `longest`. When more addresses
 * than `sameName` have the name of a place, it is a word like the others: "oltre", "la pace".
 */
export const GUIDE_LIMITS = { maps: 700, pages: 600, sameName: 5, broken: 3, minutes: 1, longest: 30 } as const;

/** How the pages of the guides are written: each site has its own way, and these are the ones that most of them share. */
export const ARTICLE = {
  title: /<title\b[^>]*>(.*?)<\/title>/is,
  dates: [
    /(?:article:published_time|datePublished)["']?[^0-9]{1,25}(20\d\d-\d\d-\d\d)/,
    /<time\b[^>]*datetime=["'](20\d\d-\d\d-\d\d)/i,
  ],
  authors: [
    /"author"\s*:\s*(?:\[\s*)?\{[^{}]*?"name"\s*:\s*"([^"]+)"/,
    /<meta\b[^>]+name=["']author["'][^>]+content=["']([^"']+)["']/i,
  ],
  /** Who signs for a whole site. */
  nobody: /redazion|redacc|redaç|rédaction|redaktion|editor|staff|admin|team|guest|ospit/i,
  /** What is on every page of a site, and what nobody reads. */
  around: /<(head|script|style|noscript|svg|nav|footer|header|aside|form)\b.*?<\/\1>/gis,
  inside: /<(article|main)\b.*?<\/\1>/gis,
  /** What is shorter than this, in characters, is not the article but the invitation to read another one. */
  shortest: 1500,
  /** What comes after so many characters is not the article any more, but what everybody could write below it. */
  longest: 60_000,
  /** How a page says that it is not for the programs that learn from it, or that read it for an AI. */
  isReserved: /<meta\b[^>]+(?:\bnoai\b|tdm-reservation["'][^>]+content=["']1)/i,
  block: /<\/?(?:p|div|li|h\d|br|tr|td|section|ul|ol|dt|dd|figure|figcaption|blockquote)\b[^>]*>/gi,
} as const;

/** How the names of the map are looked for in the pages of the guides. */
export const NAMES = {
  /** Where the map writes what a place is called. */
  tags: /^(?:name|alt_name|short_name|official_name|name:[a-z]{2})$/,
  /** What comes after one of these is not the name: "Tamburini (Velocibò)", "Forno Brisa - Castiglione". */
  ends: /(?:\s[-–—|]\s|[("“«]).*/s,
  /**
   * A word is usual when at least 3 names in 1,000 have it, and never fewer than 5: in Bologna "osteria", "della" and
   * "Antonio".
   */
  usual: { share: 0.003, least: 5 },
  /** Shorter than this, a word is an article, and it is not what a name is about. */
  shortestOwn: 4,
  /** Shorter than this, a usual word does not say that a name follows. */
  shortestKind: 3,
  /** What is left of a name without its usual words still tells the place when it is as long as this. */
  longWord: 7,
  /** A name with as many words as these is a name whatever its capital letters are: "The man and the sea". */
  manyWords: 4,
  /** How often a name can be there without capital letters, before it counts as a word like the others. */
  mostSmall: 0.2,
  /** How often something has to say that a name of one word is a place, before it counts as the name of something else. */
  leastIntroduced: 0.1,
} as const;

/**
 * How much of a page is taken around the name of a place, in characters: what is said of it is there. When the page goes
 * back to it further on there are two parts, each shorter: many pages have a list at the top, and speak of each below.
 */
export const MENTION = {
  once: { before: 600, after: 800 },
  twice: { before: 400, after: 550 },
  between: '\n[…]\n',
  street: 400,
} as const;
