import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentRepository } from "../../repositories/payment.repository";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import { useGlobalState } from "@/modules/common/state";

export function useAddPaymentM() {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = household?.id || null;
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: paymentRepository.addPayment,
    onSettled() {
      queryClient.invalidateQueries({queryKey: HOUSEHOLD_SUMMARY_Q_KEY(hhId!)})
    }
  });

  return {
    addPayment: mutateAsync
  }
}
