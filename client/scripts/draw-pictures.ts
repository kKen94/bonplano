import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { extname } from 'node:path';
import { type Browser, chromium } from '@playwright/test';
import { PRODUCT_NAME } from '../src/constants/product.ts';
import type { Scheme } from '../src/models/scheme.model.ts';
import { PALETTES } from '../src/theme/palettes.ts';

// Draws the icons of the app and the pictures of the README again, from the logo and from the site already built: after
// a new name, new colours or a new first page, `npm run build && npm run pictures`.

const NIGHT = PALETTES.light.ink;
const MIME: Readonly<Record<string, string>> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
};

/** The sweet of the logo, on a 64-unit square: the paper at its sides, the body and a light on it. */
function sweet(paper: string, body: string, light: string): string {
  return `<path d="M18 32 6 21v22ZM46 32l12-11v22Z" fill="${paper}"/>
    <rect x="15" y="19" width="34" height="26" rx="13" fill="${body}"/>
    <path d="M23 26.500q7-3.500 15-1.500" fill="none" stroke="${light}" stroke-width="3" stroke-linecap="round"/>`;
}

const COLOURED = sweet('#ffe2cf', PALETTES.light.accent, '#ffffff');

/** How much of its square the sweet takes: less where Android may cut the icon into a circle. */
const WHOLE = 0.94;
const INSIDE_A_CIRCLE = 0.8;

function drawing(content: string, ground: string, scale: number, corner = 0): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="100%" height="100%">
    <rect width="64" height="64" rx="${corner}" fill="${ground}"/>
    <g transform="translate(32 32) scale(${scale}) translate(-32 -32)">${content}</g></svg>`;
}

const ICONS = [
  { file: 'assets/icon.png', size: 1024, svg: drawing(COLOURED, NIGHT, WHOLE) },
  { file: 'assets/icon-front.png', size: 1024, svg: drawing(COLOURED, 'none', INSIDE_A_CIRCLE) },
  {
    file: 'assets/icon-one-colour.png',
    size: 1024,
    svg: drawing(sweet('#fff', '#fff', 'none'), 'none', INSIDE_A_CIRCLE),
  },
  { file: 'assets/splash.png', size: 1024, svg: drawing(COLOURED, NIGHT, WHOLE, 14) },
  { file: 'public/apple-touch-icon.png', size: 180, svg: drawing(COLOURED, NIGHT, WHOLE) },
  { file: 'public/icon-192.png', size: 192, svg: drawing(COLOURED, NIGHT, INSIDE_A_CIRCLE) },
  { file: 'public/icon-512.png', size: 512, svg: drawing(COLOURED, NIGHT, INSIDE_A_CIRCLE) },
] as const;

async function drawIcon(browser: Browser, { file, size, svg }: (typeof ICONS)[number]): Promise<void> {
  const page = await browser.newPage({ viewport: { width: size, height: size } });

  await page.setContent(`<body style="margin:0">${svg}</body>`);
  await page.screenshot({ path: file, omitBackground: true });
  await page.close();
}

/** The first page of the site as a phone shows it. */
async function photograph(browser: Browser, colorScheme: Scheme): Promise<string> {
  const page = await browser.newPage({
    colorScheme,
    deviceScaleFactor: 3,
    // The README is in English, whatever the language of who draws its pictures.
    locale: 'en-GB',
    viewport: { width: 360, height: 560 },
  });

  await page.route('http://site.test/**', async route => {
    const { pathname } = new URL(route.request().url());
    const file = `dist${decodeURIComponent(pathname.replace(/\/$/, '/index.html'))}`;

    await route.fulfill(
      existsSync(file)
        ? { path: file, contentType: MIME[extname(file)] ?? 'application/octet-stream' }
        : { status: 404 },
    );
  });
  await page.goto('http://site.test/', { waitUntil: 'networkidle' });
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
  const phone = await photograph(browser, scheme);
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1280, height: 560 } });

  await page.setContent(`<style>
    ${fontFace('Title', '@expo-google-fonts/gabarito/800ExtraBold/Gabarito_800ExtraBold.ttf')}
    ${fontFace('Body', '@expo-google-fonts/instrument-sans/400Regular/InstrumentSans_400Regular.ttf')}
    body{margin:0;height:560px;display:flex;align-items:center;justify-content:space-between;padding:0 96px;
      box-sizing:border-box;background:${ground};color:${ink};font:26px/1.45 Body;overflow:hidden}
    main{max-width:640px} svg{width:88px;height:88px;display:block}
    h1{font:84px/1 Title;margin:26px 0 22px;letter-spacing:-1.5px} h2{font:36px/1.2 Title;margin:0 0 16px}
    p{margin:0;color:${soft}} img{width:324px;margin-top:112px;border-radius:40px 40px 0 0;border:10px solid ${line};
      border-bottom:0;box-sizing:content-box}
    </style><main>${drawing(COLOURED, NIGHT, WHOLE, 14)}<h1>${PRODUCT_NAME}</h1>
    <h2>Say how much you want to spend. It plans the evening, or the trip.</h2>
    <p>With the places that are worth more than they cost, and that few people talk about.</p></main>
    <img src="data:image/png;base64,${phone}" alt="">`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `../docs/images/hero-${scheme}.png` });
  await page.close();
}

const browser = await chromium.launch({ channel: 'chrome' });

await Promise.all([
  ...ICONS.map(icon => drawIcon(browser, icon)),
  drawHero(browser, 'light'),
  drawHero(browser, 'dark'),
]);
await browser.close();
