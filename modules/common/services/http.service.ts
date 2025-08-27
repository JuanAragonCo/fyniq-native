import { BASE_URL } from "../consts";
import { HttpConfig, IHttpService, IStorage } from "../model";
import axios, { AxiosInstance } from 'axios';
import { lStorage } from "./storage.service";
import { HttpError } from "../utils/errors";

function megaPrint(obj : unknown, key: string) {

  if (obj && typeof obj === 'object') {
    for (const k of Object.keys(obj)) {
      megaPrint(obj[k as keyof typeof obj], `${key} - ${k}`);
    }
  } else {
    console.log(`${key} -> ${obj}`)
  }
  
}

class HttpService implements IHttpService {

  axios: AxiosInstance;

  constructor(private readonly lStorage: IStorage) {
    this.axios = axios.create({
      baseURL: BASE_URL,
      timeout: 2000
    })
  }

  private async buildHeaders() {
    const token = await this.lStorage.getItem('token-key');
    return token ? {
      'Authorization': `Bearer ${token}`
    } : {}
  }

  private async handleError<T>(cb: () => Promise<T>): Promise<T> {
    try {
      return await cb();
    } catch (err: any) {
      megaPrint(err, 'axios')
      const errMessage = err.response?.data?.message;
      if (errMessage) {
        throw new HttpError(errMessage, err.response, err.response.status)
      } else {
        throw new HttpError("Unknown error", {}, 0)
      }
    }
  }

  get: <R = any>(url: string, config ?: HttpConfig) => Promise<R> = async (url) => {
    return await this.handleError(async () => {
      const headers = await this.buildHeaders();
      const { data } = await this.axios({
        url,
        method: 'GET',
        headers
      })
      return data;
    });
  };

  post: <R = any, B = any>(url: string, body: B) => Promise<R> = async (url, body) => {
    return await this.handleError(async () => {
      const headers = await this.buildHeaders();
      const { data } = await this.axios({
        method: 'POST',
        headers,
        data: body,
        url
      });
      return data;
    })
  }
}

export const httpService = new HttpService(lStorage);
