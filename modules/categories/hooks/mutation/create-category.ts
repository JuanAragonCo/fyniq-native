import { useMutation, useQueryClient } from "@tanstack/react-query";
import { categoryRepository } from "../../repositories";
import { HouseholdId } from "@/modules/households/models/household.model";
import { useGlobalState } from "@/modules/common/state";
import { CreateCategoryDTO } from "../../models/category.dto";
import { LIST_CATEGORY_Q_KEY } from "../../const";
import { ICategory } from "../../models";

export function useCreateCategoryM(defaultHhId: HouseholdId | null) {
  const client = useQueryClient();
  const household = useGlobalState(s => s.selectedHousehold);
  const hhId = defaultHhId || household?.id || null
  const { mutateAsync } = useMutation({
    mutationFn: (dto: Omit<CreateCategoryDTO, 'householdId'>) => categoryRepository.create({ ...dto, householdId: hhId! }),
    onMutate({ name, color }) {
      const currentCategories: ICategory[] | undefined = client.getQueryData(LIST_CATEGORY_Q_KEY(hhId!))

      const newCategory: ICategory = {
        id: 'mock-id',
        name,
        color,
      }

      if (currentCategories) {
        client.setQueryData(
          LIST_CATEGORY_Q_KEY(hhId!),
          [...currentCategories, newCategory]
        )
      }
    },
    onSettled() {
      client.invalidateQueries({queryKey: LIST_CATEGORY_Q_KEY(hhId!)})
    }
  });

  return {
    create: mutateAsync
  }
}
