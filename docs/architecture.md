# Architecture

What the pieces are, who may use whom, and where a file goes. The reasons are in the [decisions](adr/README.md).

```mermaid
flowchart LR
  open[Open data and local guides] --> sources
  sources[sources<br/>checks everything again every night] --> data[(data<br/>one file per city)]
  data --> client
  core[core<br/>the rules, with no platform in them] --> client[client<br/>web, iOS and Android]
  core --> sources
  client -- "a hidden gem, it was closed" --> api[api<br/>receives the reports]
  api --> sources
```

## The pieces

| Folder    | What it does                                                                                                   | State   |
| --------- | -------------------------------------------------------------------------------------------------------------- | ------- |
| `core`    | Money, scores, times, and how a plan is put together. It runs on the phone, in the browser and in Node.        | started |
| `client`  | The app: one code base for the web, iOS and Android, with Expo Router. It draws, and asks `core` for the rest. | started |
| `sources` | Reads the open data and the local guides, on GitHub's free machines, and writes one file per city.             | planned |
| `data`    | The city files, each fact with its source and its date.                                                        | planned |
| `api`     | Receives the reports: a hidden gem, a place found closed. A Cloudflare Worker with a D1 database, no names.    | planned |

## Who may use whom

- `core` uses nothing: no other workspace, no package, no name of a platform. Its `tsconfig.json` does not know `fetch`,
  `window` or `process`.
- `client`, `sources` and `api` may use `core`, through `core/src/index.ts` only.
- They never use one another: they meet in `data` and in the api's contract.

`dependency-cruiser.config.js` refuses an import that breaks the rules about `core`. The last one gets its check when
`sources` and `api` arrive.

## Where a file goes

Each thing is in the file of its kind, and a file holds only that: ESLint refuses a type, a fixed value or a function in
the wrong place.

In `core/src`:

| Folder         | What it holds                                                          |
| -------------- | ---------------------------------------------------------------------- |
| `helpers`      | the rules: one subject per file, with the functions that only it needs |
| `models`       | types, grouped by subject                                              |
| `constants.ts` | every fixed value, also one that a single file reads, with its reason  |
| `index.ts`     | the door: what the other pieces may use                                |

In `client/src`:

| Folder       | What it holds                                                                    |
| ------------ | -------------------------------------------------------------------------------- |
| `app`        | the pages, one file per address, and the HTML around them (`+html.tsx`)          |
| `components` | the pieces of a page, one per file: they draw, and keep only what is being typed |
| `styles`     | how a page or a component looks, one file each                                   |
| `hooks`      | what a component needs from React or from the phone                              |
| `helpers`    | functions that draw nothing: formats, sizes, which language to use               |
| `constants`  | fixed values, with the reason beside them; the product's name is in `product.ts` |
| `models`     | types, those of what a component takes included                                  |
| `theme`      | colours and fonts                                                                |
| `i18n`       | the texts, one JSON file per language, and which one the app speaks              |

A file that ends in `.web.ts` replaces its namesake on the web.

In `client/scripts`, `build-site.ts` builds the site once per language, and `draw-pictures.ts` draws the icons and the
picture of the README from the logo and from the built site.
