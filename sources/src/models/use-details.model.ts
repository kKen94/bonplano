import type { PlaceUse } from 'core';

/** What a use says apart from how good the place is and why: written out, because a union loses its cases otherwise. */
type WithoutReasons<T> = T extends PlaceUse ? Omit<T, 'quality' | 'reasons'> : never;

export type UseDetails = WithoutReasons<PlaceUse>;
