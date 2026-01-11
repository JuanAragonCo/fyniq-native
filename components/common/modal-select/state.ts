import BottomSheet from "@gorhom/bottom-sheet";
import { create } from "zustand";

type ModalRef = React.RefObject<BottomSheet | null>;
type ChangeFn = (newValue: string) => void;

export interface ISelectorState {
  refMap: Record<string, ModalRef>;
  setRef: (id: string, ref: ModalRef) => void;
  changeMap: Record<string, ChangeFn>;
  setChange: (id: string, fn: ChangeFn) => void;
  valuesMap: Record<string, string[]>;
  setValues: (id:string, values: string[]) => void;
}

export const useSelectorState = create<ISelectorState>(set => ({
  refMap: {},
  setRef: (id, ref) => set(s => ({
      refMap: {
        ...s.refMap,
        [id]: ref
      }
    })),
  changeMap: {},
  setChange: (id, fn) => set(s => ({
    changeMap: {
      ...s.changeMap,
      [id]: fn
    }
  })),
  valuesMap: {},
  setValues: (id, vals) => set(s => ({
    valuesMap: {
      ...s.valuesMap,
      [id]: vals
    }
  }))
}))
