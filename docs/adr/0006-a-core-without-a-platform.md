# 0006. The rules in a package with no platform in it

- **Status:** accepted, 2026-12-25
- **Criteria:** U5, W1, M1

## Context

The same rules, what a place is worth and how a plan is put together, are needed on the phone, on the web, and by the
programs that prepare a city at night.

## Options

1. **Everything in the app.** One package less. The night programs would import the app, or copy the rules.
2. **A `core` package, compiled before use.** The usual way; everybody has to remember to compile it.
3. **A `core` package used as TypeScript source.** Metro, Vitest, Jest and Node all read it as it is.

## Decision

Option 3, in one repository with npm workspaces: a change to a rule and to the page that shows it is one commit.

## Consequences

- Nothing to compile and nothing out of date: a change in `core` is in the app at once.
- `core` may only use TypeScript that disappears when its types are removed: no enums, no parameter properties. The
  compiler refuses the rest.
- `core` may not touch the network, the disk or the clock: what time it is, is something it is told. Its tests are fast,
  and never depend on the day they run.
