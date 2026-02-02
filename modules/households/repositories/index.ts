import { IHttpService } from "@/modules/common/model";
import { IHousehold } from "../models";
import { t } from "@juanaragon-co/transformer";
import { httpService } from "@/modules/common/services/http.service";
import { IHouseholdSummary } from "../models/household-summary.model";
import { NoId } from "@/modules/common/utils/types";
import { paymentTns } from "@/modules/payments/tns";

class HouseholdRepository {

  constructor(private readonly httpService : IHttpService) {}

  list : () => Promise<IHousehold[]>  = async () => {
    const response = await this.httpService.get('/households');

    const transformer = t.array(t.object({
      id: t.string('id'),
      name: t.string('name'),
      image: t.nullableString('image')
    }))
    return transformer.transform(response);
  }

  create: (household: NoId<IHousehold>) => Promise<IHousehold> = async (household) => {
    const response = await this.httpService.post('/households', {
      name: household.name,
      image: household.image
    })
    const transformer = t.object({
      id: t.string('id'),
      name: t.string('name'),
      image: t.nullableString('image')
    });

    return transformer.transform(response);

  }

  summary = async (householdId: string) : Promise<IHouseholdSummary> => {

    const response = await this.httpService.get(`/households/summary/${householdId}`);

    const tns = t.object({
      nonFixedSpent: t.number('nonFixedSpent'),
      totalSpent: t.number('amountSpent'),
      lastPayment: t.nullableObject(paymentTns, {key: 'lastPayment'}),
    });

    return tns.transform(response)
  }

}

export const householdRepository = new HouseholdRepository(httpService);
