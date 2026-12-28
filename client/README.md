# client

The app, for the web, iOS and Android from one code base, on Expo and Expo Router. Where each file goes is in
[docs/architecture.md](../docs/architecture.md).

| Command                      | What it does                                                                                       |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| `npm start -w client`        | the app while you work on it, with the cities that are in `data`: `w` opens the web                |
| `npm test -w client`         | the tests, on an imitation of a phone                                                              |
| `npm run types -w client`    | the addresses of the pages, as types: `npm ci` and `npm start` write them too                      |
| `npm run build -w client`    | the site, in `client/dist`: English at the root, the others in a folder each                       |
| `npm run pictures -w client` | the icons, from the logo, and the picture of the README, from the built site                       |
| `npm run test:e2e -w client` | the built site in Chrome, in every language: errors, width, words, accessibility; it needs a build |

## The look

Salmon with night-blue text by day, night blue with salmon buttons by night, as the phone is. The colours are in
[src/theme/palettes.ts](src/theme/palettes.ts), named by what they are for, and a test measures the contrast of each
text on what is behind it. On the web they become CSS variables
([css-palette.helper.ts](src/helpers/css-palette.helper.ts)), so a page opens in the right scheme from the first moment.

The drawings are lines of a few points in [src/constants/icons.ts](src/constants/icons.ts): the web draws them as they
are, and a phone uses the picture that the same command of the icons makes from them.

## The pages

There are four: the question, the proposals, one proposal, and the one to report a hidden gem. What somebody asks is in
the address, so each of them can be opened by itself, reloaded and sent:
[ADR 0015](../docs/adr/0015-a-plan-is-in-its-address.md) says why. The files of a city are copied from
[data](../data/README.md) into `public/cities` when the app starts or is built: correct them there, not in the copy.

What people report stays on their phone until the [api](../api/README.md) has it, also when they close the app. With
`npm start` there is no api, so nothing leaves. To see the two together, build the site and run
`npm run preview -w api`.

## The texts

They are in [src/i18n](src/i18n), one file per language, with the keys in alphabetical order: `npm run format` puts a
new one in its place. [en.json](src/i18n/en.json) is the first one: a key that is not there is a type error, and a test
stops a language that has not got all of its texts. The site has one set of pages per language, and on a phone the app
follows the phone: [ADR 0008](../docs/adr/0008-one-set-of-pages-per-language.md) says why, and
[CONTRIBUTING.md](../CONTRIBUTING.md#a-new-language) how to add one.

## The name

The app reads it only from [src/constants/product.ts](src/constants/product.ts). After changing it, or the colours,
build the site and run `npm run pictures -w client`; the colours of [public/favicon.svg](public/favicon.svg) are changed
by hand.
