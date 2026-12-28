import { cityOption } from '@/helpers/city-options.helper';
import i18n from '@/i18n';

const COUNTRIES = { PT: { en: 'Portugal', it: 'Portogallo' } };
const LISBON = { id: 'n2', name: 'Lisboa', names: { en: 'Lisbon' }, country: 'PT' };

describe('a city, as it is shown to who looks for it', () => {
  it.each([
    [LISBON, 'en', { id: 'n2', name: 'Lisbon', about: 'Lisboa, Portugal' }],
    [LISBON, 'it', { id: 'n2', name: 'Lisboa', about: 'Portogallo' }],
    [{ ...LISBON, near: 'Porto' }, 'it', { id: 'n2', name: 'Lisboa', about: 'vicino a Porto, Portogallo' }],
    [{ id: 'n9', name: 'Omega', country: 'ZZ' }, 'en', { id: 'n9', name: 'Omega', about: 'ZZ' }],
  ])('Given %j, When it is shown in "%s", Then it is: %j', (city, language, expected) => {
    expect(cityOption(city, COUNTRIES, i18n.getFixedT(language), language)).toEqual(expected);
  });
});
