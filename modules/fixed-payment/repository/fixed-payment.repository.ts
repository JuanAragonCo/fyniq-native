import { IHttpService } from "@/modules/common/model";
import { IFixedPayment } from "../models";
import { httpService } from "@/modules/common/services/http.service";
import { t } from "@juanaragon-co/transformer";
import { fixedPaymentCardTns } from "../tns";
import { CreateFPaymentDTO, DeleteFPaymentDTO, UpdateFPaymentDTO } from "../models/fixed-payment.dto";
import { sortFixedPayments } from "../utils/sort";

class FixedPaymentRepository {
  constructor(
    private readonly http: IHttpService
  ) { }

  list: (householdId: string) => Promise<IFixedPayment[]> = async (hhId) => {
    const res = await this.http.get(`/fixed-payment/${hhId}`);

    const tns = t.array(t.object(fixedPaymentCardTns));

    return tns.transform(res).sort(sortFixedPayments);

  }

  create: (dto: CreateFPaymentDTO) => Promise<void> = async (dto) => {
    await this.http.post('/fixed-payment', dto)
  }

  update: (dto: UpdateFPaymentDTO) => Promise<void> = async (dto) => {
    await this.http.patch(`/fixed-payment/${dto.id}`, dto);
  }

  remove: (dto: DeleteFPaymentDTO) => Promise<void> = async (dto) => {
    await this.http.delete(`/fixed-payment/${dto.id}`)
  }
}

export const fixedPaymentRepository = new FixedPaymentRepository(
  httpService
);
