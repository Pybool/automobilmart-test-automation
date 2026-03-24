export interface Environment {
  name: string;
  apiBaseUrl: string;
  frontendUrl: string;
  mongoUri: string;
}

export const environments: Record<string, Environment> = {
  local: {
    name: 'local',
    apiBaseUrl: 'http://localhost:8000',
    frontendUrl: 'http://localhost:4200',
    mongoUri: 'mongodb://localhost:27017/automobilmart-test',
  },
  staging: {
    name: 'staging',
    apiBaseUrl: process.env.API_BASE_URL || 'https://api.staging.automobilmart.com',
    frontendUrl: process.env.BASE_URL || 'https://staging.automobilmart.com',
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/automobilmart-staging-test',
  },
  ci: {
    name: 'ci',
    apiBaseUrl: process.env.API_BASE_URL || 'http://localhost:8000',
    frontendUrl: process.env.BASE_URL || 'http://localhost:4200',
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017',
  },
};

export function getEnvironment(): Environment {
  const env = process.env.NODE_ENV || 'local';
  return environments[env] || environments.local;
}
