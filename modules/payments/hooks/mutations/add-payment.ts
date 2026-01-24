import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentRepository } from "../../repositories/payment.repository";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import { useGlobalState } from "@/modules/common/state";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";

export function useAddPaymentM() {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = household?.id || null;
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: paymentRepository.addPayment,
    onMutate({amount, name}) {

      const currentSummary : IHouseholdSummary | undefined = queryClient.getQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!));

      if (!currentSummary) return;

      queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!), {
        totalSpent: currentSummary.totalSpent + amount,
        lastPayment: {
          amount,
          name
        }
      });

      return currentSummary;

    },
    onSettled() {
      queryClient.invalidateQueries({queryKey: HOUSEHOLD_SUMMARY_Q_KEY(hhId!)})
    }
  });

  return {
    addPayment: mutateAsync
  }
}
