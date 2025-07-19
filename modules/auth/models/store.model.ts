import { IProfile } from "@/modules/profile/models";

export interface IAuthStore {
  user: IProfile | null;
  setUser: (newUser: IProfile) => void;
}
