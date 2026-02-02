import { httpService } from "@/modules/common/services/http.service";
import { IAddPaymentDTO, IPayment } from "../models";
import { IHttpService } from "@/modules/common/model";
import { t } from "@juanaragon-co/transformer";
import { paymentTns } from "../tns";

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
}

export const paymentRepository = new PaymentRepository(
  httpService
);
