import { act, userEvent, within } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';
import { generateMetadata } from '@/app/plan';
import { MOST_SWAPS } from '@/constants/question';
import { TIME_TO_TAKE_BACK } from '@/constants/reports';
import type { Question } from '@/models/question.model';
import { openApp } from '../fixtures/app.fixture';
import {
  CITY,
  EVERYTHING,
  ONE_EVENING,
  ONLY_PLACES,
  QUARTET,
  SATURDAY,
  SUNDAY,
  TRATTORIA,
  WEDNESDAY,
  away,
} from '../fixtures/city.fixture';
import { addressOf } from '../fixtures/question.fixture';
import { CLOSURE, keepOnThePhone, kept } from '../fixtures/reports.fixture';
import { reportsSent, serve, serveNever, serveNothing } from '../fixtures/site.fixture';
import { wordsOf } from '../fixtures/words.fixture';

const user = userEvent.setup();

const TRIP = { length: 'trip', nights: 1, budget: 400 } as const;

let address: () => URL;

async function open(changes: Partial<Question> = {}, plan: Readonly<Record<string, string>> = {}): Promise<void> {
  address = await openApp(addressOf('/plan', changes, plan));
}

const button = (name: string | RegExp): ReturnType<typeof screen.findByRole> => screen.findByRole('button', { name });
const title = (name: string): ReturnType<typeof screen.findByRole> => screen.findByRole('heading', { name });

/** What the box of a place says, from the first line to the last. */
async function textsOf(name: RegExp): Promise<string[]> {
  return wordsOf(within(await button(name)).getAllByText(/./));
}

describe('the page of an evening', () => {
  it('Given an evening, When its page opens, Then it says what it is, what it costs and where the money goes', async () => {
    serve(ONE_EVENING);
    await open({ budget: 210 });

    expect(await title('Local cooking + concert')).toBeOnTheScreen();
    expect(screen.getByText('Sampletown, Sat, Jan 16, for 2')).toBeOnTheScreen();
    expect(screen.getByText('€184 for 2, all included')).toBeOnTheScreen();
    ['Sleep €94', 'Eat €60', 'Go out €30'].forEach(part => {
      expect(screen.getByText(part)).toBeOnTheScreen();
    });
    expect(screen.queryByText(/^Transport/)).toBeNull();
    expect(screen.getByText('€26 of your budget left')).toBeOnTheScreen();
    expect(screen.getByText('€90 of this is an estimate: open each stop to see why.')).toBeOnTheScreen();
  });

  it('Given an evening, When it is read, Then there is every stop, how to get there, and the bed', async () => {
    serve({ ...ONE_EVENING, places: [{ ...TRATTORIA, position: away(5) }] });
    await open();

    expect(await textsOf(/Trattoria Alfa/)).toEqual(['20:00–21:30', 'Trattoria Alfa', 'Local cooking', '€60']);
    expect(await textsOf(/The quartet/)).toEqual(['21:45–23:15', 'The quartet', 'Concert', '€30']);
    expect(await textsOf(/Whole place/)).toEqual([
      '1 night',
      'Whole place, Centre',
      '4.9 out of 5, 120 reviews on Airbnb',
      '€94',
      'estimate',
    ]);
    ['5 minutes on foot from your bed', '5 minutes on foot', 'Then your bed is next door'].forEach(way => {
      expect(screen.getByText(way)).toBeOnTheScreen();
    });
    expect(screen.queryByText(/of your budget left/)).toBeNull();
  });

  it('Given a stop, When it is touched, Then why it is there opens, and closes when it is touched again', async () => {
    serve(ONE_EVENING);
    await open();

    await user.press(await button(/Trattoria Alfa/));

    expect(await button(/Trattoria Alfa/)).toBeExpanded();
    expect(screen.getByRole('heading', { name: 'Why it is here' })).toBeOnTheScreen();
    expect(screen.getByText('What they praise: tagliatelle, lasagne')).toBeOnTheScreen();
    expect(screen.getByRole('link', { name: /Its website/ })).toHaveProp('href', 'https://trattoria-alfa.example');

    await user.press(await button(/Trattoria Alfa/));

    expect(await button(/Trattoria Alfa/)).toBeCollapsed();
    expect(screen.queryByRole('heading', { name: 'Why it is here' })).toBeNull();
  });

  it('Given a bed with a tax, When it is touched, Then there is its bill, line by line', async () => {
    serve(ONE_EVENING);
    await open();

    await user.press(await button(/Whole place/));

    const bill = within(screen.getByLabelText('The bill')).getAllByText(/./);
    expect(wordsOf(bill)).toEqual(['Price', '€90', 'Tourist tax', '€4']);
    expect(screen.getByText('This is what a usual night costs: check yours on its page.')).toBeOnTheScreen();
  });

  it('Given a market, When it is in a plan, Then it is free, and not nothing', async () => {
    serve({ ...EVERYTHING, places: [], exhibitions: [] });
    await open({ length: 'day', date: SUNDAY, parts: ['morning'] });

    expect(await textsOf(/The market/)).toEqual(['10:00–11:30', 'The market', 'Event', 'free']);
  });

  it.each([
    ['they sleep there', ['eat', 'sleep', 'fun'], '€180 for 2, but not all included', 1],
    ['they go home', ['eat', 'fun'], '€90 for 2, all included', 0],
  ] as const)(
    'Given a city whose tourist tax nobody knows, When %s, Then what the page says of it is there or not',
    async (_, sections, total, times) => {
      serve({ ...ONE_EVENING, stayCharges: null });
      await open({ sections });

      expect(await screen.findByText(total)).toBeOnTheScreen();
      expect(
        screen.queryAllByText('If there is a tourist tax, it is not included: I do not know how much it is.'),
      ).toHaveLength(times);
    },
  );

  it.each([
    ['asks for a bed', ['eat', 'sleep'], '€60 for 2, but not all included', 1],
    ['goes home', ['eat'], '€60 for 2, all included', 0],
  ] as const)(
    'Given a city without beds, When somebody %s, Then what the page says of it is there or not',
    async (_, sections, total, times) => {
      serve({ ...ONLY_PLACES, places: [TRATTORIA] });
      await open({ sections });

      expect(await screen.findByText(total)).toBeOnTheScreen();
      expect(screen.queryAllByText('The bed is not included: I know none here.')).toHaveLength(times);
    },
  );

  it('Given a town with a trattoria alone, When somebody wants to go out too, Then that part is free', async () => {
    serve({ ...ONLY_PLACES, places: [TRATTORIA] });
    await open({ sections: ['eat', 'fun'] });

    expect(
      await screen.findByText('The rest of the evening is left free: I know nothing else that fits at that time.'),
    ).toBeOnTheScreen();
  });

  it('Given a ride whose fare nobody knows, When it is in a plan, Then the page says that it is not included', async () => {
    serve({
      ...ONE_EVENING,
      city: { ...CITY, rideFare: null },
      places: [{ ...TRATTORIA, position: away(40) }],
      events: [],
    });
    await open({ sections: ['eat', 'sleep'] });

    expect(await screen.findByText('Public transport is not included: I do not know the fare.')).toBeOnTheScreen();
    expect(screen.getByText('By public transport from your bed')).toBeOnTheScreen();
    expect(screen.getByText(/ for 2, but not all included$/)).toBeOnTheScreen();
  });

  it('Given the site being built, When the page is written, Then it has a title and a description', () => {
    const { description, title: written } = generateMetadata();

    expect(written).toBe('The proposal · Bonplano');
    expect(description).toContain('how much you want to spend');
  });
});

