import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fixedPaymentRepository } from "../../repository";
import { DeleteFPaymentDTO } from "../../models/fixed-payment.dto";
import { LIST_FIXED_PAYMENTS_QK } from "../../const";
import { IFixedPayment } from "../../models";

export function useDeleteFPM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: (dto : DeleteFPaymentDTO & {householdId: string}) => fixedPaymentRepository.remove(dto),
    onMutate(dto) {
      const payments = client.getQueryData<IFixedPayment[]>(LIST_FIXED_PAYMENTS_QK(dto.householdId));
      if (!payments) return;

      const newData = payments.filter(payment => payment.id !== dto.id);
      client.setQueryData(LIST_FIXED_PAYMENTS_QK(dto.householdId), newData);
    },
    onSettled(_vars, _error, dto) {
      client.invalidateQueries({queryKey: LIST_FIXED_PAYMENTS_QK(dto.householdId)})
    }
  });

  return {
    deletePayment: mutateAsync
  }
}
