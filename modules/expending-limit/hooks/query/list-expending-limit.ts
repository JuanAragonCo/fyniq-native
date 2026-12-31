import { useGlobalState } from "@/modules/common/state";
import { useQuery } from "@tanstack/react-query";
import { LIST_EXPENDING_LIMIT_QK } from "../../const";
import { expendingLimitRepo } from "../../repository";

export function useListExpendingLimitQ(householdId: string | null) {
  const hh = useGlobalState(s => s.selectedHousehold);
  const hhId = householdId || hh?.id || null;

  const { data, error, refetch, isPending } = useQuery({
    queryKey: LIST_EXPENDING_LIMIT_QK(hhId!),
    queryFn: () => expendingLimitRepo.list(hhId!),
    enabled: !!hhId
  });

  if (error)
    console.log({error})

  return {
    error, refetch, isPending,
    expendingLimits: data
  }

}
