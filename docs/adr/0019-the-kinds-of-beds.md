# 0019. Where to sleep is a choice, and a room in somebody's home has to be asked for

- **Status:** accepted, 2026-12-28
- **Criteria:** P3, P5, P8, P16, T5

## Context

The table of Inside Airbnb says, for each bed, what one gets and in what kind of building. The files of a city kept only
whether it was a whole home. The page called everything else "shared home": the rooms in the homes of other people, and
the hotels and the B&Bs too.

When every kind of bed can be proposed, for an evening for two in Bologna with 120 to 200 euros at least half of the
proposals are to sleep in the home of somebody else. Nobody asks for it, and many would never do it.

## Options

1. **To leave those rooms out.** Nothing to choose. Who travels alone pays a fifth more: at least 183 euros instead of
   152 for two nights.
2. **One switch: "a room in somebody's home is fine too".** Enough for this, and who wants a hotel still cannot ask for
   one.
3. **A choice among kinds,** with that room turned off until somebody turns it on.

## Decision

Option 3. There are four kinds, and at least one is always on:

| Kind                   | What it is in the table                                    | At first |
| ---------------------- | ---------------------------------------------------------- | -------- |
| whole place            | an entire home                                             | on       |
| hotel                  | a room in a hotel, an aparthotel, a hostel or a resort     | on       |
| B&B                    | a room in a bed and breakfast, a guesthouse or a _pension_ | on       |
| room in someone's home | any other private room                                     | off      |

- **A bed in a room shared with strangers is not listed.**
- **When the money is not enough, and with a room in somebody's home it would be, the page says so.** It is up to them.
- **A bed is dear or cheap among those of its kind:** a room is not a bargain because it costs less than a home.
- **The files keep the best eight beds in each tenth of the price list for each kind,** or the few hotels would be lost
  among the homes.

## What was measured

**Of the 5,094 beds in the table of Bologna 511 are listed:** 320 whole places, 59 B&Bs, 7 hotels and 125 rooms in
somebody's home. The words for the buildings were looked for in the tables of Naples, Berlin and Bergamo too, 28,407
beds more: they are the same.

**There is still enough to propose.** For an evening for two, on four dates, there are always five proposals:

| Budget    | quality of the bed, with those rooms | proposals that have one | without them |
| --------- | ------------------------------------ | ----------------------- | ------------ |
| 120 euros | 41                                   | 50%                     | 28           |
| 160 euros | 81                                   | 65%                     | 68           |
| 200 euros | 93                                   | 70%                     | 77           |
| 300 euros | 96                                   | 35%                     | 93           |

With little money the bed is worse: it is what those rooms were good for.

**The evenings stay on one level (P3).** On 24 dates, for two people with 120 to 400 euros, what goes past the usual
shares in the first proposal is less than a hundredth of its cost on average without those rooms, and four hundredths at
most. With them it was about the same. For one person with 80 euros it is another matter: the bed takes two thirds of
the money, and there is hardly more than one proposal, where there were five.

The phone downloads 67 kilobytes for the whole city, compressed, instead of 60.

## Consequences

- **The hotels are few.** Nobody publishes the prices of the ones of Bologna as open data. Elsewhere in Italy there is
  [a list of Puglia](https://dati.puglia.it/ckan/dataset/elenco-strutture-ricettive), with the prices of 2020. These are
  the hotels that let a room on the site that the table comes from. Who asks for hotels alone gets a small part of the
  ones that there are, and the page does not say it yet.
- **The kind is what the owner chose from a list.** A room whose owner calls the building a hotel is a hotel here.
- **The breakfast of a B&B** is still worth nothing more, as 0011 says.
