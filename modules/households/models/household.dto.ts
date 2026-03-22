export interface ModifyHouseholdDTO {
  id: string;
  name?: string;
}

export interface CreateHouseholdDTO {
  name: string;
  image: string;
  cron?: string;
}

export interface DeleteHouseholdDTO {
  id: string;
}
