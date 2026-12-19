/** The query of a paginated list. `page` starts at 1; `limit` is the number of items per page. */
export interface PageQuery {
  page: number;
  limit: number;
}

/** A page of a paginated list. `total` counts the items of all pages. */
export interface Pagination<T> {
  items: T[];
  total: number;
}

/** The number of pages; at least 1, so that an empty list still has its first page. */
export function pageCount(total: number, limit: number) {
  return Math.max(1, Math.ceil(total / limit));
}

/** The query string of a page, ex: `page=2&limit=20`. */
export function pageSearchParams({ page, limit }: PageQuery) {
  return new URLSearchParams({ page: String(page), limit: String(limit) });
}
