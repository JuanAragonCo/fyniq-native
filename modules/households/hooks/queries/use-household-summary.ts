import { useQuery } from "@tanstack/react-query";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "../../const";
import { householdRepository } from "../../repositories";
import { useGlobalState } from "@/modules/common/state";
import { HouseholdId } from "../../models/household.model";

export function useHouseholdSummaryQ(defaultHousehold?: HouseholdId) {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = defaultHousehold || household?.id || null;
  const { data, error, refetch, isPending } = useQuery({
    queryKey: HOUSEHOLD_SUMMARY_Q_KEY(hhId!),
    queryFn: () => householdRepository.summary(hhId!),
    enabled: !!hhId
  });

  if (error) {
    console.error({summaryError: error});
  }

  return {
    error, refetch, isPending,
    summary: data
  }

}
