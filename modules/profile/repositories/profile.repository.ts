import { IHttpService } from "@/modules/common/model";
import { IProfile, IProfileRepository } from "../models";
import { httpService } from "@/modules/common/services/http.service";
import { t } from '@juanaragon-co/transformer';

class ProfileRepository implements IProfileRepository {

  constructor(private readonly httpService : IHttpService) {}

  getUser: () => Promise<IProfile> = async () => {
    const response = await this.httpService.get('/users/me')
    const tns = t.object({
      id: t.string('id'),
      firstName: t.string('firstName'),
      lastName: t.string('lastName'),
      email: t.string('email'),
      createdAt: t.date('createdAt'),
      updatedAt: t.date('updatedAt')

    })
    return tns.transform(response);

  }

}

export const profileRepository = new ProfileRepository(httpService);
