import AsyncStorage from "@react-native-async-storage/async-storage";
import { create, StateCreator } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export function createStorage<T>(creator: StateCreator<T>, name: string) {
  return create(
    persist(
      creator,
      {
        name,
        storage: createJSONStorage(() => ({
          setItem: AsyncStorage.setItem,
          getItem: AsyncStorage.getItem,
          removeItem: AsyncStorage.removeItem
        }))
      }
    ),
  )
}
