/**
 * Reads what a request brings, and stops as soon as it is too much: how long it says it is can be false.
 *
 * @returns the text, or null when it is longer than that.
 */
export async function readBody(request: Request, mostBytes: number): Promise<string | null> {
  const body: ReadableStream<Uint8Array> | null = request.body;
  const decoder = new TextDecoder();
  let text = '';
  let bytes = 0;

  for await (const part of body ?? []) {
    bytes += part.length;

    if (bytes > mostBytes) {
      return null;
    }

    text += decoder.decode(part, { stream: true });
  }

  return text + decoder.decode();
}
