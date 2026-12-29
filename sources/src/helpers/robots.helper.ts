import { ANY_ROBOT } from '../constants/reading.ts';
import type { RobotRule } from '../models/robot-rule.model.ts';

/**
 * Reads from the robots.txt of a site what a program may open.
 *
 * @see https://www.rfc-editor.org/rfc/rfc9309
 *
 * @param text the file. An empty one lets in everybody.
 * @returns the rules for the programs that the file does not name.
 */
export function readRobots(text: string): readonly RobotRule[] {
  const rules: RobotRule[] = [];
  let isForAll = false;
  let isNaming = false;

  for (const line of text.split(/\r?\n/)) {
    const [field = '', ...rest] = line.replace(/#.*/, '').split(':');
    const name = field.trim().toLowerCase();
    const value = rest.join(':').trim();

    if (name === 'user-agent') {
      // Several names in a row share the rules that follow.
      isForAll = (isNaming && isForAll) || value === ANY_ROBOT;
      isNaming = true;
    } else if (name === 'allow' || name === 'disallow') {
      isNaming = false;

      if (isForAll && value !== '') {
        rules.push({ allows: name === 'allow', path: value });
      }
    }
  }

  return rules;
}

/** Tells whether a program may open a page: the longest rule about it decides, and between two equal ones the kinder. */
export function mayOpen(url: string, rules: readonly RobotRule[]): boolean {
  const { pathname, search } = new URL(url);
  const [first] = rules
    .filter(({ path }) => toPattern(path).test(pathname + search))
    .sort((a, b) => b.path.length - a.path.length || Number(b.allows) - Number(a.allows));

  return first?.allows ?? true;
}

/** "/search*.html$": a star is anything, and a dollar at the end is the end of the address. */
function toPattern(path: string): RegExp {
  const pattern = path
    .replaceAll(/[.+?^{}()|[\]\\]/g, String.raw`\$&`)
    .replaceAll('*', '.*')
    .replaceAll(/\$(?!$)/g, String.raw`\$`);

  return new RegExp(`^${pattern}`);
}
