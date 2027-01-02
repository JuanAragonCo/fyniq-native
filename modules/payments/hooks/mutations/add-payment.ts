import { useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentRepository } from "../../repositories/payment.repository";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "@/modules/households/const";
import { useGlobalState } from "@/modules/common/state";
import { IHouseholdSummary } from "@/modules/households/models/household-summary.model";
import { IAddPaymentDTO, IPayment } from "../../models";
import { LIST_FIXED_PAYMENTS_QK } from "@/modules/fixed-payment/const";
import { IFixedPayment } from "@/modules/fixed-payment/models";
import { ALL_PAYMENTS_QK, RECENT_PAYMENTS_QK } from "../../const/query";
import dayjs from "dayjs";
import { ICategory } from "@/modules/categories/models";
import { LIST_CATEGORY_Q_KEY } from "@/modules/categories/const";
import { EXP_PROFILE_Q_KEY } from "@/modules/profile/const";
let optimisticId = 0;

export function useAddPaymentM() {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = household?.id || null;
  const queryClient = useQueryClient();
  const { mutate, mutateAsync } = useMutation({
    mutationFn: (dto: Omit<IAddPaymentDTO, 'householdId'>) => paymentRepository.addPayment({ ...dto, householdId: hhId! }),
    onMutate({ amount, name, fixedPaymentId, paymentDate, categoryId }) {
      if (!hhId) return;
      const newCategory: ICategory = queryClient.getQueryData<ICategory[]>(LIST_CATEGORY_Q_KEY(hhId))?.find(cat => cat.id === categoryId) || {
        id: categoryId,
        name: '',
        color: ''
      }

      const fixedPayments = fixedPaymentId ? queryClient.getQueryData<IFixedPayment[]>(LIST_FIXED_PAYMENTS_QK(hhId)) : null;
      const newFixedPayment = fixedPayments?.find(fp => fp.id === fixedPaymentId);


      const newPayment: IPayment = {
        id: `optimistic-${++optimisticId}`,
        name: name || null,
        amount,
        paymentDate: dayjs(paymentDate),
        fixedPayment: newFixedPayment || null,
        category: newCategory

      }

      const currentSummary: IHouseholdSummary | undefined = queryClient.getQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!));

      if (currentSummary) {
        queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!), {
          totalSpent: currentSummary.totalSpent + amount,
          nonFixedSpent: currentSummary.nonFixedSpent + (fixedPaymentId ? 0 : amount),
          lastPayment: amount > 0 ? newPayment : currentSummary.lastPayment,
          todayPayments: [
            ...currentSummary.todayPayments,
            newPayment
          ]
        });
      }

      if (fixedPayments?.length && fixedPaymentId) {

        const { id, paymentDate } = newPayment;
        const updated = fixedPayments.map(payment => payment.id === fixedPaymentId
          ? { ...payment, payments: [...payment.payments, { id, amount, paymentDate }] }
          : payment);
        queryClient.setQueryData(LIST_FIXED_PAYMENTS_QK(hhId), updated);
      }

      const cRecentPayments: IPayment[] | undefined = queryClient.getQueryData(RECENT_PAYMENTS_QK(hhId!));
      if (cRecentPayments) {
        const newRecentPayments = [
          newPayment,
          ...cRecentPayments

        ]
        queryClient.setQueryData(RECENT_PAYMENTS_QK(hhId!), newRecentPayments)
      }


      return { currentSummary, fixedPayments, cRecentPayments };

    },
    onError(_error, _dto, previous) {
      if (!previous || !hhId) return;
      if (previous.fixedPayments) queryClient.setQueryData(LIST_FIXED_PAYMENTS_QK(hhId), previous.fixedPayments);
      if (previous.currentSummary) queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId), previous.currentSummary);
      if (previous.cRecentPayments) queryClient.setQueryData(RECENT_PAYMENTS_QK(hhId), previous.cRecentPayments);
    },
    onSettled() {
      queryClient.invalidateQueries({ queryKey: HOUSEHOLD_SUMMARY_Q_KEY(hhId!) })
      queryClient.invalidateQueries({ queryKey: LIST_FIXED_PAYMENTS_QK(hhId!) })
      queryClient.invalidateQueries({ queryKey: RECENT_PAYMENTS_QK(hhId!) })
      queryClient.invalidateQueries({ queryKey: EXP_PROFILE_Q_KEY })
      queryClient.invalidateQueries({ queryKey: ALL_PAYMENTS_QK(hhId!) })
    }
  });

  return {
    addPayment: mutate,
    addPaymentAsync: mutateAsync
  }
}
