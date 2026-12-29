import { ANY_ROBOT } from '../constants/reading.ts';
import type { RobotRule, RobotRules } from '../models/robot-rule.model.ts';

/**
 * Reads from the robots.txt of a site what a program may open.
 *
 * @see https://www.rfc-editor.org/rfc/rfc9309
 *
 * @param text the file. An empty one lets in everybody.
 * @param names the names that the program answers to. For the ones that the file does not name, the rules for everybody
 *   hold.
 */
export function readRobots(text: string, names: readonly string[]): RobotRules {
  const groups = new Map<string, { readonly rules: RobotRule[]; delay: number }>();
  let current: { readonly rules: RobotRule[]; delay: number }[] = [];
  let isNaming = false;

  for (const line of text.split(/\r?\n/)) {
    const [field = '', ...rest] = line.replace(/#.*/, '').split(':');
    const name = field.trim().toLowerCase();
    const value = rest.join(':').trim();

    if (name === 'user-agent') {
      const group = groups.get(value.toLowerCase()) ?? { rules: [], delay: 0 };

      groups.set(value.toLowerCase(), group);
      // Several names in a row share the rules that follow.
      current = isNaming ? [...current, group] : [group];
      isNaming = true;
      continue;
    }

    for (const group of current) {
      if ((name === 'allow' || name === 'disallow') && value !== '') {
        group.rules.push({ allows: name === 'allow', path: value });
      } else if (name === 'crawl-delay') {
        group.delay = Number(value) || 0;
      }
    }

    isNaming &&= name === '';
  }

  const mine = names.flatMap(name => groups.get(name.toLowerCase()) ?? groups.get(ANY_ROBOT) ?? []);

  return { groups: mine.map(({ rules }) => rules), delay: Math.max(0, ...mine.map(({ delay }) => delay)) };
}

/** Tells whether a program may open a page. */
export function mayOpen(url: string, { groups }: Pick<RobotRules, 'groups'>): boolean {
  const { pathname, search } = new URL(url);

  return groups.every(rules => isAllowed(pathname + search, rules));
}

/** The longest rule about an address decides, and between two equal ones the kinder. */
function isAllowed(address: string, rules: readonly RobotRule[]): boolean {
  const [first] = rules
    .filter(({ path }) => toPattern(path).test(address))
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
