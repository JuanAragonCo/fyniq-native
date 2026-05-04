export function genInviteCode(code: string) {
  const hostname = "fyniq.mssnapps.com";
  return `https://${hostname}/join/${code}`;
}
