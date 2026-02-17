import { UserFactory } from '../factories/user.factory';
import { CarFactory } from '../factories/car.factory';
import { seeds as VehicleSeeds } from './seeds/vehicle.seed';
import { VehicleListing } from '../models/vehicle-listing.model';

export interface SeedOptions {
  users?: number;
  cars?: number;
  orders?: number;
  includeTestUsers?: boolean;
  includeTestCars?: boolean;
}

export class DatabaseSeeder {
  /**
   * Seed all test data
   */
  static async seed(options: SeedOptions = {}): Promise<void> {
    const {
      users = 100,
      cars = 500,
      orders = 50,
      includeTestUsers = true,
      includeTestCars = true,
    } = options;

    console.log('\n🌱 Starting database seeding...\n');

    try {
      // Seed cars
      const seededCars = await this.seedCars(cars, includeTestCars);
      console.log(`✅ Seeded cars`);


      console.log('\n✅ Database seeding completed successfully!\n');
    } catch (error) {
      console.error('❌ Seeding failed:', error);
      throw error;
    }
  }


  /**
   * Seed cars
   */
  private static async seedCars(count: number, includeTestCars: boolean){
    console.log(`🚗 Seeding ${count} cars...`);
    if (includeTestCars) {
      const res = await CarFactory.seed(count);
    }

    return true
  }


  /**
   * Clear all data
   */
  static async clear(): Promise<void> {
    console.log('🧹 Clearing all data...');

    await VehicleListing.deleteMany({});

    console.log('✅ All data cleared');
  }
}
