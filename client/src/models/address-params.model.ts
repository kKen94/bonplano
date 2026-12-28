/** What an address says after its question mark: a name that is there twice has a list. */
export type AddressParams = Readonly<Record<string, string | readonly string[] | undefined>>;
