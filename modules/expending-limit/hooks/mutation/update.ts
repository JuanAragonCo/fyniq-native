import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expendingLimitRepo } from "../../repository";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";

export function useUpdateLimitM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: (params: Parameters<typeof expendingLimitRepo.update>[0] & {householdId: string}) => expendingLimitRepo.update(params),
    onSuccess: (_response, dto) => client.invalidateQueries({ queryKey: LIST_EXPENDING_LIMIT_QK(dto.householdId) }),
  });

  return { update: mutateAsync };
}
