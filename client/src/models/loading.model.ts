/** Something that comes from the network: on its way, not arrived, or here. */
export type Loading<Value> =
  | { readonly status: 'loading' }
  /** Asking for it again is up to whoever is waiting. */
  | { readonly status: 'failed'; readonly retry: () => void }
  | { readonly status: 'ready'; readonly value: Value };
