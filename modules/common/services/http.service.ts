import { BASE_URL, REFRESH_TOKEN_KEY, TOKEN_KEY } from "../consts";
import { HttpConfig, IHttpService, IStorage } from "../model";
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { lStorage } from "./storage.service";
import { t } from "@juanaragon-co/transformer";
import _ from "lodash";
import { logger } from "./logger.service";

class HttpService implements IHttpService {

  axiosInstance: AxiosInstance;

  constructor(private readonly lStorage: IStorage) {
    // eslint-disable-next-line import/no-named-as-default-member
    this.axiosInstance = axios.create({
      baseURL: BASE_URL,
      timeout: 2000
    })
  }

  private async buildHeaders() {
    const token = await this.lStorage.getItem(TOKEN_KEY);
    return token ? {
      'Authorization': `Bearer ${token}`
    } : {}
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  private async executeCall<T = any, D = any, H = {}>(callable: (config: HttpConfig) => Promise<AxiosResponse<T, D, H>>, config: HttpConfig, callCount = 0): Promise<AxiosResponse<T, D, H>> {
    try {
      const authHeaders = await this.buildHeaders();
      return await callable({
        ...config,
        headers: {
          ...authHeaders,
          ...config.headers
        },
      });
    } catch (error: unknown) {
      const status = _.get(error, 'status')
      if (status === 401 && callCount < 2) {
        const refreshToken = await this.lStorage.getItem(REFRESH_TOKEN_KEY)
        if (!refreshToken) throw error;
        logger.debug(`Token invalid, refreshing... Call count: ${callCount}`);

        try {
          const response = await this.axiosInstance.post('/auth/refresh', { refreshToken });
          const tns = t.object({
            token: t.string('token'),
            refreshToken: t.string('refreshToken'),
          });
          const result = tns.transform(response.data);

          this.lStorage.setItem(REFRESH_TOKEN_KEY, result.refreshToken);
          this.lStorage.setItem(TOKEN_KEY, result.token);

          return this.executeCall(callable, config, callCount + 1);
        } catch (refreshError: unknown) {
          logger.error("Refreshing token failed");
          throw error
        }

      } else if (status === 401) {
        logger.error("Unauthorized error exceeded call count limit")
        return { data: null as T, status: 401 } as AxiosResponse<T, D, H>;
      }
      throw error;
    }

  }

  get: <R = any>(url: string, config?: Partial<HttpConfig>) => Promise<R> = async (url, initialConf = {}) => {

    const config: HttpConfig = {
      method: 'get',
      url: url,
      headers: {},
      ...initialConf
    }
    const result = await this.executeCall(this.axiosInstance.request, config)
    return result.data;
  };
  delete: <R = any>(url: string, config?: Partial<HttpConfig>) => Promise<R> = async (url, initialConf = {}) => {

    const config: HttpConfig = {
      method: 'delete',
      url: url,
      headers: {},
      ...initialConf
    }
    const result = await this.executeCall(this.axiosInstance.request, config)
    return result.data;
  };

  post: <R = any, B = any>(url: string, body?: B, config?: Partial<HttpConfig<B>>) => Promise<R> = async (url, body, initialConf = {}) => {

    const config: HttpConfig = {
      method: 'post',
      url: url,
      data: body,
      headers: {},
      ...initialConf
    }
    const result = await this.executeCall(this.axiosInstance.request, config)
    return result.data;
  }

  patch: <R = any, B = any>(url: string, body: B, config?: Partial<HttpConfig<B>>) => Promise<R> = async (url, body, initialConf = {}) => {

    const config: HttpConfig = {
      method: 'patch',
      url: url,
      data: body,
      headers: {},
      ...initialConf
    }
    const result = await this.executeCall(this.axiosInstance.request, config)
    return result.data;
  }
}

export const httpService = new HttpService(lStorage);
