import { LoginDTO, LoginResponse } from "./auth.model";

export interface IAuthRepository {
  login: (dto: LoginDTO) => Promise<LoginResponse>;
}
