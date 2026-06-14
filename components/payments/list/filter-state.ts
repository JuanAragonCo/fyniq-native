import { create } from "zustand";

interface IFilter {
  categoryId: string | null;
  search: string | null;
  fixedPaymentId: string | null;
}

interface FilterState {
  filters: IFilter,
  setFilter: (newFilter: IFilter) => void;

}

export const useFilterState = create<FilterState>(set => ({
  filters: {
    categoryId: null,
    fixedPaymentId: null,
    search: null
  },
  setFilter(newFilter) {
    set({ filters: newFilter })
  }
}));
