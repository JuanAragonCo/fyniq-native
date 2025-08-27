export interface HttpConfig {
  public?: boolean;
}
export interface IHttpService {
  post: <R = any, B = any>(url: string, body : B, config?: HttpConfig) => Promise<R>;
  get: <R = any>(url : string, config?: HttpConfig) => Promise<R>;
}
