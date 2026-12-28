# 0022. The api is a small Worker with no framework

- **Status:** accepted, 2026-12-28
- **Criteria:** U2, M1, M2

## Context

The api has one address, which writes one row ([0020](0020-a-report-does-not-say-who-sent-it.md)). Cloudflare has two
command lines for it. Wrangler has been there for years. `cf` came out as 1.0 on 8 December 2026, and Cloudflare's guide
says [to use it for new projects](https://developers.cloudflare.com/d1/best-practices/local-development/).

## Options

1. **Wrangler.** Well known. One day the project would probably have to move to `cf`:
   [there is a command for it](https://developers.cloudflare.com/cf/wrangler/migrate/).
2. **`cf`, with Cloudflare's plugin for Vite.** The configuration is TypeScript, checked before anything is published,
   and what was built and tested is exactly what gets published. It is three weeks old.
3. **A framework for the addresses, and a library that checks what arrives.** Useful with twenty addresses. With one
   they are two dependencies to keep up to date.

## Decision

Option 2, and no framework.

| What                 | Tool                                            | Version       |
| -------------------- | ----------------------------------------------- | ------------- |
| to build and publish | `cf`, and `@cloudflare/vite-plugin` with Vite   | 1.4.0, 2.2.3  |
| the database         | D1, created with its data in the European Union | the free plan |
| tests                | Vitest with `@cloudflare/vitest-plugin`         | 5.1.2, 1.13.2 |
| how much they cover  | `@vitest/coverage-istanbul`                     | 5.1.2         |
| everything else      | what the other packages already use             | the same      |

What a phone reports stays on it until the api has it: `expo-sqlite` keeps it there, 58.0.20, and `expo-crypto` draws
its number, 58.0.9. Both are of Expo; a browser already has the two things.

- **The site and the api are one Worker, at one address.** The files are served without running any code, so they stay
  free and unlimited, and no other site is involved (U2).
- **Two of them, one to try and one to use,** each with its own database. Their ids are in one file, and publishing
  never creates a missing one by itself: its data could end up anywhere.
- **What a report is, and how it is checked, is written once in `core`.** The app and the api use the same code.

## What was tried

On one machine, with the site as it is built today: site and api together take two seconds to build, and the publishing
was rehearsed without an account. The tests run in the engine that Cloudflare uses, with a real database. They failed,
as they had to, when a report sent twice counted twice, when a day had no limit and when a report could be of any size.
One of them counts the rows that are read to keep a report: at first they were all the ones of the day, and a thousand
false reports would have used up what can be read for free. Now they are fewer than ten.

Nothing has been tried on Cloudflare itself yet.

## Consequences

- **`cf` is young.** Its version is fixed. If it disappoints, Wrangler builds the same code: only the configuration
  changes.
- **`cf` tells Cloudflare how it is used, unless told not to.** Our commands tell it not to.
- **The usual measure of the coverage does not work inside a Worker,** so the api has one of its own.
- **Beyond the free limits the api answers with an error until the next day** ([0004](0004-cloudflare.md)), and the site
  keeps working. The limits are for the whole account: another project on it uses the same ones.
- **The scanner of dangerous code that [0001](0001-development-method.md) expected with the api is not there yet.**
  Semgrep needs Python on every machine that runs the checks. The one of GitHub
  [is free for a public repository](https://docs.github.com/en/get-started/learning-about-github/about-github-advanced-security),
  and whoever owns the repository turns it on in its settings.
