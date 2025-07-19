import { IProfile } from "./profile.model";

export interface IProfileRepository {
  getUser: () => Promise<IProfile>;
}
