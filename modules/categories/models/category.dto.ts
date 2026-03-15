export interface CreateCategoryDTO {
  householdId: string;
  name: string;
  color: string;
}

export interface UpdateCategoryDTO {
  id: string;
  name?: string;
  color?: string;
}
