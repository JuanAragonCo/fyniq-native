export interface IHttpService {
  post: <R = any, B = any>(url: string, body : B) => Promise<R>;
  get: <R = any>(url : string) => Promise<R>;
}
