export function genInviteCode(code: string) {
  const hostname = "finiq-dev.mssnapps.com";
  return `https://${hostname}/join?code=${code}`;
}
