-- What people report (ADR 0020). Nothing here says who sent it: neither a name, nor an internet address, nor anything
-- that two reports of the same person have in common.
CREATE TABLE reports (
  -- The day it arrived, in Greenwich, as "2026-12-28".
  day TEXT NOT NULL,
  -- 1 for the first of that day, 2 for the next: how many there are is read from the last one, without counting them.
  n INTEGER NOT NULL,
  -- The number that the phone drew at random. The same report sent twice has the same one.
  id TEXT NOT NULL UNIQUE,
  -- gem, missing, closure or city, as in core/src/models/report.model.ts.
  kind TEXT NOT NULL,
  city TEXT NOT NULL,
  -- The rest of the report.
  about TEXT NOT NULL CHECK (json_valid(about)),
  PRIMARY KEY (day, n)
) STRICT, WITHOUT ROWID;
