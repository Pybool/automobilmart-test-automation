#!/usr/bin/env python3
"""
Test Automation Framework Generator
Generates a complete senior-level test automation structure for Car Purchase Application
"""

import os
from pathlib import Path

# Framework structure definition
STRUCTURE = {
    "README.md": """# Car Purchase Application - Test Automation Framework

## Overview
Enterprise-grade test automation framework for the Car Purchase Platform, implementing a layered testing strategy across UI, API, and contract levels.

## Tech Stack
- **Language**: TypeScript 5.x
- **BDD Framework**: Cucumber 9.x with Gherkin
- **E2E Testing**: Playwright 1.40+
- **API Testing**: Playwright Test + Axios
- **Contract Testing**: Pact
- **CI/CD**: Jenkins + GitHub Actions
- **Reporting**: Allure, Custom HTML, Slack integration
- **Test Management**: TestRail integration
- **Issue Tracking**: Jira integration

## Architecture
```
├── tests/
│   ├── e2e/              # End-to-end UI tests
│   ├── api/              # API integration tests
│   ├── contract/         # Contract tests (Pact)
│   └── component/        # Component tests
├── src/
│   ├── pages/            # Page Object Models
│   ├── api/              # API clients
│   ├── fixtures/         # Test data & fixtures
│   ├── utils/            # Utilities & helpers
│   └── config/           # Configuration
└── infrastructure/
    ├── ci/               # CI/CD configurations
    └── docker/           # Docker setup
```

## Getting Started

### Prerequisites
- Node.js 18.x or higher
- Python 3.10+ (for utilities)
- Docker (optional, for containerized runs)

### Installation
```bash
npm install
npx playwright install
```

### Running Tests

#### Smoke Tests
```bash
npm run test:smoke
```

#### Full Regression
```bash
npm run test:regression
```

#### Parallel Execution
```bash
npm run test:parallel -- --workers=4
```

#### API Tests
```bash
npm run test:api
```

#### Contract Tests
```bash
npm run test:contract
```

### CI/CD
Tests run automatically on:
- Push to main/develop: Smoke suite
- Pull requests: Affected tests
- Nightly: Full regression suite
- Weekly: Performance & security tests

### Reporting
- Allure reports: `npm run report:allure`
- HTML reports: Available in `reports/html`
- Slack notifications: Auto-sent on CI completion
- TestRail: Results auto-synced after test runs

## Test Levels

### 1. E2E UI Tests (30% coverage)
Critical user journeys tested through the UI

### 2. API Integration Tests (50% coverage)
Backend API validations and integration flows

### 3. Contract Tests (15% coverage)
Consumer-provider contract validation

### 4. Component Tests (5% coverage)
Isolated component behavior

## Quality Gates
- Minimum 80% pass rate for deployment
- No P0/P1 bugs in critical paths
- Performance benchmarks met
- Security scans passed

## Contributing
See CONTRIBUTING.md for development guidelines.

## License
Proprietary - Internal Use Only
""",

    ".gitignore": """# Dependencies
node_modules/
.pnpm-store/

# Test outputs
test-results/
playwright-report/
allure-results/
allure-report/
reports/
screenshots/
videos/
downloads/
trace/

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
*~

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/
npm-debug.log*

# Test data
test-data/generated/*
!test-data/generated/.gitkeep

# Coverage
coverage/
.nyc_output/

# Build
dist/
build/

# Cache
.cache/
.eslintcache
.prettiercache

# Docker
.docker/

# Python
__pycache__/
*.py[cod]
venv/
.python-version
""",

    "package.json": """{
  "name": "automobilmart-test-automation",
  "version": "2.0.0",
  "description": "Enterprise test automation framework for Car Purchase Application",
  "main": "index.js",
  "scripts": {
    "test": "cucumber-js",
    "test:smoke": "cucumber-js --tags '@smoke'",
    "test:regression": "cucumber-js --tags 'not @wip and not @manual'",
    "test:critical": "cucumber-js --tags '@critical'",
    "test:api": "cucumber-js --tags '@api'",
    "test:e2e": "cucumber-js --tags '@e2e'",
    "test:contract": "npm run test:contract:consumer && npm run test:contract:provider",
    "test:contract:consumer": "jest --testMatch='**/contract/**/*.consumer.spec.ts'",
    "test:contract:provider": "jest --testMatch='**/contract/**/*.provider.spec.ts'",
    "test:parallel": "cucumber-js --parallel",
    "test:headed": "HEADLESS=false cucumber-js",
    "test:debug": "PWDEBUG=1 cucumber-js",
    "test:ui": "playwright test --ui",
    "report:allure": "allure generate allure-results --clean && allure open",
    "report:html": "node scripts/generate-html-report.js",
    "lint": "eslint . --ext .ts",
    "lint:fix": "eslint . --ext .ts --fix",
    "format": "prettier --write '**/*.{ts,json,md}'",
    "format:check": "prettier --check '**/*.{ts,json,md}'",
    "type-check": "tsc --noEmit",
    "pretest": "npm run lint && npm run type-check",
    "posttest": "npm run report:html",
    "ci:smoke": "cucumber-js --tags '@smoke' --format json:reports/cucumber-report.json",
    "ci:regression": "cucumber-js --tags 'not @wip' --parallel --format json:reports/cucumber-report.json",
    "docker:build": "docker build -t automobil-mart-tests .",
    "docker:run": "docker run --rm automobil-mart-tests"
  },
  "keywords": [
    "test-automation",
    "playwright",
    "cucumber",
    "bdd",
    "typescript",
    "e2e",
    "api-testing"
  ],
  "author": "QA Team",
  "license": "PROPRIETARY",
  "dependencies": {
    "@cucumber/cucumber": "^10.0.1",
    "@playwright/test": "^1.40.1",
    "axios": "^1.6.2",
    "dotenv": "^16.3.1",
    "winston": "^3.11.0",
    "allure-cucumberjs": "^2.9.1",
    "allure-commandline": "^2.25.0",
    "@faker-js/faker": "^8.3.1",
    "date-fns": "^2.30.0",
    "lodash": "^4.17.21"
  },
  "devDependencies": {
    "@types/node": "^20.10.4",
    "@types/lodash": "^4.14.202",
    "@typescript-eslint/eslint-plugin": "^6.13.2",
    "@typescript-eslint/parser": "^6.13.2",
    "eslint": "^8.55.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-playwright": "^0.20.0",
    "prettier": "^3.1.0",
    "typescript": "^5.3.3",
    "@pact-foundation/pact": "^12.1.1",
    "jest": "^29.7.0",
    "@types/jest": "^29.5.11",
    "ts-jest": "^29.1.1",
    "husky": "^8.0.3",
    "lint-staged": "^15.2.0"
  },
  "engines": {
    "node": ">=18.0.0",
    "npm": ">=9.0.0"
  }
}
""",

    "tsconfig.json": """{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "moduleResolution": "node",
    "allowSyntheticDefaultImports": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "types": ["node", "jest", "@cucumber/cucumber", "@playwright/test"],
    "baseUrl": ".",
    "paths": {
      "@pages/*": ["src/pages/*"],
      "@api/*": ["src/api/*"],
      "@utils/*": ["src/utils/*"],
      "@fixtures/*": ["src/fixtures/*"],
      "@config/*": ["src/config/*"],
      "@types/*": ["src/types/*"]
    }
  },
  "include": [
    "src/**/*",
    "tests/**/*",
    "steps/**/*"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "reports"
  ]
}
""",

    "playwright.config.ts": """import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 4 : undefined,
  reporter: [
    ['html', { outputFolder: 'reports/playwright-html' }],
    ['json', { outputFile: 'reports/playwright-report.json' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
    ['allure-playwright']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://staging.automobilmart.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'mobile-safari',
      use: { ...devices['iPhone 13'] },
    },
  ],
  webServer: process.env.START_LOCAL_SERVER ? {
    command: 'npm run start:test-server',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  } : undefined,
});
""",

    "cucumber.js": """const common = {
  require: ['steps/**/*.ts', 'src/support/**/*.ts'],
  requireModule: ['ts-node/register'],
  format: [
    'progress-bar',
    'html:reports/cucumber-report.html',
    'json:reports/cucumber-report.json',
    'junit:reports/cucumber-junit.xml',
    'allure-cucumberjs/reporter'
  ],
  formatOptions: {
    snippetInterface: 'async-await'
  },
  parallel: 4,
  retry: 1,
  retryTagFilter: '@flaky',
  strict: true,
  failFast: false,
  dryRun: false,
  publishQuiet: true
};

module.exports = {
  default: {
    ...common,
    tags: 'not @wip and not @manual'
  },
  smoke: {
    ...common,
    tags: '@smoke',
    parallel: 2
  },
  regression: {
    ...common,
    tags: 'not @wip and not @manual',
    parallel: 4
  },
  ci: {
    ...common,
    tags: 'not @wip and not @manual and not @skip-ci',
    parallel: 4,
    retry: 2
  }
};
""",

    ".eslintrc.json": """{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:playwright/recommended",
    "prettier"
  ],
  "parserOptions": {
    "ecmaVersion": 2022,
    "sourceType": "module",
    "project": "./tsconfig.json"
  },
  "rules": {
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-type": "warn",
    "@typescript-eslint/no-unused-vars": ["error", { "argsIgnorePattern": "^_" }],
    "no-console": ["warn", { "allow": ["warn", "error"] }],
    "prefer-const": "error",
    "no-var": "error"
  },
  "env": {
    "node": true,
    "es2022": true
  }
}
""",

    ".prettierrc.json": """{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "endOfLine": "lf"
}
""",

    ".env.example": """# Environment Configuration
NODE_ENV=test
BASE_URL=https://staging.automobilmart.com
API_BASE_URL=https://api.staging.automobilmart.com
HEADLESS=true
BROWSER=chromium
PARALLEL_WORKERS=4

# Authentication
ADMIN_USERNAME=admin@test.com
ADMIN_PASSWORD=Admin@123
USER_USERNAME=user@test.com
USER_PASSWORD=User@123

# Database (for cleanup/seeding)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=car_purchase_test
DB_USER=testuser
DB_PASSWORD=testpass

# External Services
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
TESTRAIL_URL=https://yourcompany.testrail.io
TESTRAIL_USER=testrail@example.com
TESTRAIL_API_KEY=your_api_key
JIRA_URL=https://yourcompany.atlassian.net
JIRA_USER=jira@example.com
JIRA_API_TOKEN=your_jira_token

# AI Search (Vector Embeddings)
OPENAI_API_KEY=sk-your-openai-key
PINECONE_API_KEY=your-pinecone-key
PINECONE_ENVIRONMENT=us-west1-gcp

# Feature Flags
ENABLE_AI_SEARCH=true
ENABLE_INSTALLMENT_PAYMENTS=true
ENABLE_KYC_VERIFICATION=true

# Test Data
SEED_DATA_ON_STARTUP=false
CLEANUP_DATA_AFTER_TEST=true

# Reporting
ALLURE_RESULTS_DIR=allure-results
SCREENSHOTS_DIR=screenshots
VIDEOS_DIR=videos
GENERATE_TRACE=on-failure

# CI/CD
CI=false
GITHUB_TOKEN=
JENKINS_URL=
""",

    "Dockerfile": """FROM mcr.microsoft.com/playwright:v1.40.1-jammy

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Install Playwright browsers
RUN npx playwright install chromium

# Run tests
CMD ["npm", "run", "test:regression"]
""",

    "docker-compose.yml": """version: '3.8'

services:
  test-runner:
    build: .
    environment:
      - BASE_URL=https://staging.automobilmart.com
      - HEADLESS=true
      - PARALLEL_WORKERS=4
    volumes:
      - ./reports:/app/reports
      - ./allure-results:/app/allure-results
    networks:
      - test-network

  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: car_purchase_test
      POSTGRES_USER: testuser
      POSTGRES_PASSWORD: testpass
    ports:
      - "5432:5432"
    networks:
      - test-network

networks:
  test-network:
    driver: bridge
""",

    # Test Strategy Document
    "docs/TEST_STRATEGY.md": """# Test Strategy Document
## Car Purchase Application - Quality Assurance Strategy

### Document Information
- **Version**: 2.0
- **Last Updated**: 2024-01-10
- **Owner**: QA/SDET Team
- **Status**: Active

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [Scope](#scope)
3. [Test Approach](#test-approach)
4. [Test Levels](#test-levels)
5. [Risk Analysis](#risk-analysis)
6. [Critical User Paths](#critical-user-paths)
7. [Test Automation Strategy](#test-automation-strategy)
8. [CI/CD Integration](#cicd-integration)
9. [Non-Functional Testing](#non-functional-testing)
10. [Test Data Management](#test-data-management)
11. [Environment Strategy](#environment-strategy)
12. [Defect Management](#defect-management)
13. [Metrics & Reporting](#metrics--reporting)

---

## 1. Executive Summary

### 1.1 Purpose
This document outlines the comprehensive quality assurance strategy for the Car Purchase Application, focusing on risk-based testing, automation-first approach, and continuous quality validation.

### 1.2 Application Overview
The Car Purchase Application is an e-commerce platform enabling users to:
- Browse and search vehicles using AI-powered search
- Purchase vehicles outright or through installment plans
- Complete KYC verification for financial transactions
- Admins manage inventory and approve payment plans

### 1.3 Quality Objectives
- **Reliability**: 99.9% uptime for critical user paths
- **Performance**: < 2s page load time, < 500ms API response
- **Security**: Zero P0/P1 security vulnerabilities
- **User Experience**: < 1% error rate on critical flows
- **Automation**: 80%+ test automation coverage

---

## 2. Scope

### 2.1 In Scope
- **Functional Testing**: All user-facing features
- **API Testing**: Backend services and integrations
- **UI Testing**: Cross-browser, responsive design
- **Security Testing**: Authentication, authorization, payment processing
- **Performance Testing**: Load, stress, endurance
- **Accessibility Testing**: WCAG 2.1 Level AA compliance
- **Contract Testing**: Service-to-service integration
- **Database Testing**: Data integrity, migrations

### 2.2 Out of Scope
- Third-party service internals (payment gateways, KYC providers)
- Infrastructure provisioning (covered by DevOps)
- Production data testing

---

## 3. Test Approach

### 3.1 Testing Philosophy
- **Risk-Based Testing**: Focus on high-impact, high-probability areas
- **Shift-Left**: Testing integrated from development phase
- **Automation-First**: Automate everything that provides ROI
- **Continuous Testing**: Tests run on every code change
- **Test Pyramid**: 70% API, 20% Integration, 10% E2E UI

### 3.2 Test Design Techniques
- **Boundary Value Analysis**: Payment amounts, installment calculations
- **Equivalence Partitioning**: User roles, car categories
- **State Transition Testing**: Payment workflows, KYC status
- **Decision Table Testing**: Installment eligibility logic
- **Pairwise Testing**: Browser/device combinations
- **Error Guessing**: Based on production incidents

---

## 4. Test Levels

### 4.1 Unit Testing (Developer-Owned)
- **Coverage Target**: 80%+
- **Tools**: Jest, Vitest
- **Scope**: Individual functions, components
- **Execution**: Pre-commit hooks, CI pipeline

### 4.2 Component Testing (5% of QA Effort)
- **Scope**: Isolated React components
- **Tools**: Playwright Component Testing
- **Coverage**: Critical UI components (search bar, payment forms)

### 4.3 API Integration Testing (50% of QA Effort)
- **Scope**: Backend APIs, microservices integration
- **Tools**: Playwright Test + Axios
- **Coverage**:
  - Authentication endpoints
  - Car inventory CRUD
  - Payment processing
  - KYC verification
  - AI search integration

### 4.4 Contract Testing (15% of QA Effort)
- **Scope**: Consumer-Provider contracts
- **Tools**: Pact
- **Coverage**:
  - Frontend ↔ Backend API
  - Backend ↔ Payment Gateway
  - Backend ↔ KYC Service

### 4.5 E2E UI Testing (30% of QA Effort)
- **Scope**: Critical user journeys
- **Tools**: Cucumber + Playwright
- **Coverage**:
  - User registration & login
  - Car search (AI & filters)
  - Outright purchase flow
  - Installment purchase with KYC
  - Admin inventory management
  - Admin payment approval

---

## 5. Risk Analysis

### 5.1 Product Risks

#### High-Risk Areas (P0 - Critical)
| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Payment Processing Failure** | Revenue loss, legal liability | Medium | - Extensive payment flow testing<br>- Mock payment gateway in lower envs<br>- Transaction rollback testing<br>- Idempotency validation |
| **AI Search Not Working** | Poor UX, low conversion | Medium | - Fallback to traditional search<br>- Vector DB health monitoring<br>- Search accuracy metrics<br>- A/B testing capability |
| **KYC Verification Issues** | Regulatory non-compliance | Low | - Third-party SLA monitoring<br>- Manual override workflow<br>- Document upload validation<br>- PII data encryption tests |
| **Data Breach** | Legal, reputational damage | Low | - Security penetration testing<br>- OWASP Top 10 scanning<br>- Authentication/Authorization tests<br>- PII masking validation |

#### Medium-Risk Areas (P1 - High)
| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| **Installment Calculation Errors** | Financial loss | Medium | - Edge case testing (boundaries, decimals)<br>- Third-party calculator verification<br>- Audit trail validation |
| **Inventory Sync Issues** | Overselling, customer frustration | Medium | - Real-time inventory tests<br>- Race condition testing<br>- Eventual consistency validation |
| **Performance Degradation** | Poor UX, cart abandonment | Medium | - Load testing (peak scenarios)<br>- Database query optimization<br>- CDN failover testing |

#### Low-Risk Areas (P2 - Medium)
- Email notification delays
- Minor UI/UX inconsistencies
- Non-critical admin features

### 5.2 Technical Risks
- **Test Flakiness**: Mitigated by retry logic, stable locators, explicit waits
- **Environment Instability**: Blue-green deployment, environment health checks
- **Test Data Corruption**: Isolated test data, cleanup scripts
- **Third-Party Downtime**: Circuit breakers, fallback mechanisms

---

## 6. Critical User Paths

### 6.1 Customer Journeys (Must Work 99.9%)

#### Path 1: Quick Purchase (Outright Payment)
```gherkin
Feature: Outright Car Purchase

@critical @smoke @e2e
Scenario: User purchases car with immediate payment
  Given user is logged in
  When user searches for "Toyota Camry 2023"
  And user selects first car from results
  And user clicks "Buy Now"
  And user completes payment with valid card
  Then purchase confirmation is displayed
  And car is marked as sold
  And user receives order confirmation email
```

**Risk Level**: P0 - Critical  
**Test Coverage**: E2E + API + Contract  
**Automation**: Yes (Smoke suite)  
**Frequency**: Every commit

#### Path 2: Installment Purchase with KYC
```gherkin
Feature: Installment Purchase with KYC

@critical @e2e
Scenario: User purchases car via installment plan
  Given user is logged in
  When user selects a car priced at $25,000
  And user chooses "12-month installment plan"
  And user uploads KYC documents (ID, bank statement)
  And admin approves KYC within 24 hours
  And user makes first installment payment
  Then car reservation is confirmed
  And installment schedule is generated
  And user can track payment progress
```

**Risk Level**: P0 - Critical  
**Test Coverage**: E2E + API + Database  
**Automation**: Yes (Regression suite)  
**Frequency**: Nightly

#### Path 3: AI-Powered Search
```gherkin
Feature: AI Vehicle Search

@critical @ai @e2e
Scenario: User finds car using natural language search
  Given user is on homepage
  When user enters "fuel-efficient sedan under $20k"
  Then AI search returns relevant results
  And results are ranked by relevance score
  And fallback to traditional search if AI fails
```

**Risk Level**: P1 - High  
**Test Coverage**: E2E + API + AI Service Health  
**Automation**: Yes  
**Frequency**: Nightly

### 6.2 Admin Workflows (Must Work 99%)

#### Path 4: Inventory Management
```gherkin
Feature: Admin Car Inventory Management

@critical @admin @e2e
Scenario: Admin adds new car to inventory
  Given admin is logged in
  When admin navigates to "Add Car"
  And admin fills car details (make, model, price, images)
  And admin publishes car listing
  Then car appears in public inventory
  And search index is updated
```

**Risk Level**: P1 - High  
**Test Coverage**: E2E + API  
**Automation**: Yes  
**Frequency**: Nightly

#### Path 5: Installment Approval
```gherkin
Feature: Admin Installment Approval

@critical @admin @e2e
Scenario: Admin reviews and approves installment request
  Given pending installment requests exist
  When admin views KYC documents
  And admin verifies creditworthiness
  And admin approves request
  Then user is notified of approval
  And installment plan is activated
```

**Risk Level**: P0 - Critical  
**Test Coverage**: E2E + API + Notification  
**Automation**: Yes  
**Frequency**: Nightly

---

## 7. Test Automation Strategy

### 7.1 Automation Pyramid
```
        /\\
       /UI\\           10% - Critical E2E Journeys
      /----\\
     /  API \\         20% - Integration Tests
    /--------\\
   / Contract \\       70% - Contract + API Tests
  /------------\\
```

### 7.2 Test Selection Criteria (Automate If...)
✅ **High ROI**:
- Executed frequently (smoke, regression)
- Critical business functionality
- Stable, unlikely to change often
- Data-driven (multiple permutations)

❌ **Low ROI** (Keep Manual):
- One-off exploratory testing
- Visual design validation
- Usability testing
- Rapidly changing features (WIP)

### 7.3 Framework Architecture
```
┌─────────────────────────────────────┐
│     BDD Layer (Cucumber/Gherkin)    │
│  - Feature files                    │
│  - Step definitions                 │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│     Page Object Model (POM)         │
│  - Page classes                     │
│  - Locator strategies               │
│  - Page actions                     │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│     Test Utilities Layer            │
│  - API clients                      │
│  - Data builders                    │
│  - Test helpers                     │
└─────────────────────────────────────┘
           ↓
┌─────────────────────────────────────┐
│     Playwright/Pact Driver Layer    │
└─────────────────────────────────────┘
```

### 7.4 Reliability & Anti-Flakiness Strategy

#### 7.4.1 Locator Strategy
- **Priority Order**:
  1. `data-testid` (preferred for dynamic content)
  2. Accessible roles/labels
  3. Stable CSS selectors
  4. XPath (last resort)

- **Avoid**:
  - Index-based selectors (`nth-child(3)`)
  - Absolute paths
  - Text content (except for assertions)

#### 7.4.2 Wait Strategies
```typescript
// ✅ Good: Explicit waits with conditions
await page.waitForSelector('[data-testid="car-list"]', { state: 'visible' });
await expect(page.locator('[data-testid="price"]')).toHaveText(/\\$\\d+/);

// ❌ Bad: Hard waits
await page.waitForTimeout(5000);
```

#### 7.4.3 Retry Logic
- **Test Level**: 2 retries on failure (CI only)
- **Action Level**: Playwright auto-retry (15s timeout)
- **Flaky Tag**: `@flaky` tag for known unstable tests (retry 3 times)

#### 7.4.4 Isolation
- Each test runs independently
- Database reset before each test (API/E2E)
- Unique test data per test run
- No shared state between tests

### 7.5 Parallelization Strategy
- **Workers**: 4-8 (based on CI resources)
- **Shard Strategy**: By feature file
- **Isolation**: Separate browser contexts per worker
- **Database**: Separate test DB schemas per worker

---

## 8. CI/CD Integration

### 8.1 Pipeline Triggers

#### On Push to Feature Branch
```yaml
trigger: push (feature/*)
tests: Affected tests only (based on file changes)
browsers: Chromium only
parallel: 2 workers
timeout: 10 minutes
```

#### On Pull Request
```yaml
trigger: pull_request
tests: Smoke suite (@smoke tag)
browsers: Chromium, Firefox
parallel: 4 workers
timeout: 15 minutes
quality_gate: 100% pass rate required to merge
```

#### On Merge to Develop/Main
```yaml
trigger: push (develop, main)
tests: Full regression (@regression tag)
browsers: Chromium, Firefox, WebKit
parallel: 8 workers
timeout: 45 minutes
quality_gate: ≥95% pass rate
```

#### Nightly Runs
```yaml
schedule: 0 2 * * * (2 AM daily)
tests: Full suite (all non-@wip)
browsers: All (including mobile)
parallel: 8 workers
timeout: 2 hours
includes:
  - Visual regression tests
  - Performance benchmarks
  - Security scans
quality_gate: ≥90% pass rate
```

#### Weekly Full Validation
```yaml
schedule: 0 3 * * 0 (3 AM Sunday)
tests: Full suite + performance + security
browsers: All
environments: Staging + Pre-prod
includes:
  - Accessibility audit
  - Database migration tests
  - Load testing
```

### 8.2 Quality Gates

#### Pre-Merge Gates
- ✅ All smoke tests pass (100%)
- ✅ No new P0/P1 defects introduced
- ✅ Code coverage ≥ 80%
- ✅ No security vulnerabilities (Snyk scan)
- ✅ Lint & type-check pass

#### Pre-Deployment Gates (Staging → Production)
- ✅ Full regression ≥ 95% pass rate
- ✅ Performance benchmarks met
- ✅ No open P0 defects
- ✅ Manual smoke test sign-off (for critical releases)

### 8.3 Notification Strategy
- **Slack**: All test results posted to `#qa-automation` channel
- **Email**: Failed runs only (to stakeholders)
- **Jira**: Auto-create tickets for new failures (P0/P1)
- **TestRail**: Results synced after each run

---

## 9. Non-Functional Testing

### 9.1 Performance Testing

#### 9.1.1 Load Testing
- **Tool**: k6 + Grafana
- **Scenarios**:
  - Normal load: 100 concurrent users
  - Peak load: 500 concurrent users
  - Stress test: Ramp up to failure point
- **Metrics**:
  - Response time: p95 < 500ms (API), < 2s (UI)
  - Throughput: ≥ 1000 requests/sec
  - Error rate: < 0.1%
- **Frequency**: Weekly (nightly run)

#### 9.1.2 Endurance Testing
- **Duration**: 8 hours continuous load
- **Objective**: Memory leaks, resource exhaustion
- **Frequency**: Monthly

### 9.2 Security Testing

#### 9.2.1 SAST (Static Analysis)
- **Tool**: SonarQube
- **Frequency**: Every commit
- **Coverage**: Code vulnerabilities, secrets scanning

#### 9.2.2 DAST (Dynamic Analysis)
- **Tool**: OWASP ZAP
- **Frequency**: Nightly
- **Scope**: Authentication, session management, input validation

#### 9.2.3 Penetration Testing
- **Frequency**: Quarterly (external audit)
- **Scope**: Full application stack

### 9.3 Accessibility Testing
- **Tool**: Axe, Pa11y
- **Standard**: WCAG 2.1 Level AA
- **Frequency**: Every PR (automated), Monthly (manual audit)

### 9.4 Compatibility Testing
- **Browsers**: Chrome, Firefox, Safari, Edge (latest 2 versions)
- **Devices**: Desktop (1920x1080, 1366x768), Mobile (iOS, Android)
- **Frequency**: Regression suite (nightly)

---

## 10. Test Data Management

### 10.1 Data Strategy
- **Test Data Sources**:
  - Synthetic data (Faker.js)
  - Anonymized production data (for performance testing)
  - Seeded fixture data (for consistent scenarios)

### 10.2 Data Isolation
- Each test generates unique data (email, phone, VIN)
- Database cleanup after each test
- Separate schemas per environment

### 10.3 Sensitive Data
- PII encrypted at rest
- Credit card data: Use test cards only (Stripe test mode)
- KYC documents: Mock uploads (not real IDs)

---

## 11. Environment Strategy

### 11.1 Environments

| Environment | Purpose | Data | Deployment Frequency |
|-------------|---------|------|---------------------|
| **Dev** | Developer testing | Synthetic | On commit |
| **QA** | QA validation | Seeded + synthetic | Daily |
| **Staging** | Pre-prod validation | Prod-like anonymized | Weekly |
| **Pre-prod** | Final validation | Prod mirror (read-only) | On release candidate |
| **Production** | Live system | Real data | Weekly (Tue/Thu) |

### 11.2 Environment Parity
- Staging mirrors production (infrastructure, data volume)
- Smoke tests run on all environments
- Configuration managed via environment variables

---

## 12. Defect Management

### 12.1 Defect Severity

| Severity | Criteria | Response Time | Examples |
|----------|----------|---------------|----------|
| **P0 - Critical** | App down, data loss, security breach | 1 hour | Payment processing broken, PII exposed |
| **P1 - High** | Core feature broken, workaround exists | 4 hours | Search returns no results, admin can't approve |
| **P2 - Medium** | Minor feature broken, edge case | 2 days | Email delay, UI misalignment |
| **P3 - Low** | Cosmetic, nice-to-have | 1 week | Button color, typo |

### 12.2 Defect Workflow
1. QA logs defect in Jira
2. Auto-tagged based on affected component
3. Assigned to responsible team
4. Developer fixes → Code review → QA validation
5. Closed only after regression test passes

---

## 13. Metrics & Reporting

### 13.1 Test Metrics (Tracked Weekly)
- **Test Execution**: Pass/Fail rate, Execution time
- **Coverage**: % features automated, Critical path coverage
- **Defect Metrics**: Defect density, Escape rate (bugs found in prod)
- **Flakiness Rate**: % tests retried, Most flaky tests
- **CI Health**: Build success rate, Average build time

### 13.2 Dashboards
- **Grafana**: Real-time test execution monitoring
- **Allure**: Historical trends, flaky test report
- **TestRail**: Test case management, traceability matrix

### 13.3 Reporting Cadence
- **Daily**: CI results to Slack
- **Weekly**: QA summary email to stakeholders
- **Monthly**: Executive QA metrics report

---

## 14. Ownership & Responsibilities

| Role | Responsibilities |
|------|-----------------|
| **SDET Lead** | Strategy ownership, framework design, mentoring |
| **SDETs** | Test automation development, CI/CD maintenance |
| **QA Engineers** | Manual testing, exploratory testing, test case design |
| **Developers** | Unit tests, component tests, fixing test failures |
| **DevOps** | Infrastructure, environment management |
| **Product Owner** | Acceptance criteria, test prioritization |

---

## 15. Success Criteria

### 15.1 Quality Metrics (Target)
- ✅ **Test Automation Coverage**: ≥ 80%
- ✅ **Critical Path Coverage**: 100% automated
- ✅ **Regression Pass Rate**: ≥ 95%
- ✅ **CI Build Time**: < 45 minutes (full regression)
- ✅ **Flakiness Rate**: < 5%
- ✅ **Production Defect Escape Rate**: < 2%
- ✅ **Deployment Frequency**: ≥ 2/week
- ✅ **Mean Time to Detection (MTTD)**: < 1 hour
- ✅ **Mean Time to Resolution (MTTR)**: < 4 hours (P0)

### 15.2 Continuous Improvement
- Quarterly retrospectives on test strategy
- Monthly framework enhancements
- Weekly defect trend analysis
- Annual benchmarking against industry standards

---

## Document Approval

| Role | Name | Signature | Date |
|------|------|-----------|------|
| QA Lead | [Name] | _________ | __/__/____ |
| Engineering Manager | [Name] | _________ | __/__/____ |
| Product Owner | [Name] | _________ | __/__/____ |

---

## Appendices

### Appendix A: Tool Versions
- Playwright: 1.40+
- Cucumber: 10.0+
- TypeScript: 5.3+
- Node.js: 18+

### Appendix B: References
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Cucumber Gherkin Reference](https://cucumber.io/docs/gherkin/)
- [Test Pyramid - Martin Fowler](https://martinfowler.com/articles/practical-test-pyramid.html)

---

*End of Document*
""",

    # Critical test features
    "tests/features/critical/purchase-outright.feature": """@critical @smoke @e2e @purchase
Feature: Outright Car Purchase
  As a customer
  I want to purchase a car with immediate payment
  So that I can own the vehicle outright

  Background:
    Given the car inventory is available
    And payment gateway is operational

  @happy-path
  Scenario: Successful outright purchase with credit card
    Given user "john.doe@example.com" is logged in
    And user has no pending purchases
    When user searches for "Toyota Camry 2023"
    And user selects the first car with VIN "1HGBH41JXMN109186"
    And user clicks "Buy Now"
    And user sees purchase summary with price "$25,000"
    And user enters payment details:
      | card_number      | 4242424242424242 |
      | expiry          | 12/25            |
      | cvv             | 123              |
      | billing_zip     | 90210            |
    And user confirms purchase
    Then payment is processed successfully
    And purchase confirmation is displayed with order number
    And car status is updated to "SOLD"
    And car is removed from available inventory
    And user receives order confirmation email within 2 minutes
    And admin is notified of new sale

  @validation
  Scenario Outline: Purchase validation for different payment methods
    Given user "jane.smith@example.com" is logged in
    When user attempts to purchase car "VIN-12345" with <payment_method>
    Then <outcome>

    Examples:
      | payment_method | outcome                                        |
      | credit_card    | purchase completes successfully                |
      | debit_card     | purchase completes successfully                |
      | expired_card   | error "Card has expired" is displayed          |
      | insufficient_funds | error "Insufficient funds" is displayed    |
      | invalid_cvv    | error "Invalid CVV" is displayed               |

  @negative
  Scenario: Prevent double purchase of same car
    Given user "alice@example.com" is logged in
    And car "VIN-98765" is available
    When user starts purchase for car "VIN-98765"
    And another user "bob@example.com" simultaneously starts purchase for "VIN-98765"
    And user "alice@example.com" completes payment first
    Then car is sold to "alice@example.com"
    And user "bob@example.com" sees "Car no longer available" error
    And no double charge occurs

  @performance
  Scenario: Purchase completes within acceptable time
    Given user "test@example.com" is logged in
    When user purchases car with payment processing
    Then entire purchase flow completes within 10 seconds
    And payment processing takes less than 3 seconds

  @rollback
  Scenario: Failed payment does not update inventory
    Given user "fail@example.com" is logged in
    And car "VIN-FAIL123" is available
    When user attempts purchase with payment that will fail
    Then payment fails with appropriate error
    And car "VIN-FAIL123" remains available
    And no order is created in system
    And no confirmation email is sent
""",

    "tests/features/critical/installment-purchase.feature": """@critical @e2e @installment @kyc
Feature: Installment Purchase with KYC
  As a customer
  I want to purchase a car through installment payments
  So that I can afford a car without paying the full amount upfront

  Background:
    Given installment feature is enabled
    And KYC service is operational

  @happy-path
  Scenario: Complete installment purchase flow with KYC approval
    Given user "installment.user@example.com" is registered
    And user has no previous installment plans
    When user logs in
    And user selects car priced at "$30,000"
    And user chooses "12-month installment plan"
    Then installment calculator shows:
      | Down Payment        | $6,000   |
      | Monthly Payment     | $2,100   |
      | Interest Rate       | 5.5%     |
      | Total Amount        | $31,200  |
    When user accepts installment terms
    And user proceeds to KYC verification
    And user uploads required documents:
      | document_type     | file                    |
      | government_id     | valid_id.pdf            |
      | bank_statement    | bank_statement_3mo.pdf  |
      | proof_of_income   | payslip.pdf             |
    And user submits KYC application
    Then KYC application status is "PENDING_REVIEW"
    And user receives "KYC submitted" notification
    When admin reviews KYC documents
    And admin approves KYC with verification code "KYC-APPROVED-12345"
    Then user receives "KYC approved" notification
    And user can proceed with first payment
    When user makes down payment of "$6,000"
    Then car is reserved for user
    And installment schedule is generated
    And user can view payment schedule
    And admin can track installment progress

  @kyc-rejection
  Scenario: KYC rejection prevents installment purchase
    Given user "rejected.user@example.com" is logged in
    When user selects installment plan
    And user uploads invalid KYC documents
    And admin reviews and rejects KYC with reason "Insufficient income proof"
    Then user receives rejection notification
    And user cannot proceed with installment purchase
    And user is offered option to resubmit documents
    And car returns to available inventory

  @validation
  Scenario Outline: Installment eligibility validation
    Given user "<email>" with credit score <credit_score>
    When user attempts <duration> month installment for car priced at <car_price>
    Then <outcome>

    Examples:
      | email              | credit_score | duration | car_price | outcome                                    |
      | good@example.com   | 750          | 12       | $25,000   | eligible for installment                   |
      | poor@example.com   | 500          | 12       | $25,000   | not eligible - low credit score            |
      | highincome@ex.com  | 700          | 24       | $50,000   | eligible with higher down payment required |
      | noincome@ex.com    | 600          | 12       | $20,000   | not eligible - insufficient income         |

  @payment-tracking
  Scenario: User tracks installment payments
    Given user "paying.user@example.com" has active installment plan
    And 3 payments have been made out of 12
    When user views payment dashboard
    Then user sees:
      | Paid           | 3/12 payments   |
      | Amount Paid    | $6,300          |
      | Remaining      | $18,900         |
      | Next Due Date  | 2024-02-15      |
    And user can download payment receipt for each transaction

  @late-payment
  Scenario: Late payment triggers notifications
    Given user "late.user@example.com" has installment plan
    And payment due date is "2024-01-15"
    When current date is "2024-01-20"
    And payment has not been received
    Then system sends late payment reminder
    And late fee of "$50" is applied
    And grace period of 5 days remains before penalty

  @early-settlement
  Scenario: User settles installment plan early
    Given user "earlysettle@example.com" has 8 remaining payments
    When user chooses "Settle Full Amount"
    Then system calculates early settlement amount with discount
    And user can pay remaining balance in one transaction
    And car ownership transfers immediately upon payment
""",

    "tests/features/critical/ai-search.feature": """@critical @e2e @ai @search
Feature: AI-Powered Vehicle Search
  As a customer
  I want to search for cars using natural language
  So that I can find vehicles that match my preferences easily

  Background:
    Given AI search service is operational
    And vector embeddings are up-to-date
    And car inventory contains at least 50 vehicles

  @happy-path
  Scenario: Natural language search returns relevant results
    Given user is on homepage
    When user enters search query "fuel-efficient sedan under $20k for daily commute"
    Then AI processes query and extracts:
      | vehicle_type   | sedan           |
      | price_range    | < $20,000       |
      | fuel_economy   | high            |
      | use_case       | daily commute   |
    And search returns top 10 most relevant cars
    And results are ranked by relevance score
    And each result shows relevance explanation
    And all results match extracted criteria

  @fallback
  Scenario: AI search fallback to traditional search on failure
    Given user is on search page
    When user enters "luxury SUV with leather seats"
    And AI service is temporarily unavailable
    Then system automatically falls back to keyword search
    And user sees banner "AI search temporarily unavailable, showing keyword results"
    And results are still displayed
    And error is logged for monitoring

  @accuracy
  Scenario Outline: AI search accuracy for different queries
    Given user searches for "<query>"
    Then top 3 results should match <expected_type>
    And at least 80% of results are relevant

    Examples:
      | query                                      | expected_type       |
      | family car with good safety ratings        | SUV or Minivan      |
      | sporty convertible for weekend drives      | Convertible/Coupe   |
      | eco-friendly car with low emissions        | Hybrid or Electric  |
      | budget-friendly car for first-time buyer   | Compact/Economy     |
      | truck for hauling construction materials   | Pickup Truck        |

  @multilingual
  Scenario: AI search handles multiple languages
    Given user is on Spanish language version
    When user searches "coche económico para estudiantes"
    Then AI correctly interprets Spanish query
    And returns relevant economy cars
    And results are displayed in Spanish

  @context-awareness
  Scenario: Search refines results based on user preferences
    Given user "preference.user@example.com" previously viewed electric cars
    When user searches "affordable car"
    Then AI prioritizes electric/hybrid vehicles in results
    And results reflect user's browsing history

  @performance
  Scenario: AI search response time is acceptable
    Given user enters search query
    When AI processes the query
    Then results are displayed within 2 seconds
    And fallback activates within 3 seconds if AI fails

  @empty-results
  Scenario: Graceful handling when no results match
    Given user searches "flying car with jetpack"
    When AI finds no matching vehicles
    Then user sees "No vehicles match your search" message
    And system suggests similar searches
    And user can broaden search criteria
""",

    "tests/features/admin/inventory-management.feature": """@critical @admin @e2e @inventory
Feature: Admin Inventory Management
  As an admin
  I want to manage car inventory
  So that customers can browse and purchase available vehicles

  Background:
    Given admin "admin@carpurchase.com" is logged in
    And admin has inventory management permissions

  @happy-path
  Scenario: Admin adds new car to inventory
    Given admin is on "Add Car" page
    When admin enters car details:
      | make        | Toyota         |
      | model       | Camry          |
      | year        | 2024           |
      | vin         | 5YFBURHE5HP123456 |
      | price       | 28000          |
      | mileage     | 0              |
      | condition   | New            |
      | color       | Silver         |
    And admin uploads 5 high-quality images
    And admin adds description "Brand new 2024 Toyota Camry with latest features"
    And admin sets stock quantity to 3
    And admin publishes listing
    Then car appears in public inventory
    And search index is updated within 1 minute
    And car is visible in customer search results

  @validation
  Scenario: Duplicate VIN prevents car addition
    Given car with VIN "DUPLICATE123" already exists
    When admin attempts to add another car with VIN "DUPLICATE123"
    Then error "VIN already exists in inventory" is displayed
    And car is not added to database

  @bulk-upload
  Scenario: Admin imports multiple cars via CSV
    Given admin has CSV file with 100 car records
    When admin uploads CSV to bulk import
    Then system validates all records
    And admin sees validation summary:
      | Valid Records      | 95  |
      | Invalid Records    | 5   |
      | Duplicate VINs     | 3   |
    And admin can review and fix invalid records
    And admin confirms import
    Then 95 cars are added to inventory
    And import log is generated

  @archiving
  Scenario: Admin archives sold car
    Given car "VIN-SOLD123" has been sold
    When admin selects car and clicks "Archive"
    Then car is removed from public listings
    And car status is updated to "ARCHIVED"
    And car data is retained for records
    And search index is updated

  @pricing
  Scenario: Admin updates car pricing
    Given car "VIN-PRICE123" is listed at "$25,000"
    When admin changes price to "$23,500"
    And admin applies "$1,500 discount"
    Then updated price "$23,500" is reflected immediately
    And price history is logged
    And customers see updated pricing
""",

    "tests/features/admin/installment-approval.feature": """@critical @admin @installment @approval
Feature: Admin Installment Approval
  As an admin
  I want to review and approve installment requests
  So that eligible customers can purchase via payment plans

  Background:
    Given admin "approver@carpurchase.com" is logged in
    And admin has installment approval permissions

  @happy-path
  Scenario: Admin approves installment request
    Given pending installment request exists:
      | user_email      | customer@example.com |
      | car_vin         | VIN-INST-001         |
      | requested_plan  | 12 months            |
      | down_payment    | $6,000               |
      | kyc_status      | VERIFIED             |
    When admin views request details
    And admin reviews uploaded KYC documents
    And admin verifies income proof
    And admin checks credit score: 720
    And admin approves request with note "Income verified, good credit"
    Then request status changes to "APPROVED"
    And customer receives approval notification
    And customer can proceed with down payment
    And car is reserved for customer

  @rejection
  Scenario: Admin rejects installment request with reason
    Given pending installment request for "lowcredit@example.com"
    When admin reviews KYC
    And credit score is 480
    And admin rejects request with reason "Credit score below minimum threshold"
    Then request status changes to "REJECTED"
    And customer receives rejection notification with reason
    And car returns to available inventory
    And customer can reapply after 30 days

  @bulk-approval
  Scenario: Admin bulk approves multiple requests
    Given 10 pending requests with valid KYC
    When admin selects all 10 requests
    And admin clicks "Bulk Approve"
    Then all 10 requests are approved
    And customers receive individual notifications
    And admin action is logged

  @conditional-approval
  Scenario: Admin approves with conditions
    Given pending request for "conditional@example.com"
    When admin reviews application
    And requests additional document "Updated bank statement"
    Then request status is "PENDING_ADDITIONAL_DOCS"
    And customer is notified to upload additional document
    When customer uploads requested document
    Then request returns to admin queue for final approval
""",

    # API Tests
    "tests/api/auth.api.test.ts": """import { test, expect } from '@playwright/test';
import { AuthAPI } from '@api/clients/auth-client';
import { generateTestUser } from '@fixtures/user-factory';

test.describe('Authentication API', () => {
  let authClient: AuthAPI;

  test.beforeEach(() => {
    authClient = new AuthAPI();
  });

  test('@smoke @api should register new user successfully', async () => {
    const testUser = generateTestUser();
    const response = await authClient.register(testUser);

    expect(response.status).toBe(201);
    expect(response.data).toHaveProperty('userId');
    expect(response.data).toHaveProperty('token');
    expect(response.data.email).toBe(testUser.email);
  });

  test('@api should login with valid credentials', async () => {
    const testUser = generateTestUser();
    await authClient.register(testUser);

    const loginResponse = await authClient.login({
      email: testUser.email,
      password: testUser.password,
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.data.token).toBeTruthy();
    expect(loginResponse.data.refreshToken).toBeTruthy();
  });

  test('@api should reject login with invalid credentials', async () => {
    const loginResponse = await authClient.login({
      email: 'nonexistent@example.com',
      password: 'wrongpassword',
    });

    expect(loginResponse.status).toBe(401);
    expect(loginResponse.data.error).toBe('Invalid credentials');
  });

  test('@api should refresh token successfully', async () => {
    const testUser = generateTestUser();
    await authClient.register(testUser);
    const loginResponse = await authClient.login({
      email: testUser.email,
      password: testUser.password,
    });

    const refreshResponse = await authClient.refreshToken(
      loginResponse.data.refreshToken
    );

    expect(refreshResponse.status).toBe(200);
    expect(refreshResponse.data.token).not.toBe(loginResponse.data.token);
  });
});
""",

    # Page Objects
    "src/pages/LoginPage.ts": """import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly loginButton: Locator;
  private readonly errorMessage: Locator;
  private readonly forgotPasswordLink: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput = page.locator('[data-testid="email-input"]');
    this.passwordInput = page.locator('[data-testid="password-input"]');
    this.loginButton = page.locator('[data-testid="login-button"]');
    this.errorMessage = page.locator('[data-testid="error-message"]');
    this.forgotPasswordLink = page.locator('[data-testid="forgot-password-link"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
    await this.waitForPageLoad();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async getErrorMessage(): Promise<string> {
    return await this.errorMessage.textContent() || '';
  }

  async isLoginSuccessful(): Promise<boolean> {
    // Wait for navigation to dashboard or check for user menu
    await this.page.waitForURL('/dashboard', { timeout: 10000 });
    return this.page.url().includes('/dashboard');
  }

  async clickForgotPassword(): Promise<void> {
    await this.forgotPasswordLink.click();
  }
}
""",

    "src/pages/BasePage.ts": """import { Page } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  protected async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }

  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  async screenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true });
  }
}
""",

    # Step Definitions
    "steps/auth.steps.ts": """import { Given, When, Then, setDefaultTimeout } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { CustomWorld } from './world';

setDefaultTimeout(30 * 1000);

Given('user {string} is logged in', async function (this: CustomWorld, email: string) {
  this.loginPage = new LoginPage(this.page!);
  await this.loginPage.goto();
  await this.loginPage.login(email, this.config.defaultPassword);
  const isLoggedIn = await this.loginPage.isLoginSuccessful();
  expect(isLoggedIn).toBeTruthy();
  this.currentUser = { email };
});

When('user attempts to login with invalid credentials', async function (this: CustomWorld) {
  this.loginPage = new LoginPage(this.page!);
  await this.loginPage.goto();
  await this.loginPage.login('invalid@example.com', 'wrongpassword');
});

Then('error {string} is displayed', async function (this: CustomWorld, expectedError: string) {
  const actualError = await this.loginPage!.getErrorMessage();
  expect(actualError).toContain(expectedError);
});
""",

    "steps/world.ts": """import { IWorldOptions, World, setWorldConstructor } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page, chromium, firefox, webkit } from '@playwright/test';
import { Config } from '@config/test-config';

export interface CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  config: Config;
  currentUser?: { email: string };
  testData?: any;
  loginPage?: any;
  searchPage?: any;
  checkoutPage?: any;
}

export class CustomWorldImpl extends World implements CustomWorld {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  config: Config;
  currentUser?: { email: string };
  testData?: any;

  constructor(options: IWorldOptions) {
    super(options);
    this.config = new Config();
  }

  async init(): Promise<void> {
    const browserType = process.env.BROWSER || 'chromium';
    const headless = process.env.HEADLESS !== 'false';

    switch (browserType) {
      case 'firefox':
        this.browser = await firefox.launch({ headless });
        break;
      case 'webkit':
        this.browser = await webkit.launch({ headless });
        break;
      default:
        this.browser = await chromium.launch({ headless });
    }

    this.context = await this.browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: process.env.RECORD_VIDEO === 'true' ? { dir: 'videos/' } : undefined,
    });

    this.page = await this.context.newPage();
  }

  async cleanup(): Promise<void> {
    await this.page?.close();
    await this.context?.close();
    await this.browser?.close();
  }
}

setWorldConstructor(CustomWorldImpl);
""",

    # Hooks
    "steps/hooks.ts": """import { Before, After, BeforeAll, AfterAll, Status } from '@cucumber/cucumber';
import { CustomWorld } from './world';
import { cleanupTestData } from '@utils/data-cleanup';
import { Logger } from '@utils/logger';

const logger = new Logger('Hooks');

BeforeAll(async function () {
  logger.info('Test suite starting...');
});

Before(async function (this: CustomWorld, { pickle }) {
  logger.info(`Starting scenario: ${pickle.name}`);
  await this.init();
});

After(async function (this: CustomWorld, { result, pickle }) {
  if (result?.status === Status.FAILED) {
    const screenshot = await this.page?.screenshot({ fullPage: true });
    if (screenshot) {
      this.attach(screenshot, 'image/png');
    }
  }

  logger.info(`Scenario ${pickle.name} finished with status: ${result?.status}`);
  await this.cleanup();

  if (process.env.CLEANUP_DATA === 'true' && this.testData) {
    await cleanupTestData(this.testData);
  }
});

AfterAll(async function () {
  logger.info('Test suite completed');
});
""",

    # Configuration
    "src/config/test-config.ts": """export class Config {
  readonly baseUrl: string;
  readonly apiBaseUrl: string;
  readonly defaultPassword: string;
  readonly adminEmail: string;
  readonly adminPassword: string;
  readonly timeout: number;

  constructor() {
    this.baseUrl = process.env.BASE_URL || 'https://staging.automobilmart.com';
    this.apiBaseUrl = process.env.API_BASE_URL || 'https://api.staging.automobilmart.com';
    this.defaultPassword = process.env.DEFAULT_PASSWORD || 'Test@123';
    this.adminEmail = process.env.ADMIN_USERNAME || 'admin@test.com';
    this.adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
    this.timeout = parseInt(process.env.TIMEOUT || '30000');
  }

  isCI(): boolean {
    return process.env.CI === 'true';
  }

  getEnvironment(): string {
    return process.env.NODE_ENV || 'test';
  }
}
""",

    # Utilities
    "src/utils/logger.ts": """import winston from 'winston';

export class Logger {
  private logger: winston.Logger;

  constructor(private context: string) {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ timestamp, level, message }) => {
          return `[${timestamp}] [${level.toUpperCase()}] [${this.context}] ${message}`;
        })
      ),
      transports: [
        new winston.transports.Console(),
        new winston.transports.File({ filename: 'logs/test.log' }),
      ],
    });
  }

  info(message: string): void {
    this.logger.info(message);
  }

  error(message: string, error?: Error): void {
    this.logger.error(`${message} ${error ? error.stack : ''}`);
  }

  warn(message: string): void {
    this.logger.warn(message);
  }

  debug(message: string): void {
    this.logger.debug(message);
  }
}
""",

    # GitHub Actions CI
    ".github/workflows/ci.yml": """name: Test Automation CI

on:
  push:
    branches: [main, develop, 'feature/**']
  pull_request:
    branches: [main, develop]
  schedule:
    - cron: '0 2 * * *' # Nightly at 2 AM UTC

env:
  NODE_VERSION: '18'
  PLAYWRIGHT_VERSION: '1.40.1'

jobs:
  smoke-tests:
    name: Smoke Tests
    runs-on: ubuntu-latest
    if: github.event_name == 'push' || github.event_name == 'pull_request'
    strategy:
      matrix:
        browser: [chromium, firefox]
      fail-fast: false
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright browsers
        run: npx playwright install ${{ matrix.browser }} --with-deps

      - name: Run smoke tests
        env:
          BROWSER: ${{ matrix.browser }}
          BASE_URL: ${{ secrets.STAGING_URL }}
          HEADLESS: true
        run: npm run test:smoke

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: smoke-results-${{ matrix.browser }}
          path: |
            reports/
            screenshots/
            videos/

      - name: Notify Slack on failure
        if: failure()
        uses: slackapi/slack-github-action@v1
        with:
          webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
          payload: |
            {
              "text": "🚨 Smoke tests FAILED on ${{ matrix.browser }}",
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "*Smoke Tests Failed*\\nBrowser: ${{ matrix.browser }}\\nBranch: ${{ github.ref }}\\nCommit: ${{ github.sha }}"
                  }
                }
              ]
            }

  regression-tests:
    name: Regression Tests
    runs-on: ubuntu-latest
    if: github.event_name == 'schedule' || (github.event_name == 'push' && github.ref == 'refs/heads/main')
    strategy:
      matrix:
        shard: [1, 2, 3, 4]
      fail-fast: false
    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Install Playwright
        run: npx playwright install --with-deps

      - name: Run regression tests
        env:
          BASE_URL: ${{ secrets.STAGING_URL }}
          SHARD: ${{ matrix.shard }}/4
        run: npm run test:regression

      - name: Upload Allure results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: allure-results-shard-${{ matrix.shard }}
          path: allure-results/

      - name: Publish to TestRail
        if: always()
        run: node scripts/publish-to-testrail.js
        env:
          TESTRAIL_URL: ${{ secrets.TESTRAIL_URL }}
          TESTRAIL_USER: ${{ secrets.TESTRAIL_USER }}
          TESTRAIL_API_KEY: ${{ secrets.TESTRAIL_API_KEY }}

  generate-report:
    name: Generate Test Report
    needs: [regression-tests]
    runs-on: ubuntu-latest
    if: always()
    steps:
      - uses: actions/checkout@v4

      - name: Download all artifacts
        uses: actions/download-artifact@v4
        with:
          path: allure-results-combined/

      - name: Generate Allure Report
        uses: simple-elf/allure-report-action@v1
        with:
          allure_results: allure-results-combined
          allure_report: allure-report
          allure_history: allure-history

      - name: Deploy report to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./allure-report

      - name: Notify Slack with report link
        uses: slackapi/slack-github-action@v1
        with:
          webhook-url: ${{ secrets.SLACK_WEBHOOK_URL }}
          payload: |
            {
              "text": "📊 Regression test report ready",
              "blocks": [
                {
                  "type": "section",
                  "text": {
                    "type": "mrkdwn",
                    "text": "*Test Report Available*\\nView report: https://<your-org>.github.io/test-automation/"
                  }
                }
              ]
            }
""",

    # Jenkins Pipeline
    "Jenkinsfile": """pipeline {
  agent any

  environment {
    NODE_VERSION = '18'
    BASE_URL = credentials('staging-url')
    SLACK_WEBHOOK = credentials('slack-webhook-url')
  }

  parameters {
    choice(name: 'TEST_SUITE', choices: ['smoke', 'regression', 'api', 'all'], description: 'Select test suite')
    choice(name: 'BROWSER', choices: ['chromium', 'firefox', 'webkit', 'all'], description: 'Select browser')
    booleanParam(name: 'PARALLEL', defaultValue: true, description: 'Run tests in parallel')
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Setup') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          sh 'npm ci'
          sh 'npx playwright install --with-deps'
        }
      }
    }

    stage('Lint & Type Check') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          sh 'npm run lint'
          sh 'npm run type-check'
        }
      }
    }

    stage('Run Tests') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          script {
            def testCommand = "npm run test:${params.TEST_SUITE}"
            if (params.PARALLEL) {
              testCommand += " -- --parallel"
            }
            sh testCommand
          }
        }
      }
    }

    stage('Generate Reports') {
      steps {
        nodejs(nodeJSInstallationName: "Node ${NODE_VERSION}") {
          sh 'npm run report:allure'
          sh 'npm run report:html'
        }
      }
    }

    stage('Publish Results') {
      steps {
        publishHTML([
          allowMissing: false,
          alwaysLinkToLastBuild: true,
          keepAll: true,
          reportDir: 'allure-report',
          reportFiles: 'index.html',
          reportName: 'Allure Report'
        ])

        junit 'reports/cucumber-junit.xml'
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'reports/**, screenshots/**, videos/**', allowEmptyArchive: true
    }

    success {
      slackSend(
        color: 'good',
        message: "✅ Tests PASSED: ${env.JOB_NAME} #${env.BUILD_NUMBER}",
        channel: '#qa-automation',
        webhookUrl: env.SLACK_WEBHOOK
      )
    }

    failure {
      slackSend(
        color: 'danger',
        message: "🚨 Tests FAILED: ${env.JOB_NAME} #${env.BUILD_NUMBER}\\nView report: ${env.BUILD_URL}",
        channel: '#qa-automation',
        webhookUrl: env.SLACK_WEBHOOK
      )
    }
  }
}
""",

    # Scripts
    "scripts/publish-to-testrail.js": """const axios = require('axios');
const fs = require('fs');

async function publishToTestRail() {
  const report = JSON.parse(fs.readFileSync('reports/cucumber-report.json', 'utf8'));

  const results = report.map(feature => ({
    test_id: feature.id,
    status: feature.status === 'passed' ? 1 : 5,
    elapsed: feature.duration,
    comment: feature.error || ''
  }));

  await axios.post(
    `${process.env.TESTRAIL_URL}/index.php?/api/v2/add_results_for_cases/${process.env.RUN_ID}`,
    { results },
    {
      auth: {
        username: process.env.TESTRAIL_USER,
        password: process.env.TESTRAIL_API_KEY
      }
    }
  );

  console.log('Results published to TestRail');
}

publishToTestRail().catch(console.error);
""",

}

