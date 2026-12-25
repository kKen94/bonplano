# core

The rules of the app, with no platform in them: today the budget, then scores, times and how a plan is put together.

- It is used as TypeScript source, through [src/index.ts](src/index.ts): there is nothing to compile
  ([ADR 0006](../docs/adr/0006-a-core-without-a-platform.md)).
- It knows no browser, no Node and no phone: `fetch` or `process` here is a type error.

```bash
npm test -w core
```

The tests run in a random order. To run them again in the same one, take the seed that Vitest prints:

```bash
TEST_SEED=1234 npm test -w core
```
