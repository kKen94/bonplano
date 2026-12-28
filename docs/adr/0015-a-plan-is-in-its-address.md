# 0015. A question is in its address, and the phone works out the plan

- **Status:** accepted, 2026-12-28
- **Criteria:** P7, P13, T3, U1, U2, U5, M2

## Context

The pages that ask the question, show the proposals and open one of them have to share three things: what somebody
asked, what is known of the city, and the plans. There is no account and no server that could keep them (U1, M2), and
people reload a page, go back, and send a plan to whoever is coming with them.

The files of Bologna are 488 KB, 61 when they travel compressed. Working out five proposals takes a computer from a few
milliseconds, for an evening, to more than a second, for two weeks; a slow phone needs several times as long.

## Options

1. **In the memory of the app.** The simplest to write. A page that is reloaded has lost everything, and a plan cannot
   be sent to anybody.
2. **On the phone, in its storage.** It survives a reload. It still cannot be sent, it gets old without anybody seeing
   it, and it is one more thing to say in the page about privacy.
3. **On a server, under a code.** A short link that always opens the same plan. It is something to run, to protect and
   to empty, and it keeps what people do.
4. **In the address of the page, as a question.** Nothing is kept anywhere. The plan is worked out again by whoever
   opens the address, from the files of that day.

## Decision

Option 4.

- **The address has the whole question,** written with ids and numbers: the city, the day, the budget, how many they
  are, what they want to do. The page of a proposal adds which one it is, the day that is open, and the changes that
  somebody made, as "on this day, this place instead of that one".
- **An address can be written by anybody,** so each value is checked when it is read, and one that makes no sense is
  left out. A change that is not possible any more is left out too.
- **The files of the cities are files of the site,** in `/cities`, copied when the site is built. The app downloads the
  list at once, and a city when a question is about it. The evidence behind the scores stays in the repository.
- **The first proposal is shown as soon as it is there,** and the page is drawn again after each of the others. What is
  worth changing in the question, as a little more money or an earlier dinner, is looked for last.
- **What was found is kept while the app is open,** so that going back does not search again. The files are loaded again
  after twelve hours.

## Consequences

- **The same address can open another plan tomorrow.** The files are made again every night
  ([0014](0014-the-files-are-made-every-night.md)): a concert that was cancelled is not in the plan any more, and the
  third proposal may be another one. It is the price of never showing a plan that is not true any more. Whoever wants to
  keep one as it is needs a "save", which is not there yet.
- **Whoever has the address has the question.** It says a budget and a day, not who asks.
- **Without a network the app works only until it is closed.** To open a city that was already downloaded (U5) its files
  have to stay on the phone: it is still to do.
- **A slow phone has not been tried.** If five proposals for two weeks take too long there, the number of nights or of
  proposals is where to look first.
