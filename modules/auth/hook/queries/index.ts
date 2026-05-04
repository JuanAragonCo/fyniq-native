import { useQuery } from "@tanstack/react-query";
import { AUTH_Q_KEY } from "../../const";
import { authService } from "../../service";
import { IProfile } from "@/modules/profile/models";
import { logger } from "@/modules/common/services/logger.service";

/**
 * Validates user session if exists
 * @returns IUser if session valid, null if invalid,
 * or undefined if fetching
 */
export function useAuthValidationQ(): {data: IProfile | undefined | null} {
  const { data, error } = useQuery({
    queryKey: AUTH_Q_KEY,
    queryFn: authService.validate,
  });

  if (error) {
    logger.error({authenticationError: error})
  }
  logger.debug({authenticationData: data})

  return {
    data
  }

}
