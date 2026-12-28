import { userEvent, waitFor } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';
import { generateMetadata } from '@/app/report';
import { openApp } from '../fixtures/app.fixture';
import { CITY, EVERYTHING } from '../fixtures/city.fixture';
import { CLOSURE, GEM, WANTED, keepOnThePhone, kept } from '../fixtures/reports.fixture';
import { reportsSent, serve, serveNever, serveNothing } from '../fixtures/site.fixture';

const user = userEvent.setup();

const ID = '00000000-0000-0000-0000-000000000001';
const SEND = 'Send the hidden gem';
const NAME = 'What it is called';

let address: () => URL;

async function open(at = '/report?city=sampletown'): Promise<void> {
  address = await openApp(at);
}

const button = (name: string | RegExp): ReturnType<typeof screen.findByRole> => screen.findByRole('button', { name });

/** Touches one thing after the other. */
async function press(...names: readonly (string | RegExp)[]): Promise<void> {
  for (const name of names) {
    await user.press(await button(name));
  }
}

const type = async (label: string, text: string): Promise<void> => {
  await user.type(screen.getByLabelText(label), text);
};

describe('who can report a hidden gem', () => {
  it('Given the page just opened, When nobody has answered yet, Then it only asks whether they live there', async () => {
    serve(EVERYTHING);
    await open();

    expect(await screen.findByRole('heading', { name: 'Do you live in Sampletown?' })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: SEND })).toBeNull();

    await press('No, I am visiting');

    expect(await button('No, I am visiting')).toBeSelected();
    expect(screen.queryByRole('button', { name: SEND })).toBeNull();
  });

  it('Given the site being built, When the page is written, Then it has a title and a description', () => {
    expect(generateMetadata()).toEqual({
      title: 'Report a hidden gem · Bonplano',
      description: 'A good place, at a fair price, that few people know.',
    });
  });
});

describe('a place of the list', () => {
  it('Given some letters, When a place is picked and sent, Then the api has it, and the page says when it counts', async () => {
    const site = serve(EVERYTHING);
    await open();
    await press('Yes, I live here');

    await type(NAME, 'oste s');
    await press(/^Osteria del Sole/);
    expect(screen.getByText('near Via Rho')).toBeOnTheScreen();
    await press('Drinks', SEND);

    expect(screen.getByText('Thank you! Osteria del Sole counts from tonight.')).toBeOnTheScreen();
    await waitFor(() => {
      expect(reportsSent(site)).toEqual([{ ...GEM, id: ID }]);
    });
    expect(await screen.findByText('Drinks · counts from tonight')).toBeOnTheScreen();
    // The form is ready for another one, and nobody is asked twice where they live.
    expect(await button('Yes, I live here')).toBeSelected();
    expect(await button('Drinks')).not.toBeSelected();
    expect(screen.getByLabelText(NAME)).toHaveDisplayValue('');
  });

  it('Given a common name, When it is typed, Then there are six, and how many more there are', async () => {
    serve(EVERYTHING);
    await open();
    await press('Yes, I live here');

    await type(NAME, 'bar');

    expect(await screen.findAllByRole('button', { name: /^Bar \d$/ })).toHaveLength(6);
    expect(screen.getByText('There are 2 more: type a few more letters.')).toBeOnTheScreen();
    expect(screen.getByText('8 results')).toBeOnTheScreen();
  });

  it('Given a place picked by mistake, When another one is wanted, Then what was typed is still there', async () => {
    serve(EVERYTHING);
    await open();
    await press('Yes, I live here');
    await type(NAME, 'tau');

    await press('Osteria Tau', 'Another place');

    expect(screen.getByDisplayValue('tau')).toBeOnTheScreen();
  });

  it.each([
    ['nothing', [], 'The place is missing: pick it from the list, or write its name and street.'],
    ['no purpose', ['tau', 'Osteria Tau'], 'What you go there for is missing.'],
  ])('Given %s, When it is sent, Then the page says what is missing', async (_, [typed, picked], expected) => {
    const site = serve(EVERYTHING);
    await open();
    await press('Yes, I live here');

    if (typed !== undefined && picked !== undefined) {
      await type(NAME, typed);
      await press(picked);
    }

    await press(SEND);

    expect(screen.getByText(expected)).toBeOnTheScreen();
    expect(reportsSent(site)).toEqual([]);

    // What is missing is not said any more, once somebody puts it right.
    await press('Pizza');
    expect(screen.queryByText(expected)).toBeNull();
  });

  it('Given a gem that this phone has already reported, When it is sent again, Then the page says when it was', async () => {
    keepOnThePhone([kept(GEM, { name: 'Osteria del Sole', day: '2027-01-02' })]);
    const site = serve(EVERYTHING);
    await open();
    await press('Yes, I live here');
    await type(NAME, 'sole');

    await press(/^Osteria del Sole/, 'Drinks', SEND);

    expect(screen.getByText('You already reported it on January 2.')).toBeOnTheScreen();
    expect(reportsSent(site)).toEqual([]);
  });
});

