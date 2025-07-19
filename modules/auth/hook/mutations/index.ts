import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService } from "../../service";

export function useLoginM() {
  const qClient = useQueryClient();
  const { mutateAsync, error, isPending } = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      console.log({data})
    },
    onError: console.log
  });

  return {
    login: mutateAsync,
    error,
    isPending
  }
}
