import { expect } from '@playwright/test';
import { allLanguages } from '../src/helpers/language.helper';
import { brokenWords, cutOff } from './helpers/page.helper';
import { test } from './helpers/test.helper';
import { VIEWS } from './helpers/views.helper';

for (const language of allLanguages()) {
  for (const [name, open] of Object.entries(VIEWS)) {
    test(`Given ${name.toLowerCase()}, in "${language}", When everything is written twice as large, Then nothing is cut`, async ({
      page,
    }) => {
      await open(page, language);

      expect(await cutOff(page)).toEqual([]);
      expect(await brokenWords(page)).toEqual([]);
    });
  }
}
