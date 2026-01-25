import { useGlobalState } from "@/modules/common/state";
import { useQuery } from "@tanstack/react-query";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";
import { expendingLimitRepo } from "../../repository";

export function useListExpendingLimitQ() {
  const hh = useGlobalState(s => s.selectedHousehold);
  const hhId = hh?.id;

  const { data, error } = useQuery({
    queryKey: LIST_EXPENDING_LIMIT_QK(hhId!),
    queryFn: () => expendingLimitRepo.list(hhId!),
    enabled: !!hhId
  });

  if (error)
    console.log({error})

  return {
    expendingLimits: data
  }

}
