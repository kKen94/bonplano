# core

The rules of the app, with no platform in them: the budget, which places come first, and how an evening, a day or a trip
is put together.

- It is used as TypeScript source, through [src/index.ts](src/index.ts): there is nothing to compile
  ([ADR 0006](../docs/adr/0006-a-core-without-a-platform.md)).
- It knows no browser, no Node and no phone: `fetch` or `process` here is a type error. It has no clock either: whoever
  asks says what day it is.
- `rankPlaces`, in [src/helpers/rank.helper.ts](src/helpers/rank.helper.ts), puts places in order without star ratings
  ([ADR 0007](../docs/adr/0007-scoring-without-stars.md)), and counts the gems that people report
  ([ADR 0009](../docs/adr/0009-reported-gems-count.md)).
- `proposeEvenings`, in [src/helpers/propose-evenings.helper.ts](src/helpers/propose-evenings.helper.ts), finds the
  evenings that fit a budget, one at a time ([ADR 0010](../docs/adr/0010-how-an-evening-is-put-together.md)). Beside it:
  - [suggest-evenings.helper.ts](src/helpers/suggest-evenings.helper.ts): the smallest budget that works, what a little
    more would change, and an earlier dinner that catches an event;
  - [swap-place.helper.ts](src/helpers/swap-place.helper.ts): what could take the place of a stop;
  - [leftover.helper.ts](src/helpers/leftover.helper.ts): whether the money left is worth a word.
- `proposeTrips`, in [src/helpers/propose-trips.helper.ts](src/helpers/propose-trips.helper.ts), does the same for half
  a day, a day or a trip of several days ([ADR 0011](../docs/adr/0011-how-a-trip-is-put-together.md)). Beside it:
  - [suggest-trips.helper.ts](src/helpers/suggest-trips.helper.ts): the smallest budget that works, how many nights fit
    in a smaller one, and what a little more would change;
  - [earlier-trip-dinner.helper.ts](src/helpers/earlier-trip-dinner.helper.ts): an earlier dinner that catches an event;
  - [swap-in-trip.helper.ts](src/helpers/swap-in-trip.helper.ts): what could take the place of a stop, or of the bed.
- `eveningOffer` and `tripOffer`, in [src/helpers/city-offer.helper.ts](src/helpers/city-offer.helper.ts), read the
  files of a city ([ADR 0013](../docs/adr/0013-how-the-files-of-a-city-are-made.md)) and say what it offers on some
  days: who is open, which events there are, how much each thing costs.
- `readOpeningHours`, in [src/helpers/opening-hours.helper.ts](src/helpers/opening-hours.helper.ts), reads the opening
  hours as OpenStreetMap writes them. What it does not understand it calls unknown, and never open.
- `readReport`, in [src/helpers/read-report.helper.ts](src/helpers/read-report.helper.ts), says whether something is a
  report, and takes away what does not belong in it. The app asks it before sending one, the api before keeping it
  ([ADR 0020](../docs/adr/0020-a-report-does-not-say-who-sent-it.md)).
- `src/index.ts` offers what the other pieces use, and only that.

```bash
npm test -w core
```

The tests run in a random order. To run them again in the same one, take the seed that Vitest prints:

```bash
TEST_SEED=1234 npm test -w core
```
