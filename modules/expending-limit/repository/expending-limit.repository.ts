import { IHttpService } from "@/modules/common/model";
import { httpService } from "@/modules/common/services/http.service";
import { IExpendingLimit } from "../models/expending-limit.model";
import { t } from "@juanaragon-co/transformer";
import { CreateLimitDTO, DeleteLimitDTO, UpdateLimitDTO } from "../models/expending-limit.dto";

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

  create: (dto : CreateLimitDTO) => Promise<void> = async (dto) => {
    await this.http.post('/expending-limit', dto);
  }

  update: (dto: UpdateLimitDTO) => Promise<void> = async ({id, name, amount, color}) => {
    await this.http.patch(`/expending-limit/${id}`, {name, amount, color});
  }

  delete: (dto: DeleteLimitDTO) => Promise<void> = async ({id}) => {
    await this.http.delete(`/expending-limit/${id}`);
  }

}

export const expendingLimitRepo = new ExpendingLimitRepo(httpService);
