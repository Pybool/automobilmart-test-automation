# Car Purchase Application - Test Automation Framework

## Overview
Enterprise-grade test automation framework for the Car Purchase Platform, implementing a comprehensive multi-layered testing strategy across UI, API, contract, performance, and security testing levels.

## Tech Stack
- **Language**: TypeScript 5.x
- **BDD Framework**: Cucumber 9.x with Gherkin
- **E2E Testing**: Playwright 1.40+
- **API Testing**: Playwright Test + Axios
- **Contract Testing**: Pact
- **Performance Testing**: JMeter 5.6+, k6 (optional)
- **Load Testing**: Apache JMeter with distributed execution
- **Monitoring**: Grafana + InfluxDB + Prometheus
- **CI/CD**: Jenkins + GitHub Actions
- **Reporting**: Allure, Custom HTML, Slack integration
- **Test Management**: TestRail integration
- **Issue Tracking**: Jira integration

## Architecture
```
├── tests/
│   ├── e2e/                    # End-to-end UI tests
│   ├── api/                    # API integration tests
│   ├── contract/               # Contract tests (Pact)
│   ├── component/              # Component tests
│   └── performance/            # Performance & load tests
│       ├── jmx/               # JMeter test plans
│       ├── scripts/           # Test execution scripts
│       ├── test-data/         # Performance test data
│       └── results/           # Test results & reports
├── src/
│   ├── pages/                  # Page Object Models
│   ├── api/                    # API clients
│   ├── fixtures/               # Test data & fixtures
│   ├── utils/                  # Utilities & helpers
│   └── config/                 # Configuration
├── infrastructure/
│   ├── ci/                     # CI/CD configurations
│   │   ├── jenkins/           # Jenkins pipelines
│   │   └── github-actions/    # GitHub Actions workflows
│   ├── docker/                 # Docker setup
│   │   ├── test-runner/       # Test execution containers
│   │   ├── monitoring/        # Grafana, InfluxDB, Prometheus
│   │   └── services/          # Mock services
│   ├── kubernetes/             # K8s manifests for distributed testing
│   ├── terraform/              # Cloud infrastructure (AWS/Azure)
│   ├── ansible/                # Server configuration
│   └── scripts/                # Infrastructure utilities
├── reports/                    # Test reports & artifacts
│   ├── allure-results/
│   ├── html/
│   ├── performance/
│   └── screenshots/
└── docs/
    ├── TEST_STRATEGY.md
    ├── PERFORMANCE_TESTING.md
    └── API.md
```

## Getting Started

### Prerequisites
- Node.js 18.x or higher
- Python 3.10+ (for utilities)
- Docker (optional, for containerized runs)
- JMeter 5.6+ (for performance testing)

### Installation
```bash
# Install project dependencies
npm install

# Install Playwright browsers
npx playwright install

# Install Python dependencies (for test data generation)
pip install faker

# Install JMeter plugins (optional)
# Download from: https://jmeter-plugins.org/
```

### Quick Setup
```bash
# One-command setup (installs everything)
./infrastructure/scripts/setup-local-env.sh
```

## Running Tests

### Functional Tests

#### Smoke Tests (5-10 minutes)
```bash
npm run test:smoke
```

#### Full Regression (30-60 minutes)
```bash
npm run test:regression
```

#### Parallel Execution
```bash
npm run test:parallel -- --workers=4
```

#### Browser-Specific
```bash
npm run test:chrome    # Chrome only
npm run test:firefox   # Firefox only
npm run test:webkit    # Safari (WebKit)
```

#### API Tests
```bash
npm run test:api
```

#### Contract Tests
```bash
npm run test:contract
```

### Performance & Load Tests

#### Generate Test Data
```bash
npm run perf:data:generate
# Generates 10,000 users, 5,000 cars, 1,000 search queries
```

#### Start Monitoring Stack
```bash
npm run perf:monitor:start
# Starts Grafana (http://localhost:3000), InfluxDB, Prometheus
```

#### Run Performance Tests

**Normal Load Test** (100 users, 30 minutes)
```bash
npm run perf:normal
```

**Peak Load Test** (500 users, 15 minutes)
```bash
npm run perf:peak
```

**Stress Test** (find breaking point)
```bash
npm run perf:stress
```

**Endurance Test** (8 hours)
```bash
npm run perf:endurance
```

**Spike Test** (sudden traffic surge)
```bash
npm run perf:spike
```

#### Custom Performance Test
```bash
BASE_URL=https://api.production.com \
THREADS=200 \
DURATION=3600 \
npm run perf:normal
```

#### View Performance Reports
```bash
# HTML report (auto-generated)
open tests/performance/results/html-report_*/index.html

# Grafana dashboard
open http://localhost:3000
# Login: admin/admin
```

#### Stop Monitoring Stack
```bash
npm run perf:monitor:stop
```

### Test Execution by Environment

```bash
# Staging environment
BASE_URL=https://staging.carpurchase.com npm run test:smoke

# Production (read-only tests)
BASE_URL=https://carpurchase.com npm run test:smoke:readonly
```

