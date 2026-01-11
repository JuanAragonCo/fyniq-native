import { IHttpService } from "@/modules/common/model";
import { ICategory } from "../models";
import { HouseholdId } from "@/modules/households/models/household.model";
import { t } from "@juanaragon-co/transformer";
import { httpService } from "@/modules/common/services/http.service";

class CategoryRepository {
  constructor(private readonly rest : IHttpService) {

  }

  list: (householdId: HouseholdId) => Promise<ICategory[]> = async (hhId) => {
    const response = await this.rest.get(`/categories/${hhId}`);

    const tns = t.array(t.object({
      id: t.string('id'),
      name: t.string('name'),
      color: t.nullableString('color')
    }));

    return tns.transform(response);
  }
}

export const categoryRepository = new CategoryRepository(httpService);