def create_structure(base_path: Path, structure: dict):
    """Recursively create directory structure and files"""
    for name, content in structure.items():
        path = base_path / name

        if isinstance(content, dict):
            # Create directory and recurse
            path.mkdir(parents=True, exist_ok=True)
            create_structure(path, content)
        else:
            # Create file with content
            path.parent.mkdir(parents=True, exist_ok=True)
            with open(path, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"✅ Created: {path}")


def main():
    """Main execution"""
    print("=" * 80)
    print("🚀 Generating Senior-Level Test Automation Framework")
    print("=" * 80)

    # Define base directory
    base_dir = Path("/home/claude/automobilmart-test-automation")

    # Create structure
    create_structure(base_dir, STRUCTURE)

    # Create additional empty directories
    empty_dirs = [
        "tests/e2e",
        "tests/component",
        "tests/contract",
        "src/api/clients",
        "src/fixtures",
        "src/types",
        "reports",
        "screenshots",
        "videos",
        "logs",
        "allure-results",
        "test-data/generated",
        ".github/workflows",
        "infrastructure/ci",
        "infrastructure/docker",
        "docs/adr",
        "docs/runbooks",
    ]

    for dir_path in empty_dirs:
        full_path = base_dir / dir_path
        full_path.mkdir(parents=True, exist_ok=True)
        # Create .gitkeep
        (full_path / ".gitkeep").touch()
        print(f"📁 Created directory: {full_path}")

    print("\n" + "=" * 80)
    print("✅ Framework generation complete!")
    print("=" * 80)
    print(f"\n📂 Framework location: {base_dir}")
    print("\n📋 Next steps:")
    print("1. cd automobilmart-test-automation")
    print("2. npm install")
    print("3. npx playwright install")
    print("4. cp .env.example .env (and configure)")
    print("5. npm run test:smoke")
    print("\n📖 Documentation: docs/TEST_STRATEGY.md")
    print("=" * 80)


if __name__ == "__main__":
    main()
