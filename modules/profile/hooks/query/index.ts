import { useQuery } from '@tanstack/react-query';
import { profileRepository } from '../../repositories/profile.repository';
import { HttpError } from '@/modules/common/utils/errors';
export function useProfileQ() {
  const { data, isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: profileRepository.getUser,
    retry: (retries, error) => {
      if (error instanceof HttpError && error.status === 401) {
        console.log(true, {error})
        return false;
      } else {
        console.log(false, {error})
        return retries < 3
      }
    }
  })

  return {
    profile: data,
    isLoading
  }

}
