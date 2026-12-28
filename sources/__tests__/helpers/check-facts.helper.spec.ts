import { describe, expect, it } from 'vitest';
import { checkFacts } from '../../src/helpers/check-facts.helper.ts';
import { facts } from '../fixtures/city.fixture.ts';

describe('checkFacts', () => {
  it('Given holidays that are known until a day, When that day is the last one listed, Then nothing is missing', () => {
    expect(checkFacts(facts(), '2031-12-31')).toEqual([]);
  });

  it('Given holidays that are known until a day, When the days after it are listed, Then somebody has to add them', () => {
    expect(checkFacts(facts(), '2032-01-01')).toEqual(['the public holidays after 2031-12-31 are missing']);
  });
});
