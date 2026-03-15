import { create } from "zustand";


interface BaseSheetState {
  id: string | null;
  name: string | null;
  color: string | null;
  amount: number | null;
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
  setData(data) {
    set(data)
  },
  clear() {
    set({
      name: null, 
      color: null, 
      amount: null,
      id: null
    })
  }
}))
