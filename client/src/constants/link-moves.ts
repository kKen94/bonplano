import type { LinkProps } from 'expo-router';
import type { LinkDirection } from '@/models/link-box-props.model';

/** What the router calls each way of moving between the pages. */
export const LINK_MOVES: Readonly<Record<LinkDirection, Pick<LinkProps, 'dismissTo' | 'push' | 'replace'>>> = {
  forward: { push: true },
  back: { dismissTo: true },
  instead: { replace: true },
};
