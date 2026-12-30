/** What a bucket of Amazon answers when it is asked what it holds. */
export function bucketList({
  files = {},
  folders = [],
  isCut = false,
}: {
  readonly files?: Readonly<Record<string, number>>;
  readonly folders?: readonly string[];
  readonly isCut?: boolean;
}): Buffer {
  const contents = Object.entries(files).map(([name, bytes]) => {
    return `<Contents><Key>${name}</Key><LastModified>2026-12-24T10:11:12.000Z</LastModified><Size>${bytes}</Size></Contents>`;
  });
  const prefixes = folders.map(folder => `<CommonPrefixes><Prefix>${folder}</Prefix></CommonPrefixes>`);

  return Buffer.from(
    `<?xml version="1.0" encoding="UTF-8"?>\n<ListBucketResult><Name>a-bucket</Name><Prefix>asked/</Prefix>` +
      `<IsTruncated>${String(isCut)}</IsTruncated>${contents.join('')}${prefixes.join('')}</ListBucketResult>`,
  );
}
