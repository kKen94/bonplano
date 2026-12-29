# 0025. A program reads the guides of a new city, and an AI says what they think

- **Status:** accepted, 2026-12-29; [0026](0026-the-facts-of-a-new-city.md) says how a price is guessed where few pages
  say one
- **Criteria:** T1, T2, T3, T5, W1, W3, M1, M2

## Context

A city is prepared when somebody asks for it ([0023](0023-a-city-when-somebody-asks-for-it.md)), and what prepares it
was still to be built. For Bologna 185 pages were read and noted one by one
([0013](0013-how-the-files-of-a-city-are-made.md)): nobody can do it for every city that people ask for (M1). 0013 left
the guides to who understands a page, and wanted a measure before trusting a program with them.

The conditions of the guides had not been looked at with the same care as their `robots.txt`, though
[0005](0005-open-data-only.md) asks for it. A program that reads thousands of pages has to begin from there.

## Options

1. **By hand, as Bologna.** What is there is sure. One city takes days.
2. **A program that looks for words, without understanding them.** No AI. But to be named is not to be recommended: on
   Bologna it was right 53 times in 100, and found 32 recommendations in 100.
3. **A program that finds the pages and the names, and a free AI that says what each page thinks of a place.** It costs
   nothing, as long as it stops at what is free every day.
4. **A large AI, paid, that reads everything and writes the file.** It would understand more. It costs (M2), and what it
   writes has to be checked line by line, because it can make things up.

## Decision

Option 3: `npm run evidence -w sources florence`, for a city that has a `city.json` and nothing else.

**Which guides**

- **They are a list,** [`data/guides.json`](../../data/guides.json), one for all the cities, made once for each country.
  A guide of one city is read for the others too, when it writes about them.
- **A guide gets in when three things hold:** its `robots.txt` lets in the programs that read for an AI; its conditions
  of use, read by somebody, do not reserve its pages nor forbid programs; and it is not itself a selection of places, as
  a book of the best restaurants is, because that selection belongs to who made it
  ([directive 96/9](https://eur-lex.europa.eu/eli/dir/1996/9/oj)). The list says on which page the conditions are, and
  when they were read.
- **In Europe the law starts from yes.** Programs may take facts out of what is openly online, unless who owns it
  reserves it expressly, in a way that a program can read or in the conditions of the site
  ([directive 2019/790, article 4](https://eur-lex.europa.eu/eli/dir/2019/790/oj); in Italy article 70-quater of the law
  633 of 1941). The copies can be kept only for as long as it takes: ours are deleted after some days.
- **At every run the program looks again** at `robots.txt`, at the header and at the file with which a site can
  [reserve its pages](https://www.w3.org/community/reports/tdmrep/CG-FINAL-tdmrep-20240510/), and at what each page says
  of AIs. It never follows a guide to another site: an address can be sold, and nobody has read the conditions of who
  bought it.

**What it reads.** The pages with the name of the city in their address, from the map that each site keeps for programs:
at most 600 for each guide, in turn from all its sections, one a second. If there is room, also the ones that have the
name of a place in their address, as reviews often do, when their text names the city. In them it looks for the names
that the open map has in that city. No language is written in the code: that "osteria" is not a name is something the
map of Bologna says, because hundreds of places there are called that.

**What it asks the AI.** Where a page speaks of a place, and does not only name it, a piece of the text around the name
and three questions: does who writes recommend it, whose opinion is it, what is the place for. Three pages of a guide
for each place at most. The AI chooses among answers that are already written, and says how sure it is of each: it
writes nothing, so it cannot make anything up, and a page that gives it orders gets only an answer to those questions.
What customers say, what a place says of itself and what was paid for do not count (T1, T2). A guide for visitors is not
asked about at all: being there already says that a place is well known.

**What one spends.** Where a page that has an opinion writes some amounts near the name, the AI says which one is the
bill of one person. It chooses among the amounts that are there, or none of them, so it cannot make one up. Of "from 25
to 30" the one in the middle is noted.

**What it keeps.** The address of the page, who wrote it, when, whether it recommends the place and what one spends
there: never its words. From there on everything is as for Bologna.

## What was measured

**How well the AI judges,** on 29 December 2026, on a city it had never seen: 301 passages about the restaurants of
Ravenna, on 126 pages that had been read and noted by hand before. What would count as enough was written down before
asking. A place and a guide count once, and the AI has to be at least 70% sure:

| Way of asking                                 | right | finds | among the 20 most recommended | neurons |
| --------------------------------------------- | ----- | ----- | ----------------------------- | ------- |
| what counts as enough                         | 85%   | 70%   | 14                            |         |
| a program that looks for words, on Bologna    | 53%   | 32%   | 7                             | 0       |
| the small model alone                         | 88%   | 88%   | 18                            | 1,435   |
| **the small one, then the large one: chosen** | 93%   | 86%   | 18                            | 6,585   |

What a place is good for was right 106 times in 110. The passages had been found by hand, so this measures the judging
and not the finding.

**The amounts,** on 44 pages of Bologna whose prices had been noted by hand. The small model gave 18 of them, 17 within
a quarter of the ones noted, and found 16 of the 19 whole bills. The large one gave more, and was right less: 20 in 27.

**How much the program finds by itself.** Of the 194 places noted for Bologna it finds 159 named by some guide, 139 of
them by one that recommends them. Of Ravenna's 85 recommendations 42 were in guides that sell their own selection or
forbid programs, and 16 in a local newspaper and two blogs that are not in the list. Of the other 27 it finds the page
of 15. In a smaller city what is missing is not the AI, it is guides that can be read.

**How long it takes.** What is free is 10,000 neurons a day, and the program stops at 9,000. Bologna would take about
68,000, which is between seven and eight days: [0023](0023-a-city-when-somebody-asks-for-it.md) expected one. Ravenna
takes less than a thousand, which is one run.

## Consequences

- **The guides that say no are not read, however good they are.** Four of the ones that Bologna's file quoted reserve
  their pages: Bologna Welcome, Panorama, SiViaggia, Cronache di Birra. What came from them has gone. Two beer pubs are
  not listed any more, the hours of the museums come from an open table of the city, and one museum has lost its price.
- **Most of the great guides of the world say no:** Time Out, Eater, The Infatuation, Condé Nast Traveler. In every
  country it takes looking for the ones that say yes, and reading their conditions.
- **A large city takes days,** because of what is free every day. Asking the small model twice, or once for each page,
  looks as good and costs much less, but it was seen while looking at the answers: it has to be tried on other pages
  before it is used.
- **A small city may stay almost empty.** The reports of who lives there count from the first night
  ([0021](0021-what-the-reports-change.md)), and more guides can be asked for a permission.
- **About half of the places of Bologna have no price on any page.** It is guessed from the others of the same kind, and
  it takes five: where they are fewer, as in a small city, nothing is listed yet. The tickets of the museums are not
  looked for either.
- **Somebody looks at the file before it is used,** until there is a measure on more than two cities.
- **What is noted by hand wins:** the program never touches an `evidence.json` that is there.
