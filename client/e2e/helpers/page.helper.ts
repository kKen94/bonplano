import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { type Locator, type Page, expect } from '@playwright/test';
import { REPORTS_PATH } from 'core';
import { pageAddress } from '../../src/helpers/language.helper';
import type en from '../../src/i18n/en.json';
import type { Language } from '../../src/models/language.model';

/** The texts of a language, from its file: a new language is tried here without a change. */
export function textsOf(language: Language): typeof en {
  return JSON.parse(readFileSync(join(import.meta.dirname, `../../src/i18n/${language}.json`), 'utf8')) as typeof en;
}

/** Waits for the next thing that the app reports, and tells what it says. */
export async function nextReport(page: Page): Promise<unknown> {
  const request = await page.waitForRequest(`**${REPORTS_PATH}`);

  return request.postDataJSON() as unknown;
}

/** Opens the first page and waits for it to be alive: it is drawn before, and until then its field is closed. */
export async function openFirstPage(page: Page, language: Language): Promise<Locator> {
  await page.goto(pageAddress(language, '/'));
  const field = page.getByLabel(textsOf(language).budget.label);
  await expect(field).toBeEditable();

  return field;
}

/** A phrase of the texts, with its blanks filled in. */
export function filled(phrase: string, values: Readonly<Record<string, string | number>>): string {
  return Object.entries(values).reduce((text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)), phrase);
}

/**
 * What cannot be read whole: it goes past the sides of the window, or its own box cuts it, with dots or without. A scroll
 * view does it without a sign: the page's own width stays right. The card of a proposal cuts the longest names, and leads
 * to the page that has them whole.
 */
export async function cutOff(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('main *')]
      .filter(element => !element.closest('a[href*="/plan?"]') || getComputedStyle(element).textOverflow !== 'ellipsis')
      .filter(element => {
        const { left, right } = element.getBoundingClientRect();
        const pastTheEdge = Math.round(left) < 0 || Math.round(right) > window.innerWidth;
        const cutByItsBox =
          getComputedStyle(element).overflowX !== 'visible' && element.scrollWidth > element.clientWidth + 1;

        // What is only for a screen reader has no size.
        return element.clientWidth !== 1 && (pastTheEdge || cutByItsBox);
      })
      .map(element => element.outerHTML.slice(0, 120)),
  );
}

/** The words that begin on a line and end on another: a column too narrow for them breaks them wherever it is. */
export async function brokenWords(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const nodes = document.createTreeWalker(document.querySelector('main') ?? document.body, NodeFilter.SHOW_TEXT);
    const broken: string[] = [];
    while (nodes.nextNode()) {
      const { currentNode } = nodes;
      // What is only for a screen reader has no size.
      if (currentNode.parentElement?.clientWidth === 1) {
        continue;
      }
      for (const { 0: word, index } of (currentNode.textContent ?? '').matchAll(/[\p{L}\p{N}]+/gu)) {
        const range = document.createRange();
        range.setStart(currentNode, index);
        range.setEnd(currentNode, index + word.length);
        if (new Set([...range.getClientRects()].map(({ top }) => Math.round(top))).size > 1) {
          broken.push(word);
        }
      }
    }

    return broken;
  });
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
