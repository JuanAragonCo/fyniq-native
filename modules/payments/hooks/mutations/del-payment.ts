import type { IFixedPayment } from "@/modules/fixed-payment/models";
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
      const fixed = queryClient.getQueryData<IFixedPayment[]>(LIST_FIXED_PAYMENTS_QK(hhId));
      const recent = queryClient.getQueryData<IPayment[]>(RECENT_PAYMENTS_QK(hhId));
      const summary = queryClient.getQueryData<IHouseholdSummary>(HOUSEHOLD_SUMMARY_Q_KEY(hhId));

      if (fixed) {
        queryClient.setQueryData(LIST_FIXED_PAYMENTS_QK(hhId), fixed.map(item =>
          item.payments.some(entry => entry.id === id)
            ? { ...item, payments: item.payments.filter(entry => entry.id !== id) }
            : item
        ));
      }

      const payment = recent?.find(item => item.id === id) ?? summary?.todayPayments.find(item => item.id === id);
      if (recent && payment) {
        queryClient.setQueryData(RECENT_PAYMENTS_QK(hhId), recent.filter(item => item.id !== id));
      }
      if (summary && payment) {
        queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId), {
          ...summary,
          nonFixedSpent: summary.nonFixedSpent - (payment.fixedPayment ? 0 : payment.amount),
          totalSpent: summary.totalSpent - payment.amount,
          todayPayments: summary.todayPayments.filter(item => item.id !== id),
        });
      }
      return { fixed, recent, summary };
    },
    onError(_error, { hhId }, previous) {
      if (previous?.fixed) queryClient.setQueryData(LIST_FIXED_PAYMENTS_QK(hhId), previous.fixed);
      if (previous?.recent) queryClient.setQueryData(RECENT_PAYMENTS_QK(hhId), previous.recent);
      if (previous?.summary) queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId), previous.summary);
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
