import { expect, it } from 'vitest';
import { publisherOf } from '../../src/helpers/publisher.helper.ts';

it.each([
  ['https://www.a-guide.example/a/page', 'a-guide.example'],
  ['https://blog.a-guide.example/', 'blog.a-guide.example'],
])('Given %s, When somebody asks who publishes it, Then it is %s', (url, expected) => {
  expect(publisherOf(url)).toBe(expected);
});
