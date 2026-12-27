import { describe, expect, it } from 'vitest';
import { partsOf } from '../../src/helpers/plan-parts.helper.ts';
import { proposeEvenings } from '../../src/helpers/propose-evenings.helper.ts';
import { bar, concert, dinner, offer, request } from '../fixtures/evening.fixture.ts';

describe('partsOf', () => {
  it('Given a whole evening, When it is taken apart, Then each stop is found by what it is', () => {
    const event = concert('concert', { price: 10 });
    const [plan] = proposeEvenings(offer({ events: [event] }), request({ budget: 220 }));

    expect(plan && partsOf(plan)).toEqual({ dinner: dinner('dinner'), event, bar: bar('bar') });
  });

  it('Given an evening that is only a drink, When it is taken apart, Then the rest is missing', () => {
    const [plan] = proposeEvenings(offer(), request({ parts: ['night-out'], budget: 40 }));

    expect(plan && partsOf(plan)).toEqual({ dinner: null, event: null, bar: bar('bar') });
  });
});
