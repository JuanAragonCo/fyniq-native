import { useQuery } from "@tanstack/react-query";
import { HOUSEHOLDS_Q_KEY } from "../../const";
import { householdRepository } from "../../repositories";

export function useHouseholdsQ() {
  const { data } = useQuery({
    queryKey: HOUSEHOLDS_Q_KEY,
    queryFn: householdRepository.list
  })

  return {
    households: data
  }
}
