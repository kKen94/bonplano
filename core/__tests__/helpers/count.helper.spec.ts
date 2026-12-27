import { describe, expect, it } from 'vitest';
import { countOf } from '../../src/helpers/count.helper.ts';

describe('countOf', () => {
  it('Given some names, When they are counted, Then each has how many times it is there', () => {
    expect([...countOf(['pizza', 'fish', 'pizza'])]).toEqual([
      ['pizza', 2],
      ['fish', 1],
    ]);
    expect([...countOf([])]).toEqual([]);
  });
});
