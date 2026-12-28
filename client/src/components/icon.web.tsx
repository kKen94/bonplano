import type { ReactElement } from 'react';
import { ICON_PATHS } from '@/constants/icons';
import type { IconProps } from '@/models/icon-props.model';

/** A drawing beside a word that says the same: who hears the page does not need it. */
export function Icon({ name, colour, size, inline = false }: IconProps): ReactElement {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      // On a line that shrinks, the words give way and the drawing does not.
      style={{ display: inline ? 'inline-block' : 'block', flex: 'none', verticalAlign: '-0.1em' }}
      fill="none"
      stroke={colour}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={ICON_PATHS[name]} />
    </svg>
  );
}
