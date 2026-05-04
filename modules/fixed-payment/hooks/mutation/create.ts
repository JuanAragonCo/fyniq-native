import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fixedPaymentRepository } from "../../repository";
import { LIST_FIXED_PAYMENTS_QK } from "../../const";
import { IFixedPayment } from "../../models";
import { LIST_CATEGORY_Q_KEY } from "@/modules/categories/const";
import { ICategory } from "@/modules/categories/models";

export function useFPaymentM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: fixedPaymentRepository.create,
    onSettled(_data, _error, vars) {
      client.invalidateQueries({queryKey: LIST_FIXED_PAYMENTS_QK(vars.householdId)})

    },
    onMutate(vars) {

      const categories = client.getQueryData<ICategory[]>(LIST_CATEGORY_Q_KEY(vars.householdId));
      const category = categories?.find(cat => cat.id === vars.categoryId);

      const newItem : IFixedPayment | null = category ? {
        id: 'mock-id',
        amount: vars.amount,
        reference: vars.reference || null,
        url: vars.url || null,
        category,
        name: vars.name,
        cron: vars.cron,
        lastPaymentDate: null,
        isPayed: false
      } : null;

      if (newItem) {
        const current = client.getQueryData<IFixedPayment[]>(LIST_FIXED_PAYMENTS_QK(vars.householdId)) || [];
        client.setQueryData(
          LIST_FIXED_PAYMENTS_QK(vars.householdId),
          [...current, newItem]
        )
      }

    }
  });

  return { createFPayment : mutateAsync }
}
