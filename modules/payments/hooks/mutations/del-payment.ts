import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentRepository } from "../../repositories/payment.repository";
import { ALL_PAYMENTS_QK, RECENT_PAYMENTS_QK } from "../../const/query";
import { IPayment } from "../../models";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";

export function useDeletePaymentM() {
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: paymentRepository.deletePayment,
    onMutate({ id, hhId }) {
      const payments = queryClient.getQueryData<IPayment[]>(RECENT_PAYMENTS_QK(hhId));

      if (!payments) return
      const paymentIndex = payments.findIndex(payment => payment.id === id);
      if (paymentIndex === -1) return;

      const payment = payments[paymentIndex];
      payments.splice(paymentIndex, 1);
      queryClient.setQueryData(RECENT_PAYMENTS_QK(hhId), payments);

      const summary = queryClient.getQueryData<IHouseholdSummary>(HOUSEHOLD_SUMMARY_Q_KEY(hhId));
      if (!summary) return;

      summary.nonFixedSpent -= !!payment.fixedPayment?.id ? 0 : payment.amount
      summary.totalSpent -= payment.amount
      summary.todayPayments = summary.todayPayments.filter(payment => payment.id !== id);

      queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId), summary)
    },
    onSettled(_data, _error, { hhId }) {
      queryClient.invalidateQueries({ queryKey: RECENT_PAYMENTS_QK(hhId) })
      queryClient.invalidateQueries({ queryKey: HOUSEHOLD_SUMMARY_Q_KEY(hhId) })
      queryClient.invalidateQueries({ queryKey: LIST_FIXED_PAYMENTS_QK(hhId) })
      queryClient.invalidateQueries({ queryKey: ALL_PAYMENTS_QK(hhId) })
    }
  });

  return { deletePayment: mutateAsync }
}
