<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/hero-dark.png" />
    <img src="docs/images/hero-light.png" alt="Bonplano on a phone: “How much do you want to spend?”, and a field with 200 euros in it" width="100%" />
  </picture>
</p>

<h3 align="center">Say how much you want to spend. It plans the evening, or the trip.</h3>

<p align="center">Free and open source · no ads, no commissions, no account · English and Italian</p>

**It has just started.** Today there is the first page, where the budget is typed, and every check around it. This page
says where it is going, and [where it stands](#where-it-stands) says how far it is.

## How it will work

1. **Say how much you want to spend,** where and when: 60 euros for tonight, or 1,500 for a week.
2. **Say what you feel like:** pizza, street food or a restaurant, a concert, a museum, a bed or no bed.
3. **Get a plan that fits,** with one total for everything, and four more to choose from. A stop you do not like can be
   swapped.

## What will make it different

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

| Piece                                                  | State                                                                                                                     |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| The first page, in English and Italian, light and dark | works in the browser                                                                                                      |
| The same page as an app, on iPhone and Android         | same code, not tried on a real phone yet                                                                                  |
| Which places come first, without star ratings          | written, and tried on two cities and on the countryside; the reports of who lives there count too                         |
| How an evening is put together, inside the budget      | written and [checked](docs/adr/0010-how-an-evening-is-put-together.md); no page uses it yet                               |
| Half a day, a day, or a trip of several days           | written and [checked](docs/adr/0011-how-a-trip-is-put-together.md); no page uses it yet                                   |
| The places, the beds and the events of the first city  | [ready](data/README.md) for Bologna, with prices and, for half of the places, opening hours; no page shows them yet       |
| The same data, always fresh                            | a [job](docs/adr/0014-the-files-are-made-every-night.md) makes them again every night; the site will take them from there |
| Any other city                                         | the [rule](docs/idea-criteria-constraints.md#everywhere-in-the-world) is that the code knows no city                      |

## Your data stays with you

There is no account, no cookie and no analytics, and the page sends no request to anyone else: a test checks it at every
change. If you pick a language, your browser remembers it, and nothing else.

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
