import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ThemeAppearance, ThemeId } from './themes';

interface ThemeState {
  themeId: ThemeId;
  appearance: ThemeAppearance;
  setThemeId: (themeId: ThemeId) => void;
  setAppearance: (appearance: ThemeAppearance) => void;
}

export const useThemeState = create<ThemeState>()(persist(
  (set) => ({
    themeId: 'fyniq',
    appearance: 'system',
    setThemeId: (themeId) => set({ themeId }),
    setAppearance: (appearance) => set({ appearance }),
  }),
  {
    name: 'fyniq-theme-preferences',
    version: 4,
    storage: createJSONStorage(() => AsyncStorage),
    migrate: (persistedState, version) => {
      const state = persistedState as Omit<Partial<ThemeState>, 'themeId'> & { themeId?: string };
      if (version === 0) {
        if (state.themeId === 'fyniq') return { ...state, themeId: 'legacy' } as ThemeState;
        if (state.themeId === 'ocean') return { ...state, themeId: 'lagoon' } as ThemeState;
        if (state.themeId === 'forest') return { ...state, themeId: 'verdant' } as ThemeState;
      }
      if (version === 1) {
        if (state.themeId === 'ocean') return { ...state, themeId: 'lagoon' } as ThemeState;
        if (state.themeId === 'forest') return { ...state, themeId: 'verdant' } as ThemeState;
      }
      if (version === 2 && state.themeId !== 'legacy') {
        return { ...state, themeId: 'fyniq' } as ThemeState;
      }
      if (version === 3) {
        const renamedThemes: Record<string, ThemeId> = {
          fyniq: 'lagoon',
          fyniq2: 'solstice',
          fyniq3: 'fyniq',
          fyniq4: 'verdant',
        };
        const themeId = state.themeId ? renamedThemes[state.themeId] : undefined;
        if (themeId) return { ...state, themeId } as ThemeState;
      }
      return state as ThemeState;
    },
  },
));

