# 0021. What the reports of people change

- **Status:** accepted, 2026-12-28
- **Criteria:** P13, P14, T1, T3, T4, M1

## Context

In [0009](0009-reported-gems-count.md) the first person who reports a place counts half a guide, and fifteen count two.
That was measured on a place that no guide names. For 47 of the 74 restaurants listed in Bologna exactly one guide
speaks, and half of those pages are more than three years old: beside them a fresh report weighs a lot. This is where
such a restaurant ends up, in the middle case:

| People who report it                | 0    | 1    | 3    | 7   | 1,000 |
| ----------------------------------- | ---- | ---- | ---- | --- | ----- |
| with the weights of 0009            | 46th | 12th | 2nd  | 1st | 1st   |
| with a fifth of a guide for each    | 46th | 29th | 16th | 9th | 1st   |
| the same, and never more than seven | 46th | 29th | 16th | 9th | 9th   |

And a report does not say who sent it ([0020](0020-a-report-does-not-say-who-sent-it.md)): a thousand people can be one
short program.

## Options

1. **The weights of 0009.** One owner with a phone gains 34 places.
2. **Somebody checks every report.** Nothing false gets in, and it takes a person for every city, every day (M1).
3. **Smaller weights, a ceiling, and a day that looks odd waits.** A person looks only when something is odd.

## Decision

Option 3. It changes the numbers of 0009, and nothing else in it.

- **The first person counts a fifth of a guide.** As much again is added every time they are about twice as many: three
  count two fifths, seven three fifths. More than seven change nothing.
- **Every person counts the same.** In 0009 who did not say what to eat there counted half, and now the form does not
  ask it. A report still ages.
- **A gem counts from the next night.** The program checks that the place is on the map, that the map does not say it is
  closed, and that it is not a chain. When nobody writes what one spends there, it is guessed from the others of its
  kind, and the page says so, as it does today. When fewer than five of its kind have a known price, as the pubs, it is
  guessed from all the bars: in [0013](0013-how-the-files-of-a-city-are-made.md) such a place was left out, and a gem
  would have disappeared without a word.
- **When more than twenty gems arrive for a city in one day, the ones of that day wait.** The files are made without
  them, and then the job fails on purpose, so that GitHub writes an email. They count once somebody has looked at them
  and has written that day in the file of the city.
- **"It was closed!" acts at once for who says it.** What can take its place opens under it, and that phone does not
  propose it for thirty days. The report leaves after ten seconds, or when they leave the app: until then, who touched
  the wrong button can take it back.
- **For everybody else the place says that somebody found it closed, and on which day,** for thirty days. Its order does
  not change: otherwise a few phones would be enough to sink a competitor.

## Consequences

- **The numbers are chosen, not measured:** there are no reports yet. When there are, they will be compared with what
  the guides say.
- **Where the places are almost equal, one person decides.** Each of the 17 places for street food in Bologna has one
  guide, and there one report is enough to be among the first. It is the first thing to look at.
- **A place that nobody writes about gets in at the bottom:** 68th with one person, 38th with seven.
- **A place that closed for good is proposed until the map says so, or somebody notes it.** The page of each night's run
  lists the ones that people found closed.
