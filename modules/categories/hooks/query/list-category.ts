import { useQuery } from "@tanstack/react-query";
import { LIST_CATEGORY_Q_KEY } from "../../const";
import { useGlobalState } from "@/modules/common/state";
import { categoryRepository } from "../../repositories";

export function useListCategoryQ() {
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = household?.id || null
  const { data, error } = useQuery({
    queryKey: LIST_CATEGORY_Q_KEY(hhId!),
    queryFn: () => categoryRepository.list(hhId!),
    enabled: !!hhId
  });

  if (error)
    console.error({category: error})

  return {
    categories: data
  }
}
