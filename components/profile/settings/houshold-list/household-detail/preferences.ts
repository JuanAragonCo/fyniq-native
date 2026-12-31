import { cronDays } from "@/modules/common/utils/cron/cron-format";
import { formatPrice } from "@/modules/common/utils/format";
import type { IHousehold } from "@/modules/households/models";

export function paymentDays(cron?: string) {
  if (!cron) return [];
  try {
    return cronDays(cron).filter(day => Number.isInteger(day) && day >= 1 && day <= 31);
  } catch {
    return [];
  }
}

export function monthlyFixedTotal(payments: readonly { amount: number; cron: string }[]) {
  let total = 0;
  for (const payment of payments) {
    const occurrences = new Set(paymentDays(payment.cron)).size;
    if (!occurrences) return undefined;
    total += payment.amount * occurrences;
  }
  return total;
}

export function toggleDay(days: number[], day: number) {
  return days.includes(day) ? days.filter(n => n !== day) : [...days, day].sort((a, b) => a - b);
}

export function limitDisplay(limits?: {amount: number}[]) {
  if (!limits) return "…";
  return limits.length === 1 ? formatPrice(limits[0].amount) : String(limits.length);
}

export function membership(household?: IHousehold, userId?: string) {
  return household?.members.find(member => member.profile.id === userId);
}
