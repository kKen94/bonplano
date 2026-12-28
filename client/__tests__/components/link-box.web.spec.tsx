import type { LinkProps } from 'expo-router';
import { Text } from 'react-native';
import { LinkBox } from '@/components/link-box';
import { clear, draw } from '../fixtures/dom.fixture';

const mockLink = jest.fn();

jest.mock('expo-router', () => ({
  Link: ({ children, ...props }: LinkProps) => {
    mockLink(props);

    return children;
  },
}));

describe('LinkBox in a browser', () => {
  afterEach(clear);

  it('Given a box with something in it, When it is drawn, Then the router leads from there', () => {
    const page = draw(
      <LinkBox href="/plans" label="The proposals" style={[{ padding: 4 }, { margin: 8 }]}>
        <Text>Five of them</Text>
      </LinkBox>,
    );

    const box = page.querySelector('[aria-label="The proposals"]');
    expect(box?.textContent).toBe('Five of them');
    // It takes no clicks for itself: it is not a button.
    expect(box?.getAttribute('role')).toBeNull();
    expect(mockLink).toHaveBeenLastCalledWith({ asChild: true, push: true, href: '/plans' });
  });

  it('Given the way back, When it is drawn, Then it goes back to the page there was', () => {
    draw(<LinkBox href="/" leads="back" style={{ padding: 4 }} />);

    expect(mockLink).toHaveBeenLastCalledWith({ asChild: true, dismissTo: true, href: '/' });
  });
});
