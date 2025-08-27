import { IProfile } from "@/modules/profile/models";

export interface LoginDTO {
  email: string;
  password: string;
  setState: (user: IProfile) => void;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
}

export interface LogoutDTO {
  cleanState: () => void;
}
