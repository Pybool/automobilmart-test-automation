import { APIRequestContext } from '@playwright/test';
import { IApiRoute } from './routes/api.routes';
import { Config } from '@config/test-config';

export class BaseApiClient {
  protected token?: string;
  private config = new Config();

  constructor(protected request: APIRequestContext) {}

  /** Set the auth token from fixtures or login */
  setToken(token: string) {
    this.token = token;
  }

  /** Return request options including auth headers if required */
  protected getRequestOptions(route: IApiRoute, data?: any) {
    const headers =
      route.requiresAuth && this.token ? { Authorization: `Bearer ${this.token}` } : undefined;

    return {
      data,
      ...(headers ? { headers } : {}),
    };
  }

  private resolveRoute(url: string): string {
    return `${this.config.apiBaseUrl}/${url}`;
  }

  /** Dynamic request method for any route */
  callRoute = {
    get: async <T = any>(route: IApiRoute) => {
      const res = await this.request.get(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route)
      );
      return res.json() as Promise<T>;
    },
    post: async <T = any>(route: IApiRoute, data?: any) => {
      const res = await this.request.post(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route, data)
      );
      return res.json() as Promise<T>;
    },
    put: async <T = any>(route: IApiRoute, data?: any) => {
      const res = await this.request.put(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route, data)
      );
      return res.json() as Promise<T>;
    },
    delete: async <T = any>(route: IApiRoute) => {
      const res = await this.request.delete(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route)
      );
      return res.json() as Promise<T>;
    },
  };
}
