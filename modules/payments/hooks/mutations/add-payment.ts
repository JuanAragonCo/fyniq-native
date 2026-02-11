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
import { ICategory } from "@/modules/categories/models";
import { LIST_CATEGORY_Q_KEY } from "@/modules/categories/const";

export function useAddPaymentM() {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = household?.id || null;
  const queryClient = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: (dto: Omit<IAddPaymentDTO, 'householdId'>) => paymentRepository.addPayment({ ...dto, householdId: hhId! }),
    onMutate({ amount, name, fixedPaymentId, paymentDate, categoryId }) {
      const newCategory : ICategory = queryClient.getQueryData<ICategory[]>(LIST_CATEGORY_Q_KEY(hhId!))?.find(cat => cat.id === categoryId) || {
        id: categoryId,
        name: '',
        color: null
      }

      const newFixedPayment : IFixedPayment | null = fixedPaymentId ? {
        id: fixedPaymentId,
        amount: 0,
        reference: null,
        url: null,
        category: newCategory,
        name: '',
        cron: '',
        lastPaymentDate: null,
        isPayed: true
      } : null


      const newPayment : IPayment = {
        id: 'mock-id',
        name: name || null,
        amount,
        paymentDate: dayjs(paymentDate) || null,
        fixedPayment: newFixedPayment,
        category: newCategory

      }

      const currentSummary: IHouseholdSummary | undefined = queryClient.getQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!));

      if (currentSummary) {
        queryClient.setQueryData(HOUSEHOLD_SUMMARY_Q_KEY(hhId!), {
          totalSpent: currentSummary.totalSpent + amount,
          lastPayment: newPayment
        });
      }

      const cFixedPayments: IFixedPayment[] | undefined = queryClient.getQueryData(LIST_FIXED_PAYMENTS_QK(hhId!))

      if (cFixedPayments?.length && fixedPaymentId) {

        const newFixedPayments = cFixedPayments.map(payment => ({
          ...newFixedPayment,
          isPayed: payment.id === fixedPaymentId || payment.isPayed
        }));

        queryClient.setQueryData(LIST_FIXED_PAYMENTS_QK(hhId!), newFixedPayments);

      }

      const cRecentPayments: IPayment[] | undefined = queryClient.getQueryData(RECENT_PAYMENTS_QK(hhId!));
      if (cRecentPayments) {
        const newRecentPayments = [
          newPayment,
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
