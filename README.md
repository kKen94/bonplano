<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.png" />
    <img src="docs/images/hero-light.png" alt="Bonplano on two phones: the question, “How much do you want to spend?”, with 200 euros in it, and the first proposals, each with its stops and its total" width="100%" />
  </picture>
</p>

<h3 align="center">Say how much you want to spend. It plans the evening, or the trip.</h3>

<p align="center">Free and open source · no ads, no commissions, no account · English and Italian</p>

**It has just started.** Today it answers for one city, Bologna, in the browser of whoever has the code: the site is not
online yet. This page says how it works, and [where it stands](#where-it-stands) what is still missing.

## How it works

1. **Say how much you want to spend,** where and when: 60 euros for tonight, or 1,500 for a week.
2. **Say what you feel like:** pizza, street food or a restaurant, a concert, a museum, a hotel, a B&B or no bed at all.
3. **Get a plan that fits,** with one total for everything, and four more to choose from. A stop you do not like can be
   swapped.

## What makes it different

- **Hidden gems, not the usual names.** It looks for the places that are worth more than they cost and that few people
  talk about, and it says why it chose each one and where it read it. Whoever lives there can report the ones that
  nobody has written about.
- **Nobody can pay to be in it.** No advertising, no commissions, no sponsored places: it is one of the
  [first decisions](docs/adr/0002-no-costs-no-earnings.md) of the project.
- **A total without surprises.** Beds, tourist tax, cover charge and transport are in it, and what has no known price is
  listed as not included.
- **Reasons, not stars.** Who recommends a place, what they praise, what the same dish costs elsewhere: the
  [score](docs/adr/0007-scoring-without-stars.md) adds up evidence, and the app shows the evidence.
- **It says what it does not know.** A place is never proposed at a time when it is known to be closed, and a doubt is
  written as a doubt.

## Where it stands

| Piece                                                           | State                                                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The pages: the question, the proposals, a plan with its reasons | work in the browser, in English and Italian, light and dark                                                                                                                                                                                                                                        |
| The same pages as an app, on iPhone and Android                 | same code, not tried on a real phone yet                                                                                                                                                                                                                                                           |
| The places, the beds and the events of the first city           | [ready](data/README.md) for Bologna; half of the places have no opening hours, and the page says so                                                                                                                                                                                                |
| The same data, always fresh                                     | a [job](docs/adr/0014-the-files-are-made-every-night.md) makes them again every night; the site will take them from there                                                                                                                                                                          |
| Any other city                                                  | the page to [ask for one](docs/adr/0023-a-city-when-somebody-asks-for-it.md) is written, and a program [reads its guides](docs/adr/0025-a-program-reads-the-guides.md); the list of the cities of the world is being made, and the fares, the taxes and the eating times are still written by hand |
| Report a hidden gem, or a place found closed                    | the pages and the [service](api/README.md) that receives them work on a computer, and count from [the next night](docs/adr/0021-what-the-reports-change.md); they are not online yet                                                                                                               |
| The site online, to open and to install                         | still to do                                                                                                                                                                                                                                                                                        |

## Your data stays with you

There is no account, no cookie and no analytics, and the page sends no request to anyone else: a test checks it at every
change. Your browser remembers the language you picked and what you reported, and nothing else. A report speaks of a
place: [it never says who sent it](docs/adr/0020-a-report-does-not-say-who-sent-it.md), and we cannot find out.

## For developers

One code base for the web, iOS and Android, with [Expo](https://expo.dev) and React Native; the rules of the app are in
a package of their own, with no platform in them. No key and no server are needed to start, only Node.js 26 (the exact
version is in `.nvmrc`).

```sh
npm ci
npm start  # then press w, for the web
```

[CONTRIBUTING.md](CONTRIBUTING.md) says how it is built and checked, [docs/architecture.md](docs/architecture.md) what
the pieces are, and [docs/adr](docs/adr/README.md) the reasons behind each decision.

## Licence

The code is under the [MIT](LICENSE) licence. The fonts, [Gabarito](https://fonts.google.com/specimen/Gabarito) and
[Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), are under the SIL Open Font License. The files in
[`data`](data/README.md) keep the licence of whoever publishes what is in them, with credit:
[OpenStreetMap](https://www.openstreetmap.org/copyright) under the ODbL,
[Inside Airbnb](https://insideairbnb.com/get-the-data/) and the agendas of the cities under CC BY 4.0.
