import { useMutation, useQueryClient } from "@tanstack/react-query";
import { householdRepository } from "../../repositories";
import { HOUSEHOLDS_Q_KEY } from "../../const";
import { IHousehold } from "../../models";

export function useModifyHouseholdM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: householdRepository.modify,
    onSuccess(_response, vars) {
      const households = client.getQueryData<IHousehold[]>(HOUSEHOLDS_Q_KEY)
      if (households?.length) {
        client.setQueryData(
          HOUSEHOLDS_Q_KEY,
          households.map(household => {
            if (household.id === vars.id) {
              return {
                ...household,
                name: vars.name
              }
            } else {
              return household
            }
          })
        )

      }
    },
    onSettled() {
      client.invalidateQueries({queryKey: HOUSEHOLDS_Q_KEY})
    }
  });

  return {
    modify: mutateAsync
  }
}
