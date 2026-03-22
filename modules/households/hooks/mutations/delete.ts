import { useMutation, useQueryClient } from "@tanstack/react-query";
import { householdRepository } from "../../repositories";
import { HOUSEHOLDS_Q_KEY } from "../../const";

export function useHouseholdDeleteM() {
  const client = useQueryClient();
  const { mutateAsync, isPending } = useMutation({
    mutationFn: householdRepository.delete,
    onSettled() {
      client.invalidateQueries({queryKey: HOUSEHOLDS_Q_KEY});
    }
  })

  return { deleteHousehold: mutateAsync, isDeleting: isPending };
}
