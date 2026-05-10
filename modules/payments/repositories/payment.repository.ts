import { httpService } from "@/modules/common/services/http.service";
import { IAddPaymentDTO, IPayment } from "../models";
import { IHttpService } from "@/modules/common/model";
import { t } from "@juanaragon-co/transformer";
import { paymentTns } from "../tns";
import { DeletePaymentDTO, ListPaymentsDTO } from "../models/payment.dto";
import { IPagination } from "@/modules/common/model/pagination.model";

class PaymentRepository {

  constructor(private readonly rest: IHttpService) { }

  addPayment: (dto: IAddPaymentDTO) => Promise<void> = async (dto) => {
    await this.rest.post('/payments', dto);
  }

  recentPayments: (householdId: string) => Promise<IPayment[]> = async (hhId) => {
    const res = await this.rest.get(`/payments/recent/${hhId}`);

    const tns = t.array(t.object(paymentTns));

    return tns.transform(res);
  }

  deletePayment: (dto: DeletePaymentDTO) => Promise<void> = async ({id, hhId}) => {
    await this.rest.delete(`/payments/${hhId}/${id}`)
  }

  listAll: (dto: ListPaymentsDTO) => Promise<IPagination<IPayment[]>> = async ({hhId, select, skip}) => {
    const response = await this.rest.get(`/payments/${hhId}?select=${select}&skip=${skip}`)

    const tns = t.object({
      data: t.array(t.object(paymentTns), {key: 'data'}),
      nextCursor: t.number('nextCursor'),
      hasMore: t.boolean('hasMore')
    });

    return tns.transform(response);
  }
}

export const paymentRepository = new PaymentRepository(
  httpService
);
