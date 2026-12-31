import { describe, expect, it, jest } from "@jest/globals";
import { act, renderHook } from "@testing-library/react-native";
import { buildCron } from "@/modules/common/utils/cron/build-cron";
import { doubleList } from "@/modules/common/utils/array/double-list/double-list";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import type { IHousehold } from "@/modules/households/models";
import { limitDisplay, membership, monthlyFixedTotal, paymentDays, toggleDay } from "./preferences";
import { useEditor } from "./state";

const mockInvalidate = jest.fn();
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: mockInvalidate }),
}));
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("Household preferences", () => {
  it("distinguishes pending data, no limits, a single amount and multiple limits", () => {
    expect(limitDisplay()).toBe("…");
    expect(limitDisplay([])).toBe("0");
    expect(limitDisplay([{ amount: 15000000 }])).toBe("$15.000.000");
    expect(limitDisplay([{ amount: 10 }, { amount: 20 }])).toBe("2");
  });

  it("counts each scheduled day once per fixed payment", () => {
    expect(monthlyFixedTotal([
      { amount: 100, cron: "0 14 1,15,15 * *" },
      { amount: 50, cron: "0 14 1 * *" },
    ])).toBe(250);
    expect(monthlyFixedTotal([])).toBe(0);
    expect(monthlyFixedTotal([{ amount: 100, cron: "invalid" }])).toBeUndefined();
  });

  it("uses the displayed household for role and invitation lookup", () => {
    const household = (code: string, isOwner: boolean) => ({
      members: [{ profile: { id: "me" }, isOwner, inviteCode: code }],
    } as IHousehold);
    expect(membership(household("A", true), "me")?.isOwner).toBe(true);
    expect(membership(household("B", false), "me")).toMatchObject({ isOwner: false, inviteCode: "B" });
    expect(membership(household("B", false), "other")).toBeUndefined();
  });

  it("leaves an odd category unpaired", () => {
    expect(doubleList(["A", "B", "C"])).toEqual([["A", "B"], ["C"]]);
  });

  it("handles invalid schedules and toggles dates without mutating the draft", () => {
    expect(paymentDays("invalid")).toEqual([]);
    const dates = paymentDays("0 14 1,31,32 * *");
    expect(toggleDay(dates, 15)).toEqual([1, 15, 31]);
    expect(toggleDay(dates, 31)).toEqual([1]);
    expect(dates).toEqual([1, 31]);
  });

  it("preserves day 31 even when a schedule is edited in February", () => {
    jest.useFakeTimers().setSystemTime(new Date(2026, 1, 10));
    try {
      expect(paymentDays(buildCron([31]))).toEqual([31]);
    } finally {
      jest.useRealTimers();
    }
  });

  it("keeps a failed editor open, ignores a double submit and refreshes the correct summary on retry", async () => {
    const close = jest.fn();
    const { result } = renderHook(() => useEditor("B", close));
    const fail = jest.fn(async () => { throw new Error("offline"); });
    await act(async () => {
      await Promise.all([result.current.run(fail), result.current.run(fail)]);
    });
    expect(fail).toHaveBeenCalledTimes(1);
    expect(close).not.toHaveBeenCalled();
    expect(result.current.error).toBe("failed");
    expect(mockInvalidate).not.toHaveBeenCalled();
    await act(async () => { await result.current.run(async () => undefined); });
    expect(close).toHaveBeenCalledTimes(1);
    expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: HOUSEHOLD_SUMMARY_Q_KEY("B") });
  });

  it("cancels confirmation without deleting or closing the draft", () => {
    const close = jest.fn();
    const remove = jest.fn(async () => undefined);
    const { result } = renderHook(() => useEditor("A", close));
    act(() => result.current.confirm());
    expect(result.current.confirming).toBe(true);
    act(() => result.current.deletion("Delete", "Housing", remove).onCancel());
    expect(result.current.confirming).toBe(false);
    expect(remove).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
  });
});
