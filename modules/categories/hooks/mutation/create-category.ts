import type { HouseholdId } from "@/modules/households/models/household.model";
import type { CreateCategoryDTO } from "../../models/category.dto";
import { categoryRepository } from "../../repositories";
import { useCategoryMutation } from "./optimistic-category";

let nextTemporaryId = 0;

export function useCreateCategoryM(householdId: HouseholdId) {
  const { mutateAsync } = useCategoryMutation(
    householdId,
    (dto: Omit<CreateCategoryDTO, "householdId">) => categoryRepository.create({ ...dto, householdId }),
    dto => ({ kind: "create", category: { ...dto, id: `pending-category-${++nextTemporaryId}` } }),
  );
  return { create: mutateAsync };
}
