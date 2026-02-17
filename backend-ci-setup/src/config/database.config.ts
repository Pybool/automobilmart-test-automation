import dotenv from 'dotenv';

// Load test environment variables
dotenv.config({ path: './config/.env' });

export const DatabaseConfig = {
  // Test database configuration
  test: {
    uri: process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/automobil-mart-test',
    options: {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    },
  },

  // MongoDB Memory Server (for ultra-fast in-memory testing)
  memory: {
    binary: {
      version: '7.0.0',
      downloadDir: './mongodb-binaries',
    },
    instance: {
      dbName: 'automobil-mart-test',
      port: 27018, // Different from default to avoid conflicts
    },
  },

  // Connection options
  options: {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    autoIndex: true, // Build indexes in test environment
    maxPoolSize: 10,
    minPoolSize: 2,
  },
};

export const getTestDatabaseUri = (): string => {
  const env = process.env.TEST_ENV || 'local';

  switch (env) {
    case 'ci':
      // CI environment - use Docker MongoDB
      return process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/automobil-mart-test-ci';
    
    case 'local':
      // Local development - use Docker or local MongoDB
      return process.env.TEST_MONGODB_URI || 'mongodb://localhost:27017/automobil-mart-test';
    
    case 'memory':
      // In-memory testing - ultra fast, no Docker needed
      // URI will be set dynamically by MongoMemoryServer
      return '';
    
    default:
      return 'mongodb://localhost:27017/automobil-mart-test';
  }
};

export const isDatabaseNameSafe = (uri: string): boolean => {
  // Ensure we NEVER connect to production
  const dangerousNames = ['production', 'prod', 'live', 'main'];
  const dbName = uri.split('/').pop()?.split('?')[0] || '';
  
  return !dangerousNames.some(name => dbName.toLowerCase().includes(name));
};

export const getShardedDatabaseName = (shardIndex?: number): string => {
  const baseName = 'automobil-mart-test';
  
  if (shardIndex !== undefined) {
    // For parallel test execution
    return `${baseName}-shard-${shardIndex}`;
  }
  
  // Single database
  return baseName;
};
