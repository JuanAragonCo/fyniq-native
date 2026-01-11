import { IHousehold } from "@/modules/households/models";
import { create } from "zustand";

interface GlobalState {
  selectedHousehold: IHousehold | null;
  setHousehold: (household: IHousehold) => void;
}

export const useGlobalState = create<GlobalState>(set => ({
  selectedHousehold: null,
  setHousehold: (household) => {
    set({selectedHousehold: household})
  }
}));
