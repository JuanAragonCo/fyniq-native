import { useMutation, useQueryClient } from "@tanstack/react-query";
import { categoryRepository } from "../../repositories";
import { HouseholdId } from "@/modules/households/models/household.model";
import { useGlobalState } from "@/modules/common/state";
import { LIST_CATEGORY_Q_KEY } from "../../const";
import { ICategory } from "../../models";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";

export function useUpdateCategory(defaultHhId: HouseholdId | null) {
  const client = useQueryClient();
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = defaultHhId || household?.id || null
  const { mutateAsync } = useMutation({
    mutationFn: categoryRepository.update,
    onMutate({ name, color, id }) {
      const currentCategories: ICategory[] | undefined = client.getQueryData(LIST_CATEGORY_Q_KEY(hhId!))

      if (currentCategories) {
        const newCategories = currentCategories.map(category => category.id === id ? ({
          ...category,
          name: name || category.name,
          color: color || category.color
        }) : category)
        client.setQueryData(
          LIST_CATEGORY_Q_KEY(hhId!),
          newCategories
        )
      }

      const fixedPayments: IFixedPayment[] | undefined = client.getQueryData(LIST_FIXED_PAYMENTS_QK(hhId!))
      if (fixedPayments) {
        const newPayments = fixedPayments.map(fixedPayment => fixedPayment.category.id === id ? ({
          ...fixedPayment,
          category: {
            ...fixedPayment.category,
            name: name || fixedPayment.category.name,
            color: color || fixedPayment.category.color
          }
        }) : fixedPayment)
        client.setQueryData(
          LIST_FIXED_PAYMENTS_QK(hhId!),
          newPayments
        )
      }
    },
    onSettled() {
      client.invalidateQueries({ queryKey: LIST_CATEGORY_Q_KEY(hhId!) })
      client.invalidateQueries({queryKey: LIST_FIXED_PAYMENTS_QK(hhId!)})
    }
  });

  return {
    update: mutateAsync
  }
}
