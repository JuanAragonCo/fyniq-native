import { IHttpService } from "@/modules/common/model";
import { IFixedPayment } from "../models";
import { httpService } from "@/modules/common/services/http.service";
import { t } from "@juanaragon-co/transformer";

class FixedPaymentRepository {
  constructor(
    private readonly http: IHttpService
  ) { }

  list: (householdId: string) => Promise<IFixedPayment[]> = async (hhId) => {
    const res = await this.http.get(`/fixed-payment/${hhId}`);

    const tns = t.array(t.object({
      id: t.string('id'),
      amount: t.number('amount'),
      reference: t.nullableString('reference'),
      url: t.nullableString('url'),
      category: t.object({
        name: t.string('name'),
        id: t.string('id')
      }, { key: 'category' }),
      name: t.string('name'),
      isPayed: t.boolean('isPayed')
    }));

    return tns.transform(res);

  }
}

export const fixedPaymentRepository = new FixedPaymentRepository(
  httpService
);
