# core

The rules of the app, with no platform in them: the budget, which places come first, and how an evening is put together.
Half a day, a day and a trip come next.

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
- `src/index.ts` does not offer the places and the evenings yet: nothing uses them until the data of the first city
  arrive.

```bash
npm test -w core
```

The tests run in a random order. To run them again in the same one, take the seed that Vitest prints:

```bash
TEST_SEED=1234 npm test -w core
```
