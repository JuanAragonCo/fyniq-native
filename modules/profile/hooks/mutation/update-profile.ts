import { useMutation, useQueryClient } from "@tanstack/react-query";
import { profileRepository } from "../../repositories/profile.repository";
import { IExperienceProfile } from "../../models";
import { EXP_PROFILE_Q_KEY } from "../../const";

export function useUpdateProfileM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: profileRepository.updateProfile,
    onMutate(dto) {
      const profile = client.getQueryData<IExperienceProfile>(EXP_PROFILE_Q_KEY);
      if (!profile) return;

      client.setQueryData<IExperienceProfile>(EXP_PROFILE_Q_KEY, {
        ...profile,
        user: {
          ...profile.user,
          firstName: dto.firstName || profile.user.firstName,
          lastName: dto.lastName || profile.user.lastName
        }
      });
    },
    onSettled() {
      client.invalidateQueries({ queryKey: EXP_PROFILE_Q_KEY })
    }

  })

  return { updateProfile: mutateAsync }
}
