import { ICategory } from "@/modules/categories/models";
import { create } from "zustand";


interface BaseSheetState {
  id: string | null;
  name: string | null;
  color: string | null;
  amount: number | null;
  url: string | null;
  reference: string | null;
  category: ICategory | null;
  cron: string | null;
}
export type SetSheetData = Partial<BaseSheetState>

interface SheetState extends BaseSheetState {
  setData: (data: SetSheetData) => void;
  clear: () => void;

}
export const useSheetState = create<SheetState>(set => ({
  id: null,
  name: null,
  color: null,
  amount: null,
  url: null,
  reference: null,
  category: null,
  cron: null,
  setData(data) {
    set(data)
  },
  clear() {
    set({
      name: null, 
      color: null, 
      amount: null,
      id: null,
      url: null,
      reference: null,
      category: null,
      cron: null
    })
  }
}))
