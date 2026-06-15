import { useInfiniteQuery } from "@tanstack/react-query";
import { ALL_PAYMENTS_QK, Filters } from "../../const/query";
import { useGlobalState } from "@/modules/common/state";
import { paymentRepository } from "../../repositories/payment.repository";

const ITEM_COUNT = 10;

export function useListAllPaymentsQ(hhId: string | null, filters?: Filters) {
  const selectedHousehold = useGlobalState(s => s.selectedHousehold);
  const id = hhId || selectedHousehold!.id;
  const { data, fetchNextPage, error, isFetching } = useInfiniteQuery({
    queryKey: ALL_PAYMENTS_QK(id, filters),
    queryFn: async ({ pageParam }) => 
      paymentRepository.listAll({
        hhId: id,
        skip: pageParam,
        select: ITEM_COUNT,
        search: filters?.search || undefined,
        fixedPaymentId: filters?.fixedPaymentId || undefined,
        categoryId: filters?.categoryId || undefined
      })
    ,
    initialPageParam: 0,
    getNextPageParam(lastPage) {
      if (!lastPage.hasMore) return null;
      return lastPage.nextCursor;
    },
  });

  if (error) console.error({ listPayments: error })

  return { paymentsPage: data, fetchNextPage, isFetching }
}
