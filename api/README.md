# api

Receives what people report: a hidden gem, a place found closed, a city that they would like. It is a Cloudflare Worker
with a small database, and it serves the site too ([ADR 0022](../docs/adr/0022-the-tools-of-the-api.md)). It does not
know who sends a report ([ADR 0020](../docs/adr/0020-a-report-does-not-say-who-sent-it.md)).

```bash
npm run build               # the site, and the Worker around it
npm run preview -w api      # both of them on http://localhost:8092, with a database of your own
npm test -w api
```

It needs no account and no key. The tests run in the engine that Cloudflare uses, with a real database that is empty
every time. The types of the Worker are written by `npm ci`; after a change to `cloudflare.config.ts`, by
`npm run types -w api`.

## What it answers

There is one address, `POST /api/reports`. What a report can be is in
[report.model.ts](../core/src/models/report.model.ts), and the check is
[read-report.helper.ts](../core/src/helpers/read-report.helper.ts), the same for the app and for the api. Every answer
is JSON.

| Status | Answer                      | When                                                                     | What the app does      |
| ------ | --------------------------- | ------------------------------------------------------------------------ | ---------------------- |
| 200    | `{"received": true}`        | it is in the database, also when it was already there                    | has done its part      |
| 400    | `{"error": "invalid"}`      | something is missing, or makes no sense                                  | does not send it again |
| 403    | `{"error": "another-site"}` | a page of another site sends it                                          | does not send it again |
| 404    | `{"error": "unknown"}`      | any other address that begins with `/api/`                               | tries again later      |
| 405    | `{"error": "method"}`       | it is not a `POST`                                                       | tries again later      |
| 413    | `{"error": "too-long"}`     | it is longer than two kilobytes                                          | does not send it again |
| 415    | `{"error": "not-json"}`     | it does not say that it is JSON                                          | does not send it again |
| 429    | `{"error": "too-many"}`     | more than ten in a minute from one internet address                      | tries again later      |
| 503    | `{"error": "full"}`         | a thousand arrived today                                                 | tries again later      |
| 503    | `{"error": "broken"}`       | something broke, or the free limit of the day is over; the log says what | tries again later      |

No address gives the reports out. Every night the job that makes the files of the cities asks the database for them,
with a key that can only read ([sources](../sources/README.md)), and what is too old is deleted.

## Put it online

Nobody has done it yet: these are the steps, as Cloudflare's guides write them. They take an account of Cloudflare, on
the free plan and without a card, and are done in this folder.

```bash
export CF_SEND_TELEMETRY=false
npx cf auth login
npx cf d1 create --name bonplano --jurisdiction eu
npx cf d1 create --name bonplano-try --jurisdiction eu
```

1. **Write the two ids in [databases.json](databases.json),** in the place of the made up ones. That the data stay in
   the European Union can only be chosen now, when a database is created.
2. **Make the tables,** once for each database, and again after every new file in [migrations](migrations):
   `npx cf d1 migrations apply <id>`.
3. **Publish the one to try,** after `npm run build` in the folder above. The second command is a rehearsal, and sends
   nothing:

   ```bash
   npx cf build --mode try
   npx cf deploy --prebuilt --no-provision --dry-run
   npx cf deploy --prebuilt --no-provision
   ```

4. **Look at it:** a page opens in each language, one that does not exist answers 404 in its language, `/api/none`
   answers 404 in JSON, and a report sent from the app is in the database.
5. **Publish the one to use,** in the same way, without `--mode try`.
6. **Let the job of the night read the reports.** In Cloudflare, create a key that has only the permission "D1 Read". In
   the settings of the repository on GitHub, write three secrets: `REPORTS_ACCOUNT`, `REPORTS_DATABASE` with the id of
   `bonplano`, and `REPORTS_KEY`.

To go back, publish again the commit that was there before. A database can go back too, to any minute of the last seven
days: `npx cf d1 time-travel restore <id> --timestamp "2027-01-16T10:00:00Z"`.

## Look at what people report

The page of each night's run says when there is something to look at. It is public, so what people wrote is not in it:

```bash
# the places that are not on the map, with the name and the street that somebody wrote
npx cf d1 raw <id> --sql "SELECT day, city, about FROM reports WHERE kind = 'missing' ORDER BY day"
# the gems of a day on which too many arrived
npx cf d1 raw <id> --sql "SELECT id, about FROM reports WHERE kind = 'gem' AND city = 'bologna' AND day = '2027-01-16'"
# one that is false
npx cf d1 raw <id> --sql "DELETE FROM reports WHERE id = '...'"
```

A place that is not on the map is added to [OpenStreetMap](https://www.openstreetmap.org/) by whoever knows it: from the
next night it can be picked like the others. After looking at the gems of an odd day, write that day in
`reportsChecked`, in the `city.json` of the city: they count from the next night.
