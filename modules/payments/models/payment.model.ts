import { ICategory } from "@/modules/categories/models";
import { IFixedPaymentSummary } from "@/modules/fixed-payment/models";
import { Dayjs } from "dayjs";

export interface IPayment {
  id: string;
  name: string | null;
  amount: number;
  paymentDate: Dayjs;
  fixedPayment: IFixedPaymentSummary | null;
  category: ICategory;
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
