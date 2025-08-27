import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../../service";
import { AUTH_Q_KEY } from "../../const";

export function useLoginM() {
  const queryClient = useQueryClient();
  const { mutateAsync, error, isPending } = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      queryClient.setQueryData(AUTH_Q_KEY, data)
    },
    onError: () => {
      queryClient.setQueryData(AUTH_Q_KEY, null)
    }
  });

  return {
    login: mutateAsync,
    error,
    isPending
  }
}