describe('changing a stop', () => {
  it('Given a dinner, When another one is picked, Then the plan has it, and so does the address', async () => {
    serve(EVERYTHING);
    await open();
    await user.press(await button(/Trattoria Alfa/));

    await user.press(await button('Change this'));
    expect(screen.getByText('Instead of Trattoria Alfa')).toBeOnTheScreen();
    await user.press(await button(/Pizzeria Beta/));

    expect(await title('Pizza + concert')).toBeOnTheScreen();
    expect(screen.queryByText('Trattoria Alfa')).toBeNull();
    // What was open stays open: it is the new one.
    expect(await button(/Pizzeria Beta/)).toBeExpanded();
    expect(screen.getByText('€160 for 2, all included')).toBeOnTheScreen();
    expect(address().searchParams.get('changes')).toBe('2027-01-16.trattoria.pizzeria');
  });

  it('Given a bed, When another one is picked, Then only the bed changes, and what else was open is still open', async () => {
    serve(EVERYTHING);
    await open();
    await user.press(await button(/The quartet/));
    await user.press(await button(/Whole place, Centre/));
    const [, change] = screen.getAllByRole('button', { name: 'Change this' });

    if (change === undefined) {
      throw new Error('Each of the two that are open can be changed.');
    }

    await user.press(change);
    await user.press(await button(/B&B, Centre/));

    expect(await button(/The quartet/)).toBeExpanded();
    expect(screen.getByText('€154 for 2, all included')).toBeOnTheScreen();
    expect(address().searchParams.get('changes')).toBe('stay.flat.guesthouse');
  });

  it('Given an address with changes, When it is opened, Then the plan has them', async () => {
    serve(EVERYTHING);
    await open({}, { n: '1', changes: '2027-01-16.trattoria.sushi,stay.flat.attic' });

    expect(await title('Japanese food + concert')).toBeOnTheScreen();
    expect(await button(/Whole place, North/)).toBeOnTheScreen();
  });

  it('Given the only trattoria there is, When somebody wants another one, Then the page says that there is none', async () => {
    serve(ONE_EVENING);
    await open();
    await user.press(await button(/Trattoria Alfa/));

    await user.press(await button('Change this'));

    expect(screen.getByText('Nothing else fits the times and the budget.')).toBeOnTheScreen();
  });

  it('Given a place that costs the same, When it is offered, Then the page says so', async () => {
    const twin = { ...TRATTORIA, id: 'twin', name: 'Trattoria Alfa Due' };
    serve({ ...ONE_EVENING, places: [TRATTORIA, twin] });
    await open();
    await user.press(await button(/Trattoria Alfa/));

    await user.press(await button('Change this'));

    expect(await textsOf(/same price/)).toEqual(['Trattoria Alfa Due', 'Local cooking, 20:00', 'same price']);
  });

  it('Given as many changes as an address can have, When a stop is open, Then it cannot be changed', async () => {
    serve(ONE_EVENING);
    await open({}, { changes: Array.from({ length: MOST_SWAPS }, () => 'stay.a.b').join() });

    await user.press(await button(/Trattoria Alfa/));

    expect(screen.getByRole('heading', { name: 'Why it is here' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Change this' })).toBeNull();
  });
});

describe('a place that was closed', () => {
  const closed = /^It was closed!$/;

  /** Opens the plan of tonight, and the trattoria in it. */
  async function openTonight(files = EVERYTHING): Promise<ReturnType<typeof serve>> {
    const site = serve(files);
    await open({ date: WEDNESDAY, sections: ['eat'] });
    await user.press(await button(/Trattoria Alfa/));

    return site;
  }

  it('Given dinner tonight, When somebody finds it closed, Then what else there is opens, and the others are told', async () => {
    const site = await openTonight();

    await user.press(await button(closed));

    expect(
      screen.getByText('Thank you: I tell the others too. For 30 days I will not propose it to you again.'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Instead of Trattoria Alfa')).toBeOnTheScreen();
    expect(reportsSent(site)).toEqual([]);

    await act(() => jest.advanceTimersByTimeAsync(TIME_TO_TAKE_BACK));

    expect(reportsSent(site)).toEqual([
      {
        kind: 'closure',
        id: '00000000-0000-0000-0000-000000000001',
        city: 'sampletown',
        place: 'trattoria',
        date: WEDNESDAY,
        at: 1200,
      },
    ]);
    expect(screen.queryByRole('button', { name: closed })).toBeNull();
    expect(screen.queryByRole('button', { name: 'My mistake' })).toBeNull();
  });

  it('Given somebody who touched the wrong button, When they say so, Then it is as if they had not', async () => {
    const site = await openTonight();
    await user.press(await button(closed));

    await user.press(await button('My mistake'));

    expect(await button(closed)).toBeOnTheScreen();
    expect(screen.queryByText(/^Thank you: I tell the others too/)).toBeNull();
    expect(screen.queryByText('Instead of Trattoria Alfa')).toBeNull();
    await act(() => jest.advanceTimersByTimeAsync(TIME_TO_TAKE_BACK));
    expect(reportsSent(site)).toEqual([]);
  });

  it('Given another place that this phone found closed, When somebody looks for one instead, Then it is not there', async () => {
    keepOnThePhone([kept({ ...CLOSURE, place: 'pizzeria' })]);
    await openTonight();

    await user.press(await button('Change this'));

    expect(await button(/Sushi/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: /Pizzeria Beta/ })).toBeNull();
  });

  it('Given a place that others found closed, When its box is open, Then the page says it before the reasons', async () => {
    await openTonight({
      ...EVERYTHING,
      places: EVERYTHING.places.map(place =>
        place.id === 'trattoria' ? { ...place, foundClosed: { people: 1, last: '2027-01-12' } } : place,
      ),
    });

    expect(screen.getByText('One person found it closed on January 12: check before you go.')).toBeOnTheScreen();
  });

  it.each([
    ['a day that has not come', SATURDAY],
    ['a day of two weeks ago', '2026-12-30'],
  ])('Given %s, When a stop is open, Then nobody can say that it was closed', async (_, date) => {
    serve(ONE_EVENING);
    await open({ date, sections: ['eat'] });

    await user.press(await button(/Trattoria Alfa/));

    expect(await button('Change this')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: closed })).toBeNull();
  });

  it('Given a concert and a bed tonight, When they are open, Then only the places of the city can be closed', async () => {
    const quartet = { ...QUARTET, times: [{ date: WEDNESDAY, from: 1305, to: 1395 }] };
    serve({ ...ONE_EVENING, events: [quartet] });
    await open({ date: WEDNESDAY });

    await user.press(await button(/The quartet/));
    await user.press(await button(/Whole place/));

    expect(screen.getAllByRole('button', { name: 'Change this' })).toHaveLength(2);
    expect(screen.queryByRole('button', { name: closed })).toBeNull();
  });
});

describe('from a plan to a hidden gem', () => {
  it('Given somebody who has read a plan, When they know a better place, Then the page to report it opens', async () => {
    serve(ONE_EVENING);
    await open();
    expect(await title('Do you know a hidden gem?')).toBeOnTheScreen();

    await user.press(screen.getByRole('link', { name: 'Report a hidden gem' }));

    expect(address().pathname).toBe('/report');
    expect(address().searchParams.get('city')).toBe('sampletown');
  });
});

describe('the page of a trip', () => {
  it('Given two days, When the other one is picked, Then the page shows it, and the address says which', async () => {
    serve(EVERYTHING);
    await open(TRIP);
    expect(await title('Saturday, January 16')).toBeOnTheScreen();
    expect(await button('16 Sat')).toBeSelected();
    expect(await textsOf(/Whole place|B&B/)).toContain('1 night');

    await user.press(await button('17 Sun'));

    expect(await title('Sunday, January 17')).toBeOnTheScreen();
    expect(screen.queryByRole('heading', { name: 'Saturday, January 16' })).toBeNull();
    expect(address().searchParams.get('day')).toBe('2027-01-17');
  });

  it('Given a stop of a day, When it is touched, Then its titles are one level under the title of the day', async () => {
    serve(ONE_EVENING);
    await open(TRIP);
    expect(await title('Saturday, January 16')).toHaveProp('aria-level', 2);

    await user.press(await button(/Trattoria Alfa/));

    expect(screen.getByRole('heading', { name: 'Why it is here' })).toHaveProp('aria-level', 3);
  });

  it('Given a city with little in it, When a part of a day is empty, Then the page says that it is free', async () => {
    serve(ONE_EVENING);
    await open(TRIP);

    expect(
      await screen.findByText('Left free: afternoon. I find nothing good that is open and within the budget.'),
    ).toBeOnTheScreen();
  });

  it('Given only beds, When somebody asks for those, Then there is nothing to walk back from', async () => {
    serve({ ...ONE_EVENING, places: [], events: [] });
    await open({ ...TRIP, sections: ['sleep'] });

    expect(await title('Whole place, Centre')).toBeOnTheScreen();
    expect(screen.queryByText(/your bed/)).toBeNull();
  });
});

describe('from a proposal to another', () => {
  it('Given the second of some, When the next one is picked, Then it takes its place', async () => {
    serve(EVERYTHING);
    await open({}, { n: '2' });
    expect(await screen.findByRole('link', { name: 'Previous: Local cooking + concert' })).toBeOnTheScreen();

    await user.press(await screen.findByRole('link', { name: /^Next: / }));

    expect(address().searchParams.get('n')).toBe('3');
    expect(await screen.findByRole('link', { name: /^Previous: / })).toBeOnTheScreen();
  });

  it('Given a proposal that is not there any more, When its page opens, Then it leads to the ones there are', async () => {
    serve(ONE_EVENING);
    await open({}, { n: '4' });
    expect(await title('This proposal is no longer there')).toBeOnTheScreen();

    const [, back] = screen.getAllByRole('link', { name: 'Back to the proposals' });
    if (back === undefined) {
      throw new Error('There is one more way back than the one on top.');
    }
    await user.press(back);

    expect(address().pathname).toBe('/plans');
  });

  it('Given a number that is not one, When the page opens, Then it is the first proposal', async () => {
    serve(ONE_EVENING);
    await open({}, { n: 'first' });

    expect(await title('Local cooking + concert')).toBeOnTheScreen();
  });

  it('Given a slow connection, When the page opens, Then it says what it is waiting for', async () => {
    serveNever();
    await open();

    expect(screen.getByRole('heading', { name: 'The proposal' })).toBeOnTheScreen();
    expect(screen.getByText('Getting the places, the beds and the events')).toBeOnTheScreen();
  });

  it('Given no connection, When the page opens, Then somebody can try again', async () => {
    serveNothing();
    await open();

    expect(await button('Try again')).toBeOnTheScreen();
  });
});
