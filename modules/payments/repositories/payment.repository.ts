import { httpService } from "@/modules/common/services/http.service";
import { IAddPaymentDTO, IPayment } from "../models";
import { IHttpService } from "@/modules/common/model";
import { t } from "@juanaragon-co/transformer";
import { paymentTns } from "../tns";
import { DeletePaymentDTO } from "../models/payment.dto";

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
}

export const paymentRepository = new PaymentRepository(
  httpService
);
