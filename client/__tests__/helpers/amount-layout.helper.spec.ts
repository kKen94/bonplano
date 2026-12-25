import { layoutAmount, layoutFrame } from '@/helpers/amount-layout.helper';

describe('layoutFrame', () => {
  it.each([
    ['a 360-point phone', 320, false],
    ['a 320-point phone', 280, false],
    ['a 390-point phone at 150%', 220, true],
    ['a 360-point phone at 200%', 140, true],
  ])('Given %s, When the frame is %d points wide, Then the amount above the buttons is %s', (_, width, stacked) => {
    expect(layoutFrame(width).stacked).toBe(stacked);
  });

  it('Given the same frame, When the amount has a line of its own, Then it has the room of the buttons too', () => {
    expect(layoutFrame(279).room).toBeGreaterThan(layoutFrame(280).room + 100);
  });
});

describe('layoutAmount', () => {
  it.each([
    ['200', 150, 58],
    ['1200', 150, 58],
    ['1.200', 150, 55],
    ['999.999', 150, 38],
    ['999.999', 310, 58],
    ['200', 90, 50],
  ])('Given "%s" and %d points of room, When it is laid out, Then its size is %d', (text, room, expected) => {
    expect(layoutAmount(text, room).fontSize).toBe(expected);
  });

  it.each(['200', '4444', '48.888', '888.888', '888.888,88'])(
    'Given "%s", When it is laid out, Then it stays in its room, however small',
    text => {
      const rooms = [310, 150, 110, 90];

      expect(rooms.filter(room => layoutAmount(text, room).width > room)).toEqual([]);
    },
  );

  // How wide Chrome draws these numbers in Gabarito ExtraBold, in font sizes.
  it.each([
    ['200', 1.664],
    ['4444', 2.384],
    ['48.888', 3.081],
    ['888.888', 3.597],
  ])('Given "%s", When it is laid out, Then it fits its field, and leaves little room around it', (text, drawn) => {
    const { fontSize, width } = layoutAmount(text, 150);

    expect(width / fontSize).toBeGreaterThanOrEqual(drawn);
    expect(width / fontSize).toBeLessThan(drawn + 0.35);
  });
});
