import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expendingLimitRepo } from "../../repository";
import { useGlobalState } from "@/modules/common/state";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";
import { IExpendingLimit } from "../../models/expending-limit.model";

export function useUpdateLimitM() {
  const hh = useGlobalState(s => s.selectedHousehold);
  const hhId = hh?.id || null;

  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: expendingLimitRepo.update,
    onMutate(vars) {
      if (!hhId) return {};

      const current = client.getQueryData<IExpendingLimit[]>(LIST_EXPENDING_LIMIT_QK(hhId));

      if (current) {
        client.setQueryData(
          LIST_EXPENDING_LIMIT_QK(hhId),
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
    onSettled() {
      if (!hhId) return {}
      client.invalidateQueries({queryKey: LIST_EXPENDING_LIMIT_QK(hhId)})
    }
  });

  return { update: mutateAsync }
}
