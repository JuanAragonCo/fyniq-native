import { IHttpService } from "@/modules/common/model";
import { IFixedPaymentCard } from "../models";
import { httpService } from "@/modules/common/services/http.service";
import { t } from "@juanaragon-co/transformer";
import { fixedPaymentCardTns } from "../tns";

class FixedPaymentRepository {
  constructor(
    private readonly http: IHttpService
  ) { }

  list: (householdId: string) => Promise<IFixedPaymentCard[]> = async (hhId) => {
    const res = await this.http.get(`/fixed-payment/${hhId}`);

    const tns = t.array(t.object(fixedPaymentCardTns));

    return tns.transform(res);

  }
}

export const fixedPaymentRepository = new FixedPaymentRepository(
  httpService
);
