export interface IApiRoute {
  URL: string;
  requiresAuth: boolean;
  authType: 'ADMIN' | 'USER' | 'PUBLIC';
}

interface IApiRoutes {
  REQUEST_OTP: IApiRoute;
  VERIFY_OTP: IApiRoute;
  GET_USER_PROFILE: IApiRoute;
  CREATE_BRAND: IApiRoute;
  GET_ALL_BRANDS: IApiRoute;
  DELETE_BRAND: IApiRoute;
  UPLOAD_ATTACHMENTS: IApiRoute;
}

export const API_ROUTES: IApiRoutes = {
  REQUEST_OTP: { URL: 'api/v1/auth/email/request-otp', requiresAuth: false, authType: 'USER' },
  VERIFY_OTP: { URL: 'api/v1/auth/email/verify-otp', requiresAuth: false, authType: 'USER' },
  GET_USER_PROFILE: { URL: 'api/v1/auth/get-user-profile', requiresAuth: true, authType: 'USER' },
  CREATE_BRAND: { URL: 'api/v1/admin/brands', requiresAuth: true, authType: 'ADMIN' },
  GET_ALL_BRANDS: { URL: 'api/v1/admin/brands', requiresAuth: false, authType: 'PUBLIC' },
  DELETE_BRAND: {
    URL: 'api/v1/admin/brands/:id/:val',
    requiresAuth: true,
    authType: 'ADMIN',
  },
  UPLOAD_ATTACHMENTS: {
    URL: 'api/v1/files/upload-attachments',
    requiresAuth: true,
    authType: 'ADMIN',
  },
};
