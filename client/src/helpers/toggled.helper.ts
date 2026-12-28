/** A list with something more, or without it when it was there. */
export function toggled<Value>(list: readonly Value[], value: Value): Value[] {
  return list.includes(value) ? list.filter(item => item !== value) : [...list, value];
}
