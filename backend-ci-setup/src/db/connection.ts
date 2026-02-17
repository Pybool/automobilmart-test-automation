import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  DatabaseConfig,
  getTestDatabaseUri,
  isDatabaseNameSafe,
} from '../config/database.config';

export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private mongoServer?: MongoMemoryServer;
  private isConnected = false;

  private constructor() {}

  static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  /**
   * Lazy DB getter (safe access only after connection)
   */
  private get db() {
    if (!mongoose.connection.db) {
      throw new Error(
        'Database not initialized. Ensure connect() has completed.'
      );
    }
    return mongoose.connection.db;
  }

  /**
   * Connect to test database
   */
  async connect(
    options: { useMemoryServer?: boolean; shardIndex?: number } = {}
  ): Promise<void> {
    if (this.isConnected) {
      console.log('⚠️  Already connected to database');
      return;
    }

    try {
      let uri: string;

      if (options.useMemoryServer || process.env.TEST_ENV === 'memory') {
        console.log('🚀 Starting MongoDB Memory Server...');

        this.mongoServer = await MongoMemoryServer.create({
          binary: DatabaseConfig.memory.binary,
          instance: {
            ...DatabaseConfig.memory.instance,
            port:
              DatabaseConfig.memory.instance.port +
              (options.shardIndex || 0),
          },
        });

        uri = this.mongoServer.getUri();
        console.log(`✅ Memory Server started at ${uri}`);
      } else {
        uri = getTestDatabaseUri();

        if (!isDatabaseNameSafe(uri)) {
          throw new Error(
            '🚨 SAFETY CHECK FAILED: Database name looks like production! Aborting.'
          );
        }
      }

      console.log(`🔌 Connecting to test database: ${uri}`);

      await mongoose.connect(uri, DatabaseConfig.options);

      this.isConnected = true;

      const db = mongoose.connection.db!;
      console.log('✅ Connected to test database successfully');
      console.log(`📊 Database: ${db.databaseName}`);
      console.log(`🔗 Host: ${mongoose.connection.host}`);
      console.log(`🔢 Port: ${mongoose.connection.port}`);
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      throw error;
    }
  }

  /**
   * Disconnect and cleanup
   */
  async disconnect(): Promise<void> {
    if (!this.isConnected) {
      console.log('⚠️  Database already disconnected');
      return;
    }

    try {
      console.log('🔌 Disconnecting from database...');

      await mongoose.disconnect();

      if (this.mongoServer) {
        console.log('🛑 Stopping MongoDB Memory Server...');
        await this.mongoServer.stop();
        this.mongoServer = undefined;
      }

      this.isConnected = false;
      console.log('✅ Disconnected successfully');
    } catch (error) {
      console.error('❌ Disconnect failed:', error);
      throw error;
    }
  }

  /**
   * Clear all collections
   */
  async clearDatabase(): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Not connected to database');
    }

    try {
      console.log('🧹 Clearing all collections...');

      const collections = await this.db.collections();

      for (const collection of collections) {
        await collection.deleteMany({});
        console.log(`  ✓ Cleared ${collection.collectionName}`);
      }

      console.log('✅ Database cleared');
    } catch (error) {
      console.error('❌ Failed to clear database:', error);
      throw error;
    }
  }

  /**
   * Drop database completely
   */
  async dropDatabase(): Promise<void> {
    if (!this.isConnected) {
      throw new Error('Not connected to database');
    }

    try {
      console.log('🗑️  Dropping database...');
      await this.db.dropDatabase();
      console.log('✅ Database dropped');
    } catch (error) {
      console.error('❌ Failed to drop database:', error);
      throw error;
    }
  }

  /**
   * Connection status
   */
  getStatus(): {
    isConnected: boolean;
    dbName: string | null;
    host: string | null;
    port: number | null;
  } {
    return {
      isConnected: this.isConnected,
      dbName:
        this.isConnected && mongoose.connection.db
          ? mongoose.connection.db.databaseName
          : null,
      host: this.isConnected ? mongoose.connection.host : null,
      port: this.isConnected ? mongoose.connection.port : null,
    };
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    if (!this.isConnected) {
      return false;
    }

    try {
      await this.db.admin().ping();
      return true;
    } catch (error) {
      console.error('❌ Health check failed:', error);
      return false;
    }
  }
}

export const dbConnection = DatabaseConnection.getInstance();