describe('a place that is not on the map', () => {
  it('Given a name that the list does not have, When somebody writes its street, Then a person will look at it', async () => {
    const site = serve(EVERYTHING);
    await open();
    await press('Yes, I live here');
    await type(NAME, 'Da Psi');
    expect(await screen.findByText('I find nothing with this name.')).toBeOnTheScreen();

    await press('Not there? Write its name and street');
    expect(screen.getByLabelText(NAME)).toHaveDisplayValue('Da Psi');
    await type(NAME, ' due');
    await type('Its street', 'Via Psi');
    await press('Pizza', SEND);

    expect(screen.getByText('Thank you! Da Psi due gets into the app once a person has checked it.')).toBeOnTheScreen();
    await waitFor(() => {
      expect(reportsSent(site)).toEqual([
        { kind: 'missing', id: ID, city: 'sampletown', name: 'Da Psi due', street: 'Via Psi', purposes: ['pizza'] },
      ]);
    });
  });

  it('Given somebody who was writing, When they go back to the list, Then it is there', async () => {
    serve(EVERYTHING);
    await open();
    await press('Yes, I live here');
    await type(NAME, 'zzz');

    await press('Not there? Write its name and street', 'Look for it in the list');

    expect(await screen.findByText('I find nothing with this name.')).toBeOnTheScreen();
    expect(screen.queryByLabelText('Its street')).toBeNull();
  });
});

describe('what this phone has reported', () => {
  it('Given three reports, When the page opens, Then they are there, the last one first', async () => {
    keepOnThePhone([
      kept(GEM, { name: 'Osteria del Sole', day: '2027-01-11' }),
      {
        ...kept(CLOSURE, { name: 'Trattoria Alfa' }),
        report: { ...CLOSURE, id: '22222222-2222-4222-8222-222222222222' },
      },
      { ...kept(WANTED, { name: 'Lisbon' }), report: { ...WANTED, id: '33333333-3333-4333-8333-333333333333' } },
    ]);
    serve(EVERYTHING);
    await open();

    expect(await screen.findByRole('heading', { name: 'Your reports' })).toBeOnTheScreen();
    const names = screen.getAllByText(/^(Osteria del Sole|Trattoria Alfa|Lisbon)$/).map(({ props }) => {
      const { children } = props as { readonly children: string };

      return children;
    });
    expect(names).toEqual(['Lisbon', 'Trattoria Alfa', 'Osteria del Sole']);

    await press('Propose it to me again: Trattoria Alfa');

    expect(screen.queryByText('Trattoria Alfa')).toBeNull();
    expect(screen.getByText('Osteria del Sole')).toBeOnTheScreen();
  });

  it('Given a phone that has reported nothing, When the page opens, Then there is no list', async () => {
    serve(EVERYTHING);
    await open();
    await button('Yes, I live here');

    expect(screen.queryByRole('heading', { name: 'Your reports' })).toBeNull();
  });
});

describe('the cities of a report', () => {
  it('Given two cities, When the other one is picked, Then the form is about it, and starts again', async () => {
    serve(EVERYTHING, { ...EVERYTHING, city: { ...CITY, id: 'elsewhere', name: 'Elsewhere' } });
    await open();
    await press('Yes, I live here');

    await press('Where: Sampletown', 'Elsewhere');

    expect(await screen.findByRole('heading', { name: 'Do you live in Elsewhere?' })).toBeOnTheScreen();
    expect(await button('Yes, I live here')).not.toBeSelected();
    expect(address().searchParams.get('city')).toBe('elsewhere');
  });

  it('Given a site without cities, When the page opens, Then there is nowhere to report', async () => {
    serve();
    await open('/report');

    expect(await screen.findByRole('heading', { name: 'I do not know this city yet' })).toBeOnTheScreen();
  });

  it('Given a slow connection, When the page opens, Then it says that it is waiting', async () => {
    serveNever();
    await open();

    expect(screen.getByText('Getting the places, the beds and the events')).toBeOnTheScreen();
  });

  it('Given data that do not arrive, When somebody tries again, Then the form is there', async () => {
    serveNothing();
    await open();
    expect(await screen.findByText('The data did not arrive')).toBeOnTheScreen();
    serve(EVERYTHING);

    await press('Try again');

    expect(await button('Yes, I live here')).toBeOnTheScreen();
  });

  it('Given the map of the city that does not arrive, When somebody tries again, Then they can go on', async () => {
    serve(EVERYTHING);
    await open();
    await button('Yes, I live here');
    serveNothing();
    await press('Yes, I live here');
    expect(await screen.findByText('The data did not arrive')).toBeOnTheScreen();
    serve(EVERYTHING);

    await press('Try again');
    await type(NAME, 'tau');

    expect(await button('Osteria Tau')).toBeOnTheScreen();
  });

  it('Given somebody who is done, When they go back, Then the first page is still about that city', async () => {
    serve(EVERYTHING);
    await open();
    await button('Yes, I live here');

    await user.press(screen.getByRole('link', { name: 'Back to the question' }));

    expect(address().pathname).toBe('/');
    expect(address().searchParams.get('city')).toBe('sampletown');
  });
});
