import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";
import type { IFixedPayment } from "@/modules/fixed-payment/models";
import type { HouseholdId } from "@/modules/households/models/household.model";
import { LIST_CATEGORY_Q_KEY } from "../../const";
import type { ICategory } from "../../models";
import type { UpdateCategoryDTO } from "../../models/category.dto";

type Change =
  | { kind: "create"; category: ICategory }
  | { kind: "update"; category: UpdateCategoryDTO }
  | { kind: "delete"; id: string };

function applyEdit(category: ICategory, edit: UpdateCategoryDTO): ICategory {
  return { ...category, name: edit.name ?? category.name, color: edit.color ?? category.color };
}

// Restore only removed entries, preserving unrelated writes made while the request ran.
function restoreRemoved<T extends { id: string }>(current: T[], before: T[], removed: (item: T) => boolean) {
  const restored = [...current];
  const ids = new Set(current.map(item => item.id));
  before.forEach((item, index) => {
    if (removed(item) && !ids.has(item.id)) restored.splice(index, 0, item);
  });
  return restored;
}

export function useCategoryMutation<T>(
  householdId: HouseholdId,
  mutationFn: (variables: T) => Promise<void>,
  changeFor: (variables: T) => Change,
) {
  const client = useQueryClient();
  const categoriesKey = LIST_CATEGORY_Q_KEY(householdId);
  const paymentsKey = LIST_FIXED_PAYMENTS_QK(householdId);
  const mutationKey = ["category-mutation", householdId];

  return useMutation({
    mutationKey,
    mutationFn,
    async onMutate(variables) {
      const change = changeFor(variables);
      const keys = change.kind === "create" ? [categoriesKey] : [categoriesKey, paymentsKey];
      await Promise.all(keys.map(queryKey => client.cancelQueries({ queryKey, exact: true })));
      const categories = client.getQueryData<ICategory[]>(categoriesKey);
      if (change.kind === "create") {
        const { category } = change;
        if (categories) client.setQueryData(categoriesKey, [...categories, category]);
        const removeTemporary = () => {
          const current = client.getQueryData<ICategory[]>(categoriesKey);
          if (current?.some(item => item.id === category.id)) {
            client.setQueryData(categoriesKey, current.filter(item => item.id !== category.id));
            void client.invalidateQueries({ queryKey: categoriesKey, exact: true, refetchType: "none" });
          }
        };
        return { rollback: removeTemporary, removeTemporary };
      }

      const payments = client.getQueryData<IFixedPayment[]>(paymentsKey);
      if (change.kind === "delete") {
        const matches = (item: ICategory) => item.id === change.id;
        const linked = (item: IFixedPayment) => matches(item.category);
        if (categories) client.setQueryData(categoriesKey, categories.filter(item => !matches(item)));
        if (payments) client.setQueryData(paymentsKey, payments.filter(item => !linked(item)));
        return { rollback() {
          if (categories) client.setQueryData<ICategory[]>(categoriesKey, current =>
            current && restoreRemoved(current, categories, matches));
          if (payments) client.setQueryData<IFixedPayment[]>(paymentsKey, current =>
            current && restoreRemoved(current, payments, linked));
        }};
      }

      const edit = change.category;
      const patch = (rollback: boolean) => {
        const update = (item: ICategory, before?: ICategory) => {
          if (item.id !== edit.id) return item;
          if (!rollback) return applyEdit(item, edit);
          if (!before || before.id !== item.id) return item;
          // Revert only the fields this edit wrote, unless superseded by a newer edit.
          return {
            ...item,
            name: item.name === edit.name ? before.name : item.name,
            color: item.color === edit.color ? before.color : item.color,
          };
        };
        const original = categories?.find(item => item.id === edit.id);
        if (categories) client.setQueryData<ICategory[]>(categoriesKey, current =>
          current?.map(item => update(item, original)));
        if (payments) {
          const originals = new Map(payments.map(item => [item.id, item.category]));
          client.setQueryData<IFixedPayment[]>(paymentsKey, current => current?.map(item =>
            item.category.id === edit.id
              ? { ...item, category: update(item.category, originals.get(item.id)) }
              : item));
        }
      };
      patch(false);
      return { rollback: () => patch(true) };
    },
    onError(_error, _variables, context) {
      context?.rollback();
    },
    async onSettled(_data, _error, _variables, context) {
      // Refetch once the last pending write for this household settles.
      if (client.isMutating({ mutationKey, exact: true }) === 1) {
        await Promise.all([categoriesKey, paymentsKey].map(queryKey =>
          client.invalidateQueries({ queryKey, exact: true })));
      }
      // The create endpoint returns no ID. Clean up if the list was inactive or the refresh failed.
      context?.removeTemporary?.();
    },
  });
}
