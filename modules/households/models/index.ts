import { IProfile } from "@/modules/profile/models";
import { Dayjs } from "dayjs";

export interface IShortHousehold {
  id: string;
  name: string;
  image: string | null;
  updatedAt: Dayjs;
  lastExecution: Dayjs;
}

export interface IHousehold extends IShortHousehold {
  members: IHouseholdMember[];
}

export interface IHouseholdMember {
  profile: IProfile;
  inviteCode: string | null;
  isOwner: boolean;
}

