import { Dayjs } from "dayjs";

export interface IProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: Dayjs;
  updatedAt: Dayjs;
}
