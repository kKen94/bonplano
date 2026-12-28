import type { PropsWithChildren, ReactElement } from 'react';
import { Text } from 'react-native';
import { Screen } from '@/components/screen';
import { PRODUCT_NAME } from '@/constants/product';
import { usePageFocus } from '@/hooks/use-page-focus';
import { usePalette } from '@/hooks/use-palette';
import type { PageProps } from '@/models/page-props.model';
import { styles } from '@/styles/page.styles';

/** A page that somebody can start from, with the name of the app and the title on top. */
export function Page({ title, dock, children }: PropsWithChildren<PageProps>): ReactElement {
  const palette = usePalette();
  const titleRef = usePageFocus();

  return (
    <Screen dock={dock}>
      <Text style={[styles.brand, { color: palette.ink }]}>{PRODUCT_NAME}</Text>
      <Text ref={titleRef} role="heading" aria-level={1} style={[styles.title, { color: palette.ink }]}>
        {title}
      </Text>
      {children}
    </Screen>
  );
}
