import { httpService } from "@/modules/common/services/http.service";
import { IAddPaymentDTO } from "../models";
import { IHttpService } from "@/modules/common/model";

class PaymentRepository {

  constructor(private readonly rest: IHttpService){}

  addPayment: (dto: IAddPaymentDTO) => Promise<void> = async (dto) => {
    await this.rest.post('/payments', dto);
  }
}

export const paymentRepository = new PaymentRepository(
  httpService
);
