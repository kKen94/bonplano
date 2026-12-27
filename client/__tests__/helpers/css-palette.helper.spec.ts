import { paletteStyles } from '@/helpers/css-palette.helper';
import { CSS_PALETTE } from '@/theme/css-palette';
import { PALETTES } from '@/theme/palettes';

describe('paletteStyles', () => {
  it('Given the two palettes, When the page is written, Then the dark one waits for a dark phone', () => {
    const [light = '', dark = ''] = paletteStyles().split('@media (prefers-color-scheme:dark)');

    expect(light).toContain(`--ground:${PALETTES.light.ground}`);
    expect(dark).toContain(`--ground:${PALETTES.dark.ground}`);
  });

  it('Given the variables the components use, When the page is written, Then it sets every one of them', () => {
    const names = Object.values(CSS_PALETTE).map(value => value.slice('var('.length, -1));
    const styles = paletteStyles();

    expect(names).toHaveLength(Object.keys(PALETTES.light).length);
    expect(names.filter(name => !styles.includes(`${name}:`))).toEqual([]);
  });
});
