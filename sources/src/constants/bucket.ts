/** How a bucket of Amazon lists what it holds. */
export const BUCKET_LIST = {
  file: /<Key>([^<]+)<\/Key>.*?<Size>(\d+)<\/Size>/gs,
  folder: /<CommonPrefixes><Prefix>([^<]+)<\/Prefix>/g,
  whole: '<IsTruncated>false</IsTruncated>',
  end: '</ListBucketResult>',
} as const;
