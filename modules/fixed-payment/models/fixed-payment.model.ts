import { ICategory } from "@/modules/categories/models";
import { Dayjs } from "dayjs";

export interface IFixedPayment {
  id: string;
  amount: number;
  reference: string | null;
  url: string | null;
  category: ICategory;
  name: string;
  cron: string;
  lastPaymentDate: Dayjs | null;
}

export interface IFixedPaymentCard extends IFixedPayment {
  isPayed: boolean;
}
