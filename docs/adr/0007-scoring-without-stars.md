# 0007. Scoring a place without star ratings

- **Status:** accepted, 2026-12-26
- **Criteria:** T1, T2, T3, T5, W1

## Context

No open source has star ratings ([0005](0005-open-data-only.md)), and
[OpenStreetMap refuses them](https://wiki.openstreetmap.org/wiki/Verifiability) as opinions. The question is what is
lost without them.

Little, it seems. In a small trial on one city, the places that a local guide recommends did not have better average
ratings than the others. It is one city and one guide: a sign, not a proof. Studies on products agree:
[the average rating says little about quality](https://theconversation.com/how-to-split-the-good-from-the-bad-in-online-reviews-and-ratings-74986).

## Options

1. **Wait for our own ratings.** Honest, and empty for years.
2. **Only the text of the guides.** They almost only praise: it says who writes well, not who cooks well.
3. **Evidence.** Several independent signs, each with its source, added up in the open.

## What was measured

Each sign was tried on Bologna, in December 2026, before it got into the score: 514 restaurants of the open map where
one sits down to eat, without chains, and more than 900 pages, from eleven sites about food and two guides for visitors.

| Sign                            | What came out                                                                                                                                                             | Used                    |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| independent voices              | They agree far more than by chance: a site names a restaurant 1.5 times in 100 when no other site does, 8 times when one or two others do, 33 times when three or more do | yes                     |
| the price                       | 76 places, out of 303 with a site of their own, publish prices that a program can read; two guides give the average cost of a meal, or a level from 1 to 4                | yes, where there is one |
| the silence of visitors' guides | They name 25 in 100 of the recommended places, and 6 in 100 of the others: they know the good ones too, so to be in them is only a sign of fame                           | yes                     |
| a day off                       | A local guide recommends 12 of the 118 restaurants that close at least one day a week, and 9 of the 107 that never do                                                     | no: it is the same      |
| the distance from the sights    | The recommended places are neither closer nor further                                                                                                                     | no                      |
| years in business               | The open map knows them for 3 places out of 1,894                                                                                                                         | no: there is no data    |

The same score, with no change, was then run on two smaller areas. About half of the places that the sites recommend
there are not on the open map, or not as restaurants:

| Area                            | Restaurants | Recommended | Of these, not on the map as restaurants |
| ------------------------------- | ----------- | ----------- | --------------------------------------- |
| Bologna                         | 514         | 91          | not looked for                          |
| Ravenna                         | 188         | 46          | 22                                      |
| the countryside west of Bologna | 184         | 43          | 20                                      |

## Decision

Option 3. The score multiplies three things.

1. **How likely the place is to be good.** It starts from one place in ten, and every independent voice makes the odds
   three times better:

   | Voices for it     | none    | 1      | 2      | 3      | 4       |
   | ----------------- | ------- | ------ | ------ | ------ | ------- |
   | Likely to be good | 1 in 10 | 1 in 4 | 1 in 2 | 3 in 4 | 9 in 10 |

   A voice against makes them three times worse. The people who live there and report a gem count too, with a limit of
   their own ([0009](0009-reported-gems-count.md)). The same site, or the same person, is heard once. A voice counts
   less when it does not say what is good, and when it is old: half after four years and a half, the
   [median life of a restaurant](https://arxiv.org/abs/1410.8603) in the western United States.

   The two numbers are the measured ones, rounded towards caution. The restaurants that the sites agree on are about 9%
   of the total, and to be named by the site that agrees least with the others makes the odds of being one of them 3.4
   times better.

2. **How much less than usual it costs.** A price is compared with the same thing in at least five other places of the
   same kind, a year apart at most: a dish, a whole meal, the level that a guide gives. At half the usual price one dish
   multiplies the score by 1.4, and a whole menu by almost 2. Without a price nothing changes, and the app says so.
3. **How little visitors know it.** When every guide for visitors names a place, its score is halved.

A place that nobody recommends or reports is left out, and so is one with as much criticism as praise. People see the
reasons and how sure the app is, never the number.

The code is [`rank.helper.ts`](../../core/src/helpers/rank.helper.ts), and every number has its reason beside it in
[`constants.ts`](../../core/src/constants.ts).

## Consequences

- **The sources matter more than the numbers.** On Bologna, halving or doubling any of the numbers keeps at least 16 of
  the first twenty places; only a half-life of two years moves more of them, and keeps 13. Leaving one source out keeps
  at least 14.
- **To agree is not only to be right.** Guides also name who is already famous, and nothing measured here can tell fame
  from quality. Somebody who knows one of the areas read its first sixteen places mixed with sixteen drawn by lot,
  without knowing which was which, and found the list good, with many valid places. They judged it as a whole, so it is
  an impression and not a measure.
- "Would you go back?", yes or no, from the people who live there, would be the measure, and the best sign of all. It
  waits for the api that will collect the answers.
- **The places that are missing count too.** A blind list says whether the chosen places are good, not which good ones
  were left out. For that, whoever knows an area names the gems they would expect, and the second measure is how many of
  them the score finds.
- A source could weigh as much as the others confirm it: the ones that sell their entries would count less, with no list
  written by hand. It would also punish whoever finds a hidden gem first, so it is left for later.
- Photos are left out at first: the ones customers take belong to them and to the site they are on, and the ones a place
  takes are advertising.

What the program that reads the pages has to get right, learnt by reading them:

- **To be named is not to be recommended.** The menus of the holidays, the festivals and the openings are neutral.
- **"The editors" is nobody.** The same byline is on three sites: as a person, it would make one voice of three.
- **A page that reports another guide's choices** is a voice of that guide.
- **A page that is paid for, a summary of customers' reviews and what a place says of itself** are not voices.
- **The pages add places too,** with the address written in them, because the map does not have them all.
- **Of a site with a page for each place, all the ones of the area are read.** Looking only for the names that are
  already known misses the others.
- **Some names are common words, or streets:** the address has to match too.
- **A dish can be compared** when several menus have it at prices of the same order: tagliatelle can, a "tagliere" goes
  from 2.50 to 40 euros.
