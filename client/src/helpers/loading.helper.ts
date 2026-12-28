import type { Loading } from '@/models/loading.model';

/** Makes something else of what is loading, once it is there. */
export function whenReady<Value, Other>(loading: Loading<Value>, make: (value: Value) => Other): Loading<Other> {
  return loading.status === 'ready' ? { status: 'ready', value: make(loading.value) } : loading;
}
