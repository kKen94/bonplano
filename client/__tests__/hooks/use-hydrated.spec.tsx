import { renderHook } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useHydrated } from '@/hooks/use-hydrated';

function Page(): ReactElement {
  return <p>{String(useHydrated())}</p>;
}

describe('useHydrated', () => {
  it('Given the site being built, When a page is drawn, Then it is not alive yet', () => {
    expect(renderToStaticMarkup(<Page />)).toBe('<p>false</p>');
  });

  it('Given an app that is running, When a page is drawn, Then it is alive', async () => {
    const { result } = await renderHook(() => useHydrated());

    expect(result.current).toBe(true);
  });
});
