import { useMutation, useQueryClient } from "@tanstack/react-query";
import { categoryRepository } from "../../repositories";
import { HouseholdId } from "@/modules/households/models/household.model";
import { useGlobalState } from "@/modules/common/state";
import { LIST_CATEGORY_Q_KEY } from "../../const";
import { ICategory } from "../../models";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";

export function useDeleteCategoryM(defaultHhId: HouseholdId | null) {
  const client = useQueryClient();
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = defaultHhId || household?.id || null
  const { mutateAsync } = useMutation({
    mutationFn: categoryRepository.delete,
    onMutate(id) {
      const currentCategories: ICategory[] | undefined = client.getQueryData(LIST_CATEGORY_Q_KEY(hhId!))

      if (currentCategories) {
        const newData = currentCategories.filter(category => category.id !== id)
        client.setQueryData(
          LIST_CATEGORY_Q_KEY(hhId!),
          newData
        )
      }

      const fixedPayments : IFixedPayment[] | undefined = client.getQueryData(LIST_FIXED_PAYMENTS_QK(hhId!))

      if (fixedPayments) {
        const newData = fixedPayments.filter(payment => payment.category.id !== id);
        client.setQueryData(
          LIST_FIXED_PAYMENTS_QK(hhId!),
          newData
        )

      }
    },
    onSettled() {
      client.invalidateQueries({queryKey: LIST_CATEGORY_Q_KEY(hhId!)})
      client.invalidateQueries({queryKey: LIST_FIXED_PAYMENTS_QK(hhId!)})
    }
  });

  return {
    deleteCategory: mutateAsync
  }
}
