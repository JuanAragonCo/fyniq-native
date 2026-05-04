export interface CreateFPaymentDTO {
  householdId: string;
  amount: number;
  url?: string;
  cron: string;
  categoryId: string;
  name: string;
  reference?: string;
}

export interface UpdateFPaymentDTO {
  id: string;
  householdId: string;
  amount?: number;
  url?: string;
  cron?: string;
  categoryId?: string;
  name?: string;
  reference?: string;
}

export interface DeleteFPaymentDTO {
  id: string;
}
