import { describe, expect, it } from 'vitest';
import { byVoice } from '../../src/helpers/by-voice.helper.ts';
import { pageOf } from '../fixtures/city.fixture.ts';
import { mention } from '../fixtures/judgement.fixture.ts';

describe('byVoice', () => {
  it('Given the pages of two guides on two places, When they are put together, Then each guide has one voice', () => {
    const old = mention({ url: `${pageOf('a-guide')}/old`, date: '2020-01-01' });
    const undated = mention({ url: `${pageOf('a-guide')}/undated`, date: null });
    const recent = mention({ url: `${pageOf('a-guide')}/new`, date: '2026-01-01' });
    const ofAnother = mention({ url: pageOf('another-guide') });
    const elsewhere = mention({}, { place: 'n2' });

    expect(byVoice([undated, old, ofAnother, recent, elsewhere])).toEqual([
      [recent, old, undated],
      [ofAnother],
      [elsewhere],
    ]);
  });

  it('Given nothing, When it is put together, Then there is no voice', () => {
    expect(byVoice([])).toEqual([]);
  });
});
