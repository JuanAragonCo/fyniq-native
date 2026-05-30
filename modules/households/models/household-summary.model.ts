import { IPayment } from "@/modules/payments/models";

export interface IHouseholdSummary {
  nonFixedSpent: number;
  totalSpent: number;
  lastPayment: IPayment | null;
  todayPayments: IPayment[];
}
