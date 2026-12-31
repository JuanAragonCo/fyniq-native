import type { HouseholdId } from "@/modules/households/models/household.model";
import { categoryRepository } from "../../repositories";
import { useCategoryMutation } from "./optimistic-category";

export function useDeleteCategoryM(householdId: HouseholdId) {
  const { mutateAsync } = useCategoryMutation(
    householdId, categoryRepository.delete, id => ({ kind: "delete", id }),
  );
  return { deleteCategory: mutateAsync };
}
