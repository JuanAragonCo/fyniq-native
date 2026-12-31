import type { HouseholdId } from "@/modules/households/models/household.model";
import { categoryRepository } from "../../repositories";
import { useCategoryMutation } from "./optimistic-category";

export function useUpdateCategory(householdId: HouseholdId) {
  const { mutateAsync } = useCategoryMutation(
    householdId, categoryRepository.update, category => ({ kind: "update", category }),
  );
  return { update: mutateAsync };
}
