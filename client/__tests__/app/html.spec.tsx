/** @jest-environment node */
import { getLocales } from 'expo-localization';
import { useServerDocumentContext } from 'expo-router/html';
import { renderToStaticMarkup } from 'react-dom/server';
import Html from '@/app/+html';
import { paletteStyles } from '@/helpers/css-palette.helper';
import { languageScript } from '@/helpers/language-choice.helper';

jest.mock('expo-router/html', () => ({
  ...jest.requireActual<object>('expo-router/html'),
  useServerDocumentContext: jest.fn(),
}));

/** What the site's build writes. */
function write(): string {
  jest.mocked(useServerDocumentContext).mockReturnValue({
    bodyNodes: <script src="/app.js" />,
    headNodes: <title>A page</title>,
  });

  return renderToStaticMarkup(<Html>the page</Html>);
}

describe('the HTML around a page', () => {
  it('Given the site being built, When a page is written, Then it has its language, both schemes and its scripts', () => {
    const html = write();

    expect(html).toContain('<html lang="en">');
    expect(html).toContain(paletteStyles());
    expect(html).toContain('<title>A page</title>');
    expect(html).toContain('<body>the page<script src="/app.js"></script></body>');
  });

  it('Given somebody who develops, When a page is written, Then it sends nobody to pages that are not there', () => {
    jest.replaceProperty(process, 'env', { ...process.env, NODE_ENV: 'development' });

    expect(write()).not.toContain('location.replace');
  });

  it('Given a page in the base language, When it is written, Then it sends who reads another one to theirs', () => {
    const html = write();

    expect(html).toContain(`<script>${languageScript()}</script>`);
    expect(html).toContain('href="/manifest.webmanifest"');
  });

  it('Given a page in Italian, When it is written, Then it stays where it is, with its own manifest', () => {
    const [locale] = getLocales();
    jest.mocked(getLocales).mockReturnValueOnce([{ ...locale, languageTag: 'it' }] as ReturnType<typeof getLocales>);

    const html = write();

    expect(html).toContain('<html lang="it">');
    expect(html).not.toContain('location.replace');
    expect(html).toContain('href="/it/manifest.webmanifest"');
  });
});
