import dayjs from "dayjs";
import type { FixedPaymentEntry, IFixedPayment } from "../models";
import type { IPayment } from "@/modules/payments/models";

export type FixedPaymentStatus = 'pending' | 'paid' | 'skipped';

export function getFixedPaymentStatus(payments: FixedPaymentEntry[], now = dayjs()): FixedPaymentStatus {
  let status: FixedPaymentStatus = 'pending';
  for (const payment of payments) {
    if (!payment.paymentDate.isSame(now, 'month')) continue;
    if (payment.amount > 0) return 'paid';
    if (payment.amount === 0) status = 'skipped';
  }
  return status;
}

// The fixed-payment endpoint may omit transactions already in today's summary.
export function getCardStatus(fixed: IFixedPayment, todayPayments: IPayment[], now = dayjs()) {
  const linked = todayPayments.filter(payment => payment.fixedPayment?.id === fixed.id);
  return getFixedPaymentStatus([...fixed.payments, ...linked], now);
}

export function isSkippedPayment(payment: Pick<IPayment, 'amount' | 'fixedPayment'>) {
  return payment.fixedPayment != null && payment.amount === 0;
}
