#!/usr/bin/env node
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { dbConnection } from './db/connection';
import { DatabaseSeeder } from './db/seeders';

async function main() {
  // Parse CLI arguments
  const argv = yargs(hideBin(process.argv))
    .option('users', { type: 'number', default: 100, description: 'Total users to seed' })
    .option('cars', { type: 'number', default: 500, description: 'Total cars to seed' })
    .option('orders', { type: 'number', default: 50, description: 'Total orders to seed' })
    .option('shard-index', { type: 'number', default: 0, description: 'Shard index (0-based)' })
    .option('shard-total', { type: 'number', default: 1, description: 'Total number of shards' })
    .option('db-uri', { type: 'string', default: 'mongodb://localhost:27017/automobil-mart-test', description: 'MongoDB URI' })
    .help()
    .parseSync();

  const { users, cars, orders, shardIndex, shardTotal, dbUri } = argv;

  console.log(`\n🌱 Seeding database: ${dbUri}`);
  console.log(`Shard ${shardIndex + 1}/${shardTotal}`);
  console.log(`Users: ${users}, Cars: ${cars}, Orders: ${orders}\n`);

  try {
    // Connect to the DB
     await dbConnection.connect({ useMemoryServer: false });

    // Clear DB for clean slate (optional)
    await dbConnection.clearDatabase();

    // Split counts per shard
    const shardUsers = Math.ceil(users / shardTotal);
    const shardCars = Math.ceil(cars / shardTotal);
    const shardOrders = Math.ceil(orders / shardTotal);

    console.log(`Seeding for this shard: Users=${shardUsers}, Cars=${shardCars}, Orders=${shardOrders}`);

    await DatabaseSeeder.seed({
      users: shardUsers,
      cars: shardCars,
      orders: shardOrders,
      includeTestUsers: shardIndex === 0, // only shard 0 has test users
      includeTestCars: shardIndex === 0,  // only shard 0 has test cars
    });

    console.log(`✅ Seeder finished for shard ${shardIndex}`);
    await dbConnection.disconnect();
    process.exit(0);

  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

main();
