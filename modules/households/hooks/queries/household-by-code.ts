import { useQuery } from "@tanstack/react-query";
import { HOUSEHOLD_CODE_Q_KEY } from "../../const";
import { householdRepository } from "../../repositories";
import { AxiosError } from "axios";

export function useHouseholdByCodeQ(code: string | null) {
  const { data, error, isLoading } = useQuery({
    queryKey: HOUSEHOLD_CODE_Q_KEY(code),
    queryFn: () => householdRepository.detailByCode({code: code!}),
    enabled: !!code,
    retry(failureCount, error: AxiosError) {
      if (error.status === 400) return false;
      return failureCount < 2
    },
  });

  return {household: data, error, isLoading}
}
