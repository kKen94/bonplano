import { act, userEvent, within } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';
import { generateMetadata } from '@/app/plans';
import { MINUTE } from '@/constants/clock';
import type { Question } from '@/models/question.model';
import { openApp } from '../fixtures/app.fixture';
import {
  BEERS,
  COMEDY,
  EVERYTHING,
  FLAT,
  ONE_EVENING,
  ONLY_PLACES,
  PIADINA,
  ROOM,
  TRATTORIA,
  WEDNESDAY,
  cityEntry,
} from '../fixtures/city.fixture';
import { addressOf } from '../fixtures/question.fixture';
import { CLOSURE, keepOnThePhone, kept } from '../fixtures/reports.fixture';
import { serve, serveNever, serveNothing } from '../fixtures/site.fixture';
import { wordsOf } from '../fixtures/words.fixture';

const user = userEvent.setup();

let address: () => URL;

async function open(changes: Partial<Question> = {}, moment?: number): Promise<void> {
  address = await openApp(addressOf('/plans', changes), moment);
}

const link = (name: string | RegExp): ReturnType<typeof screen.findByRole> => screen.findByRole('link', { name });
const heading = (name: string): ReturnType<typeof screen.findByRole> => screen.findByRole('heading', { name });

describe('the proposals', () => {
  it('Given one table, one bed and one concert, When they are looked for, Then there is that evening, and its money', async () => {
    serve(ONE_EVENING);
    await open();

    const card = within(await link(/Local cooking \+ concert/));

    expect(screen.getByRole('heading', { name: 'With €200' })).toBeOnTheScreen();
    expect(screen.getByText('Sampletown, Sat, Jan 16, for 2')).toBeOnTheScreen();
    ['€184', '20:00', 'Trattoria Alfa', '21:45', 'The quartet', 'Night', 'Whole place, Centre'].forEach(text => {
      expect(card.getByText(text)).toBeOnTheScreen();
    });
    // It is alone: there is nothing to recommend it over.
    expect(await screen.findByText('1 proposal')).toBeOnTheScreen();
    expect(screen.queryByText('Recommended')).toBeNull();
  });

  it('Given a whole city, When they are looked for, Then there are five, and the first is recommended', async () => {
    serve(EVERYTHING);
    await open();

    expect(await screen.findByText('5 proposals')).toBeOnTheScreen();
    const recommended = screen.getAllByText('Recommended');

    expect(recommended).toHaveLength(1);
    expect(within(await link(/Recommended/)).getByText('Local cooking + concert')).toBeOnTheScreen();
  });

  it('Given a proposal, When it is touched, Then its page opens, about the same question', async () => {
    serve(EVERYTHING);
    await open();
    await screen.findByText('5 proposals');

    await user.press(await link(/Recommended/));

    expect(address().pathname).toBe('/plan');
    expect(Object.fromEntries(address().searchParams)).toMatchObject({ budget: '200', n: '1', date: '2027-01-16' });
  });

  it('Given more days, When they are looked for, Then a card tells the first three of them', async () => {
    serve(EVERYTHING);
    await open({ length: 'trip', nights: 3, budget: 900 });

    const card = within(await link(/and 1 more day/));

    expect(screen.getByText('Sampletown, Sat, Jan 16 to Tue, Jan 19, for 2')).toBeOnTheScreen();
    ['16 Sat', '17 Sun', '18 Mon'].forEach(day => {
      expect(card.getByText(day)).toBeOnTheScreen();
    });
    expect(card.queryByText('19 Tue')).toBeNull();
  });

  it('Given data that nobody made again for days, When they are used, Then the page says how old they are', async () => {
    serve(ONE_EVENING);
    await open({}, Date.parse('2027-01-16T09:00:00Z'));

    expect(await screen.findByText('These data are 3 days old: check hours and events.')).toBeOnTheScreen();
    expect(await link('The mappers')).toHaveProp('href', 'https://map.example');
    expect(await link('Licence ODbL-1.0')).toBeOnTheScreen();
  });

  it('Given the site being built, When the page is written, Then it has a title and a description', () => {
    const { description, title } = generateMetadata();

    expect(title).toBe('The proposals · Bonplano');
    expect(description).toContain('how much you want to spend');
  });
});

describe('a place that this phone found closed', () => {
  it('Given somebody who said it, When they look for proposals, Then it is in none of them, and the address says so', async () => {
    keepOnThePhone([kept(CLOSURE)]);
    serve(EVERYTHING);
    await open();
    expect(await screen.findByText(/^\d proposals$/)).toBeOnTheScreen();

    expect(screen.queryByText(TRATTORIA.name)).toBeNull();
    await user.press(await link(/Recommended/));

    expect(address().searchParams.get('without')).toBe('trattoria');
  });
});

