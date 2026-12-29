import { describe, expect, it } from 'vitest';
import { readEventPage } from '../../src/helpers/event-page.helper.ts';
import { eventHtml } from '../fixtures/agenda.fixture.ts';

describe('readEventPage', () => {
  it('Given a page, When it is read, Then every part of it is where it belongs', () => {
    const page = readEventPage(
      [
        '<header><span class="when">27 dicembre 2026, 21:00</span></header>',
        '<h1>Rock &amp; roll</h1>',
        '<h3>Condividi</h3><a href="#">Email</a>',
        '<h3>Categorie</h3><ul><li>Musica</li><li>Giovani</li></ul>',
        '<h3>Fa parte di</h3><p>Winter nights</p>',
        '<h3>Dove</h3><p>@ The Hall</p><p>Via Roma 1</p>',
      ].join(''),
    );

    expect(page).toEqual({
      isOff: false,
      starts: [{ date: '2026-12-27', from: 1260 }],
      price: null,
      entry: null,
      isTicketApart: false,
      isPaid: false,
      venue: 'The Hall',
      labels: ['Musica', 'Giovani'],
      series: ['Winter nights'],
      text: [
        '27 dicembre 2026, 21:00',
        'Rock & roll',
        'Condividi',
        'Email',
        'Categorie',
        'Musica',
        'Giovani',
        'Fa parte di',
        'Winter nights',
        'Dove',
        '@ The Hall',
        'Via Roma 1',
      ].join('\n'),
    });
  });

  it('Given a page with nothing else, When it is read, Then what it does not say is not there', () => {
    expect(readEventPage('<h1>An event</h1>')).toEqual({
      isOff: false,
      starts: [],
      price: null,
      entry: null,
      isTicketApart: false,
      isPaid: false,
      venue: null,
      labels: [],
      series: [],
      text: 'An event',
    });
  });

  it('Given an empty page, When it is read, Then it has no words', () => {
    expect(readEventPage('').text).toBe('');
  });

  it.each([
    ['Latrelle // SOLD OUT', true],
    ['Steve Mozz// Sold-out', true],
    ['<b>ANNULLATO</b> &gt;&gt; Human Nature', true],
    ['Seoul Mafia | POSTICIPATO AL 3 NOVEMBRE', true],
    ['Concerto rinviato', true],
    ['Biglietti esauriti: Nabucco', true],
    ['Evento cancellato', true],
    ['The Zen Circus', false],
  ])('Given the heading "%s", When the page is read, Then whether nobody can go is %s', (heading, expected) => {
    expect(readEventPage(`<main><h1 class="title">\n  ${heading}\n</h1></main>`).isOff).toBe(expected);
  });

  it('Given a band that filled a hall in London, When its page is read, Then one can still go to this concert', () => {
    expect(readEventPage('<h1>Ugly</h1><p>Dopo il sold out di Londra</p>').isOff).toBe(false);
  });

  it('Given many days, When they are read, Then each is there once and in its order', () => {
    const days = ['3 gennaio 2027, 9:30', '27 dicembre 2026, 21:00', '27 dicembre 2026, 18:15'];

    expect(readEventPage(eventHtml('Tutte le date', ...days)).starts).toEqual([
      { date: '2026-12-27', from: 1095 },
      { date: '2026-12-27', from: 1260 },
      { date: '2027-01-03', from: 570 },
    ]);
  });

  it.each([
    'Il disco esce il 5 gennaio 2027 alle 21:00',
    'dal 5 gennaio 2027',
    'numero 15 gennaio 2027, mattina',
    '5 brumaio 2027, 21:00',
  ])('Given "%s" in the text, When the days are read, Then it is not one of them', line => {
    expect(readEventPage(eventHtml(line)).starts).toEqual([{ date: '2026-12-27', from: 1260 }]);
  });

  it.each([
    ['&egrave; gratis', 'è gratis'],
    ['&nothing; gratis', '&nothing; gratis'],
    ['Rock &AMP; roll', 'Rock & roll'],
    ['l&#8217;alba', 'l’alba'],
    ['l&#x2019;alba', 'l’alba'],
    ['a <b>bold</b> word', 'a bold word'],
    ['<script>let price = "9 €";</script>before', 'before'],
  ])('Given %s, When its words are read, Then they are "%s"', (html, expected) => {
    expect(readEventPage(`<p>${html}</p>`).text).toBe(expected);
  });

  it.each([
    ['nothing', null, []],
    ['that it is free', 0, ['evento gratuito']],
    ['that there is a ticket', null, ['evento a pagamento']],
    ['both', null, ['evento gratuito', 'evento a pagamento']],
    ['one amount', 12, ['evento a pagamento', 'Ingresso: 12 €']],
    ['the sign before the amount', 15.5, ['Biglietto € 15,50']],
    ['a point for the cents', 15.5, ['Biglietto 15.50 euro']],
    ['the word before the amount', 5, ['Ingresso: euro 5 (euro 4 CardCultura), fino ad esaurimento posti']],
    ['the ticket of the museum on top', 10, ['Ingresso: € 5,00 + biglietto museo (€ 5,00 intero / € 3,00 ridotto)']],
    ['a reduced price after the full one', 18, ['Intero 18 € | ridotto 15 €']],
    ['a reduced price before the full one', 18, ['Ridotto 15 €, intero 18 €']],
    ['more than one reduced price', 7, ['7 euro, ridotto 5 euro e 2 euro']],
    [
      'a reduced price with its words after it',
      5,
      ['Biglietto del museo (€ 5,00 intero / € 3,00 ridotto; gratis fino a 6 anni)'],
    ],
    [
      'a price for the young that is not called reduced',
      12,
      ['Intero € 12,00 / Ridotto € 10,00 / Carta del merito e Carta cultura giovani € 2,00 Per informazioni'],
    ],
    ['a price for who has a card alone', null, ['Soci 5 €']],
    ['who pays less after the amount', 12, ['8 € under 26', '12 € per tutti']],
    // Better a guess that says it is one than the price of somebody else.
    ['who pays less between two amounts', null, ['8 € under 26, 12 €']],
    ['a price for each kind of seat', 25, ['Platea 40 €', 'Galleria 25 €']],
    ['a fee beside the ticket', 20, ['Ingresso 20 €, diritti 1 €']],
    ['the least that a ticket can be', 2, ['Ingresso 2 €']],
    ['the most that a ticket can be', 150, ['Ingresso 150 €']],
    ['a dinner with the show', null, ['Cena e spettacolo 45 €']],
    ['an amount that is no ticket', null, ['Premio da 500 €']],
    ['a year and a number that are not prices', null, ['Dal 1990, 35 concerti']],
  ])('Given a page that says %s, When its price is read, Then it is %s', (_, expected, lines) => {
    expect(readEventPage(eventHtml(...lines)).price).toBe(expected);
  });

  it.each([
    ['the ticket and a guided tour', 10, ['Ingresso 10 €', 'Visite guidate: 5 € oltre al biglietto']],
    ['a guided tour alone', null, ['Ingresso alle visite guidate: 5 € a persona + biglietto di ingresso al museo.']],
    ['a workshop alone', null, ['Costo laboratori: 5 euro per chi partecipa']],
    [
      'the ticket, and of a tour that asks for it too',
      10,
      ['Biglietto del museo (10€ intero - 6€ ridotto)', 'Il giro ha un costo di 6€, oltre al biglietto di ingresso'],
    ],
    ['the ticket and of what is done there', 10, ['Ingresso 10 €', 'L’attività ha un costo di 6€ a partecipante']],
    ['that it is free', 0, ['evento gratuito', 'Visita guidata 5 €']],
  ])('Given a page that says the price of %s, When it is read, Then going in alone is %s', (_, expected, lines) => {
    expect(readEventPage(eventHtml(...lines)).entry).toBe(expected);
  });

  it.each([
    ['5 € + biglietto del museo', true],
    ['Euro 5 (euro 4 CardCultura), oltre al biglietto del museo', true],
    ['5 € + biglietto museo (€ 5,00 intero)', false],
    ['5 €', false],
    ['+ biglietto del museo', false],
  ])('Given a page that says "%s", When it is read, Then a ticket of unknown price is apart: %s', (line, expected) => {
    expect(readEventPage(eventHtml(line)).isTicketApart).toBe(expected);
  });

  it.each([
    ['evento a pagamento', true],
    ['evento gratuito', false],
    ['un evento a pagamento per tutti', false],
  ])('Given the line "%s", When the page is read, Then whether there is a ticket is %s', (line, expected) => {
    expect(readEventPage(eventHtml(line)).isPaid).toBe(expected);
  });
});
