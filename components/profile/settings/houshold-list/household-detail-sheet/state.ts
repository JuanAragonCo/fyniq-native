import { IHousehold } from "@/modules/households/models";
import { create } from "zustand";

interface HHDetailState {
  household: IHousehold | null;
  setHousehold: (hh: IHousehold | null) => void;
}

export const useHHDetailState = create<HHDetailState>(set => ({
  household: null,
  setHousehold(household) {
    set({household})
  }
}));
