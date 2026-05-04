import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expendingLimitRepo } from "../../repository";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";
import { IExpendingLimit } from "../../models/expending-limit.model";

export function useUpdateLimitM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: (params: Parameters<typeof expendingLimitRepo.update>[0] & {householdId?: string}) => expendingLimitRepo.update(params),
    onMutate(vars) {
      if (!vars.householdId) return;
      const current = client.getQueryData<IExpendingLimit[]>(LIST_EXPENDING_LIMIT_QK(vars.householdId));

      if (current) {
        client.setQueryData(
          LIST_EXPENDING_LIMIT_QK(vars.householdId),
          current.map(limit => {
            if (limit.id === vars.id) {
              return vars
            } else {
              return limit
            }
          })
        )
      }

    },
    onSettled(_data, _error, vars) {
      if (!vars.householdId) return {}
      client.invalidateQueries({queryKey: LIST_EXPENDING_LIMIT_QK(vars.householdId)})
    },
    onError(error) {
      console.log({error})
    }
  });

  return { update: mutateAsync }
}
