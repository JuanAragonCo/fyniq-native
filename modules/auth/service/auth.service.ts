import { IStorage } from "@/modules/common/model";
import { IAuthRepository, LoginDTO, LogoutDTO } from "../models";
import { authRepository } from "../repository";
import { lStorage } from "@/modules/common/services/storage.service";
import { IProfile, IProfileRepository } from "@/modules/profile/models";
import { profileRepository } from "@/modules/profile/repositories/profile.repository";

export class AuthService {

  static TOKEN_KEY = "token-key"

  constructor(
    private readonly repo: IAuthRepository,
    private readonly lStorage: IStorage,
    private readonly profileRepository: IProfileRepository
  ) { }

  login: (dto: LoginDTO) => Promise<IProfile> = async (dto) => {
    const { token } = await this.repo.login(dto);
    await this.lStorage.setItem(AuthService.TOKEN_KEY, token);

    const user = await this.profileRepository.getUser();

    return user;
  }

  validate: () => Promise<IProfile | null> = async () => {
    const token = await this.lStorage.getItem(AuthService.TOKEN_KEY);
    if (!token) return null;

    try {
      const user = await this.profileRepository.getUser();
      return user;
    } catch {
      return null;
    }
  }

  logOut: (dto: LogoutDTO) => Promise<void> = async (dto) => {
    await this.lStorage.setItem(AuthService.TOKEN_KEY, "")
    dto.cleanState();
  }
}

export const authService = new AuthService(authRepository, lStorage, profileRepository);
