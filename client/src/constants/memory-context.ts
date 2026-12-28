import { createContext } from 'react';
import { createMemory } from '@/helpers/memory.helper';

/** Where every page finds the memory of the app. The layout gives it a new one each time the app opens. */
export const MemoryContext = createContext(createMemory());
