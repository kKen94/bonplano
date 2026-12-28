import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { type Browser, chromium } from '@playwright/test';
import type { Attribution } from 'core';
import { ICON_PATHS } from '../src/constants/icons.ts';
import { PRODUCT_NAME } from '../src/constants/product.ts';
import type { CityList } from '../src/models/city-data.model.ts';
import type { Scheme } from '../src/models/scheme.model.ts';
import { PALETTES } from '../src/theme/palettes.ts';
import { ICONS, LINE_ICON_SIZE, LOGO, MIME, PHONE } from './constants/pictures.ts';
import { drawLine } from './helpers/line-icon.helper.ts';
import { drawLogo } from './helpers/logo.helper.ts';
import type { Icon } from './models/logo.model.ts';

// Draws the icons of the app and the pictures of the README again, from the logo and from the site already built: after
// a new name, new colours or a new first page, `npm run build && npm run pictures`.

async function drawSquare(browser: Browser, file: string, size: number, svg: string): Promise<void> {
  const page = await browser.newPage({ viewport: { width: size, height: size } });

  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.screenshot({ path: file, omitBackground: true });
  await page.close();
}

function drawIcon(browser: Browser, { file, size, ...look }: Icon): Promise<void> {
  return drawSquare(browser, file, size, drawLogo(look));
}

function readSite<Content>(file: string): Content {
  return JSON.parse(readFileSync(`dist/cities/${file}`, 'utf8')) as Content;
}

/** A page of the site as a phone shows it, on the day its data were made: later some of the events are over. */
async function photograph(browser: Browser, colorScheme: Scheme, address: string, date: string): Promise<string> {
  const page = await browser.newPage({
    colorScheme,
    deviceScaleFactor: 3,
    // The README is in English, whatever the language of who draws its pictures.
    locale: 'en-GB',
    viewport: PHONE,
  });
  await page.clock.setFixedTime(new Date(`${date}T09:00:00Z`));

  await page.route('http://site.test/**', async route => {
    const { pathname } = new URL(route.request().url());
    const path = decodeURIComponent(pathname.replace(/\/$/, '/index.html'));
    const file = `dist${extname(path) === '' ? `${path}.html` : path}`;

    await route.fulfill(
      existsSync(file)
        ? { path: file, contentType: MIME[extname(file)] ?? 'application/octet-stream' }
        : { status: 404 },
    );
  });
  await page.goto(`http://site.test${address}`, { waitUntil: 'networkidle' });
  const picture = await page.screenshot();
  await page.close();

  return picture.toString('base64');
}

function fontFace(name: string, file: string): string {
  const font = readFileSync(createRequire(import.meta.url).resolve(file)).toString('base64');

  return `@font-face{font-family:${name};src:url(data:font/ttf;base64,${font})}`;
}

async function drawHero(browser: Browser, scheme: Scheme): Promise<void> {
  const { ground, ink, line, soft } = PALETTES[scheme];
  const [city] = readSite<CityList>('index.json').cities;
  assert(city, 'The site has no city: build it first.');
  const { attribution } = readSite<{ readonly attribution: Attribution }>(`${city.id}/events.json`);
  const phones = await Promise.all(
    ['/', `/plans?city=${city.id}`].map(address => photograph(browser, scheme, address, attribution.date)),
  );
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1280, height: 560 } });

  await page.setContent(`<style>
    ${fontFace('Title', '@expo-google-fonts/gabarito/800ExtraBold/Gabarito_800ExtraBold.ttf')}
    ${fontFace('Body', '@expo-google-fonts/instrument-sans/400Regular/InstrumentSans_400Regular.ttf')}
    body{margin:0;height:560px;display:flex;align-items:center;justify-content:space-between;padding:0 64px 0 80px;
      box-sizing:border-box;background:${ground};color:${ink};font:26px/1.45 Body;overflow:hidden}
    main{width:540px} svg{width:88px;height:88px;display:block}
    h1{font:84px/1 Title;margin:26px 0 22px;letter-spacing:-1.5px} h2{font:36px/1.2 Title;margin:0 0 16px}
    p{margin:0;color:${soft}} aside{display:flex;align-items:flex-start;align-self:flex-start;gap:24px}
    img{width:240px;border-radius:32px 32px 0 0;border:8px solid ${line};border-bottom:0;margin-top:56px}
    img:first-child{margin-top:136px}
    </style><main>${drawLogo(LOGO)}<h1>${PRODUCT_NAME}</h1>
    <h2>Say how much you want to spend. It plans the evening, or the trip.</h2>
    <p>With the places that are worth more than they cost, and that few people talk about.</p></main>
    <aside>${phones.map(phone => `<img src="data:image/png;base64,${phone}" alt="">`).join('')}</aside>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `../docs/images/hero-${scheme}.png` });
  await page.close();
}

const browser = await chromium.launch({ channel: 'chrome' });

await Promise.all([
  ...ICONS.map(icon => drawIcon(browser, icon)),
  ...Object.entries(ICON_PATHS).map(([name, path]) =>
    drawSquare(browser, `assets/icons/${name}.png`, LINE_ICON_SIZE, drawLine(path)),
  ),
  drawHero(browser, 'light'),
  drawHero(browser, 'dark'),
]);
await browser.close();