## CI/CD Integration

### Automated Test Runs

Tests run automatically on:

| Trigger | Test Suite | Duration | Browsers | Workers |
|---------|-----------|----------|----------|---------|
| Push to main/develop | Smoke | 5-10 min | Chromium | 2 |
| Pull Request | Affected tests | 10-20 min | Chrome, Firefox | 4 |
| Merge to main | Regression | 30-60 min | All | 8 |
| Nightly (2 AM) | Full suite + Performance | 2-3 hours | All + Mobile | 8 |
| Weekly (Sunday 3 AM) | Endurance + Security | 4-6 hours | All | 4 |

### Pipeline Configuration

**Jenkins**: `infrastructure/ci/jenkins/Jenkinsfile.*`
**GitHub Actions**: `.github/workflows/*.yml`

### Performance Testing in CI

```yaml
# .github/workflows/performance.yml
on:
  schedule:
    - cron: '0 2 * * 0'  # Weekly on Sunday 2 AM

jobs:
  performance-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup JMeter
        run: |
          wget https://archive.apache.org/dist/jmeter/binaries/apache-jmeter-5.6.3.tgz
          tar -xzf apache-jmeter-5.6.3.tgz
      - name: Run Performance Tests
        run: npm run perf:normal
      - name: Upload Results
        uses: actions/upload-artifact@v4
        with:
          name: performance-results
          path: tests/performance/results/
```

## Reporting

### Test Reports

**Allure Reports** (Interactive)
```bash
npm run report:allure
# Opens at http://localhost:4040
```

**HTML Reports** (Static)
```bash
npm run report:html
# Available in reports/html/
```

**Cucumber Reports**
```bash
npm run report:cucumber
# Available in reports/cucumber-report.html
```

### Performance Reports

**JMeter HTML Report**
```bash
npm run perf:report
# Generated at tests/performance/results/html-report_*/index.html
```

**Grafana Dashboard**
- Real-time metrics during test execution
- Access: http://localhost:3000 (admin/admin)
- Dashboards: Response times, throughput, errors, active users

**InfluxDB Metrics**
- Raw time-series data
- Access: http://localhost:8086
- Query language: InfluxQL

### Notifications

**Slack Integration**
- Test completion alerts
- Performance test results
- Failure notifications with screenshots

**Email Notifications**
- Nightly regression summary
- Weekly performance report
- Critical failure alerts

**TestRail Sync**
- Automatic test result upload
- Test case execution history
- Pass/fail trend analysis

**Jira Integration**
- Auto-create bugs for failures
- Link test results to stories
- Defect metrics dashboard

## Test Levels & Coverage

### 1. E2E UI Tests (30% coverage)
**Focus**: Critical user journeys through the UI

**Key Flows**:
- User registration & authentication
- Car search (traditional + AI-powered)
- Car details & comparison
- Purchase flow (cash & installment)
- KYC verification
- Payment processing

**Browsers**: Chrome, Firefox, Safari (WebKit), Edge
**Execution Time**: ~45 minutes (parallel)

### 2. API Integration Tests (50% coverage)
**Focus**: Backend API validation and integration

**Coverage**:
- Authentication endpoints
- Car search & filtering
- Payment gateway integration
- KYC document processing
- Admin operations
- Error handling & edge cases

**Execution Time**: ~15 minutes

### 3. Contract Tests (15% coverage)
**Focus**: Consumer-provider contract validation (Pact)

**Contracts**:
- Frontend ↔ Backend API
- Backend ↔ Payment Gateway
- Backend ↔ KYC Service
- Backend ↔ AI Search Service

**Execution Time**: ~10 minutes

### 4. Component Tests (5% coverage)
**Focus**: Isolated component behavior

**Components**:
- Search filters
- Payment forms
- KYC upload widget
- Car comparison tool

**Execution Time**: ~5 minutes

### 5. Performance & Load Tests (NEW!)
**Focus**: System performance under load

**Test Types**:
- **Normal Load**: 100 concurrent users, 30 min
- **Peak Load**: 500 concurrent users, 15 min
- **Stress Test**: Incremental load until failure
- **Endurance**: 200 users for 8 hours
- **Spike**: Sudden traffic surge simulation

**Execution Time**: 30 min - 8 hours (depending on test)

**Performance Benchmarks**:

| Endpoint | p50 | p95 | p99 | Throughput | Error Rate |
|----------|-----|-----|-----|------------|------------|
| Login | 100ms | 200ms | 300ms | 500 req/s | < 0.1% |
| Search (Traditional) | 200ms | 400ms | 600ms | 1000 req/s | < 0.1% |
| Search (AI) | 300ms | 600ms | 1000ms | 500 req/s | < 1% |
| Car Details | 150ms | 300ms | 500ms | 800 req/s | < 0.1% |
| Payment | 500ms | 1000ms | 1500ms | 200 req/s | < 0.5% |
| KYC Upload | 1000ms | 2000ms | 3000ms | 50 req/s | < 1% |

## Quality Gates

