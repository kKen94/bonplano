import AxeBuilder from '@axe-core/playwright';
import { expect } from '@playwright/test';
import { allLanguages } from '../src/helpers/language.helper';
import { brokenWords, cutOff } from './helpers/page.helper';
import { test } from './helpers/test.helper';
import { VIEWS } from './helpers/views.helper';
import { wordsKnownIn, wordsOn } from './helpers/words.helper';

for (const language of allLanguages()) {
  const isKnown = wordsKnownIn(language);

  for (const [name, open] of Object.entries(VIEWS)) {
    test.describe(`${name}, in "${language}"`, () => {
      test('Given its words, When they are read one by one, Then none is written in the code', async ({ page }) => {
        await open(page, language);

        const words = await wordsOn(page);

        expect(words.length).toBeGreaterThan(5);
        expect(words.filter(text => !isKnown(text))).toEqual([]);
      });

      test('Given a language with longer words, When the page is written in it, Then nothing is cut', async ({
        page,
      }) => {
        await open(page, language);
        expect(await cutOff(page)).toEqual([]);
        expect(await brokenWords(page)).toEqual([]);

        // An invented language, with accents and half as long again: German or Finnish would do the same to the page.
        await page.evaluate(() => {
          const nodes = document.createTreeWalker(
            document.querySelector('main') ?? document.body,
            NodeFilter.SHOW_TEXT,
          );
          while (nodes.nextNode()) {
            const text = nodes.currentNode.textContent ?? '';
            nodes.currentNode.textContent = text.replace(
              /\p{L}{2,}/gu,
              word => word + 'ëř'.repeat(Math.ceil(word.length / 4)),
            );
          }
        });

        expect(await cutOff(page)).toEqual([]);
      });

      test('Given the page, When it is checked for accessibility, Then nothing is found', async ({ page }) => {
        await open(page, language);

        const { violations } = await new AxeBuilder({ page }).analyze();

        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.html).join(' ')}`)).toEqual([]);
      });

      test('Given a finger, When it looks for something to tap, Then everything is at least 44 points high and wide', async ({
        page,
      }) => {
        await open(page, language);
        const sizes = await page.locator('main :is(a, button, input):visible').evaluateAll(elements =>
          elements
            // A link in the middle of a sentence is as high as its line.
            .filter(({ parentNode }) => ![...(parentNode?.childNodes ?? [])].some(node => node instanceof Text))
            .map(element => {
              const { height, width } = element.getBoundingClientRect();

              return { height, width, html: element.outerHTML.slice(0, 160) };
            }),
        );

        expect(sizes.length).toBeGreaterThan(1);
        expect(sizes.filter(({ height, width }) => height < 44 || width < 44)).toEqual([]);
      });
    });
  }
}
