import { buildSections } from "@/modules/common/utils/build-section";
import type { IExpendingLimit } from "@/modules/expending-limit/models/expending-limit.model";

export function getSummaryLimits(limits: readonly IExpendingLimit[], spent: number, nonFixedSpent: number) {
  const includedFixed = spent - nonFixedSpent;
  const adjusted = limits.map(limit => ({ ...limit, amount: limit.amount + includedFixed }));
  const [sections, min, max] = buildSections(adjusted, spent);
  const nextLimit = sections.find(section => section.value > spent);
  const lastLimit = sections[sections.length - 1];
  const remaining = nextLimit ? nextLimit.value - spent : lastLimit ? spent - lastLimit.value : 0;

  return { sections, min, max, nextLimit, remaining };
}
