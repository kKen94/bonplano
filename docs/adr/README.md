# Architecture decisions (ADR)

An ADR (Architecture Decision Record) is one page per decision: the context, the options, the choice and what follows
from it. It avoids reopening, or silently undoing, a choice whose reason has been lost.

- **The number never changes.** A decision that changes is not rewritten: a new one is written, and the old one becomes
  "superseded by NNNN".
- **Statuses:** _proposed_ (waiting for a yes), _accepted_, _superseded by NNNN_, _rejected_.
- **The code cites the decision where it matters,** for example `(ADR 0004)`.
- **The criteria** cited in the ADRs (P1, T1, M1…) are the ones in
  [idea, criteria and constraints](../idea-criteria-constraints.md).

| No.                                                | Decision                                                                       | Status                                                  |
| -------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------- |
| [0001](0001-development-method.md)                 | The checks come before the features                                            | accepted, 2026-12-25                                    |
| [0002](0002-no-costs-no-earnings.md)               | No costs, no earnings, no advertising, open source                             | accepted, 2026-12-24                                    |
| [0003](0003-react-native-with-expo.md)             | One code base for web, iOS and Android: React Native with Expo                 | accepted, 2026-12-24                                    |
| [0004](0004-cloudflare.md)                         | The site and the reports on Cloudflare                                         | accepted, 2026-12-24                                    |
| [0005](0005-open-data-only.md)                     | Open data only                                                                 | accepted, 2026-12-24; in part 0013, 0017 and 0026       |
| [0006](0006-a-core-without-a-platform.md)          | The rules in a package with no platform in it                                  | accepted, 2026-12-25                                    |
| [0007](0007-scoring-without-stars.md)              | Scoring a place without star ratings                                           | accepted, 2026-12-26                                    |
| [0008](0008-one-set-of-pages-per-language.md)      | English first, and one set of pages per language                               | accepted, 2026-12-25                                    |
| [0009](0009-reported-gems-count.md)                | The gems that people report count in the score                                 | accepted, 2026-12-26; in part 0021                      |
| [0010](0010-how-an-evening-is-put-together.md)     | The best evening is searched for, and the rules of a city are data             | accepted, 2026-12-27; in part 0012, 0016, 0017 and 0029 |
| [0011](0011-how-a-trip-is-put-together.md)         | A trip is put together as a whole, and a euro is worth the same on every day   | accepted, 2026-12-27; in part 0018                      |
| [0012](0012-the-money-of-an-evening.md)            | More money never buys a cheaper evening, and a free concert is not a cheap one | accepted, 2026-12-27                                    |
| [0013](0013-how-the-files-of-a-city-are-made.md)   | What the guides say is noted once, and a program makes the rest                | accepted, 2026-12-28; in part 0019, 0021, 0025 and 0026 |
| [0014](0014-the-files-are-made-every-night.md)     | The files of a city are made again every night                                 | accepted, 2026-12-28; in part 0024                      |
| [0015](0015-a-plan-is-in-its-address.md)           | A question is in its address, and the phone works out the plan                 | accepted, 2026-12-28                                    |
| [0016](0016-luxury-goes-up-all-together.md)        | Luxury goes up a level all together                                            | accepted, 2026-12-28                                    |
| [0017](0017-the-hours-that-nobody-knows.md)        | A place whose hours nobody knows is a try, and a holiday is a doubt            | accepted, 2026-12-28                                    |
| [0018](0018-a-trip-does-not-go-back.md)            | A trip goes back to a place only where there is no other                       | accepted, 2026-12-28                                    |
| [0019](0019-the-kinds-of-beds.md)                  | Where to sleep is a choice, and a room in somebody's home has to be asked for  | accepted, 2026-12-28                                    |
| [0020](0020-a-report-does-not-say-who-sent-it.md)  | A report speaks of a place, and never says who sent it                         | accepted, 2026-12-28                                    |
| [0021](0021-what-the-reports-change.md)            | What the reports of people change                                              | accepted, 2026-12-28                                    |
| [0022](0022-the-tools-of-the-api.md)               | The api is a small Worker with no framework                                    | accepted, 2026-12-28                                    |
| [0023](0023-a-city-when-somebody-asks-for-it.md)   | A city is prepared when somebody asks for it                                   | accepted, 2026-12-28; in part 0025                      |
| [0024](0024-the-map-is-asked-to-an-open-server.md) | The map is asked to a server that is open to any project                       | accepted, 2026-12-28                                    |
| [0025](0025-a-program-reads-the-guides.md)         | A program reads the guides of a new city, and an AI says what they think       | accepted, 2026-12-29; in part 0026                      |
| [0026](0026-the-facts-of-a-new-city.md)            | The facts of a new city come from the open data                                | accepted, 2026-12-29                                    |
| [0028](0028-the-places-of-the-whole-world.md)      | The places of the whole world are made all together                            | proposed, 2026-12-30                                    |
| [0029](0029-an-evening-can-end-with-dinner.md)     | An evening can end with dinner, where there is nothing else to do              | accepted, 2026-12-30                                    |

## Template for a new ADR

Copy it into the file `NNNN-short-title.md`, with the next number, and add a row to the table.

```markdown
# NNNN. Short title, as a sentence

- **Status:** proposed, YYYY-MM-DD
- **Criteria:** the ones the decision touches, for example P1, M2

## Context

The problem and the constraints that matter, with numbers where there are any.

## Options

1. **The simplest one that meets the constraints.** Pros and cons.
2. **Another one.** Pros and cons.

## Decision

Which option, and why in one line.

## Consequences

- What becomes easier and what becomes harder.
- What to look at to know whether the decision still holds.
```
