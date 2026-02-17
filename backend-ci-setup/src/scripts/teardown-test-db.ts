import { dbConnection } from '../db/connection';

async function teardownTestDatabase() {
  console.log('\n🛑 Tearing down test database...\n');

  try {
    if (dbConnection.getStatus().isConnected) {
      // Drop database
      await dbConnection.dropDatabase();

      // Disconnect
      await dbConnection.disconnect();

      console.log('✅ Test database torn down successfully!\n');
    } else {
      console.log('⚠️  No active database connection\n');
    }
  } catch (error) {
    console.error('❌ Teardown failed:', error);
    process.exit(1);
  }
}

teardownTestDatabase();
