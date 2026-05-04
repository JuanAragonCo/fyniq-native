import { Dayjs } from "dayjs";

export interface IProfile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: Dayjs;
  updatedAt: Dayjs;
}

export interface IExperienceProfile {
  user: IProfile,
  experience: number;
  level: number;
  experienceToNextLevel: number;
  progress: number;
}
