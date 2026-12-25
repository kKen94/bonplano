import type { ComponentType } from 'react';

/** What a browser writes on the tab of a page: see tab-title.web.tsx. A phone has no tabs. */
export const TabTitle: ComponentType<{ readonly children: string }> = () => null;
