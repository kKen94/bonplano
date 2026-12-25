# 0001. The checks come before the features

- **Status:** proposed, 2026-12-24
- **Criteria:** M1, U3, U4

## Context

One person maintains the app, for years, and strangers will send changes. What nobody checks by hand every time has to
be checked by a machine from the first commit: added later, a check finds hundreds of problems at once and is switched
off.

## Options

1. **Start from Expo's template and add the checks when they are needed.** The quickest start.
2. **A small first page, with all the checks already around it.** A day more now, and every later change passes through
   them.

## Decision

Option 2. `npm run verify` runs, in this order and also in the CI:

| Check              | Tool                                     | What it stops                                                                              |
| ------------------ | ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| types              | TypeScript, strict                       | a text that does not exist, a value that can be missing                                    |
| style and mistakes | ESLint, with the rules of React and Expo | a hook in the wrong place, a cast that hides an error                                      |
| format             | Prettier                                 | discussions about spaces                                                                   |
| secrets            | secretlint                               | a key in a public repository                                                               |
| who uses whom      | dependency-cruiser                       | a rule of `core` that depends on the phone                                                 |
| what nobody uses   | Knip                                     | dead files, exports and packages                                                           |
| the documents      | remark                                   | a link to a file, or to a heading, that is not there any more                              |
| the licences       | licensee                                 | a package whose licence does not go with ours                                              |
| known holes        | npm audit                                | a serious vulnerability in a package that ships                                            |
| behaviour          | Vitest for `core`, Jest for `client`     | a line of code that no test runs: the coverage is 100%                                     |
| the texts          | Jest and Playwright                      | a text missing or left in English, a word left in the code, a page that longer words break |
| the site, as built | Playwright and axe, in Chrome            | errors on the page, requests to others, unreadable colours                                 |

`client` needs Jest, because the preset that imitates a phone, `jest-expo`, exists only for it. `core` has no phone to
imitate: Vitest runs its TypeScript as it is.

## Consequences

- Every check was seen failing once, on a mistake made on purpose, before its green was trusted. One of them noticed
  nothing, a page wider than the phone, and was rewritten.
- The checks in the browser matter most: they alone found that the first site we built was drawn and never came alive.
- Not there yet: a real iPhone and a real Android, browsers other than Chrome, a limit to the size of the site, mutation
  tests on `core`, the search for known holes on a schedule, the commit messages in the CI, the pictures of the README,
  and Semgrep, which comes with the api.
- Before the site goes online it needs a page with the licences of the packages and the fonts it carries: they ask to be
  named wherever a copy goes.
