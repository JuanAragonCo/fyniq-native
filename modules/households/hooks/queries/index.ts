import { useQuery } from "@tanstack/react-query";
import { HOUSEHOLDS_Q_KEY } from "../../const";
import { householdRepository } from "../../repositories";

export function useHouseholdsQ() {
  const { data, error, refetch, isPending } = useQuery({
    queryKey: HOUSEHOLDS_Q_KEY,
    queryFn: householdRepository.list
  })

  if (error) console.error({households: error})

  return {
    error, refetch, isPending,
    households: data
  }
}
