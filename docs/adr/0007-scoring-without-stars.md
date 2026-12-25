# 0007. Scoring a place without star ratings

- **Status:** proposed, 2026-12-24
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

## Decision

Option 3. The signs:

| Sign               | What it says                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------- |
| independent voices | how many local sources recommend it, without copying one another                                   |
| what they say      | the precise judgement, read by a program: "the tagliatelle are worth the trip" is not "nice place" |
| the price          | the same dish costs less than in the places around it                                              |
| the facts          | years in business, a closing day, the distance from the sights                                     |
| the silence        | tourist guides do not mention it: this is what makes it a hidden gem                               |
| who has been there | "would you go back?", yes or no, from the people who live there                                    |

The app shows the reasons and how sure it is, never a number with a decimal.

## Consequences

- Photos are left out at first: the ones customers take belong to them and to the site they are on, and the ones a place
  takes are advertising.
- A licence is not the age of a place: a change of owner or of name starts it again. A fact counts only when a second
  source agrees.
- Accepting this decision takes a blind trial: people who live in a city judge the first twenty places, mixed with
  twenty chosen by their ratings, without knowing which is which.
