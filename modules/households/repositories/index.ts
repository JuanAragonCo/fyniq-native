import { IHttpService } from "@/modules/common/model";
import { IHousehold } from "../models";
import { t } from "@/modules/common/utils/transformer";
import { httpService } from "@/modules/common/services/http.service";

class HouseholdRepository {

  constructor(private readonly httpService : IHttpService) {}

  list : () => Promise<IHousehold[]>  = async () => {
    const response = await this.httpService.get('/households');

    const transformer = t.array(undefined, t.object({
      name: t.string('name'),
      image: t.string('image')
    }))
    return transformer.transform(response) as unknown as IHousehold[];
  }

  create: (household: IHousehold) => Promise<IHousehold> = async (household) => {
    const response = await this.httpService.post('/households', {
      name: household.name,
      image: household.image
    })
    const transformer = t.object({
      name: t.string('name'),
      image: t.string('image')
    });

    return transformer.transform(response) as unknown as IHousehold;

  }

}

export const householdRepository = new HouseholdRepository(httpService);
