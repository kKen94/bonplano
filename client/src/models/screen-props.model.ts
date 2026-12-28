import type { ReactNode } from 'react';

export interface ScreenProps {
  /** What stays at the bottom while the rest moves, such as the main button. */
  readonly dock?: ReactNode;
}
