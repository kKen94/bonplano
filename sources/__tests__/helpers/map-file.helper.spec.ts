import { describe, expect, it, vi } from 'vitest';
import { cutBlock, readBlocks, unpack } from '../../src/helpers/map-file.helper.ts';
import { allOf } from '../fixtures/all-of.fixture.ts';
import { fileOf } from '../fixtures/remote-file.fixture.ts';
import { blockOf, field, packed, plainField } from '../fixtures/world-map.fixture.ts';

const HEAD = blockOf('OSMHeader', field(1, 'what it says of itself'));
const dataOf = (text: string): Buffer => blockOf('OSMData', packed(Buffer.from(text)));
// The pieces are so small that every block is cut by one.
const SMALL = { bytes: 7, pieces: 3, blocks: 2 };

describe('readBlocks', () => {
  const texts = ['one', 'two', 'three', 'four', 'five'];
  const map = Buffer.concat([HEAD, ...texts.map(dataOf)]);

  it('Given a map, When it is read in small pieces, Then its blocks of data are there, open and in their order', async () => {
    await expect(allOf(readBlocks(fileOf(map), 0, map.length, SMALL))).resolves.toEqual(
      texts.map(text => Buffer.from(text)),
    );
  });

  it('Given two places where blocks begin, When what is between them is read, Then nothing else is asked for', async () => {
    const file = fileOf(map);
    const read = vi.fn(file.read);
    const [from, to] = [HEAD.length + dataOf('one').length, map.length - dataOf('five').length];
    const blocks = await allOf(readBlocks({ ...file, read }, from, to, SMALL));

    expect(blocks.map(String)).toEqual(['two', 'three', 'four']);
    expect(Math.min(...read.mock.calls.map(([first]) => first))).toBe(from);
    expect(Math.max(...read.mock.calls.map(([, last]) => last))).toBe(to);
  });

  it('Given a map that ends in the middle of a block, When it is read, Then it is broken', async () => {
    const file = fileOf(map.subarray(0, -3), 'https://a-map.example');

    await expect(allOf(readBlocks(file, 0, file.bytes, SMALL))).rejects.toThrow(
      'https://a-map.example has a block that is not whole.',
    );
  });

  it('Given a block of a kind that nobody knows, When the map is read, Then it is broken', async () => {
    const file = fileOf(Buffer.concat([HEAD, blockOf('OSMOther', field(1, 'x'))]));

    await expect(allOf(readBlocks(file, 0, file.bytes, SMALL))).rejects.toThrow('is of no known kind');
  });
});

describe('cutBlock', () => {
  const block = dataOf('one');

  it('Given some bytes that begin elsewhere, When a block is cut from them, Then it says where the next one begins', () => {
    const bytes = Buffer.concat([Buffer.from('before'), block, Buffer.from('after')]);

    expect(cutBlock(bytes, 6)).toMatchObject({ type: 'OSMData', to: 6 + block.length });
  });

  it('Given a block that goes on after the bytes there are, When it is cut anywhere, Then it is not there yet', () => {
    const cuts = Array.from({ length: block.length }, (_, length) => cutBlock(block.subarray(0, length), 0));

    expect(cuts.every(cut => cut === null)).toBe(true);
    expect(cutBlock(block, 0)).not.toBeNull();
  });

  it('Given bytes that are not a map, When a block is cut from them, Then it is broken, and nobody waits for more', () => {
    expect(() => cutBlock(Buffer.from('<html>Not found</html>'), 0)).toThrow('a block has a head that is too long');
  });
});

describe('unpack', () => {
  it('Given a block that is packed, or plain, When it is opened, Then what is in it is the same', async () => {
    await expect(unpack(packed(Buffer.from('one')))).resolves.toEqual(Buffer.from('one'));
    await expect(unpack(Buffer.concat([plainField(2, 3), field(1, 'one')]))).resolves.toEqual(Buffer.from('one'));
  });

  it('Given a block that is packed in another way, When it is opened, Then it says that it cannot', async () => {
    await expect(unpack(Buffer.concat([plainField(2, 3), field(7, 'one')]))).rejects.toThrow('packed in a way');
  });

  it('Given a block that changed on its way, When it is opened, Then it does not open', async () => {
    const data = packed(Buffer.from('one'));

    data.writeUInt8(data.readUInt8(data.length - 1) ^ 1, data.length - 1);

    await expect(unpack(data)).rejects.toThrow('incorrect data check');
  });
});
