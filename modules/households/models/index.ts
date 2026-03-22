import { IProfile } from "@/modules/profile/models";
import { Dayjs } from "dayjs";

export interface IHousehold {
  id: string;
  name: string;
  image: string | null;
  updatedAt: Dayjs;
  members: IHouseholdMember[];
}

export interface IHouseholdMember {
  profile: IProfile;
  inviteCode: string;
  isOwner: boolean;
}
