import { act, renderHook } from '@testing-library/react-native';
import { AccessibilityInfo, Animated } from 'react-native';
import { useSwing } from '@/hooks/use-swing';

const start = jest.fn();
const stop = jest.fn();

/** A phone that says, when it is asked, whether somebody wants less movement. */
function phoneThatSays(isStill: Promise<boolean>): void {
  jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockReturnValue(isStill);
  jest.spyOn(Animated, 'loop').mockReturnValue({ start, stop, reset: jest.fn() });
}

describe('useSwing', () => {
  it('Given a phone like most, When something swings, Then it does until it goes away', async () => {
    phoneThatSays(Promise.resolve(false));

    const { unmount } = await renderHook(() => useSwing());
    expect(start).toHaveBeenCalledTimes(1);
    expect(stop).not.toHaveBeenCalled();
    await unmount();

    expect(stop).toHaveBeenCalledTimes(1);
  });

  it('Given somebody who asked for less movement, When something would swing, Then it is still', async () => {
    phoneThatSays(Promise.resolve(true));

    await renderHook(() => useSwing());

    expect(start).not.toHaveBeenCalled();
  });

  it('Given a page that went away at once, When the phone answers, Then nothing starts', async () => {
    let answer: (isStill: boolean) => void = () => undefined;
    phoneThatSays(
      new Promise(resolve => {
        answer = resolve;
      }),
    );
    const { unmount } = await renderHook(() => useSwing());
    await unmount();

    await act(() => {
      answer(false);

      return Promise.resolve();
    });

    expect(start).not.toHaveBeenCalled();
  });
});
