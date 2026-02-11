import { useQuery } from "@tanstack/react-query";
import { HOUSEHOLD_SUMMARY_Q_KEY } from "../../const";
import { householdRepository } from "../../repositories";
import { useGlobalState } from "@/modules/common/state";
import { IHousehold } from "../../models";

export function useHouseholdSummaryQ(defaultHousehold?: IHousehold) {
  const stateHousehold = useGlobalState(s => s.selectedHousehold);
  const household = defaultHousehold || stateHousehold;
  const hhId = household?.id || null;
  const { data, error } = useQuery({
    queryKey: HOUSEHOLD_SUMMARY_Q_KEY(hhId!),
    queryFn: () => householdRepository.summary(hhId!),
    enabled: !!hhId
  });

  if (error) {
    console.error({summaryError: error});
  }

  return {
    summary: data
  }

}
