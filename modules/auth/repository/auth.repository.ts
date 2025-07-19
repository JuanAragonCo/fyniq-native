import { IHttpService } from "@/modules/common/model";
import { IAuthRepository, LoginDTO, LoginResponse } from "../models";
import { httpService } from "@/modules/common/services/http.service";

class AuthRepository implements IAuthRepository {

  constructor(private readonly http : IHttpService) {}
  
  login: (dto : LoginDTO) => Promise<LoginResponse> = async (dto) => {
    const response = await this.http.post<{token: string}>('/auth/login', dto);

    return {
      token: response.token,
      refreshToken: ''
    }
  }
}

export const authRepository = new AuthRepository(httpService);
