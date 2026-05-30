import { IHttpService } from "@/modules/common/model";
import { IHousehold, IShortHousehold } from "../models";
import { t } from "@juanaragon-co/transformer";
import { httpService } from "@/modules/common/services/http.service";
import { IHouseholdSummary } from "../models/household-summary.model";
import { paymentTns } from "@/modules/payments/tns";
import { householdTns, shortHouseholdTns } from "../tns";
import { CreateHouseholdDTO, DeleteHouseholdDTO, HouseholdByCodeDTO, JoinHouseholdDTO, LeaveHouseholdDTO, ModifyHouseholdDTO } from "../models/household.dto";

class HouseholdRepository {

  constructor(private readonly httpService: IHttpService) { }

  leave: (dto: LeaveHouseholdDTO) => Promise<void> = async ({id}) => {
    await this.httpService.post(`/households/leave/${id}`)

  }

  list: () => Promise<IHousehold[]> = async () => {
    const response = await this.httpService.get('/households');

    const transformer = t.array(t.object(householdTns))
    return transformer.transform(response);
  }

  create: (household: CreateHouseholdDTO) => Promise<IHousehold> = async (household) => {
    const response = await this.httpService.post('/households', {
      name: household.name,
      image: household.image,
      cron: household.cron
    })
    const transformer = t.object(householdTns);

    return transformer.transform(response);

  }

  summary = async (householdId: string): Promise<IHouseholdSummary> => {

    const tzOffset = new Date().getTimezoneOffset();
    const response = await this.httpService.get(`/households/summary/${householdId}?tzOffset=${tzOffset}`);
    console.log({response: response})

    const tns = t.object({
      nonFixedSpent: t.number('nonFixedSpent'),
      totalSpent: t.number('amountSpent'),
      lastPayment: t.nullableObject(paymentTns, { key: 'lastPayment' }),
      todayPayments: t.array(t.object(paymentTns), {key: 'todayPayments'})
    });

    return tns.transform(response)
  }

  modify : (dto: ModifyHouseholdDTO) => Promise<void> = async ({id, name}) => {
    await this.httpService.patch(`/households/${id}`, {name});

  }

  delete: (dto: DeleteHouseholdDTO) => Promise<void> = async ({id}) => {
    await this.httpService.delete(`/households/${id}`);
  }

  detailByCode: (dto: HouseholdByCodeDTO) => Promise<IShortHousehold> = async ({code}) => {
    const response = await this.httpService.get(`/households/by-code/${code}`);

    const tns = t.object(shortHouseholdTns);

    return tns.transform(response);
  }

  join: (dto: JoinHouseholdDTO) => Promise<void> = async ({code}) => {
    await this.httpService.post(`/households/join/${code}`)
  }

}

export const householdRepository = new HouseholdRepository(httpService);
