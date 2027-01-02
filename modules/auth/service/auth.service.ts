import { wallet } from "@/modules/payments/wallet";
import { IStorage } from "@/modules/common/model";
import { IAuthRepository, INotificationRepository, LoginDTO, LogoutDTO } from "../models";
import { authRepository } from "../repository";
import { lStorage } from "@/modules/common/services/storage.service";
import { IProfile, IProfileRepository } from "@/modules/profile/models";
import { profileRepository } from "@/modules/profile/repositories/profile.repository";
import { REFRESH_TOKEN_KEY, TOKEN_KEY } from "@/modules/common/consts";
import { getApp, getApps } from '@react-native-firebase/app';
import { getMessaging } from '@react-native-firebase/messaging';
import { DeviceInfo } from 'react-native-device-info';
import { notificationRepository } from "../repository/notification.repository";
import { logger } from "@/modules/common/services/logger.service";

export class AuthService {

  constructor(
    private readonly repo: IAuthRepository,
    private readonly lStorage: IStorage,
    private readonly profileRepository: IProfileRepository,
    private readonly notsRepository: INotificationRepository
  ) { }

  private async registerToken() {
    if (getApps().length === 0) {
      logger.debug({ event: '[Firebase] token-registration-skipped', reason: 'default app is not configured' });
      return;
    }

    const app = getApp();
    const messaging = getMessaging(app);

    await messaging.registerDeviceForRemoteMessages();

    const token = await messaging.getToken();
    const deviceId = DeviceInfo.getDeviceId();
    const name = await DeviceInfo.getDevice();


    await this.notsRepository.registerToken({
      token,
      deviceId,
      name
    });
  }

  login: (dto: LoginDTO) => Promise<IProfile> = async (dto) => {
    const { token, refreshToken } = await this.repo.login(dto);
    await this.lStorage.setItem(TOKEN_KEY, token);
    await this.lStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
    const user = await this.profileRepository.getUser();

    await this.registerToken().catch(err => {
      logger.error(`There was an error while registering the token: ${err}`)
    });

    return user;
  }

  validate: () => Promise<IProfile | null> = async () => {
    const token = await this.lStorage.getItem(TOKEN_KEY);
    if (!token) return null;

    try {
      return await this.profileRepository.getUser();
    } catch (error: unknown) {
      return null
    }
  }

  logOut: (dto: LogoutDTO) => Promise<void> = async (dto) => {
    wallet?.setOwner("")
    await this.lStorage.setItem(TOKEN_KEY, "")
    await this.lStorage.setItem(REFRESH_TOKEN_KEY, "")
    dto.cleanState();
  }
}

export const authService = new AuthService(authRepository, lStorage, profileRepository, notificationRepository);
