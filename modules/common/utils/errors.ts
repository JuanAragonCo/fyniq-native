export class HttpError extends Error {

  constructor(
    s : string, 
    public readonly response: unknown, 
    public readonly status: number
  ) {
    super(s)
  }

}
