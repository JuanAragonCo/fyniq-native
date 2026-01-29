import { useQuery } from "@tanstack/react-query";
import { LIST_FIXED_PAYMENTS_QK } from "../../const";
import { useGlobalState } from "@/modules/common/state";
import { fixedPaymentRepository } from "../../repository";

export function useListFixedPaymentsQ() {
  const hh = useGlobalState(s => s.selectedHousehold);
  const hhId = hh?.id;

  const { data, error } = useQuery({
    queryKey: LIST_FIXED_PAYMENTS_QK(hhId!),
    queryFn: () => fixedPaymentRepository.list(hhId!),
    enabled: !!hhId
  })

  if (error) console.error({error})

  return {
    fixedPayments: data
  }
}
