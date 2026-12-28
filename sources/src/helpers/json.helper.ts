/** Reads an answer as JSON. Undefined when it is something else, such as a page that says to come back later. */
export function toJson(answer: Buffer): unknown {
  try {
    return JSON.parse(answer.toString('utf8'));
  } catch {
    return undefined;
  }
}
