import { cronDays } from "./cron-format"
import { InvalidCronExpression } from "./errors";

describe("Cron formatting utils", () => {
  it('extracts days from cron expression', () => {
    expect(cronDays('0 0 2 * *')).toStrictEqual([2])
    expect(cronDays('0 0 4 * *')).toStrictEqual([4])
    expect(cronDays('0 0 1,2 * *')).toStrictEqual([1,2])
    expect(cronDays('0 0 3,7,4 * *')).toStrictEqual([3,7,4])
    expect(cronDays('0 12 3,7,4 * *')).toStrictEqual([3,7,4])
  });

  it('throws an error when it\'s not a valid cron expression', () => {
    expect(() => cronDays('invalid')).toThrow(InvalidCronExpression)
  })
  it('throws when it\'s a cron expression with zero time', () => {
    expect(() => cronDays('* * * * *')).toThrow(InvalidCronExpression)

  })

})
