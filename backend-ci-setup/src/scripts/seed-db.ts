import { dbConnection } from '../db/connection';
import { DatabaseSeeder } from '../db/seeders';

async function seedDatabase() {
  try {
    // Connect if not already connected
    if (!dbConnection.getStatus().isConnected) {
      await dbConnection.connect();
    }

    // Seed data
    await DatabaseSeeder.seed({
      users: parseInt(process.env.SEED_USERS_COUNT || '100'),
      cars: parseInt(process.env.SEED_CARS_COUNT || '500'),
      orders: parseInt(process.env.SEED_ORDERS_COUNT || '50'),
      includeTestUsers: true,
      includeTestCars: true,
    });

    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

seedDatabase();
