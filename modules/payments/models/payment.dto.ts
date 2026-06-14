export interface DeletePaymentDTO {
  id: string;
  hhId: string;
}

export interface ListPaymentsDTO {
  hhId: string;
  skip: number;
  select: number;
  search?: string;
  categoryId?: string;
  fixedPaymentId?: string;
}
