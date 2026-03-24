export interface IApiRoute {
  URL: string;
  requiresAuth: boolean;
  authType: "ADMIN" | "USER" | "PUBLIC";
}

export const API_ROUTES = {
  REQUEST_OTP: {
    URL: "api/v1/auth/email/request-otp",
    requiresAuth: false,
    authType: "USER" as const,
  },
  VERIFY_OTP: {
    URL: "api/v1/auth/email/verify-otp",
    requiresAuth: false,
    authType: "USER" as const,
  },
  GET_USER_PROFILE: {
    URL: "api/v1/auth/get-user-profile",
    requiresAuth: true,
    authType: "USER" as const,
  },
  REFRESH_TOKEN: {
    URL: "api/v1/auth/refresh",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  LOGOUT: {
    URL: "api/v1/auth/logout",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  LOGOUT_ALL: {
    URL: "api/v1/auth/logout-all",
    requiresAuth: true,
    authType: "USER" as const,
  },
  GOOGLE_LOGIN: {
    URL: "api/v1/auth/google",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  CREATE_BRAND: {
    URL: "api/v1/admin/brands",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  GET_ALL_BRANDS: {
    URL: "api/v1/admin/brands",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  GET_BRANDS_BY_CATEGORY: {
    URL: "api/v1/admin/brands/by-category/:categoryId",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  DELETE_BRAND: {
    URL: "api/v1/admin/brands/:id/:val",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  CREATE_CATEGORY: {
    URL: "api/v1/admin/categories",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  GET_ALL_CATEGORIES: {
    URL: "api/v1/admin/categories",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  DELETE_CATEGORY: {
    URL: "api/v1/admin/categories/:id/:val",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  CREATE_LISTING: {
    URL: "api/v1/admin/listings",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  UPDATE_LISTING: {
    URL: "api/v1/admin/listings/:id",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  GET_LISTINGS: {
    URL: "api/v1/admin/listings",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  GET_LISTING_BY_SLUG: {
    URL: "api/v1/admin/listings/:slug",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  UPLOAD_ATTACHMENTS: {
    URL: "api/v1/files/upload-attachments",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  GET_HOMEPAGE: {
    URL: "api/v1/",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  LIST_CAROUSELS: {
    URL: "api/v1/admin/carousels",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  CREATE_CAROUSEL: {
    URL: "api/v1/admin/carousels",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  LIST_ARRIVALS: {
    URL: "api/v1/admin/arrivals",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  CREATE_ARRIVAL: {
    URL: "api/v1/admin/arrivals",
    requiresAuth: true,
    authType: "ADMIN" as const,
  },
  LIST_CUSTOMERS: {
    URL: "api/v1/admin/customers",
    requiresAuth: false,
    authType: "PUBLIC" as const,
  },
  INITIATE_TRANSACTION: {
    URL: "api/v1/transactions/initiate",
    requiresAuth: true,
    authType: "USER" as const,
  },
  GET_PAYMENT_PLANS: {
    URL: "api/v1/transactions/get-payment-plans",
    requiresAuth: true,
    authType: "USER" as const,
  },
  GET_PAYMENT_PLAN: {
    URL: "api/v1/transactions/get-payment-plan",
    requiresAuth: true,
    authType: "USER" as const,
  },
  CREATE_PAYMENT_PLAN: {
    URL: "api/v1/transactions/create-payment-plan",
    requiresAuth: true,
    authType: "USER" as const,
  },
};

export function buildRoute(
  route: IApiRoute,
  params: Record<string, string> = {},
): IApiRoute {
  let url = route.URL;
  for (const [key, value] of Object.entries(params)) {
    url = url.replace(`:${key}`, value);
  }
  return { ...route, URL: url };
}
