import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import type { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import { expect, it, jest } from "@jest/globals";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import type { ReactNode } from "react";
import dayjs from "dayjs";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";
import type { IFixedPayment } from "@/modules/fixed-payment/models";
import { getCardStatus, getFixedPaymentStatus, isSkippedPayment } from "@/modules/fixed-payment/utils/status";
import { paymentRepository } from "../../repositories/payment.repository";
import { useAddPaymentM } from "./add-payment";
import { useDeletePaymentM } from "./del-payment";

jest.mock("../../repositories/payment.repository", () => ({
  paymentRepository: { addPayment: jest.fn(), deletePayment: jest.fn() },
}));
jest.mock("@/modules/common/state", () => ({
  useGlobalState: () => ({ id: "home" }),
}));

const now = dayjs("2026-12-31");
const skip = { id: "skip", amount: 0, paymentDate: now };
const paid = { ...skip, id: "paid", amount: 20 };
const fixed: IFixedPayment = {
  id: "rent", name: "Rent", category: { id: "cat", name: "Housing", color: "red" },
  amount: 20, reference: null, url: null, cron: "0 0 1 * *", lastPaymentDate: null, payments: [],
};

it("derives the monthly status regardless of entry order", () => {
  expect(getFixedPaymentStatus([], now)).toBe("pending");
  expect(getFixedPaymentStatus([skip], now)).toBe("skipped");
  expect(getFixedPaymentStatus([skip, paid], now)).toBe("paid");
  expect(getFixedPaymentStatus([paid, skip], now)).toBe("paid");
  expect(getFixedPaymentStatus([paid, skip], now.add(1, "day"))).toBe("pending");
});

it("labels only zero-dollar fixed transactions as skipped", () => {
  expect(isSkippedPayment({ ...skip, fixedPayment: fixed })).toBe(true);
  expect(isSkippedPayment({ ...paid, fixedPayment: fixed })).toBe(false);
  expect(isSkippedPayment({ ...skip, fixedPayment: null })).toBe(false);
});

it("supports repeat payments, deletion outside recent history and rollback", async () => {
  const client = new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity } } });
  const key = LIST_FIXED_PAYMENTS_QK("home");
  client.setQueryData(key, [fixed]);
  const entries = () => client.getQueryData<IFixedPayment[]>(key)![0].payments;
  const { result } = renderHook(() => ({ ...useAddPaymentM(), ...useDeletePaymentM() }), {
    wrapper: ({ children }: { children: ReactNode }) =>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  const add = (amount: number) => result.current.addPayment({
    fixedPaymentId: fixed.id, categoryId: fixed.category.id, amount,
  });
  for (const amount of [0, 20, 30]) {
    await act(async () => { add(amount); });
  }
  expect(entries().map(entry => entry.amount)).toEqual([0, 20, 30]);
  for (const entry of entries().slice(1)) {
    await act(async () => { await result.current.deletePayment({ hhId: "home", id: entry.id }); });
  }
  expect(getFixedPaymentStatus(entries())).toBe("skipped");
  jest.mocked(paymentRepository.addPayment).mockRejectedValueOnce(new Error("rejected"));
  await act(async () => { add(50); });
  await waitFor(() => expect(entries().map(entry => entry.amount)).toEqual([0]));
  client.clear();
});

it("uses linked payments later today even when the fixed list omits them", () => {
  const today = { ...paid, paymentDate: now.hour(18), fixedPayment: fixed, category: fixed.category, name: fixed.name };
  expect(getCardStatus(fixed, [today], now)).toBe("paid");
  expect(getCardStatus(fixed, [{ ...today, amount: 0 }], now)).toBe("skipped");
  expect(getCardStatus({ ...fixed, payments: [skip] }, [today], now)).toBe("paid");
  expect(getCardStatus({ ...fixed, id: "other" }, [today], now)).toBe("pending");
  expect(getCardStatus(fixed, [today], now.add(1, "day"))).toBe("pending");
});

it("keeps skips in today's history without replacing the last payment", async () => {
  const client = new QueryClient({ defaultOptions: { mutations: { gcTime: Infinity } } });
  const key = HOUSEHOLD_SUMMARY_Q_KEY("home");
  client.setQueryData(key, { lastPayment: null, todayPayments: [], totalSpent: 0, nonFixedSpent: 0 });
  const { result } = renderHook(useAddPaymentM, {
    wrapper: ({ children }: { children: ReactNode }) =>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  for (const [amount, expected] of [[0, null], [20, 20], [0, 20]] as const) {
    await act(async () => {
      result.current.addPayment({ fixedPaymentId: fixed.id, categoryId: fixed.category.id, amount });
    });
    const summary = client.getQueryData<IHouseholdSummary>(key)!;
    expect(summary.lastPayment?.amount ?? null).toBe(expected);
  }
  expect(client.getQueryData<IHouseholdSummary>(key)?.todayPayments.map(p => p.amount)).toEqual([0, 20, 0]);
  client.clear();
});
