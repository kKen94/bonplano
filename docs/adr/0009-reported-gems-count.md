# 0009. The gems that people report count in the score

- **Status:** accepted, 2026-12-26; [0021](0021-what-the-reports-change.md) changes how much a report weighs
- **Criteria:** P14, T1, T2, T3, U1

## Context

The [score](0007-scoring-without-stars.md) adds up what independent sites say of a place, so it only finds the places
that somebody has written about. In the countryside west of Bologna nobody recommends 141 restaurants out of 184.

Somebody who knows that area named at once two gems that its list did not have. The open map did not know one of them,
and none of the sites that were read speaks of the other. The people who live in a place know its hidden gems, so the
app has to listen to them from its first day.

A report is also the easiest thing to fake: it takes a phone, and an owner has friends.

## Options

1. **A page for the reports, apart from the score.** Nobody can push a place up, and no plan ever proposes a reported
   gem.
2. **Each person counts as much as a site.** Simple, and easy to cheat.
3. **The more people the better, but each new one adds less.** A gem gets in at once, and it takes many people to bring
   it to the top.
4. **Only the reports that somebody has checked.** The safest, and it takes a person for every city, every day.

## What was measured

Where a restaurant that nobody writes about ends up, among the 92 recommended ones of Bologna, when people report it:

| People who report it                    | 1    | 2    | 3    | 7   | 15  |
| --------------------------------------- | ---- | ---- | ---- | --- | --- |
| option 2: each counts as much as a site | 21st | 3rd  | 3rd  | 3rd | 3rd |
| option 3: each new one adds less        | 66th | 40th | 21st | 7th | 3rd |

With option 2, two friends of an owner are enough to be third in Bologna, second among the 47 of Ravenna and tenth among
the 44 of the countryside. With option 3 it takes fifteen people.

## Decision

Option 3, from the first release.

- The first person counts half a site. As much again is added every time the people are about twice as many: three count
  as one site, seven as one and a half, fifteen as two. From there on, more people change nothing.
- A report that does not say what to go there for is half a person, and a report ages like any other evidence.
- With reports alone a place can go up, but it never looks certain: that takes a site too.
- The app asks whoever reports a place whether they live there, and only who says so counts. It shows them apart from
  the sites, for what they are: "three people who live here".

The code is [`gem-report.helper.ts`](../../core/src/helpers/gem-report.helper.ts).

## Consequences

- **The numbers are chosen, not measured:** there are no reports yet. When there are, they will be measured as the sites
  were, by how often people and sites agree.
- **The api hears each person once for each place,** without knowing who they are (U1). Nothing that could tell which
  reports come from the same person gets into the file of a city, which anybody can read.
- **An owner with fifteen phones still gets to the top.** What to look at: a place that many new phones report in a few
  days, and that no site names.
- **There is no report against a place:** a few phones would be enough to sink a competitor. "Would you go back?" has to
  solve this first.
- Whether somebody checks a report before it counts will be decided with the api.
