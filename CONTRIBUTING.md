# Contributing

Something does not work, or you have an idea? [Open an issue](https://github.com/kKen94/bonplano/issues/new/choose):
there is a form for each. English or Italian, as you like. Issues are public, so leave personal data out. For a security
problem, read [SECURITY.md](SECURITY.md) instead.

The rest of this page is for those who work on the code.

## Development

You need Node.js 26 (the exact version is in [.nvmrc](.nvmrc)), npm, and Chrome for the checks in the browser.

```sh
npm ci           # the exact versions of package-lock.json
npm start        # the app while you work on it: w opens the web
npm run verify   # every check the CI runs, in the same order
```

On the web `npm start` shows the app in English. For another language, name it: `EXPO_PUBLIC_LANGUAGE=it npm start`. The
link that changes language works only on the site as it is built, because there each language has its own pages.

[ADR 0001](docs/adr/0001-development-method.md) says what each check stops. While you work, run only the one you need:

| Command                  | What it does                                                           |
| ------------------------ | ---------------------------------------------------------------------- |
| `npm run typecheck`      | TypeScript                                                             |
| `npm run lint`           | ESLint; `npm run lint:fix` corrects what it can, then formats          |
| `npm run format:check`   | Prettier; `npm run format` rewrites the files and sorts the texts      |
| `npm run secrets`        | secretlint: no keys in the files                                       |
| `npm run check:modules`  | dependency-cruiser: who may use whom                                   |
| `npm run knip`           | Knip: no unused files, exports or packages                             |
| `npm run check:links`    | remark: the links between the documents                                |
| `npm run check:licences` | licensee: the licences of the packages that ship                       |
| `npm run audit:deps`     | npm audit: serious vulnerabilities in the packages that ship           |
| `npm test`               | Vitest and Jest, with 100% coverage                                    |
| `npm run build`          | the site, in `client/dist`, and the api with the site in it            |
| `npm run test:e2e`       | the built site in Chrome, in every language: run `npm run build` first |

## How it is built

| Folder     | What it is                                     | README                                 |
| ---------- | ---------------------------------------------- | -------------------------------------- |
| `core/`    | the rules, with no platform in them            | [core/README.md](core/README.md)       |
| `client/`  | the app, for the web, iOS and Android, on Expo | [client/README.md](client/README.md)   |
| `sources/` | what makes the files of a city, on Node        | [sources/README.md](sources/README.md) |
| `api/`     | what receives the reports, on Cloudflare       | [api/README.md](api/README.md)         |
| `data/`    | the files of each city                         | [data/README.md](data/README.md)       |

[docs/architecture.md](docs/architecture.md) says where each file goes, and [docs/adr](docs/adr/README.md) has the
decisions, one page each. A change that goes against one of them starts from a new decision, not from the code.

## A wrong price, or a place that has closed

[Open an issue](https://github.com/kKen94/bonplano/issues/new/choose), or correct it yourself:
[data/README.md](data/README.md#something-is-wrong) says in which file.

## A new language

A translation is the easiest way to help, and needs no experience with code:

1. copy [client/src/i18n/en.json](client/src/i18n/en.json) to a file with the two letters of the language, such as
   `de.json`, and translate what is after the colons;
2. add the language to `LANGUAGE_NAMES` in [languages.ts](client/src/constants/languages.ts), under the name it gives
   itself;
3. in [client/src/i18n/index.ts](client/src/i18n/index.ts), import the file and add it to `TEXTS`.

The checks say whether a text is missing or still in English, and the browser tests try the new pages by themselves.

## Commits

Messages follow [Conventional Commits](https://www.conventionalcommits.org/), such as `feat: Let the budget be typed`.
The git hooks format the files of the commit with Prettier, then check them and the message. A pull request says what
changes, why, and how you saw it work.
