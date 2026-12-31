import { describe, expect, it, jest } from "@jest/globals";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react-native";
import type { ReactNode } from "react";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";
import { LIST_CATEGORY_Q_KEY } from "../../const";
import { categoryRepository } from "../../repositories";
import { useCreateCategoryM } from "./create-category";
import { useUpdateCategory } from "./update-category";
import { useDeleteCategoryM } from "./delete-category";

jest.mock("../../repositories", () => ({
  categoryRepository: { create: jest.fn(), update: jest.fn(), delete: jest.fn() },
}));

const categoriesKey = LIST_CATEGORY_Q_KEY("A");
const paymentsKey = LIST_FIXED_PAYMENTS_QK("A");
const food = { id: "food", name: "Food", color: "red" };
const rent = { id: "rent", name: "Rent", color: "blue" };
const categories = [food, rent];
const payments = [
  { id: "1", category: food, amount: 10 },
  { id: "2", category: rent, amount: 20 },
  { id: "3", category: food, amount: 30 },
];

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  client.setQueryData(categoriesKey, categories);
  client.setQueryData(paymentsKey, payments);
  client.setQueryData(LIST_CATEGORY_Q_KEY("B"), categories);
  client.setQueryData(LIST_FIXED_PAYMENTS_QK("B"), payments);
  const { result } = renderHook(() => ({
    ...useCreateCategoryM("A"), ...useUpdateCategory("A"), ...useDeleteCategoryM("A"),
  }), {
    wrapper: ({ children }: { children: ReactNode }) =>
      <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  return { client, ...result.current };
}

describe("Optimistic category mutations", () => {
  it("shows pending creations with unique IDs and removes only the failed creation", async () => {
    const { client, create } = setup();
    let rejectFirst!: (reason: Error) => void;
    const pending = new Promise<void>((_, reject) => { rejectFirst = reject; });
    jest.mocked(categoryRepository.create).mockImplementationOnce(() => pending)
      .mockImplementationOnce(async () => {
        const list = client.getQueryData<typeof categories>(categoriesKey)!;
        expect(list.map(item => item.name)).toEqual(["Food", "Rent", "Gym", "Travel"]);
        expect(list[2].id).not.toEqual(list[3].id);
        rejectFirst(new Error("offline"));
        await first;
        expect(client.getQueryData<typeof categories>(categoriesKey)?.map(item => item.name))
          .toEqual(["Food", "Rent", "Travel"]);
        throw new Error("second failure");
      });
    const first = expect(create({ name: "Gym", color: "green" })).rejects.toThrow("offline");
    await act(async () => {
      await expect(create({ name: "Travel", color: "orange" })).rejects.toThrow("second failure");
    });
    expect(client.getQueryData(categoriesKey)).toEqual(categories);
    expect(categoryRepository.create).toHaveBeenCalledWith({ name: "Gym", color: "green", householdId: "A" });
  });

  it("updates embedded categories and rolls back without undoing payment edits", async () => {
    const { client, update } = setup();
    jest.mocked(categoryRepository.update).mockImplementationOnce(async () => {
      const edited = { ...food, name: "Groceries" };
      expect(client.getQueryData(categoriesKey)).toEqual([edited, rent]);
      const current = client.getQueryData<typeof payments>(paymentsKey)!;
      expect(current.map(item => item.category)).toEqual([edited, rent, edited]);
      client.setQueryData(paymentsKey, [{ ...current[0], amount: 99 }, ...current.slice(1)]);
      throw new Error("offline");
    });
    await act(async () => {
      await expect(update({ id: food.id, name: "Groceries" })).rejects.toThrow("offline");
    });
    expect(client.getQueryData(categoriesKey)).toEqual(categories);
    expect(client.getQueryData(paymentsKey)).toEqual([{ ...payments[0], amount: 99 }, ...payments.slice(1)]);
  });

  it("restores deleted rows in order without changing another household", async () => {
    const { client, deleteCategory } = setup();
    jest.mocked(categoryRepository.delete).mockImplementationOnce(async () => {
      expect(client.getQueryData(categoriesKey)).toEqual([rent]);
      expect(client.getQueryData(paymentsKey)).toEqual([payments[1]]);
      expect(client.getQueryData(LIST_CATEGORY_Q_KEY("B"))).toEqual(categories);
      expect(client.getQueryData(LIST_FIXED_PAYMENTS_QK("B"))).toEqual(payments);
      throw new Error("denied");
    });
    await act(async () => { await expect(deleteCategory(food.id)).rejects.toThrow("denied"); });
    expect(client.getQueryData(categoriesKey)).toEqual(categories);
    expect(client.getQueryData(paymentsKey)).toEqual(payments);
    expect(client.getQueryState(paymentsKey)?.isInvalidated).toBe(true);
  });

  it("cleans up temporary IDs when the created category list is inactive", async () => {
    const { client, create } = setup();
    jest.mocked(categoryRepository.create).mockResolvedValueOnce(undefined);
    await act(async () => { await create({ name: "Travel", color: "orange" }); });
    expect(client.getQueryData(categoriesKey)).toEqual(categories);
    expect(client.getQueryState(categoriesKey)?.isInvalidated).toBe(true);
  });

  it("keeps successful edits until the household queries refresh", async () => {
    const { client, update } = setup();
    jest.mocked(categoryRepository.update).mockResolvedValueOnce(undefined);
    await act(async () => { await update({ id: rent.id, color: "purple" }); });
    expect(client.getQueryData(categoriesKey)).toEqual([food, { ...rent, color: "purple" }]);
    expect(client.getQueryState(categoriesKey)?.isInvalidated).toBe(true);
    expect(client.getQueryState(paymentsKey)?.isInvalidated).toBe(true);
    expect(client.getQueryState(LIST_CATEGORY_Q_KEY("B"))?.isInvalidated).toBe(false);
  });
});
