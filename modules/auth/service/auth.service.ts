import { IStorage } from "@/modules/common/model";
import { IAuthRepository, LoginDTO, LogoutDTO } from "../models";
import { authRepository } from "../repository";
import { lStorage } from "@/modules/common/services/storage.service";
import { IProfile, IProfileRepository } from "@/modules/profile/models";
import { profileRepository } from "@/modules/profile/repositories/profile.repository";
import { REFRESH_TOKEN_KEY, TOKEN_KEY } from "@/modules/common/consts";
import { logger } from "@/modules/common/services/logger.service";

export class AuthService {

  constructor(
    private readonly repo: IAuthRepository,
    private readonly lStorage: IStorage,
    private readonly profileRepository: IProfileRepository
  ) { }

  login: (dto: LoginDTO) => Promise<IProfile> = async (dto) => {
    const { token, refreshToken } = await this.repo.login(dto);
    await this.lStorage.setItem(TOKEN_KEY, token);
    await this.lStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    const user = await this.profileRepository.getUser();

    return user;
  }

  validate: () => Promise<IProfile | null> = async () => {
    const token = await this.lStorage.getItem(TOKEN_KEY);
    if (!token) return null;

    try {
      const user = await this.profileRepository.getUser();
      return user;
    } catch(err) {
      logger.error({authError: err})
      return null;
    }
  }

  logOut: (dto: LogoutDTO) => Promise<void> = async (dto) => {
    await this.lStorage.setItem(TOKEN_KEY, "")
    await this.lStorage.setItem(REFRESH_TOKEN_KEY, "")
    dto.cleanState();
  }
}

export const authService = new AuthService(authRepository, lStorage, profileRepository);
