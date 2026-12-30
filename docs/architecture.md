# Architecture

What the pieces are, who may use whom, and where a file goes. The reasons are in the [decisions](adr/README.md).

```mermaid
flowchart LR
  open[Open data] --> sources
  guides[Local guides] -- "noted by hand" --> data
  guides -- "read with an AI,<br/>for a new city" --> sources
  sources[sources<br/>makes the files of a city,<br/>and the places of the world] --> data[(data<br/>one folder per city,<br/>and the list of the others)]
  data --> sources
  data --> client
  core[core<br/>the rules, with no platform in them] --> client[client<br/>web, iOS and Android]
  core --> sources
  core --> api
  client -- "a hidden gem, it was closed,<br/>a city that is not there" --> api[api<br/>receives the reports]
  api -- "once a night" --> sources
```

## The pieces

| Folder    | What it does                                                                                                                                                                                                                                                                                                                             | State                   |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| `core`    | Money, scores, times, and how a plan is put together. It runs on the phone, in the browser and in Node.                                                                                                                                                                                                                                  | started                 |
| `client`  | The app: one code base for the web, iOS and Android, with Expo Router. It draws, and asks `core` for the rest.                                                                                                                                                                                                                           | started                 |
| `sources` | Makes the files of a city, from the open data and from what was noted in the local guides. For a new one it finds the facts and reads the guides. It runs in Node, every night on GitHub and when somebody asks. It also makes the places of the whole world, which nobody uses yet ([0028](adr/0028-the-places-of-the-whole-world.md)). | started                 |
| `data`    | One folder per city, each fact with its source and its date, the list of the guides, the one of the cities of the world, and how the places of the whole world are judged: [what is in it](../data/README.md).                                                                                                                           | started                 |
| `api`     | Receives the reports: a hidden gem, a place found closed, a city that somebody would like. A Cloudflare Worker with a D1 database, no names. It serves the site too: they are one thing to publish.                                                                                                                                      | started, not online yet |

## Who may use whom

- `core` uses nothing: no other workspace, no package, no name of a platform. Its `tsconfig.json` does not know `fetch`,
  `window` or `process`.
- `client`, `sources` and `api` may use `core`, through `core/src/index.ts` only.
- They never use one another: they meet in `data` and in the api's contract.

`dependency-cruiser.config.js` refuses an import that breaks these rules.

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

`sources/src` and `api/src` have the same folders, and in `sources/src` the fixed values are in a folder too,
`constants`, one file per subject. Nobody uses them, so they have no door: `sources/scripts` has what a command starts,
and `api/src/index.ts` is what Cloudflare runs. `api/migrations` has the tables of the database: one that has been used
is never changed, a new one is added. In `data/<city>` there are the files of a city, and
[data/README.md](../data/README.md) says which ones a program writes.

In `client/src`:

| Folder       | What it holds                                                                                                                         |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `app`        | the pages, one file per address, what is around them (`_layout.tsx`), what to show if one breaks included, and the HTML (`+html.tsx`) |
| `components` | the pieces of a page, one per file: they draw, and keep only what is being typed                                                      |
| `styles`     | how a page or a component looks, one file each                                                                                        |
| `hooks`      | what a component needs from React or from the phone                                                                                   |
| `helpers`    | functions that draw nothing: formats, words, the question in the address                                                              |
| `constants`  | fixed values, with the reason beside them; the product's name is in `product.ts`                                                      |
| `models`     | types, those of what a component takes included                                                                                       |
| `theme`      | colours and fonts                                                                                                                     |
| `i18n`       | the texts, one JSON file per language, and which one the app speaks                                                                   |

A file that ends in `.web.ts` replaces its namesake on the web.

In `client/scripts`, `copy-cities.ts` puts the files of `data` that the app reads in `client/public/cities`, which git
ignores, and cuts the list of the world into small ones; `build-site.ts` builds the site once per language;
`draw-pictures.ts` draws the icons and the picture of the README from the logo and from the built site.

## From a question to a plan

1. The form writes the question in the address of the page, and every page reads it from there
   ([0015](adr/0015-a-plan-is-in-its-address.md)): `question-address.helper.ts` is the only one that knows how.
2. `city-data.helper.ts` downloads the files of the city, once.
3. `search.helper.ts` asks `core` for one proposal at a time, and the page is drawn after each one.
4. A page draws a plan from two things: the plan that `core` made, with the ids of the places, and the files of the
   city, with their names and the reasons.

## From a report to the next night

1. Somebody touches a button. `reports.helper.ts` keeps the report on their phone, and sends it when it can: also days
   later, if the api does not answer ([0020](adr/0020-a-report-does-not-say-who-sent-it.md)).
2. `readReport`, in `core`, says whether it is a report: the app uses it before sending, and the api before keeping it.
3. The api writes one row. It gives nothing back: no address of it reads the reports.
4. At night `sources` asks the database for the rows, with a key that can only read. The gems and the places found
   closed go into the files of their city, as how many people say it ([0021](adr/0021-what-the-reports-change.md)); the
   cities that people would like go on the page of the run ([0023](adr/0023-a-city-when-somebody-asks-for-it.md)).
5. The rows that are too old are deleted by the api, every night.
