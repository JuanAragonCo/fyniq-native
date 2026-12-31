import { IHousehold } from "@/modules/households/models";
import { create } from "zustand";

interface GlobalState {
  selectedHousehold: IHousehold | null;
  setHousehold: (household: IHousehold | null) => void;
}

export const useGlobalState = create<GlobalState>(set => ({
  selectedHousehold: null,
  setHousehold: (household) => {
    set({selectedHousehold: household})
  }
}));
