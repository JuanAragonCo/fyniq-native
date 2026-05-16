import { LoginDTO, TokenResponse, RefreshTokenDTO } from "./auth.model";
import { RegisterTokenDTO } from "./notification.dto";

export interface IAuthRepository {
  login: (dto: LoginDTO) => Promise<TokenResponse>;
  refreshToken: (dto: RefreshTokenDTO) => Promise<TokenResponse>
}

export interface INotificationRepository {
  registerToken: (dto: RegisterTokenDTO) => Promise<void>;
}
