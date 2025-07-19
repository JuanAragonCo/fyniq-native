import { IStorage, IUser } from "@/modules/common/model";
import { IAuthRepository, LoginDTO } from "../models";
import { authRepository } from "../repository";
import { lStorage } from "@/modules/common/services/storage.service";
import { IProfileRepository } from "@/modules/profile/models";
import { profileRepository } from "@/modules/profile/repositories/profile.repository";

export class AuthService {

  static TOKEN_KEY = "token-key"

  constructor(
    private readonly repo: IAuthRepository,
    private readonly lStorage : IStorage,
    private readonly profileRepository : IProfileRepository
  ) {}
  
  login : (dto: LoginDTO) => Promise<IUser> = async (dto) => {
    const { token } = await this.repo.login(dto);
    await this.lStorage.setItem(AuthService.TOKEN_KEY, token);

    const user = await this.profileRepository.getUser();
    
    return user;
  }
}

export const authService = new AuthService(authRepository, lStorage, profileRepository);
