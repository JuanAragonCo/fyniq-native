import { IHttpService } from "@/modules/common/model";
import { IAuthRepository, LoginDTO, RefreshTokenDTO, TokenResponse } from "../models";
import { httpService } from "@/modules/common/services/http.service";
import { t } from "@juanaragon-co/transformer";

class AuthRepository implements IAuthRepository {

  constructor(private readonly http: IHttpService) { }

  login: (dto: LoginDTO) => Promise<TokenResponse> = async (dto) => {
    const response = await this.http.post('/auth/login', dto);

    const tns = t.object({
      token: t.string('token'),
      refreshToken: t.string('refreshToken'),
    });

    return tns.transform(response)
  }

  refreshToken: (dto: RefreshTokenDTO) => Promise<TokenResponse> = async (dto) => {
    const response = await this.http.post('/auth/refresh', dto);
    const tns = t.object({
      token: t.string('token'),
      refreshToken: t.string('refreshToken'),
    });
    return tns.transform(response);
  }
}

export const authRepository = new AuthRepository(httpService);
