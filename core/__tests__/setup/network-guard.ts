import { Socket } from 'node:net';
import { beforeEach, vi } from 'vitest';

// No test talks to anybody: a request that escapes stops the test, instead of making it slow, or green by luck.
beforeEach(() => {
  vi.spyOn(Socket.prototype, 'connect').mockImplementation(() => {
    throw new Error('A test tried to open a connection.');
  });
});
