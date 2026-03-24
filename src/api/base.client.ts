import { APIRequestContext, APIResponse } from '@playwright/test';
import { IApiRoute } from './routes/api.routes';
import { Config } from '@config/test-config';

export class BaseApiClient {
  protected token?: string;
  private config = new Config();

  constructor(protected request: APIRequestContext) {}

  setToken(token: string): void {
    this.token = token;
  }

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

  private getAuthHeaders(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  /** Dynamic request methods for any route */
  callRoute = {
    get: async <
      Res,
      Query extends Record<string, string | number | boolean> | undefined = undefined,
    >(
      route: IApiRoute,
      query?: Query
    ): Promise<APIResponse & { body: Res }> => {
      const res = await this.request.get(this.resolveRoute(route.URL), {
        ...this.getRequestOptions(route),
        params: query as Record<string, string | number | boolean> | undefined,
      });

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

    delete: async <Res>(
      route: IApiRoute,
      pathParams?: Record<string, string>
    ): Promise<APIResponse & { body: Res }> => {
      let url = route.URL;

      if (pathParams) {
        for (const key of Object.keys(pathParams)) {
          url = url.replace(`:${key}`, pathParams[key]);
        }
      }

      const res = await this.request.delete(this.resolveRoute(url), this.getRequestOptions(route));

      const body = (await res.json()) as Res;

      return Object.assign(res, { body });
    },

    // Accepts a pre-built FormData so callers control field names and repetition
    postMultipart: async <Res>(
      route: IApiRoute,
      form: FormData
    ): Promise<APIResponse & { body: Res }> => {
      const res = await this.request.post(this.resolveRoute(route.URL), {
        headers: this.getAuthHeaders(),
        multipart: form,
      });
      const body = (await res.json()) as Res;
      return Object.assign(res, { body });
    },
  };
}
