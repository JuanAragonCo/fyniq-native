import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expendingLimitRepo } from "../../repository";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";

export function useDeleteLimitM(householdId: string) {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: expendingLimitRepo.delete,
    onSuccess: () => client.invalidateQueries({ queryKey: LIST_EXPENDING_LIMIT_QK(householdId) }),
  });

  return { delete: mutateAsync };
}
