# 0017. A place whose hours nobody knows is a try, and a holiday is a doubt

- **Status:** accepted, 2026-12-28
- **Criteria:** T3, T4, T5, W1

## Context

The open map knows the hours of about half of the places of Bologna. For the others
[0010](0010-how-an-evening-is-put-together.md) counts how many of their kind are open at that time, and makes them worth
as much less. Two things were wrong when the pages were tried at odd times:

- **Late in the evening.** A place that is surely closed is left out, and one that is nearly surely closed is not. For a
  dinner at midnight four or five of the five proposals were places whose hours nobody knows.
- **On a public holiday.** A place that has its hours, and does not say what it does on holidays, was taken as closed
  ([0005](0005-open-data-only.md)). Hardly any place says it, so on New Year's Day the proposals were made, again, of
  the places of which less is known.

## Options

1. **To leave out every place without hours.** Nothing is proposed that may be closed: half of the city is not proposed
   either.
2. **To ask the reader to check, and change nothing.** The page says already that it does not know the hours. Five
   proposals that are all to be checked, and nearly all wrong, are no proposals.
3. **To propose what is worth a try, and to say what is not known.**

## Decision

Option 3.

- **A place without hours is proposed when at least three in ten of its kind are open for the whole of the visit.**
  Below that there may be fewer than five proposals, or none.
- **On a holiday, a place that does not say what it does has the hours of the other days,** and is worth three quarters
  of what it is worth then. Its page says that it is a holiday, that the place does not say whether it opens, and which
  its usual hours are. What a place says of holidays, or of that date, counts as it is.

## What was measured

On the open map of eleven cities, of 4,491 restaurants whose hours can be read 198 say what they do on holidays: 4 in a
hundred.

| Open for the whole visit | on a Wednesday | on a holiday | of those open on a Wednesday |
| ------------------------ | -------------- | ------------ | ---------------------------- |
| a restaurant, at one     | 91%            | 69%          | 76%                          |
| a restaurant, at eight   | 87%            | 72%          | 83%                          |
| street food, at one      | 99%            | 78%          | 79%                          |
| street food, at eight    | 81%            | 67%          | 83%                          |
| a bar, at ten to ten     | 30%            | 21%          | 70%                          |
| a museum, at ten         | 87%            | 56%          | 64%                          |

In Bologna, on a Friday, 88 restaurants in a hundred are open for a dinner at eight, 53 at half past nine, 28 at ten and
13 at midnight.

On nineteen ordinary days the proposals for an evening that starts between eight and half past nine are the same as
before, for all of 171 questions, and so are the ones for a day and for a trip.

## Consequences

- **Christmas is not a holiday like the others.** The three quarters are an average: on New Year's Day fewer places are
  open than on 2 June. Nobody writes it, so the page asks to check.
- **Late in the evening there is little,** and in a city with few hours on the map even less. Who adds the hours of a
  place to [OpenStreetMap](https://www.openstreetmap.org) makes it better for everybody.
- **What people report closed will say more** than any average.
