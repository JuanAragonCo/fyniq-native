import { useQuery } from "@tanstack/react-query";
import { EXP_PROFILE_Q_KEY } from "../../const";
import { profileRepository } from "../../repositories/profile.repository";

export function useExpProfileQ() {
  const { data } = useQuery({
    queryKey: EXP_PROFILE_Q_KEY,
    queryFn: profileRepository.getProfile
  });

  return { profileExp: data }
}
