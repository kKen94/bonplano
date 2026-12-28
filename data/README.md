# data

One folder per city. [ADR 0013](../docs/adr/0013-how-the-files-of-a-city-are-made.md) says how the files are made, and
why.

| File            | What it holds                                                                      | Who writes it             | Licence                                                                                 |
| --------------- | ---------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------- |
| `city.json`     | its language, taxes, fares, eating times, public holidays, where its open data are | by hand                   | [MIT](../LICENSE), as the code                                                          |
| `evidence.json` | what each page that was read says of a place, with its address and day             | by hand                   | [MIT](../LICENSE), as the code                                                          |
| `places.json`   | the places worth proposing, with the reasons                                       | `npm run make -w sources` | [ODbL](https://opendatacommons.org/licenses/odbl/1-0/), © OpenStreetMap contributors    |
| `stays.json`    | the beds                                                                           | `npm run make -w sources` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Inside Airbnb                |
| `events.json`   | the events of the next year, and the exhibitions                                   | `npm run make -w sources` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), the city that publishes them |

Each of the last three begins with its `attribution`: whoever shows its data shows that too. A
[job](../docs/adr/0014-the-files-are-made-every-night.md) makes them again every night, for the site. The ones here are
of the last time that somebody committed them.

## Something is wrong

Correct `evidence.json` or `city.json`, never the other three: the next `make` would write them again. A place that is
in the wrong spot, has closed or has other hours is better corrected on [OpenStreetMap](https://www.openstreetmap.org/),
where everybody finds it right.

- **Each fact has the page that says it, and its day.** An amount that no page writes is added up from the menu, and
  `of` says how: "a first 14, a main 20, cover about 2". What is a guess says "about".
- **The price of a whole meal is written as `meal:` and the site that says it,** so that the app does not show it as the
  price of a dish.
- **An opinion is a page that recommends a place, or advises against it.** To be named is not enough: that is
  `"neutral"`. When a page reports the choice of another guide, `by` says whose it is.
- **No sentence is copied from a guide,** only what it praises, in a word or two.
- **A place that is not proposed goes in `leftOut`,** with the reason, so that nobody adds it again by mistake.

Then make the files again, and look at what changed:

```bash
npm run make -w sources bologna
git diff --stat data
```
