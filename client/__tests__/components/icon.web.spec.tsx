import { Icon } from '@/components/icon';
import { ICON_PATHS } from '@/constants/icons';
import { clear, draw } from '../fixtures/dom.fixture';

describe('Icon in a browser', () => {
  afterEach(clear);

  it.each([
    [false, 'block'],
    [true, 'inline-block'],
  ])('Given a drawing with "inline" as %s, When it is drawn, Then who hears the page does not', (inline, display) => {
    const svg = draw(<Icon name="bed" colour="red" size={20} inline={inline} />).querySelector('svg');

    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('stroke')).toBe('red');
    expect(svg?.style.display).toBe(display);
    expect(svg?.querySelector('path')?.getAttribute('d')).toBe(ICON_PATHS.bed);
  });

  it('Given a drawing that stands by itself, When nobody says where, Then it is not on a line of words', () => {
    expect(draw(<Icon name="bed" colour="red" size={20} />).querySelector('svg')?.style.display).toBe('block');
  });
});
