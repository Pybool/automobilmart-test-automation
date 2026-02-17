import { VehicleListing } from '../models/vehicle-listing.model';
import brands from '../seeders/seeds/automobilmart.vehiclebrands.json';
import categories from '../seeders/seeds/automobilmart.vehiclecategories.json';
import vehicles from '../seeders/seeds/automobilmart.vehiclelistings.json';
import { makeKobo } from '../../money/money.factory';
import { VehicleBrand } from '../models/vehicle-brand.model';
import { VehicleCategory } from '../models/vehicle-category.model';

type JsonValue = any;
interface JsonObject {
  [key: string]: JsonValue;
}

function convertDates(obj: JsonValue): JsonValue {
  if (Array.isArray(obj)) {
    return obj.map(convertDates);
  }

  if (obj !== null && typeof obj === 'object' && !(obj instanceof Date)) {
    const newObj: JsonObject = {};

    for (const key of Object.keys(obj)) {
      const value = obj[key];

      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(value)) {
        newObj[key] = new Date(value); // now allowed
      } else {
        newObj[key] = convertDates(value);
      }
    }

    return newObj;
  }

  return obj;
}

function cloneCarData(car: any) {
  const clone = JSON.parse(JSON.stringify(car));

  // Remove Mongo internal version if present
  delete clone.__v;

  return clone;
}

export class CarFactory {
  static async seed(count:number) {
    try {
      await VehicleBrand.insertMany(brands);
      await VehicleCategory.insertMany(categories);
      const dataWithDates = convertDates(vehicles);

      const listing = await VehicleListing.insertMany(CarFactory.generateCars(dataWithDates, count));

      return {
        status: true,
        message: 'Vehicle listing created successfully.',
        // data: listing,
      };
    } catch (err: any) {
      console.log(err?.message);
    }
  }

  static generateCars(baseCars: any[], count: number) {
    const result: any[] = [];
    const baseCount = baseCars.length;

    // First, add all base cars once
    for (let i = 0; i < baseCount; i++) {
      const car = cloneCarData(baseCars[i]);
      car.slug = car.slug + `-${i}`;
      car.modelName = car.modelName + ` ${i}`; // vary the car name
      result.push(car);
    }

    // Now generate remaining cars to reach total count
    for (let i = baseCount; i < count; i++) {
      const base = baseCars[i % baseCount];
      const car = cloneCarData(base);

      // Make VIN, slug, and modelName unique with the index
      delete car.vin;
      car.slug = car.slug + `-${i}`;
      car.modelName = car.modelName + ` ${i}`;

      // Optionally randomize price slightly
      car.price = car.price + Math.floor(Math.random() * 1000);

      result.push(car);
    }

    return result;
  }

  /**
   * Generate deterministic VIN
   */
  static generateVIN(index: number): string {
    const chars = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
    let vin = '';

    for (let i = 0; i < 17; i++) {
      const charIndex = (index + i) % chars.length;
      vin += chars[charIndex];
    }

    return vin;
  }

  /**
   * Generate image URLs
   */
  private static generateImageUrls(index: number, count: number): string[] {
    return Array.from(
      { length: count },
      (_, i) => `https://example.com/cars/${index}/image-${i + 1}.jpg`
    );
  }
}
