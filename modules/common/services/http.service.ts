import { BASE_URL } from "../consts";
import { IHttpService, IStorage } from "../model";
import axios, { AxiosInstance } from 'axios';
import { lStorage } from "./storage.service";
import { HttpError } from "../utils/errors";

class HttpService implements IHttpService {

  axios : AxiosInstance;

  constructor(private readonly lStorage: IStorage) {
    this.axios = axios.create({
      baseURL: BASE_URL,
      timeout: 2000
    })
  }

  get: <R = any>(url: string) => Promise<R> = async (url) => {
    try {
      console.log("call")
      const token = await this.lStorage.getItem('token-key');
      const { data } = await this.axios({
        url,
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      return data;
    } catch(err : any) {
      const errMessage = err.response?.data?.message;
      if (errMessage) {
        throw new HttpError(errMessage, err.response, err.response.status)
      } else {
        throw new HttpError("Unknown error", {}, 0)
      }
    }
  };

  post: <R = any, B = any>(url: string, body: B) => Promise<R> = async (url, body) => {
    try {
      const token = await this.lStorage.getItem('token-key');
      const { data } = await this.axios({
        method: 'POST',
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined,
          'Content-Type': 'application/json'
        },
        data: body,
        url
      });
      return data;
    } catch(err : any) {
      const errMessage = err.response?.data?.message;
      if (errMessage) {
        throw new HttpError(errMessage, err.response, err.response.status)
      } else {
        console.log("unknown")
        throw new HttpError("Unknown error", {}, 0)
      }
    }
  }


}

export const httpService = new HttpService(lStorage);
