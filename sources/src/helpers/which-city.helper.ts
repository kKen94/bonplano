import { lettersOf, type WorldCity } from 'core';

/**
 * Finds a city among all the ones of the world.
 *
 * @param asked its name, in any language that the list has, or its id: "n667350399".
 * @throws when there is none, or when somebody has to say which one it is.
 */
export function whichCity(world: readonly WorldCity[], asked: string): WorldCity {
  const letters = lettersOf(asked);
  const found = world.filter(({ id, name, names = {} }) => {
    return id === asked || [name, ...Object.values(names)].some(one => lettersOf(one) === letters);
  });
  const [city] = found;

  if (city === undefined) {
    throw new Error(`No city of data/world.json is called "${asked}".`);
  }

  if (found.length > 1) {
    throw new Error(
      [
        `There are ${found.length} cities called "${asked}". Write the id of the one you want:`,
        ...found.map(describe),
      ].join('\n'),
    );
  }

  return city;
}

/** The name of the folder of a city, which is also in the addresses of the app: small letters, numbers and dashes. */
export function folderOf({ id, name, names }: WorldCity): string {
  const folder = lettersOf(names?.['en'] ?? name).replaceAll(' ', '-');

  return /^[a-z0-9-]+$/.test(folder) ? folder : id;
}

function describe({ country, id, name, near, people }: WorldCity): string {
  const details = [
    name,
    country,
    ...(people === undefined ? [] : [`${people} people`]),
    ...(near === undefined ? [] : [`near ${near}`]),
  ];

  return `- ${id}: ${details.join(', ')}`;
}
