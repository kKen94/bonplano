import { describe, expect, it } from 'vitest';
import { readBody } from '../../src/helpers/read-body.helper.ts';

/** A request that brings these pieces, one after the other. */
function requestWith(pieces: readonly Uint8Array[]): Request {
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      pieces.forEach(piece => {
        controller.enqueue(piece);
      });
      controller.close();
    },
  });

  return new Request('https://site.example', { method: 'POST', body });
}

describe('readBody', () => {
  it('Given a letter that is split between two pieces, When it is read, Then it is whole', async () => {
    const bytes = new TextEncoder().encode('Caffè');

    await expect(readBody(requestWith([bytes.slice(0, 5), bytes.slice(5)]), 10)).resolves.toBe('Caffè');
  });

  it.each([
    [10, '1234567890'],
    [9, null],
  ])('Given ten bytes, When there can be %i, Then what is read is %s', async (mostBytes, expected) => {
    const bytes = new TextEncoder().encode('1234567890');

    await expect(readBody(requestWith([bytes.slice(0, 6), bytes.slice(6)]), mostBytes)).resolves.toBe(expected);
  });

  it('Given a request that brings nothing, When it is read, Then there is no text', async () => {
    await expect(readBody(new Request('https://site.example', { method: 'POST' }), 10)).resolves.toBe('');
  });
});
