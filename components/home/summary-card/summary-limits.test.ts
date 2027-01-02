import { describe, expect, it } from "@jest/globals";
import { getSummaryLimits } from "./summary-limits";

const limit = (amount: number) => ({ id: String(amount), amount, color: "red", name: null });

describe("summary limits", () => {
  it.each([0, 5000, 3000])("keeps 8K available with %i in included fixed payments", fixed => {
    const limits = [limit(10000)];
    const result = getSummaryLimits(limits, 2000 + fixed, 2000);
    expect(result.nextLimit?.value).toBe(10000 + fixed);
    expect(result.remaining).toBe(8000);
    expect(limits[0].amount).toBe(10000);
  });

  it("moves to the next threshold at an exact match without reordering stored limits", () => {
    const limits = [limit(15000), limit(10000)];
    const result = getSummaryLimits(limits, 15000, 10000);
    expect(result.sections.map(section => section.value)).toEqual([15000, 20000]);
    expect(result.remaining).toBe(5000);
    expect(limits[0].amount).toBe(15000);
  });

  it.each([0, 5000])("preserves overspending with %i in included fixed payments", fixed => {
    const result = getSummaryLimits([limit(10000)], 12000 + fixed, 12000);
    expect(result.nextLimit).toBeUndefined();
    expect(result.remaining).toBe(2000);
  });

  it("does not create a threshold when none is configured", () => {
    expect(getSummaryLimits([], 7000, 2000)).toMatchObject({ sections: [], remaining: 0 });
  });
});
