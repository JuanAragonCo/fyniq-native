import { IHttpService } from "@/modules/common/model";
import { ICategory } from "../models";
import { HouseholdId } from "@/modules/households/models/household.model";
import { t } from "@juanaragon-co/transformer";
import { httpService } from "@/modules/common/services/http.service";
import { categoryTns } from "../tns";
import { CreateCategoryDTO, UpdateCategoryDTO } from "../models/category.dto";

class CategoryRepository {
  constructor(private readonly rest : IHttpService) {}

  list: (householdId: HouseholdId) => Promise<ICategory[]> = async (hhId) => {
    const response = await this.rest.get(`/categories/${hhId}`);

    const tns = t.array(t.object(categoryTns));

    return tns.transform(response);
  }

  create: (dto: CreateCategoryDTO) => Promise<void> = async (dto) => {
    await this.rest.post('/categories', dto);
  }

  update: (dto : UpdateCategoryDTO) => Promise<void> = async (dto) => {
    await this.rest.patch(`/categories/${dto.id}`, {
      name: dto.name,
      color: dto.color,
    });
  }
  delete: (id: string) => Promise<void> = async (id) => {
    await this.rest.delete(`/categories/${id}`);
  }
}

export const categoryRepository = new CategoryRepository(httpService);
