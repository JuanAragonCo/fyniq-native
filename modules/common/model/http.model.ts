export interface HttpConfig<D = any, H = object> {
  method: 'get' | 'post';
  url: string;
  data?: D;
  headers: H
}
export interface IHttpService {
  post: <R = any, B = any>(url: string, body : B, config?: Partial<HttpConfig>) => Promise<R>;
  get: <R = any>(url : string, config?: Partial<HttpConfig>) => Promise<R>;
}
