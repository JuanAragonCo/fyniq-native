import { LoginDTO, TokenResponse, RefreshTokenDTO } from "./auth.model";

export interface IAuthRepository {
  login: (dto: LoginDTO) => Promise<TokenResponse>;
  refreshToken: (dto: RefreshTokenDTO) => Promise<TokenResponse>
}
