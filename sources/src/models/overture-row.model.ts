/**
 * What is read of a place of Overture. Whatever is not known is null, or is not there.
 *
 * @see https://docs.overturemaps.org/schema/reference/places/place/
 */
export interface OvertureRow {
  readonly id?: string;
  readonly names?: { readonly primary?: string | null } | null;
  readonly basic_category?: string | null;
  readonly taxonomy?: { readonly primary?: string | null } | null;
  readonly confidence?: number | null;
  readonly operating_status?: string | null;
  readonly websites?: readonly string[] | null;
  readonly addresses?: readonly { readonly freeform?: string | null }[] | null;
  readonly brand?: {
    readonly wikidata?: string | null;
    readonly names?: { readonly primary?: string | null } | null;
  } | null;
  readonly bbox?: { readonly xmin: number; readonly xmax: number; readonly ymin: number; readonly ymax: number } | null;
}
