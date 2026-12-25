import { BASE_LANGUAGE } from '@/constants/languages';
import { allLanguages } from '@/helpers/language.helper';
import type { Language } from '@/models/language.model';

/** Under what name the browser keeps the language a person picked. Nothing else is kept. */
const CHOICE = 'language';

/** Keeps the language a person picked, so that the site does not send them back to the browser's one. */
export function rememberLanguage(language: Language): void {
  try {
    window.localStorage.setItem(CHOICE, language);
  } catch {
    // A browser that keeps nothing: the link works all the same, and only the next visit has forgotten it.
  }
}

/**
 * Writes the script that sends whoever reads another language to the pages in it. It is for the pages in the base
 * language, and goes in their head: it runs before anything is drawn, so nobody sees a page in the wrong language for a
 * moment. It leaves alone who comes from another page of the site, because they picked this language with a link, and
 * who is already in the folder of a language, because there is nowhere else to go.
 *
 * @returns the script, to put in the page as it is.
 */
export function languageScript(): string {
  return `(function () {
    if (document.referrer.indexOf(location.origin + '/') === 0) { return; }
    var ours = ${JSON.stringify(allLanguages())}, wanted = navigator.languages || [navigator.language], picked = null;
    try { picked = localStorage.getItem('${CHOICE}'); } catch (e) {}
    var found = (picked ? [picked] : wanted)
      .map(function (tag) { return tag.toLowerCase().replace(/-.*$/, ''); })
      .find(function (tag) { return ours.indexOf(tag) >= 0; });
    if (found && found !== '${BASE_LANGUAGE}' && ours.indexOf(location.pathname.split('/')[1]) < 0) {
      location.replace('/' + found + location.pathname + location.search + location.hash);
    }
  })()`;
}
