import { ISection } from "@/components/common/step-bar/label";
import { IExpendingLimit } from "@/modules/expending-limit/models/expending-limit.model";

type Min = number;
type Max = number;

export function buildSections(limits: IExpendingLimit[], amount: number) : [ISection[], Min, Max] {
  if (!limits.length)
    return [[], 0, 10 ** String(amount).length];

  const sortedLimits = limits.sort((prev, next) => prev.amount - next.amount);

  const lastIndex = sortedLimits.length - 1;
  const lastLimit = sortedLimits[lastIndex];

  const maxLimit = lastLimit.amount * (10/9);
  const maxAmount = 10 ** String(amount).length
  const max = lastLimit.amount > amount ? maxLimit : maxAmount;

  const sections = sortedLimits.map(limit => ({
    value: limit.amount,
    color: limit.color,
    label: limit.name || undefined
  }));



  return [
    sections,
    0,
    max
  ]


}
