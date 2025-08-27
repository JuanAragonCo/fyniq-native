import { useQuery } from "@tanstack/react-query";
import { AUTH_Q_KEY } from "../../const";
import { authService } from "../../service";
import { IProfile } from "@/modules/profile/models";

/**
 * Validates user session if exists
 * @returns IUser if session valid, null if invalid,
 * or undefined if fetching
 */
export function useAuthValidationQ(): {data: IProfile | undefined | null} {
  const { data } = useQuery({
    queryKey: AUTH_Q_KEY,
    queryFn: authService.validate
  });

  return {
    data
  }

}