describe('while the city arrives', () => {
  it('Given a slow connection, When the page opens, Then it says what it is waiting for', async () => {
    serveNever();
    await open();

    expect(screen.getByText('Getting the places, the beds and the events')).toBeOnTheScreen();
    expect(screen.getByText('One moment')).toBeOnTheScreen();
  });

  it('Given a city that does not arrive, When somebody tries again, Then the proposals are there', async () => {
    serveNothing();
    await open();
    expect(await screen.findByText('The data did not arrive')).toBeOnTheScreen();
    serve(ONE_EVENING);

    await user.press(screen.getByRole('button', { name: 'Try again' }));

    expect(await link(/Local cooking \+ concert/)).toBeOnTheScreen();
  });

  it('Given a city that is there without one of its files, When the page opens, Then it is as if it did not arrive', async () => {
    serve(ONE_EVENING).mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve({ cities: [{ ...cityEntry(ONE_EVENING), id: 'half' }], world: null }),
    } as Response);
    await open({ city: 'half' });

    expect(await screen.findByText('The data did not arrive')).toBeOnTheScreen();
  });

  it('Given a city that nobody knows, When the page opens, Then it leads back to the ones there are', async () => {
    serve(EVERYTHING);
    await open({ city: 'nowhere' });
    expect(await heading('I do not know this city yet')).toBeOnTheScreen();

    await user.press(await link('Change the question'));

    expect(address().pathname).toBe('/');
    expect(address().searchParams.has('city')).toBe(false);
  });

  it('Given a site without cities, When the page opens, Then there is nothing to look for', async () => {
    serve();
    await open();

    expect(await heading('I do not know this city yet')).toBeOnTheScreen();
  });
});

describe('when there is nothing to propose', () => {
  it('Given too little money, When it is looked for, Then the page says how much it takes, and goes up to it', async () => {
    serve(ONE_EVENING);
    await open({ budget: 40 });
    expect(await heading('€40 is not enough for everything')).toBeOnTheScreen();
    expect(screen.getByText('What you ask for takes at least about €184, for 2.')).toBeOnTheScreen();

    await user.press(await link('Go up to €184'));

    expect(await link(/Local cooking \+ concert/)).toBeOnTheScreen();
    expect(address().searchParams.get('budget')).toBe('184');
  });

  it('Given too little money for a bed, When somebody sleeps at home, Then there is an evening', async () => {
    serve(ONE_EVENING);
    await open({ budget: 100 });

    await user.press(await link('I sleep at home'));

    expect(await link(/Local cooking \+ concert/)).toBeOnTheScreen();
    expect(address().searchParams.get('want')).toBe('eat,fun');
  });

  it.each([
    ['an evening that is only a bed', { sections: ['sleep'] as const, budget: 40 }],
    ['an evening without a bed', { sections: ['eat', 'fun'] as const, budget: 40 }],
    ['a day', { length: 'day' as const, parts: ['dinner'] as const, budget: 20 }],
  ])(
    'Given too little money for %s, When it is looked for, Then nobody is told to sleep at home',
    async (_, changes) => {
      serve(ONE_EVENING);
      await open(changes);

      expect(await link(/^Go up to/)).toBeOnTheScreen();
      expect(screen.queryByRole('link', { name: 'I sleep at home' })).toBeNull();
    },
  );

  it('Given money for one night of two, When somebody stays one, Then there is a plan', async () => {
    serve({ ...ONE_EVENING, events: [], places: [] });
    await open({ length: 'trip', nights: 2, sections: ['sleep'], budget: 100 });

    await user.press(await link('I stay 1 night'));

    expect(await link(/Whole place, Centre/)).toBeOnTheScreen();
    expect(address().searchParams.get('nights')).toBe('1');
  });

  it('Given money for a room in the home of somebody else, When they say it will do, Then there is a plan', async () => {
    serve({ ...ONE_EVENING, stays: [FLAT, ROOM] });
    await open({ budget: 140 });
    expect(await heading('€140 is not enough for everything')).toBeOnTheScreen();

    await user.press(await link('I take a room in someone’s home'));

    expect(await link(/Room in someone’s home, Centre/)).toBeOnTheScreen();
    expect(address().searchParams.get('beds')).toBe('home,hotel,guesthouse,room');
  });

  it('Given too little money for that too, When it is looked for, Then nobody is told to', async () => {
    serve({ ...ONE_EVENING, stays: [FLAT, ROOM] });
    await open({ budget: 100 });

    expect(await link(/^Go up to/)).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'I take a room in someone’s home' })).toBeNull();
  });

  it('Given a village where people only let a room, When somebody looks for a bed, Then they are asked if it will do', async () => {
    serve({ ...ONE_EVENING, stays: [ROOM] });
    await open();
    expect(await heading('I find nothing like this')).toBeOnTheScreen();

    await user.press(await link('I take a room in someone’s home'));

    expect(await link(/Room in someone’s home, Centre/)).toBeOnTheScreen();
  });

  it('Given a city without hotels, When somebody wants only those, Then they can drop that too', async () => {
    serve(ONE_EVENING);
    await open({ stayKinds: ['hotel', 'room'] });
    expect(await heading('I find nothing like this')).toBeOnTheScreen();

    await user.press(await link('Drop the tastes and try again'));

    expect(await link(/Local cooking \+ concert/)).toBeOnTheScreen();
    // They had asked for a room in the home of somebody else: that is still fine with them.
    expect(address().searchParams.get('beds')).toBe('home,hotel,guesthouse,room');
  });

  it('Given tastes that the city does not have, When they are dropped, Then there is a plan', async () => {
    serve(ONE_EVENING);
    await open({ dinnerKinds: ['pizza'], dinnerAt: 1230 });
    expect(await heading('I find nothing like this')).toBeOnTheScreen();
    expect(screen.getByText('With these tastes and these times, there is no plan that works.')).toBeOnTheScreen();

    await user.press(await link('Drop the tastes and try again'));

    expect(await link(/Local cooking \+ concert/)).toBeOnTheScreen();
    expect(['dinner', 'at'].map(name => address().searchParams.has(name))).toEqual([false, false]);
  });

  it('Given no tastes, When there is nothing all the same, Then nobody is told to drop them', async () => {
    serve({ ...ONE_EVENING, places: [], stays: [], events: [] });
    await open();

    expect(await heading('I find nothing like this')).toBeOnTheScreen();
    // They picked no tastes: it is not because of those.
    expect(screen.getByText('For that day and those times, I know nothing that works.')).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'Drop the tastes and try again' })).toBeNull();

    await user.press(await link('Change the question'));
    expect(address().pathname).toBe('/');
  });
});

