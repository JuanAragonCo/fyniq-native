import { useMutation, useQueryClient } from "@tanstack/react-query";
import { householdRepository } from "../../repositories";
import { HOUSEHOLDS_Q_KEY } from "../../const";
import { IHousehold } from "../../models";

export function useLeaveHouseholdM() {
  const client = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: householdRepository.leave,
    onSuccess(_response, {id}) {
      const households = client.getQueryData<IHousehold[]>(HOUSEHOLDS_Q_KEY);
      if (!households) return;

      const newData = households.filter(household => household.id !== id)
      client.setQueryData(HOUSEHOLDS_Q_KEY, newData);
    },
    onSettled() {
      client.invalidateQueries({queryKey: HOUSEHOLDS_Q_KEY})
    }
  });

  return { leaveHousehold: mutateAsync, isLeaving: isPending }
}
