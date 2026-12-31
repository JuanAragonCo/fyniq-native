import { useQuery } from "@tanstack/react-query";
import { LIST_CATEGORY_Q_KEY } from "../../const";
import { useGlobalState } from "@/modules/common/state";
import { categoryRepository } from "../../repositories";
import { HouseholdId } from "@/modules/households/models/household.model";

export function useListCategoryQ(defaultHHId: HouseholdId | null) {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = defaultHHId || household?.id || null
  const { data, error, refetch, isPending } = useQuery({
    queryKey: LIST_CATEGORY_Q_KEY(hhId!),
    queryFn: () => categoryRepository.list(hhId!),
    enabled: !!hhId
  });

  if (error)
    console.error({category: error})

  return {
    error, refetch, isPending,
    categories: data
  }
}
