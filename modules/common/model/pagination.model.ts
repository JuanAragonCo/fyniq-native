export interface IPagination<T> {
  data: T,
  nextCursor: number;
  hasMore: boolean;
}
