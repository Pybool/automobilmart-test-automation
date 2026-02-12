#!/usr/bin/env python3
"""
Generate test data for performance testing
Creates CSV files with users, cars, payment cards
"""

import csv
import random
from faker import Faker

fake = Faker()

def generate_users(count=10000):
    """Generate test user accounts"""
    with open('tests/performance/test-data/users.csv', 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['user_email', 'user_password', 'user_id'])
        
        for i in range(1, count + 1):
            writer.writerow([
                f'testuser{i}@example.com',
                'Test@123',
                f'USER-{str(i).zfill(6)}'
            ])
    
    print(f'✅ Generated {count} test users')

def generate_cars(count=5000):
    """Generate test car inventory"""
    makes = ['Toyota', 'Honda', 'Ford', 'Chevrolet', 'BMW', 'Mercedes', 'Audi', 'Tesla']
    conditions = ['New', 'Used', 'Certified Pre-Owned']
    
    with open('tests/performance/test-data/cars.csv', 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['car_id', 'vin', 'make', 'model', 'year', 'price', 'condition'])
        
        for i in range(1, count + 1):
            make = random.choice(makes)
            writer.writerow([
                f'CAR-{str(i).zfill(6)}',
                fake.vin(),
                make,
                f'{make} Model {random.randint(1, 10)}',
                random.randint(2018, 2024),
                random.randint(15000, 75000),
                random.choice(conditions)
            ])
    
    print(f'✅ Generated {count} test cars')

def generate_search_queries(count=1000):
    """Generate realistic search queries"""
    queries = [
        'Toyota Camry',
        'Honda Accord',
        'fuel efficient sedan',
        'SUV for family',
        'luxury car',
        'electric vehicle',
        'budget friendly',
        'sports car',
        'truck',
        'convertible'
    ]
    
    with open('tests/performance/test-data/search-queries.csv', 'w', newline='') as f:
        writer = csv.writer(f)
        writer.writerow(['query'])
        
        for _ in range(count):
            writer.writerow([random.choice(queries)])
    
    print(f'✅ Generated {count} search queries')

if __name__ == '__main__':
    print('🔧 Generating performance test data...')
    generate_users(10000)
    generate_cars(5000)
    generate_search_queries(1000)
    print('✅ Test data generation complete!')
