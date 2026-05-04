import { useQuery } from "@tanstack/react-query";
import { RECENT_PAYMENTS_QK } from "../../const/query";
import { useGlobalState } from "@/modules/common/state";
import { paymentRepository } from "../../repositories/payment.repository";

export function useRecentPaymentsQ() {
  const hh = useGlobalState(s => s.selectedHousehold);
  const hhId = hh?.id;
  const { data, error } = useQuery({
    queryKey: RECENT_PAYMENTS_QK(hhId!),
    queryFn: () => paymentRepository.recentPayments(hhId!),
    enabled: !!hhId,
  });

  if (error) console.error({recentPayments: error})

  return {
    recentPayments: data
  }
}
