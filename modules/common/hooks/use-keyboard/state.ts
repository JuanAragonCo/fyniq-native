import { KEYBOARD_SHOW_TIME } from "./const";
import { createStorage } from "../../utils/zustand-utils/create-storage";

interface HeightMap {
  numeric: number;
  regular: number;

}

interface KeyboardState {
  isVisible: boolean;
  showKeyboard: (type?: keyof HeightMap) => void
  height: HeightMap;
  setHeight: (key: keyof HeightMap, value: number) => void;
  currentType: keyof HeightMap;
}

export const useKeyboardState = createStorage<KeyboardState>(
  set => ({
    height: {
      numeric: 0,
      regular: 0,
    },
    currentType: 'regular',
    isVisible: false,
    showKeyboard: (type) => {
      if (type) {
        set({ isVisible: true, currentType: type })
      } else {
        set({ isVisible: true })
      }
      setTimeout(() => {
        set({ isVisible: false });
      }, KEYBOARD_SHOW_TIME);
    },
    setHeight(key, value) {
      set(s => ({
        height: {
          ...s.height,
          [key]: Math.max(value, s.height[key])
        }
      }))
    }
  }),
  'keyboard-state'
)
