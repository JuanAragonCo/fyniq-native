import { IProfile } from "@/modules/profile/models";

export interface LoginDTO {
  email: string;
  password: string;
  setState?: (user: IProfile) => void;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface TokenResponse {
  token: string;
  refreshToken: string;
}

export interface LogoutDTO {
  cleanState: () => void;
}
