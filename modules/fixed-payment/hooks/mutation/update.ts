import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fixedPaymentRepository } from "../../repository";
import { IFixedPayment } from "../../models";
import { LIST_FIXED_PAYMENTS_QK } from "../../const";
import _ from 'lodash';

export function useUpdateFPM() {
  const client = useQueryClient();
  const { mutateAsync } = useMutation({
    mutationFn: fixedPaymentRepository.update,
    onMutate(dto) {
      console.log({dto})
      const fPayments = client.getQueryData<IFixedPayment[]>(LIST_FIXED_PAYMENTS_QK(dto.householdId));

      if (!fPayments) return;

      const newData = fPayments.map(fPayment => {
        if (fPayment.id !== dto.id) return fPayment;
        return _.merge(fPayment, dto)
      });

      client.setQueryData(
        LIST_FIXED_PAYMENTS_QK(dto.householdId),
        newData
      );
    },
    onSettled(_data, _error, dto) {
      client.invalidateQueries(
        {queryKey: LIST_FIXED_PAYMENTS_QK(dto.householdId)}
      )
    }
  });

  return {
    update: mutateAsync
  }
}
