import { fileURLToPath } from 'node:url';
import { createReader } from '../src/helpers/reader.helper.ts';
import { writeBase } from '../src/helpers/write-base.helper.ts';

// `npm run base -w sources` makes the base in .base/files/: the places of the whole world, in small files by where they
// are (ADR 0028). It reads more than a hundred gigabytes and keeps some of them on the disk while it works, so it is for
// a machine with a fast network: the one of GitHub, which writes what comes out in the page of the run.
const data = new URL('../../data/', import.meta.url);
const cache = fileURLToPath(new URL('../.cache/', import.meta.url));
const folder = fileURLToPath(new URL('../.base/', import.meta.url));
const page = await writeBase(data, folder, createReader(cache), new Date(), text => {
  process.stderr.write(text);
});

process.stdout.write(`\n${page}`);
