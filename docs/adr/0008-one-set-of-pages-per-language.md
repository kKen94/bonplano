# 0008. English first, and one set of pages per language

- **Status:** proposed, 2026-12-24
- **Criteria:** W1, W2, U2, U4, M1

## Context

The app is for the whole world, while its first city and its first readers are Italian. English is the language that
strangers who read the code, or translate it, are most likely to share.

The site is made of HTML files written when it is built ([0004](0004-cloudflare.md)): the words are in the page before
any script runs, and a file has one language.

## Options

1. **One set of pages, whose language changes in the browser.** One address for everybody. The file is in English, so an
   Italian reader sees English for a moment, and a search engine sees nothing else.
2. **One set of pages per language, each at its own address.** Every page arrives in its language. The build repeats
   itself for each one: a few seconds more, and 35 more files.
3. **A translation service.** One more party that reads what people do, for a handful of texts.

## Decision

Option 2.

- **The texts.** `en.json` is the first one and gives the keys their types. Every other language has the same keys, with
  the same blanks to fill in, and no text left in English: a test compares them, so nobody finds half a page in English.
- **The site.** English is at `/`, Italian at `/it/`. A few lines in the head of the English pages send whoever reads
  another language to the pages in it, before anything is drawn. A link changes language, and the browser remembers the
  choice. Who arrives from another page of the site is not moved: with that link they have already chosen, even in a
  browser that remembers nothing.
- **The phone.** The app speaks the first of the phone's languages that it knows, or the one picked for this app alone
  in the phone's settings, and changes with it.
- **Numbers and money.** Each language writes them its own way, with `Intl`: "€1,200" in English, "1.200 €" in Italian.

## Consequences

- A new language is a file and three lines ([how](../../CONTRIBUTING.md#a-new-language)): the site gets its pages, and
  the browser tests try them, without other changes.
- The browser tests also write the page in an invented language, half as long again, to see that nothing is cut.
- Files multiply: languages times pages. Cloudflare takes 20,000, so a page per city and per language has to be counted
  before it is made.
- Not there yet: the `hreflang` links for search engines, which need the address of the site, and languages written from
  right to left.
