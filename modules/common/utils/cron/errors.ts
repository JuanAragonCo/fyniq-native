export class InvalidCronExpression extends Error {
  constructor() {
    super('Invalid cron expression')
  }
}
