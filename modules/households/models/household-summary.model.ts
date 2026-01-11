import { IPayment } from "@/modules/payments/models";

export interface IHouseholdSummary {
  totalSpent: number;
  lastPayment: IPayment | null;
}
