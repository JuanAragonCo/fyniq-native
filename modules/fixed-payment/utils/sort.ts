import { IFixedPayment } from "../models";

export function sortFixedPayments(prev: IFixedPayment, next: IFixedPayment) {
  return prev.name.localeCompare(next.name);
}
