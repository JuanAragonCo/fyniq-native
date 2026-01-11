import { HouseholdId } from "@/modules/households/models/household.model";

export const LIST_CATEGORY_Q_KEY = (hhId: HouseholdId) => ['list-category', hhId];
