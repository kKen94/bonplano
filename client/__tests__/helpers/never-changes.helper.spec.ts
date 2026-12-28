import { neverChanges } from '@/helpers/never-changes.helper';

describe('what never changes', () => {
  it('Given somebody who follows it, When they stop, Then there was nothing to stop', () => {
    expect(neverChanges()()).toBeUndefined();
  });
});