describe('a city whose beds and events nobody publishes', () => {
  it.each([
    ['an evening', {}],
    ['a trip', { length: 'trip' as const, nights: 1 }],
  ])(
    'Given %s with a bed, When it is looked for, Then the rest is there, and the page says what is not',
    async (_, asked) => {
      serve(ONLY_PLACES);
      await open(asked);

      expect(await heading('The bed is not included')).toBeOnTheScreen();
      expect(screen.getByText('I know no beds in Sampletown: what you see is without the night.')).toBeOnTheScreen();
      expect(await screen.findByText(/^\d proposals$/)).toBeOnTheScreen();
      // They still want one: in another city it is looked for again.
      await user.press(await link('Change'));
      expect(address().searchParams.get('want')).toBe('eat,sleep,fun');
    },
  );

  it.each([
    ['somebody who sleeps at home', ONLY_PLACES, { sections: ['eat', 'fun'] as const }],
    ['a day', ONLY_PLACES, { length: 'day' as const }],
    ['a city with beds', EVERYTHING, {}],
  ])('Given %s, When the proposals are there, Then nothing is said of beds', async (_, files, asked) => {
    serve(files);
    await open(asked);

    expect(await screen.findByText(/^\d proposals?$/)).toBeOnTheScreen();
    expect(screen.queryByText('The bed is not included')).toBeNull();
  });

  it('Given a town with nothing after dinner, When an evening is looked for, Then the page says so', async () => {
    serve({ ...ONE_EVENING, events: [] });
    await open();

    expect(await heading('The rest of the evening is left free')).toBeOnTheScreen();
    expect(
      screen.getByText('In Sampletown, I know nothing else that fits at that time: no bar and no event.'),
    ).toBeOnTheScreen();
    expect(await screen.findByText('1 proposal')).toBeOnTheScreen();
  });

  it.each([
    ['something to do after the first dinner', ONLY_PLACES, {}],
    ['somebody who wants dinner and a bed', { ...ONE_EVENING, events: [] }, { sections: ['eat', 'sleep'] as const }],
    ['a day with an empty part', { ...ONE_EVENING, events: [] }, { length: 'day' as const }],
  ])('Given %s, When the proposals are there, Then nothing is said of the evening', async (_, files, asked) => {
    serve(files);
    await open(asked);

    expect(await screen.findByText(/^\d proposals?$/)).toBeOnTheScreen();
    expect(screen.queryByText('The rest of the evening is left free')).toBeNull();
  });

  it('Given somebody who wants only a bed, When there are none, Then the page says why, and finds the rest', async () => {
    serve(ONLY_PLACES);
    await open({ sections: ['sleep'] });
    expect(await heading('I know no beds there')).toBeOnTheScreen();
    expect(screen.getByText(/^In Sampletown, nobody publishes them openly\./)).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'Drop the tastes and try again' })).toBeNull();

    await user.press(await link('Find the rest'));

    expect(await screen.findByText(/^\d proposals$/)).toBeOnTheScreen();
    expect(address().searchParams.get('want')).toBe('eat,fun');
  });

  it('Given too little money, When there are no beds, Then nobody is told to sleep at home', async () => {
    serve(ONLY_PLACES);
    await open({ budget: 10 });

    expect(await link(/^Go up to/)).toBeOnTheScreen();
    expect(screen.queryByRole('link', { name: 'I sleep at home' })).toBeNull();
  });
});

