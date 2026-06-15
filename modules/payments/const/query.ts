export interface Filters {
  search?: string | null;
  categoryId?: string | null;
  fixedPaymentId?: string | null;
}

export const RECENT_PAYMENTS_QK = (hhId: string) => [hhId, 'recent-payments'];
export const ALL_PAYMENTS_QK = (hhId: string, filters?: Filters) => filters ? [
  'all-payments',
  hhId,
  filters.search || 'search',
  filters.categoryId || 'categoryId',
  filters.fixedPaymentId || 'fixedPaymentId'
] : ['all-payments', hhId];
