import { ICategory } from "@/modules/categories/models";
import { Dayjs } from "dayjs";

export interface IFixedPaymentSummary {
  id: string;
  amount: number;
  reference: string | null;
  url: string | null;
  category: ICategory;
  name: string;
  cron: string;
  lastPaymentDate: Dayjs | null;
}

export interface IFixedPayment extends IFixedPaymentSummary {
  payments: FixedPaymentEntry[];
}

export interface FixedPaymentEntry {
  id: string;
  amount: number;
  paymentDate: Dayjs;
}
