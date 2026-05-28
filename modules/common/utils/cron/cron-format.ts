import { InvalidCronExpression } from "./errors";

const CRON_REGEX = /\d+ \d+ [\d,]+ * */;

export function cronDays(cron: string) {
  if (!CRON_REGEX.test(cron)) throw new InvalidCronExpression();
  const parts = cron.split(' ');
  if (parts.length !== 5) throw new InvalidCronExpression();

  const days = parts[2].split(',').map(n => Number(n));
  return days;
}
