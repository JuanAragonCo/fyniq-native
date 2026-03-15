export interface CreateLimitDTO {
  householdId: string;
  amount: number;
  name: string;
  color: string;
}

export interface UpdateLimitDTO {
  id: string;
  amount: number;
  name: string;
  color: string;
}

export interface DeleteLimitDTO {
  id: string;
}
