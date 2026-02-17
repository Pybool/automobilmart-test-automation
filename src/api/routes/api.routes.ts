export interface IApiRoute {
  URL: string;
  requiresAuth: boolean;
}

interface IApiRoutes {
  REQUEST_OTP: IApiRoute;
  VERIFY_OTP: IApiRoute;
  GET_USER_PROFILE: IApiRoute;
}

export const API_ROUTES: IApiRoutes = {
  REQUEST_OTP: { URL: 'api/v1/auth/email/request-otp', requiresAuth: false },
  VERIFY_OTP: { URL: 'api/v1/auth/email/verify-otp', requiresAuth: false },
  GET_USER_PROFILE: { URL: 'api/v1/auth/get-user-profile', requiresAuth: true },
};
