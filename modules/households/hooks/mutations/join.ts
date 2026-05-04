import { useMutation } from "@tanstack/react-query";
import { householdRepository } from "../../repositories";

export function useJoinHouseholdM() {
  const { mutateAsync, isPending } = useMutation({
    mutationFn: householdRepository.join
  })

  return { join: mutateAsync, isJoining: isPending }
}
