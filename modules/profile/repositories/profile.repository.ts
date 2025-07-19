import { IHttpService } from "@/modules/common/model";
import { IProfile, IProfileRepository } from "../models";
import { httpService } from "@/modules/common/services/http.service";

class ProfileRepository implements IProfileRepository {

  constructor(private readonly httpService : IHttpService) {}

  getUser: () => Promise<IProfile> = async () => {
    const response = await this.httpService.get('/users/me')
    return {
      id: response.id,
      firstName: response.firstName,
      lastName: response.lastName,
      email: response.email,
      createdAt: new Date(response.createdAt),
      updatedAt: new Date(response.updatedAt)
    }

  }

}

export const profileRepository = new ProfileRepository(httpService);
