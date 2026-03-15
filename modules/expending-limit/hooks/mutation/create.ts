import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expendingLimitRepo } from "../../repository";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";
import { IExpendingLimit } from "../../models/expending-limit.model";

export function useCreateLimitM() {
  const client = useQueryClient();
  const { mutateAsync, error } = useMutation({
    mutationFn: expendingLimitRepo.create,
    onMutate(vars) {
      const current : IExpendingLimit[] = client.getQueryData(LIST_EXPENDING_LIMIT_QK(vars.householdId)) || []

      const newLimit : IExpendingLimit = {
        id: 'mock-id',
        name: vars.name,
        amount: vars.amount,
        color: vars.color
      }

      client.setQueryData(
        LIST_EXPENDING_LIMIT_QK(vars.householdId),
        [ ...current, newLimit ]
      );

      return {limits: current}

    },
    onSettled(_data, _error, vars) {
      client.invalidateQueries({
        queryKey: LIST_EXPENDING_LIMIT_QK(vars.householdId)
      });
    }
  });

  if (error) console.log({error})

  return {
    create: mutateAsync
  }
}
