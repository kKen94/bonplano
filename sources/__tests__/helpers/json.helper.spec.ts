import { describe, expect, it } from 'vitest';
import { toJson } from '../../src/helpers/json.helper.ts';

describe('toJson', () => {
  it('Given an answer in JSON, When it is read, Then it is what it says', () => {
    expect(toJson(Buffer.from('[{"id":"1","title":"Perché no?"}]'))).toEqual([{ id: '1', title: 'Perché no?' }]);
  });

  it.each(['<html>We are busy, come back later.</html>', '[{"id":"1"},{"i', ''])(
    'Given something else ("%s"), When it is read, Then it is nothing',
    text => {
      expect(toJson(Buffer.from(text))).toBeUndefined();
    },
  );
});
