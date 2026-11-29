import type { PageResponse } from "../gen/taptap/common/v1/page_pb.js";

/** One page of items returned by a List endpoint plus the cursor page state. */
export interface Page<T> {
  items: T[];
  page: PageResponse | undefined;
}

/**
 * Per-page callback supplied to `iter`. Receives a cursor `pageToken`
 * (empty string for the first page) and returns items + page.
 */
export type FetchPageFn<T> = (pageToken: string) => Promise<{
  items: T[];
  page: PageResponse | undefined;
}>;

/**
 * Walks every page of a List endpoint, surfacing one Page at a time.
 *
 * @example
 * for await (const page of iter((pageToken) =>
 *   client.subvendors.listSubvendors({ vendorId, page: { pageToken, pageSize: 50 } })
 *     .then(r => ({ items: r.subvendors, page: r.page }))
 * )) {
 *   for (const sv of page.items) console.log(sv.id);
 * }
 */
export async function* iter<T>(fetch: FetchPageFn<T>): AsyncGenerator<Page<T>> {
  let pageToken = "";
  while (true) {
    const { items, page } = await fetch(pageToken);
    yield { items, page };
    if (!page?.nextPageToken) return;
    pageToken = page.nextPageToken;
  }
}

/**
 * Flattens a paged iterator to one item at a time.
 *
 * @example
 * for await (const link of items(iter(fetchPage))) console.log(link.id);
 */
export async function* items<T>(
  pages: AsyncGenerator<Page<T>>,
): AsyncGenerator<T> {
  for await (const page of pages) {
    yield* page.items;
  }
}
