import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentRepository } from "../../repositories/payment.repository";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import { useGlobalState } from "@/modules/common/state";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import { IAddPaymentDTO, IPayment } from "../../models";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { RECENT_PAYMENTS_QK } from "../../const/query";
import dayjs from "dayjs";

export function useAddPaymentM() {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = household?.id || null;
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: (dto: Omit<IAddPaymentDTO, 'householdId'>) => paymentRepository.addPayment({ ...dto, householdId: hhId! }),
    onMutate({ amount, name, fixedPaymentId, paymentDate }) {

      const currentSummary: IHouseholdSummary | undefined = queryClient.getQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!));

      if (currentSummary) {
        queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!), {
          totalSpent: currentSummary.totalSpent + amount,
          lastPayment: {
            amount,
            name
          }
        });
      }

      const cFixedPayments: IFixedPayment[] | undefined = queryClient.getQueryData(LIST_FIXED_PAYMENTS_QK(hhId!))

      if (cFixedPayments?.length && fixedPaymentId) {

        const newFixedPayments = cFixedPayments.map(payment => ({
          ...payment,
          isPayed: payment.id === fixedPaymentId || payment.isPayed
        }));

        queryClient.setQueryData(LIST_FIXED_PAYMENTS_QK(hhId!), newFixedPayments);

      }

      const cRecentPayments: IPayment[] | undefined = queryClient.getQueryData(RECENT_PAYMENTS_QK(hhId!));
      if (cRecentPayments) {
        const newRecentPayments = [
          {
            id: 'mockid',
            name: name,
            amount: amount,
            paymentDate: paymentDate ? dayjs(paymentDate) : dayjs()
          },
          ...cRecentPayments

        ]
        queryClient.setQueryData(RECENT_PAYMENTS_QK(hhId!), newRecentPayments)
      }


      return currentSummary;

    },
    onSettled() {
      queryClient.invalidateQueries({ queryKey: HOUSEHOLD_SUMMARY_Q_KEY(hhId!) })
      queryClient.invalidateQueries({ queryKey: LIST_FIXED_PAYMENTS_QK(hhId!) })
      queryClient.invalidateQueries({ queryKey: RECENT_PAYMENTS_QK(hhId!) })
    }
  });

  return {
    addPayment: mutateAsync
  }
}
