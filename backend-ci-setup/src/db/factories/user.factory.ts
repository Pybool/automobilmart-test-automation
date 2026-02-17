import { faker } from '@faker-js/faker';

// Set seed for deterministic data generation
const SEED = 12345;

export interface UserFactoryData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'user' | 'admin' | 'dealer';
  phone: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  kycStatus: 'pending' | 'verified' | 'rejected';
  isEmailVerified: boolean;
}

export class UserFactory {
  /**
   * Generate deterministic user data
   * @param index User index for unique but deterministic data
   * @param role User role
   */
  static generate(index: number, role: 'user' | 'admin' | 'dealer' = 'user'): UserFactoryData {
    // Set seed based on index for deterministic generation
    faker.seed(SEED + index);

    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${index}@test.carpurchase.com`;

    return {
      email,
      password: 'TestPassword@123', // Same for all test users
      firstName,
      lastName,
      role,
      phone: faker.phone.number('+1-###-###-####'),
      address: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        zipCode: faker.location.zipCode('#####'),
        country: 'USA',
      },
      kycStatus: index % 3 === 0 ? 'verified' : index % 3 === 1 ? 'pending' : 'rejected',
      isEmailVerified: index % 2 === 0, // 50% verified
    };
  }

  /**
   * Generate bulk users
   */
  static generateBulk(count: number, role: 'user' | 'admin' | 'dealer' = 'user'): UserFactoryData[] {
    return Array.from({ length: count }, (_, i) => this.generate(i, role));
  }

  /**
   * Generate specific test users (known credentials for test automation)
   */
  static generateTestUsers(): UserFactoryData[] {
    return [
      {
        email: 'admin@test.carpurchase.com',
        password: 'TestAdmin@123',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
        phone: '+1-555-000-0001',
        address: {
          street: '123 Admin Street',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA',
        },
        kycStatus: 'verified',
        isEmailVerified: true,
      },
      {
        email: 'testuser@test.carpurchase.com',
        password: 'TestUser@123',
        firstName: 'Test',
        lastName: 'User',
        role: 'user',
        phone: '+1-555-000-0002',
        address: {
          street: '456 Test Avenue',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'USA',
        },
        kycStatus: 'verified',
        isEmailVerified: true,
      },
      {
        email: 'dealer@test.carpurchase.com',
        password: 'TestDealer@123',
        firstName: 'Dealer',
        lastName: 'User',
        role: 'dealer',
        phone: '+1-555-000-0003',
        address: {
          street: '789 Dealer Boulevard',
          city: 'Chicago',
          state: 'IL',
          zipCode: '60601',
          country: 'USA',
        },
        kycStatus: 'verified',
        isEmailVerified: true,
      },
    ];
  }
}
