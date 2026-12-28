import type { ReactElement } from 'react';
import { Image } from 'react-native';
import { ICON_FILES } from '@/constants/icon-files';
import type { IconProps } from '@/models/icon-props.model';

/** A drawing beside a word that says the same: who hears the page does not need it. On the web it is icon.web.tsx. */
export function Icon({ name, colour, size }: IconProps): ReactElement {
  return (
    <Image
      accessible={false}
      resizeMode="contain"
      source={ICON_FILES[name]}
      style={{ height: size, tintColor: colour, width: size }}
    />
  );
}
