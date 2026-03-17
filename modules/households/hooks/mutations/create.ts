import { useMutation, useQueryClient } from "@tanstack/react-query";
import { householdRepository } from "../../repositories";
import { HOUSEHOLDS_Q_KEY } from "../../const";
import { IHousehold } from "../../models";

export function useCreateHouseholdM() {
  const client = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: householdRepository.create,
    onMutate: async (newHouse) => {
      client.setQueryData(HOUSEHOLDS_Q_KEY, (data: IHousehold[]) => {
        return [...data, newHouse]
      })
    },
    onSettled: () => {
      client.invalidateQueries({queryKey: HOUSEHOLDS_Q_KEY})
    }
  });

  return {
    create: mutateAsync,
    isLoading: isPending
  }
}
