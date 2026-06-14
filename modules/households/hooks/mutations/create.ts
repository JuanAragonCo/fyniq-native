import { useMutation, useQueryClient } from "@tanstack/react-query";
import { householdRepository } from "../../repositories";
import { HOUSEHOLDS_Q_KEY } from "../../const";
import { IHousehold } from "../../models";
import dayjs from "dayjs";

export function useCreateHouseholdM() {
  const client = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: householdRepository.create,
    onMutate: async (newHouse) => {
      client.setQueryData<IHousehold[]>(
        HOUSEHOLDS_Q_KEY,
        (data) => {
          if (!data) return;
          return [...data, {
            ...newHouse,
            members: [],
            id: 'mokc-id',
            updatedAt: dayjs(),
            lastExecution: dayjs()
          }]
        }
      )
    },
    onSettled: () => {
      client.invalidateQueries({ queryKey: HOUSEHOLDS_Q_KEY })
    }
  });

  return {
    create: mutateAsync,
    isLoading: isPending
  }
}
