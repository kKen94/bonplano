# 0004. The site and the reports on Cloudflare

- **Status:** accepted, 2026-12-24
- **Criteria:** U1, U5, M2

## Context

The app needs a place for its files, and something that receives a report: a hidden gem, a place found closed. It has to
be free with ten people and with fifty thousand, and without surprises.

## Options

1. **GitHub Pages, and reports as issues.** The simplest, and free. Whoever reports needs a GitHub account.
2. **Firebase.** Convenient for logins and live data, which the app does not need. Its free database counts
   [50,000 reads a day](https://firebase.google.com/pricing), and an app that reads its places from it uses them
   quickly.
3. **Cloudflare.** Static files are free and unlimited, a Worker answers 100,000 requests a day, and a small database,
   D1, takes 100,000 rows written a day.

## Decision

Option 3, with the cities as static files. Opening the app, looking for places and computing a plan never reach the
Worker: only a report does. Two addresses, one to try and one to use, with the same files.

## Consequences

- Beyond the free limits the Worker answers with an error until the next day, and nobody gets a bill. The app keeps
  working, and keeps the report for later.
- The database is created with its data in the European Union, which can only be chosen when it is created.
- File storage (R2) asks for a card, so it is not used: 20,000 files are enough.
- The real limit is not the traffic: it is preparing a city well, and keeping it fresh.
