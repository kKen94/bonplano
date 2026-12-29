# 0013. What the guides say is noted once, and a program makes the rest

- **Status:** accepted, 2026-12-28; [0019](0019-the-kinds-of-beds.md) changes which beds are listed,
  [0021](0021-what-the-reports-change.md) how a price is guessed, [0025](0025-a-program-reads-the-guides.md) who reads
  the guides of a new city, and [0026](0026-the-facts-of-a-new-city.md) who writes its `city.json`
- **Criteria:** P2, P10, T3, T4, T5, W1, U5, M1, M2

## Context

The plans of [0010](0010-how-an-evening-is-put-together.md) and [0011](0011-how-a-trip-is-put-together.md) need the
places, the beds and the events of a city, each with a position, a price, a quality from 0 to 100 and, when somebody
knows them, its hours. The open data of [0005](0005-open-data-only.md) give a part of it. The map knows where a place
is, and seldom what one spends there. No open list says which places are good. The agenda writes the prices of its
events in words, each in its own way.

## Options

1. **A program that reads everything, the guides too.** But each guide writes in its own way, and telling a
   recommendation from the news of an opening takes somebody who understands the page. How often a free AI gets it right
   has to be measured first, and a city that was already read is what to measure it on.
2. **Everything written by hand.** It works for 200 places, and not for 2,700 beds, nor for events that change every
   day.
3. **By hand what has to be understood, by a program what has to be repeated.**

## Decision

Option 3. A city is a folder, `data/<city>`, with five files:

| File            | What it holds                                                                                       | Made      |
| --------------- | --------------------------------------------------------------------------------------------------- | --------- |
| `city.json`     | taxes, fares, eating times, public holidays, and where its open data are                            | by hand   |
| `evidence.json` | what each page that was read says of a place: whether it praises it, what one spends, when it opens | by hand   |
| `places.json`   | the places worth proposing, each with its reasons                                                   | by `make` |
| `stays.json`    | the beds                                                                                            | by `make` |
| `events.json`   | the events of the next year, and the exhibitions                                                    | by `make` |

`npm run make -w sources bologna` makes the last three. It reads the other two first, and stops before asking anybody
for anything if it finds a slip in them.

**Places**

- **The map says where a place is, and whether it is still there.** Its id is the one of OpenStreetMap, and its name
  guards it: what closed or changed its name there is not listed, and the program says so.
- **Each is compared with its own kind.** A pizzeria that is also a good trattoria has two scores. The score of
  [0007](0007-scoring-without-stars.md) becomes a quality from 0 to 100: how many of its kind it is better than.
- **What one spends is what a page writes,** or what its menu adds up to; the cover or the drink that no page writes is
  marked "about". An old amount is brought to today with what restaurants cost in that country from one year to the
  next. When no page says anything, it is the amount in the middle of its kind, less where the same dishes cost less,
  and it is marked as estimated. Where fewer than five are known, a place is not listed.
- **For the hours, its own site comes first, then the map.** When neither says them, they are not known.
- **Chains are left out, and so is what closed.** `evidence.json` says why, one by one.

**Beds**

- **Only the ones with something behind them:** ten reviews, one of them within a year, and the code that the law wants
  on every ad. Whoever wants guests for four nights or more is left out.
- **The price is the one of a normal night.** The table has one price for each bed, asked for different dates: the
  program works out how much the week, the weekend and the number of nights change it, and takes that away.
- **The best ones at every price:** eight for each tenth of the price list, for groups of four sizes.

**Events**

- **The words of an event say what it is.** The agenda calls "music" a string quartet and a rock band, and nobody would
  like to get one for the other.
- **Every start has a day and an hour.** For a show that is on for some days the agenda has only the first and the last
  one: the hours are read in its text, as each theatre writes them. Without an hour, an event is not listed.
- **What nobody can go to is left out:** cancelled, put off, or sold out, when the title of its page says so.
- **Nobody knows how good an event is before it happens.** Its quality is 50, a little more when it costs less than the
  others of its kind, and a little less when it costs more.
- **A guided tour is a visit too:** whoever had one on Saturday does not go back to the same place on Sunday.

The museums are places like the others. The open data of the Ministry of Culture, which 0005 counted on, do not let
programs read them: hours and tickets come from the page of each museum.

## What was measured

On Bologna, on 28 December 2026: 185 places, 320 beds, 410 events and 39 exhibitions. The opinions come from 179 pages.

|               | listed | where a page says what one spends |
| ------------- | ------ | --------------------------------- |
| restaurants   | 74     | 52                                |
| pizzerias     | 15     | 7                                 |
| street food   | 17     | 6                                 |
| breakfasts    | 25     | 6                                 |
| bars          | 36     | 13                                |
| things to see | 23     | 22                                |

**The amounts are the ones of the pages.** Each was compared again with the page it names. Of 301 numbers, 269 are
written there as they are, and 32 are worked out from the ones written there. The check found the menu of New Year's Eve
taken for the everyday one, the price of a side dish taken for the one of a steak, and an address that did not exist.

**An estimated price is usually off by a quarter.** Hiding the known ones one at a time, half of the guesses are within
1.26 times the real price for the restaurants, and within 1.25 for the bars. For the 7 restaurants whose menu can be
compared it is 1.26 with the menu and 1.38 without: a hint, on so few.

**The plans use the budget as far as the city goes.** 864 requests: six days of January, one, two or four people, every
kind of dinner. With a bed, half of the first evenings use at least 98% of a budget of 60 euros each, 92% of 120 and 52%
of 300. Without one, 97% of 30 euros, 85% of 60 and 41% of 130: beyond one and a half times what an evening usually
costs there, [0012](0012-the-money-of-an-evening.md) leaves the rest to whoever has it.

**The hours in the texts can be trusted.** Of 198 events that have both a list of their days and some hours in the text,
194 say the same in the two. Of the other four, two are half an hour apart, one still has the day it was put off from,
and one lists the holidays of an exhibition. So the list comes first, and the text is read only when there is none: 78
shows more.

The phone downloads about 60 kilobytes for a whole city, compressed.

## Consequences

- **What a program makes gets old,** and has to be made again: [0014](0014-the-files-are-made-every-night.md) says how.
- **Another city costs the reading of its pages,** and a reader for its agenda if it is written in another way. The rest
  is data.
- **Most places rest on one opinion:** 116 of 185. The app will say how sure it is, and the reports of who lives there
  ([0009](0009-reported-gems-count.md)) are what can change it.
- **Half of the places have no hours.** The app will say so, and counts them as open three times in four, as 0010
  decided.
- **What is not there yet:** what is made for children, the breakfast that some beds include, the tourist tax of 2027,
  which has not been published. Cocktail bars are few.
- **The words that were noted are in one language each.** The page that shows the reasons will have to translate them.
- **Names of real places are in the repository.** They are facts with a public source; whoever finds a wrong one can
  correct it, as [`data/README.md`](../../data/README.md) says.

The code is in [`sources`](../../sources/README.md), and what reads the files for a plan is
[`city-offer.helper.ts`](../../core/src/helpers/city-offer.helper.ts).
