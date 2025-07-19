import { create } from 'zustand';
import { IAuthStore } from '../models';

export const useAuthStore = create<IAuthStore>((set) => ({
  user: null,
  setUser: (newUser) => set({user: newUser})
}))
