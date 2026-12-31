import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fixedPaymentRepository } from "../../repository";
import { DeleteFPaymentDTO } from "../../models/fixed-payment.dto";
import { LIST_FIXED_PAYMENTS_QK } from "../../const";

export function useDeleteFPM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: (dto : DeleteFPaymentDTO & {householdId: string}) => fixedPaymentRepository.remove(dto),
    onSuccess: (_response, dto) => client.invalidateQueries({ queryKey: LIST_FIXED_PAYMENTS_QK(dto.householdId) }),
  });

  return { deletePayment: mutateAsync };
}
