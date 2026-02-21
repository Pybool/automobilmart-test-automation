import { APIRequestContext, APIResponse } from '@playwright/test';
import { IApiRoute } from './routes/api.routes';
import { Config } from '@config/test-config';

export class BaseApiClient {
  protected token?: string;
  private config = new Config();

  constructor(protected request: APIRequestContext) {}

  /** Set the auth token from fixtures or login */
  setToken(token: string): void {
    this.token = token;
  }

  /** Return request options including auth headers if required */
  protected getRequestOptions<T>(
    route: IApiRoute,
    data?: T
  ): { data?: T; headers?: { Authorization: string } } {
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

  /** Dynamic request methods for any route */
  callRoute = {
    get: async <Res>(route: IApiRoute): Promise<{ body: Res }> => {
      const res = await this.request.get(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route)
      );
      const body = (await res.json()) as Res;
      return Object.assign(res, { body });
    },

    post: async <Req, Res>(route: IApiRoute, data?: Req): Promise<APIResponse & { body: Res }> => {
      const res = await this.request.post(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route, data)
      );
      const body = (await res.json()) as Res;
      return Object.assign(res, { body });
    },

    put: async <Req, Res>(route: IApiRoute, data?: Req): Promise<APIResponse & { body: Res }> => {
      const res = await this.request.put(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route, data)
      );
      const body = (await res.json()) as Res;
      return Object.assign(res, { body });
    },

    delete: async <Res>(route: IApiRoute): Promise<APIResponse & { body: Res }> => {
      const res = await this.request.delete(
        this.resolveRoute(route.URL),
        this.getRequestOptions(route)
      );
      const body = (await res.json()) as Res;
      return Object.assign(res, { body });
    },
  };
}
