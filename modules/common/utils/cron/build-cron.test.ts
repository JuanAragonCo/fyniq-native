import { buildCron } from "./build-cron"

describe("Build cron util", () => {
  let tz: string | undefined;
  beforeAll(() => {
    tz = process.env.TZ
  })
  afterAll(() => {
    process.env.TZ = tz
  })

  beforeEach(() => {
    process.env.TZ = 'America/Bogota';
  });

  it('returns valid cron for single day', () => {
    const result = buildCron([5]);

    expect(result).toBe('0 14 5 * *');
  });

  it('returns valid cron for single day', () => {
    const result = buildCron([5]);

    expect(result).toBe('0 14 5 * *');
  });

  it('returns valid cron for single day and custom time', () => {
    const result = buildCron([5], 23);
    expect(result).toBe('0 4 6 * *');
  });

  it('returns valid cron for single day and custom time', () => {
    expect(buildCron([5], 23)).toBe('0 4 6 * *');
    expect(buildCron([5], 0)).toBe('0 5 5 * *');
  });

  it('returns valid cron for single day and custom time', () => {
    expect(buildCron([5,6,7], 23)).toBe('0 4 6,7,8 * *');
    expect(buildCron([5,6,7], 0)).toBe('0 5 5,6,7 * *');
  });
})
