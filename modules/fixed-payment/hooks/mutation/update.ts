import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fixedPaymentRepository } from "../../repository";
import { LIST_FIXED_PAYMENTS_QK } from "../../const";

export function useUpdateFPM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: fixedPaymentRepository.update,
    onSuccess: (_response, dto) => client.invalidateQueries({ queryKey: LIST_FIXED_PAYMENTS_QK(dto.householdId) }),
  });

  return { update: mutateAsync };
}
