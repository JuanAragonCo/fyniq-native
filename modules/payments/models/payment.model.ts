export interface IPayment {
  name: string;
  amount: number;
}

export interface IAddPaymentDTO {
  amount: number;
  categoryId: string;
  description?: string;
  householdId: string;
  name?: string;
  paymentDate?: Date;
  fixedPaymentId?: string;
}
