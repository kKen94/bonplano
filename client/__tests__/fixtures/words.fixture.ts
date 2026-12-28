import type { screen } from '@testing-library/react-native';

type Texts = ReturnType<typeof screen.getAllByText>;

/** What some texts of a page say, one by one. */
export function wordsOf(texts: Texts): string[] {
  return texts.map(({ children }) => children.filter(child => typeof child === 'string').join(''));
}
