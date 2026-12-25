import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Locator, type Page, expect } from '@playwright/test';
import { pageAddress } from '../../src/helpers/language.helper';
import type en from '../../src/i18n/en.json';
import type { Language } from '../../src/models/language.model';

/** The texts of a language, from its file: a new language is tried here without a change. */
export function textsOf(language: Language): typeof en {
  return JSON.parse(readFileSync(join(import.meta.dirname, `../../src/i18n/${language}.json`), 'utf8')) as typeof en;
}

/** Opens the first page and waits for it to be alive: it is drawn before, and until then its field is closed. */
export async function openFirstPage(page: Page, language: Language): Promise<Locator> {
  await page.goto(pageAddress(language, '/'));
  const field = page.getByLabel(textsOf(language).budget.label);
  await expect(field).toBeEditable();

  return field;
}

/**
 * What cannot be read whole: it goes past the sides of the window, or its own box cuts it, with dots or without. A scroll
 * view does it without a sign: the page's own width stays right.
 */
export async function cutOff(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('main *')]
      .filter(element => {
        const { left, right } = element.getBoundingClientRect();
        const pastTheEdge = Math.round(left) < 0 || Math.round(right) > window.innerWidth;
        const cutByItsBox =
          getComputedStyle(element).overflowX !== 'visible' && element.scrollWidth > element.clientWidth + 1;

        // What is only for a screen reader has no size.
        return element.ariaLive === null && (pastTheEdge || cutByItsBox);
      })
      .map(element => element.outerHTML.slice(0, 120)),
  );
}

/** The pairs of elements that are drawn one over the other. */
export async function overlapping(elements: readonly Locator[]): Promise<string[]> {
  const drawn = await Promise.all(
    elements.map(async element => ({ name: String(element), box: await element.boundingBox() })),
  );

  return drawn.flatMap(({ name, box: one }, index) =>
    drawn.slice(index + 1).flatMap(({ name: otherName, box: other }) => {
      if (one === null || other === null) {
        return [`${name} or ${otherName} is not drawn`];
      }

      const beside = one.x + one.width <= other.x + 0.5 || other.x + other.width <= one.x + 0.5;
      const above = one.y + one.height <= other.y + 0.5 || other.y + other.height <= one.y + 0.5;

      return beside || above ? [] : [`${name} and ${otherName}`];
    }),
  );
}
