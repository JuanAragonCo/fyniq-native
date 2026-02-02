import { IHttpService } from "@/modules/common/model";
import { ICategory } from "../models";
import { HouseholdId } from "@/modules/households/models/household.model";
import { t } from "@juanaragon-co/transformer";
import { httpService } from "@/modules/common/services/http.service";
import { categoryTns } from "../tns";

class CategoryRepository {
  constructor(private readonly rest : IHttpService) {}

  list: (householdId: HouseholdId) => Promise<ICategory[]> = async (hhId) => {
    const response = await this.rest.get(`/categories/${hhId}`);

    const tns = t.array(t.object(categoryTns));

    return tns.transform(response);
  }
}

export const categoryRepository = new CategoryRepository(httpService);
