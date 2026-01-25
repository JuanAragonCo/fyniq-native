import { ISection } from "@/components/common/step-bar/label";
import { IExpendingLimit } from "@/modules/expending-limit/models/expending-limit.model";

type Min = number;
type Max = number;

export function buildSections(limits: IExpendingLimit[], amount: number) : [ISection[], Min, Max] {
  if (!limits.length)
    return [[], 0, Math.max(amount * 5, 100)];

  const sortedLimits = limits.sort((prev, next) => prev.amount - next.amount);

  const lastIndex = sortedLimits.length - 1;
  const lastLimit = sortedLimits[lastIndex];
  const max = Math.max(lastLimit.amount, amount);

  const sections = sortedLimits.map(limit => ({
    value: limit.amount,
    color: limit.color,
    label: limit.name || undefined
  }));



  return [
    sections,
    0,
    max * (10/9)
  ]


}
