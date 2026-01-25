import { IHttpService } from "@/modules/common/model";
import { httpService } from "@/modules/common/services/http.service";
import { IExpendingLimit } from "../models/expending-limit.model";
import { t } from "@juanaragon-co/transformer";

class ExpendingLimitRepo {

  constructor(
    private readonly http: IHttpService
  ) {}

  list: (householdId: string) => Promise<IExpendingLimit[]> = async (hhId) => {
    const res = await this.http.get(`/expending-limit/${hhId}`)
    const tns = t.array(t.object({
      id: t.string('id'),
      name: t.nullableString('name'),
      color: t.string('color'),
      amount: t.number('amount')
    }));
    return tns.transform(res);
  }

}

export const expendingLimitRepo = new ExpendingLimitRepo(httpService);
