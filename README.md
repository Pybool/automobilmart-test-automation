# Car Purchase Application - Test Automation Framework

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
