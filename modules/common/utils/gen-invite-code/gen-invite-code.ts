import { HOSTNAME } from "../../consts";

export function genInviteCode(code: string) {
  return `https://${HOSTNAME}/join/${code}`;
}
