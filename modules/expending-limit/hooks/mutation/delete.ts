import { useMutation, useQueryClient } from "@tanstack/react-query";
import { expendingLimitRepo } from "../../repository";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";
import { IExpendingLimit } from "../../models/expending-limit.model";
import { useGlobalState } from "@/modules/common/state";

export function useDeleteLimitM() {
  const hh = useGlobalState(s => s.selectedHousehold);
  const hhId = hh?.id || null;
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: expendingLimitRepo.delete,
    onMutate(vars) {
      if (!hhId) return {};

      const current = client.getQueryData<IExpendingLimit[]>(LIST_EXPENDING_LIMIT_QK(hhId));

      if (current) {
        client.setQueryData(
          LIST_EXPENDING_LIMIT_QK(hhId),
          current.filter(limit => limit.id !== vars.id)
        )

      }

      return {limits: current}

    },
    onSettled() {
      if (!hhId) return {}
      client.invalidateQueries({queryKey: LIST_EXPENDING_LIMIT_QK(hhId)})
    }
  });

  return {
    delete: mutateAsync
  }
}
