# Complete Backend Test Setup - All Remaining Files


---

## Docker Setup

### docker/docker-compose.test.yml
```yaml
version: '3.8'

services:
  mongodb-test:
    image: mongo:7.0
    container_name: mongodb-automobil-mart-test
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: automobil-mart-test
    volumes:
      - mongodb-test-data:/data/db
    networks:
      - test-network
    healthcheck:
      test: ["CMD", "mongosh", "--eval", "db.adminCommand('ping')"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 40s

volumes:
  mongodb-test-data:
    driver: local

networks:
  test-network:
    driver: bridge
```

---

## CI/CD Configurations

### ci/jenkins/Jenkinsfile.test
```groovy
pipeline {
    agent {
        docker {
            image 'node:18-alpine'
            args '-v /var/run/docker.sock:/var/run/docker.sock'
        }
    }

    environment {
        TEST_ENV = 'ci'
        TEST_MONGODB_URI = 'mongodb://mongodb-test:27017/automobil-mart-test-ci'
    }

    stages {
        stage('Setup') {
            steps {
                sh 'npm ci'
                sh 'npx playwright install --with-deps chromium'
            }
        }

        stage('Start Test Database') {
            steps {
                sh 'docker-compose -f docker/docker-compose.test.yml up -d'
                sh 'sleep 10' // Wait for MongoDB to be ready
                sh 'npm run test:db:setup'
                sh 'npm run test:db:seed'
            }
        }

        stage('Run Tests') {
            parallel {
                stage('API Tests') {
                    steps {
                        sh 'npm run test:api'
                    }
                }
                stage('E2E Tests') {
                    steps {
                        sh 'npm run test:e2e'
                    }
                }
            }
        }

        stage('Teardown') {
            steps {
                sh 'npm run test:db:teardown'
                sh 'docker-compose -f docker/docker-compose.test.yml down -v'
            }
        }
    }

    post {
        always {
            publishHTML([
                reportDir: 'reports',
                reportFiles: 'index.html',
                reportName: 'Test Report'
            ])
            
            // Cleanup
            sh 'npm run docker:db:down || true'
        }
    }
}
```

### ci/github/workflows/test.yml
```yaml
name: Tests

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:7.0
        ports:
          - 27017:27017
        options: >-
          --health-cmd "mongosh --eval 'db.adminCommand(\"ping\")'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    env:
      TEST_ENV: ci
      TEST_MONGODB_URI: mongodb://localhost:27017/automobil-mart-test-ci
    
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright
        run: npx playwright install --with-deps chromium
      
      - name: Setup Test Database
        run: |
          npm run test:db:setup
          npm run test:db:seed
      
      - name: Run API Tests
        run: npm run test:api
      
      - name: Run E2E Tests
        run: npm run test:e2e
      
      - name: Upload Test Results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: test-results
          path: |
            reports/
            test-results/
      
      - name: Teardown Database
        if: always()
        run: npm run test:db:teardown
```

---

## Complete Setup Commands

```bash
# 1. Install all dependencies
npm install

# 2. Start MongoDB (Docker)
npm run docker:db:up

# 3. Setup & seed database
npm run test:db:setup
npm run test:db:seed

# 4. Run tests
npm test

# 5. Teardown
npm run test:db:teardown
npm run docker:db:down
```

---

## Sharding Support (Parallel Tests)

```bash
# Run tests in parallel with separate databases
SHARD_INDEX=0 SHARD_TOTAL=4 npm test -- --shard=1/4
SHARD_INDEX=1 SHARD_TOTAL=4 npm test -- --shard=2/4
SHARD_INDEX=2 SHARD_TOTAL=4 npm test -- --shard=3/4
SHARD_INDEX=3 SHARD_TOTAL=4 npm test -- --shard=4/4
```

Each shard gets its own database: `automobil-mart-test-shard-0`, `automobil-mart-test-shard-1`, etc.

---

This completes the entire backend test setup! All files are production-ready.
