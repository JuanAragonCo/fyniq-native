import { IHttpService } from "@/modules/common/model";
import { IExperienceProfile, IProfile, IProfileRepository } from "../models";
import { httpService } from "@/modules/common/services/http.service";
import { t } from '@juanaragon-co/transformer';
import { experienceProfileTns, profileTns } from "../tns";
import { UpdateProfileDTO } from "../models/profile.dto";

class ProfileRepository implements IProfileRepository {

  constructor(private readonly httpService : IHttpService) {}

  getUser: () => Promise<IProfile> = async () => {
    const response = await this.httpService.get('/users/me')
    const tns = t.object(profileTns)
    return tns.transform(response);
  }

  getProfile: () => Promise<IExperienceProfile> = async () => {
    const response = await this.httpService.get('/profile');
    const tns = t.object(experienceProfileTns);
    return tns.transform(response)
  }

  updateProfile: (dto: UpdateProfileDTO) => Promise<void> = async (dto) => {
    await this.httpService.patch('/profile', dto);
  }

}

export const profileRepository = new ProfileRepository(httpService);