describe('what would be worth changing', () => {
  it.each([
    [200, null, null],
    [210, '€26 left', null],
    [240, '€56 left', 'Go up a level'],
    [400, '€184 is enough, €216 left', 'Yes, luxury'],
  ])(
    'Given an evening for 184, When the budget is %i, Then what the page says is: %s',
    async (budget, title, action) => {
      serve(ONE_EVENING);
      await open({ budget });
      await screen.findByText('1 proposal');

      expect(wordsOf(screen.queryAllByRole('heading', { name: / left$/ }))).toEqual(title === null ? [] : [title]);
      expect(screen.queryAllByRole('link', { name: /level|luxury/ })).toHaveLength(action === null ? 0 : 1);
    },
  );

  it('Given much money left, When somebody wants luxury, Then the page says that it is, and how to go back', async () => {
    serve(ONE_EVENING);
    await open({ budget: 400 });

    await user.press(await link('Yes, luxury'));
    expect(await heading('This is luxury')).toBeOnTheScreen();
    expect(screen.getByText(/There are €216 left/)).toBeOnTheScreen();
    expect(address().searchParams.get('level')).toBe('luxury');

    await user.press(await link('Back to the hidden gems'));
    expect(await heading('€184 is enough, €216 left')).toBeOnTheScreen();
  });

  it('Given luxury that uses the budget, When its proposals are there, Then nothing is said to be left', async () => {
    serve(ONE_EVENING);
    await open({ budget: 200, luxury: true });

    expect(await heading('This is luxury')).toBeOnTheScreen();
    expect(screen.queryByText(/ left/)).toBeNull();
  });

  it('Given an evening that a little more would mend, When it is found, Then the page says for how much, and what', async () => {
    serve({ ...ONE_EVENING, places: [TRATTORIA, PIADINA] });
    await open({ budget: 150 });
    expect(await heading('With €184 you could do this instead')).toBeOnTheScreen();

    await user.press(await link('Go up to €184'));

    expect(address().searchParams.get('budget')).toBe('184');
  });

  it('Given a show at nine, When dinner is at eight, Then the page says how to make it', async () => {
    serve({ ...ONE_EVENING, places: [TRATTORIA, BEERS], events: [COMEDY] });
    await open({ sections: ['eat', 'fun'] });
    expect(await heading('Dinner half an hour earlier, and you make it to the show')).toBeOnTheScreen();
    expect(screen.getByText('At 21:00, Comedy night.')).toBeOnTheScreen();

    await user.press(await link('Dinner at 19:30'));

    expect(address().searchParams.get('at')).toBe('19:30');
    expect(await link(/comedy/)).toBeOnTheScreen();
  });
});

describe('somebody who comes back later', () => {
  it('Given a day that is over, When its page opens, Then it asks for another one', async () => {
    serve(ONE_EVENING);
    await open({ date: '2027-01-12' });
    expect(await heading('That day is over')).toBeOnTheScreen();
    expect(screen.getByText('You asked for Tuesday, January 12.')).toBeOnTheScreen();

    await user.press(await link('Ask for another day'));

    expect(address().pathname).toBe('/');
  });

  it('Given an evening looked for in the morning, When it is ten to eight, Then the plans can start from now', async () => {
    serve({ ...EVERYTHING, events: [] });
    await open({ date: WEDNESDAY, since: 615 }, Date.parse('2027-01-13T19:50:00+01:00'));
    expect(await heading('It is later than when you asked')).toBeOnTheScreen();
    expect(screen.getByText('These plans start at 10:15 or after.')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Look again from now' }));

    expect(address().searchParams.get('since')).toBe('20:15');
    expect(await screen.findByText(/^\d proposals$/)).toBeOnTheScreen();
    expect(screen.queryByRole('heading', { name: 'It is later than when you asked' })).toBeNull();
  });

  it('Given a page that stays open, When its day ends, Then it says so by itself', async () => {
    serve(ONE_EVENING);
    await open({ since: 615 }, Date.parse('2027-01-16T23:50:00+01:00'));
    expect(await link(/Local cooking \+ concert/)).toBeOnTheScreen();

    await act(() => jest.advanceTimersByTimeAsync(11 * MINUTE));

    expect(screen.getByRole('heading', { name: 'That day is over' })).toBeOnTheScreen();
  });
});
