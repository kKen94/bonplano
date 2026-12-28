import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { PRODUCT_NAME } from '@/constants/product';

/**
 * Writes on the tab of the browser, and in its history, which page this is. The file of the page has a title of its own,
 * for who opens it first: this one follows whoever moves from page to page.
 */
export function useTabTitle(title: string): void {
  useFocusEffect(
    useCallback(() => {
      document.title = title === PRODUCT_NAME ? title : `${title} · ${PRODUCT_NAME}`;
    }, [title]),
  );
}
