import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expendingLimitRepo } from "../../repository";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";

export function useCreateLimitM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: expendingLimitRepo.create,
    onSuccess: (_response, dto) => client.invalidateQueries({ queryKey: LIST_EXPENDING_LIMIT_QK(dto.householdId) }),
  });

  return { create: mutateAsync };
}
