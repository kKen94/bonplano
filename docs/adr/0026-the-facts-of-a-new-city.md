# 0026. The facts of a new city come from the open data

- **Status:** accepted, 2026-12-29
- **Criteria:** P2, T3, T5, W1, W3, M1, M2

## Context

Before a program can look for the places of a city it has to know the city: which time it is there, when people eat, on
which days they rest, who lists its beds, what the tourist tax is, what a ride costs. For Bologna all of this was
written by hand in its `city.json` ([0013](0013-how-the-files-of-a-city-are-made.md)), each number with its page. Nobody
can do it for every city that people ask for (M1).

Looking at how to find the tax, a mistake came out. In some of the tables that we read, a bed has the tax in its price
already, and the app added it again: 49 of the 511 beds of Bologna cost about 7 € a night less than it said.

## Options

1. **By hand, as Bologna.** Every number is sure on the day it is written. Then the taxes and the fares change, and
   nobody notices.
2. **What the open data say, and the rest by hand.** The time, the language, the holidays and the prices of each year
   are in tables that anybody can read. When people eat, and the tax, are not.
3. **Also what can be worked out from the data that we read already.** The restaurants of a city say when people eat
   there, and the prices of its beds say what the tax is.
4. **An AI that looks for them on the web.** It would find the fares too. But here it would have to write the amounts,
   and it can make them up or take the ones of an old page ([0025](0025-a-program-reads-the-guides.md) lets it only
   choose).

## Decision

Option 3. `npm run facts -w sources florence` writes the `city.json` of a new city, once, and somebody looks at it:

| What                                               | Where it comes from                                                                                                  | When it is not there                       |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| where it is, and what others call it               | the list of the cities of the world, and the map                                                                     | it stops                                   |
| the time zone                                      | the smallest area around it that has one on the map                                                                  | it stops                                   |
| the language                                       | the same, or the one that most speak in the country                                                                  |                                            |
| when people eat                                    | the hours of the restaurants within 20 km, or 60, on the map                                                         | it stops: under 20 of them are not a habit |
| the public holidays, for five years                | [Nager.Holidays](https://nagerholidays.com/api): the national ones and its region's                                  |                                            |
| how much eating out costs from one year to another | [Eurostat](https://ec.europa.eu/eurostat/databrowser/view/prc_hicp_minr/default/table), as the mean of the months    | old prices are taken as they are           |
| what one usually spends to eat or drink            | the cities of the same country that are ready                                                                        | a place without a price is not listed      |
| who lists its beds                                 | the table of Inside Airbnb with its name, or the one of the region around it, when at least 50 of its beds are there | it has no beds, and the app says so        |
| how far its places can be                          | how many people live there: 7 km for 390,000, never less than 3 nor more than 12                                     | 3 km                                       |
| the tourist tax                                    | the prices of its beds, every time that its files are made                                                           | the app says that it is not included       |
| a ride, the agenda of the events, the patron saint | nobody yet: by hand                                                                                                  | the app says so, but for the patron saint  |

- **What is written by hand wins.** The command never touches a `city.json` that is there. When the prices of the beds
  tell of another tax than the one written there, `make` says so.
- **Only where they use the euro,** because the app writes every price in euros.
- **When a name belongs to more than one city** it lists them, and one writes the id of the right one.

**When people eat.** Lunch is an hour after the restaurants open, and dinner three hours before they close, as the
median of all of them on a Thursday, to the half hour. The other parts of the day go around these two.

**What one usually spends.** A price that no page says is guessed from the ones that some pages say, and it takes five
([0013](0013-how-the-files-of-a-city-are-made.md)). In a small city they are fewer, and nothing would be listed at all.
There the guess begins from what one usually spends in the other cities of the country, until enough pages of its own
say it. The app says that it is an estimate, as for the others. A ticket is never guessed this way.

**The tourist tax.** Of the beds that somebody asks for at most three nights, some add the tax to the price and say how
much it is. It is known when at least fifty do, one in a hundred, and at least a third of them agree, twice as many as
the next ones: on a sum for each person, on a part of the price, or on a part of it up to a sum. Longer stays say after
how many nights nobody asks it any more. The price of these beds is then written without the tax, and the plan adds it
once, for everybody who sleeps there.

## The conditions of the two new sources

Read on 29 December 2026, as [0005](0005-open-data-only.md) asks:

- **Nager.Holidays** is free for private projects and for the ones that earn nothing, and has no limits. A commercial
  one needs a sponsorship, and nobody may make another site of holidays with it
  ([terms](https://nagerholidays.com/legal/termsofservice)).
- **Eurostat** gives its data for any use, when one says where they come from and what was changed: here, the mean of
  the months of each year ([notice](https://ec.europa.eu/eurostat/web/main/help/copyright-notice)).

## What was measured

**The command** wrote the facts of Ravenna in 14 seconds and the ones of Florence in under three minutes, almost all of
them spent waiting for the map. For Bologna it finds what had been written by hand: the same time, language, holidays,
eating times, distance and table of the beds, and prices of each year that are at most 0.2 away. What it does not find
is the bus fare and the agenda.

**When people eat,** with the rule written after looking at eleven cities and the habits of ten others written down
before looking at them: Madrid, Athens, Dublin, Helsinki, Amsterdam, Vienna, Lyon, Turin, London and New York. In all
ten the two meals are where they should be, or half an hour away.

**What one usually spends:** on the menus of six to nine restaurants of Ravenna, the same dishes cost about what they
cost in Bologna. A cover charge is 2.75 € against 2.50, a steak 20 against 20, tagliatelle 11 against 12.90, roast
potatoes 6 against 5, and chips and pudding the same.

**The tourist tax,** on the newest tables of 37 cities. It says something for 21. Fourteen were checked on another page,
and the sum is right: among them Rome, Florence, Lisbon, Amsterdam and Paris, where it is a part of the price up to a
sum. Athens is wrong for two people: there the tax is for each home, and a price for one person does not tell the
difference. In Bologna it finds the 7 € and the five nights, and not that a cheap bed pays less. The other six were not
checked. For 16 it says that it does not know: in some there is no tax, as in Madrid, and in others too few beds add it
to the price, as in Barcelona and Vienna.

**Bologna, with the prices corrected:** 49 beds of 511 went down by 7 € a night, as the median, and the others moved by
6 € at most, because what is usual was worked out again.

## Consequences

- **A year begins with the tax of the year before.** The tables come out every three months. In Milan the tax goes from
  9.50 € to
  [4.80 € in 2027](https://www.assolombarda.it/governance/gruppi/turistico/informazioni/milano-pubblicate-le-tariffe-dellimposta-di-soggiorno-valide-per-il-2027),
  and the program will see it with the first table of the year.
- **In a new city most prices are guesses, and all alike:** a dear restaurant looks as cheap as the others, until a page
  or somebody who has been there says what one spends. The first city of a country has nothing to begin from: Eurostat
  [compares the prices of the countries](https://ec.europa.eu/eurostat/databrowser/view/prc_ppp_ind_1/default/table),
  and that is the way to look at when there are guides of another one.
- **Where the tax is for each home, somebody has to write it by hand,** or two people read twice as much.
- **What a ride costs is still not in any open source we know.** Until somebody writes it, a plan with a ride says that
  it is not included.
- **A small town keeps what one can reach on foot.** Of the places that the guides recommend in Ravenna and that are on
  the map, half are more than 3 km away, on the coast or in the country, up to 19 km: it takes a car, and the app does
  not ask about it yet.
- **If the app ever earned something,** the holidays would need a sponsorship or another source.
