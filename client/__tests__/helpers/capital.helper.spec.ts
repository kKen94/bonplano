import { capital } from '@/helpers/capital.helper';

describe('the start of a line', () => {
  it.each([
    ['sabato 16 gennaio', 'Sabato 16 gennaio'],
    ['Pizza', 'Pizza'],
    ['', ''],
  ])('Given "%s", When it starts a line, Then it is "%s"', (text, expected) => {
    expect(capital(text)).toBe(expected);
  });
});
