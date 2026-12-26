# core

The rules of the app, with no platform in them: today the budget and which places come first, then times and how a plan
is put together.

- It is used as TypeScript source, through [src/index.ts](src/index.ts): there is nothing to compile
  ([ADR 0006](../docs/adr/0006-a-core-without-a-platform.md)).
- It knows no browser, no Node and no phone: `fetch` or `process` here is a type error. It has no clock either: whoever
  asks says what day it is.
- `rankPlaces`, in [src/helpers/rank.helper.ts](src/helpers/rank.helper.ts), puts places in order without star ratings
  ([ADR 0007](../docs/adr/0007-scoring-without-stars.md)), and counts the gems that people report
  ([ADR 0009](../docs/adr/0009-reported-gems-count.md)). `src/index.ts` does not offer it yet: nothing uses it until the
  data of the first city arrive.

```bash
npm test -w core
```

The tests run in a random order. To run them again in the same one, take the seed that Vitest prints:

```bash
TEST_SEED=1234 npm test -w core
```
