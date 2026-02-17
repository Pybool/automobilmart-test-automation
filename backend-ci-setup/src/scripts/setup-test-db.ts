import { dbConnection } from '../db/connection';

async function setupTestDatabase() {
  console.log('\n🚀 Setting up test database...\n');

  try {
    // Connect to database
    const useMemoryServer = process.env.USE_MEMORY_SERVER === 'true';
    await dbConnection.connect({ useMemoryServer });

    // Clear existing data
    await dbConnection.clearDatabase();

    console.log('\n✅ Test database setup complete!\n');
    console.log('Run "npm run test:db:seed" to populate with test data.\n');
  } catch (error) {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  }
}

setupTestDatabase();
