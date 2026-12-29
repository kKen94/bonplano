/** Who publishes a page: "https://www.dissapore.com/trattorie/…" is of dissapore.com. */
export function publisherOf(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}
