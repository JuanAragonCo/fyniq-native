import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fixedPaymentRepository } from "../../repository";
import { LIST_FIXED_PAYMENTS_QK } from "../../const";

export function useFPaymentM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: fixedPaymentRepository.create,
    onSuccess: (_response, dto) => client.invalidateQueries({ queryKey: LIST_FIXED_PAYMENTS_QK(dto.householdId) }),
  });

  return { createFPayment: mutateAsync };
}