### Functional Tests
- ✅ Minimum **80% pass rate** for deployment
- ✅ **Zero P0/P1 bugs** in critical paths
- ✅ **No new flaky tests** introduced
- ✅ Code coverage > 70%

### Performance Tests
- ✅ **Response time (p95)** within SLA targets
- ✅ **Error rate** < 0.1% under normal load
- ✅ **Throughput** meets minimum requirements
- ✅ **No memory leaks** during endurance tests
- ✅ **System recovers** within 30s after spike

### Security Gates
- ✅ Security scans passed (OWASP ZAP)
- ✅ No critical vulnerabilities
- ✅ Dependency audit clean

## Infrastructure

### Docker Containers

**Test Runners**
```bash
# Run smoke tests in Docker
docker-compose -f infrastructure/docker/test-runner/docker-compose.yml up smoke-tests

# Run API tests
docker-compose -f infrastructure/docker/test-runner/docker-compose.yml up api-tests

# Run performance tests
docker-compose -f infrastructure/docker/test-runner/docker-compose.yml up perf-tests
```

**Mock Services**
```bash
# Start mock database, Redis, APIs
docker-compose -f infrastructure/docker/services/docker-compose.services.yml up
```

### Kubernetes (Distributed Testing)

**Deploy test runners**
```bash
kubectl apply -f infrastructure/kubernetes/test-runner-deployment.yml

# Scale to 10 parallel runners
kubectl scale deployment test-runner --replicas=10
```

**Nightly regression CronJob**
```bash
# Runs automatically at 2 AM daily
kubectl get cronjob nightly-regression
```

### Cloud Infrastructure (Terraform)

**Provision test infrastructure on AWS**
```bash
cd infrastructure/terraform/aws
terraform init
terraform apply

# Creates:
# - ECS cluster for test execution
# - S3 bucket for test results
# - CloudWatch for logging
# - EventBridge for scheduling
```

### Server Setup (Ansible)

**Configure new test server**
```bash
ansible-playbook infrastructure/ansible/setup-test-env.yml

# Installs:
# - Node.js, Playwright, JMeter
# - Docker & Docker Compose
# - Monitoring tools
```

## Performance Monitoring

### Real-Time Dashboards

**Grafana** (http://localhost:3000)
- Response time trends (p50, p90, p95, p99)
- Throughput (requests/second)
- Error rate over time
- Active users/threads
- Resource utilization (CPU, memory)

**InfluxDB** (http://localhost:8086)
- Raw metrics storage
- Time-series data queries
- 30-day retention

**Prometheus** (http://localhost:9090)
- Application metrics
- System resource monitoring
- Alert management

### Performance Reports

**JMeter Reports**
- Response time over time
- Transactions per second
- Error analysis
- Percentile graphs
- Active threads chart

**Custom Analytics**
- Flaky test detection
- Duration trends
- Success rate by endpoint
- Bottleneck identification

## Troubleshooting

### Common Issues

**Tests failing to start**
```bash
# Reinstall dependencies
npm ci
npx playwright install --with-deps
```

**Performance tests won't run**
```bash
# Check JMeter installation
jmeter --version

# Verify test data exists
ls tests/performance/test-data/

# Regenerate test data
npm run perf:data:generate
```

**Monitoring stack not starting**
```bash
# Check Docker
docker ps

# Restart monitoring
npm run perf:monitor:stop
npm run perf:monitor:start

# Check logs
docker logs influxdb-perf
docker logs grafana-perf
```

**Port conflicts**
```bash
# Use different port
PORT=4000 npm start

# Or stop conflicting service
lsof -ti:3000 | xargs kill
```

## Documentation

- [Test Strategy](docs/TEST_STRATEGY.md) - Overall QA strategy
- [Performance Testing Guide](docs/PERFORMANCE_TESTING.md) - Detailed performance testing
- [Performance Setup](docs/PERFORMANCE_SETUP.md) - Installation & configuration
- [API Documentation](docs/API.md) - API test examples
- [Contributing Guidelines](CONTRIBUTING.md) - Development practices
- [Infrastructure Guide](infrastructure/README.md) - DevOps setup

## Best Practices

### Test Development
- Follow Page Object Model pattern
- Use meaningful test names
- Add proper wait strategies
- Implement retry logic for flaky tests
- Tag tests appropriately (@smoke, @regression)

### Performance Testing
- Always establish baselines first
- Run tests during off-peak hours
- Monitor system resources during tests
- Use realistic test data volumes
- Validate results against SLA targets

### CI/CD
- Keep smoke tests fast (<10 minutes)
- Run full regression nightly
- Performance tests weekly
- Alert on threshold breaches
- Archive reports for trending

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for:
- Code style guidelines
- Pull request process
- Test writing standards
- Review checklist

## Support

- **Slack**: #qa-automation
- **Email**: qa-team@carpurchase.com
- **Wiki**: https://wiki.carpurchase.com/qa
- **Jira**: QA project board

## License

Proprietary - Internal Use Only

---

**Version**: 2.0.0  
**Last Updated**: 2024-01-10  
**Maintained by**: QA Engineering Team