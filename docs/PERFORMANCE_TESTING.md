# Performance Testing Guide

## Overview
Comprehensive guide for running performance and load tests on the Car Purchase Application.

## Prerequisites

### Required Software
- **JMeter 5.6+**: `brew install jmeter` (Mac) or download from Apache
- **JMeter Plugins Manager**: Auto-installed with JMeter
- **Docker & Docker Compose**: For monitoring stack
- **Python 3.10+**: For test data generation

### JMeter Plugins (Auto-installed)
```bash
# Install plugins via Plugins Manager
jmeter -n -t install-plugins.jmx
```

Required plugins:
- Custom Thread Groups
- 3 Basic Graphs
- PerfMon (Server Agent)
- InfluxDB Backend Listener

## Quick Start

### 1. Generate Test Data
```bash
python3 tests/performance/scripts/generate-test-data.py
```

### 2. Start Monitoring Stack
```bash
docker-compose -f infrastructure/docker/docker-compose.perf.yml up -d

# Verify services
docker ps
```

Access dashboards:
- **Grafana**: http://localhost:3000 (admin/admin)
- **InfluxDB**: http://localhost:8086
- **Prometheus**: http://localhost:9090

### 3. Run Load Test
```bash
# Normal load (100 users, 30 min)
npm run perf:normal

# Or with custom parameters
BASE_URL=https://api.production.com THREADS=500 DURATION=3600 npm run perf:load

# Or directly with JMeter
./tests/performance/scripts/run-load-test.sh
```

### 4. View Results
```bash
# HTML report auto-generated at:
tests/performance/results/html-report_[timestamp]/index.html

# Or generate from existing .jtl file
jmeter -g results.jtl -o /path/to/output/folder
```

## Test Scenarios

### 1. Normal Load Test
**Purpose**: Validate system performance under expected load

**Parameters**:
- Concurrent Users: 100
- Ramp-up Time: 60 seconds
- Duration: 30 minutes
- Think Time: 1-3 seconds

**Command**:
```bash
npm run perf:normal
```

**Expected Results**:
- Response Time (p95): < 500ms
- Error Rate: < 0.1%
- Throughput: > 500 req/sec

### 2. Peak Load Test
**Purpose**: Test system at maximum expected capacity

**Parameters**:
- Concurrent Users: 500
- Ramp-up Time: 120 seconds
- Duration: 15 minutes

**Command**:
```bash
npm run perf:peak
```

**Expected Results**:
- Response Time (p95): < 1000ms
- Error Rate: < 1%
- Throughput: > 1000 req/sec

### 3. Stress Test
**Purpose**: Find breaking point and recovery behavior

**Parameters**:
- Start: 50 users
- Increment: 50 users every 30 seconds
- Stop: When error rate > 5%

**Command**:
```bash
npm run perf:stress
```

**Goal**: Identify maximum capacity before degradation

### 4. Spike Test
**Purpose**: Test system behavior during sudden traffic surges

**Parameters**:
- Normal Load: 100 users
- Spike: Jump to 1000 users for 2 minutes
- Return: Back to 100 users

**Command**:
```bash
npm run perf:spike
```

### 5. Endurance Test
**Purpose**: Detect memory leaks and resource exhaustion

**Parameters**:
- Concurrent Users: 200
- Duration: 8 hours
- Think Time: 2-5 seconds

**Command**:
```bash
npm run perf:endurance
```

**Monitor**:
- Memory usage over time
- Database connection pool
- Response time degradation

### 6. Scalability Test
**Purpose**: Validate horizontal scaling

**Parameters**:
- Test with 1, 2, 4, 8 app instances
- Constant load: 500 users
- Measure: Throughput increase

## Test Execution Workflow

### Pre-Test Checklist
- [ ] Test environment is stable
- [ ] Database is seeded with test data
- [ ] Monitoring stack is running
- [ ] No other heavy processes running
- [ ] Test data files are up-to-date
- [ ] Baseline metrics captured

### During Test
1. Monitor Grafana dashboard in real-time
2. Watch for:
   - Response time spikes
   - Error rate increases
   - Resource utilization (CPU, memory)
   - Database connection pool exhaustion
3. Note any anomalies in test log

### Post-Test Analysis
1. Review HTML report:
   - Response time percentiles (p50, p90, p95, p99)
   - Throughput trends
   - Error distribution
   - Transaction success rate

2. Check Grafana dashboards:
   - Resource utilization patterns
   - Database performance
   - Cache hit rates

3. Generate summary report:
```bash
npm run perf:report
```

## Performance Benchmarks

### API Endpoint Targets

| Endpoint | p50 | p95 | p99 | Throughput | Error Rate |
|----------|-----|-----|-----|------------|------------|
| **GET /auth/login** | 100ms | 200ms | 300ms | 500 req/s | < 0.1% |
| **POST /auth/register** | 150ms | 300ms | 500ms | 200 req/s | < 0.5% |
| **GET /cars/search** | 200ms | 400ms | 600ms | 1000 req/s | < 0.1% |
| **GET /cars/search?ai=true** | 300ms | 600ms | 1000ms | 500 req/s | < 1% |
| **GET /cars/:id** | 150ms | 300ms | 500ms | 800 req/s | < 0.1% |
| **POST /payments/process** | 500ms | 1000ms | 1500ms | 200 req/s | < 0.5% |
| **POST /kyc/upload** | 1000ms | 2000ms | 3000ms | 50 req/s | < 1% |
| **GET /admin/cars** | 200ms | 400ms | 700ms | 300 req/s | < 0.1% |

### System Resource Limits

| Resource | Warning | Critical |
|----------|---------|----------|
| CPU Usage | 70% | 85% |
| Memory Usage | 75% | 90% |
| Disk I/O | 80% | 95% |
| DB Connections | 70% of pool | 90% of pool |
| API Error Rate | 1% | 5% |

## Analyzing Results

### Key Metrics to Review

#### 1. Response Time Distribution
```
✅ Good:  Most requests < target, few outliers
⚠️  Warning: p95 approaching target threshold
❌ Critical: p95 exceeding target, p99 very high
```

#### 2. Throughput Trends
```
✅ Good:  Linear scaling with users
⚠️  Warning: Throughput plateaus
❌ Critical: Throughput decreases with more users
```

#### 3. Error Analysis
```
✅ Good:  < 0.1% errors
⚠️  Warning: 0.1% - 1% errors
❌ Critical: > 1% errors
```

#### 4. Resource Utilization
```
✅ Good:  CPU < 70%, Memory < 75%
⚠️  Warning: Approaching limits
❌ Critical: Resources maxed out
```

### Common Issues & Solutions

#### Issue: High Response Times
**Symptoms**: p95/p99 exceeding targets

**Investigate**:
1. Database slow queries (check query logs)
2. External API latency (payment gateway, KYC)
3. Insufficient caching
4. Network latency

**Solutions**:
- Add database indexes
- Implement query optimization
- Add Redis caching layer
- Use connection pooling
- Enable CDN for static assets

#### Issue: Increasing Error Rate
**Symptoms**: Errors > 1%

**Investigate**:
1. Check error types (4xx vs 5xx)
2. Review application logs
3. Database connection pool exhaustion
4. Third-party service failures

**Solutions**:
- Increase connection pool size
- Implement circuit breakers
- Add retry logic with exponential backoff
- Scale horizontally

#### Issue: Memory Leaks
**Symptoms**: Gradual memory increase over time

**Investigate**:
1. Heap dump analysis
2. Object retention analysis
3. Unclosed resources (DB connections, file handles)

**Solutions**:
- Proper resource cleanup
- Connection pool monitoring
- Garbage collection tuning

## CI/CD Integration

### GitHub Actions
```yaml
# .github/workflows/performance.yml
name: Performance Tests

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
          wget https://archive.apache.org/dist/jmeter/binaries/apache-jmeter-5.6.2.tgz
          tar -xzf apache-jmeter-5.6.2.tgz
          
      - name: Run Load Test
        run: |
          ./tests/performance/scripts/run-load-test.sh
          
      - name: Upload Results
        uses: actions/upload-artifact@v4
        with:
          name: perf-results
          path: tests/performance/results/
```

### Jenkins
```groovy
pipeline {
  stages {
    stage('Performance Test') {
      steps {
        sh './tests/performance/scripts/run-load-test.sh'
        publishHTML([
          reportDir: 'tests/performance/results/html-report',
          reportFiles: 'index.html',
          reportName: 'Performance Report'
        ])
      }
    }
  }
}
```

## Best Practices

### 1. Test Data Management
- Use realistic data volumes
- Avoid production data
- Clean up after tests
- Version control test data

### 2. Test Isolation
- Run in dedicated environment
- No manual testing during load tests
- Disable scheduled jobs
- Use separate database

### 3. Consistent Baselines
- Run tests same time of day
- Use same infrastructure
- Maintain consistent test duration
- Compare against previous runs

### 4. Incremental Testing
- Start with smoke tests
- Gradually increase load
- Don't skip baseline tests
- Test one variable at a time

### 5. Monitoring
- Enable detailed logging
- Monitor all layers (app, DB, cache)
- Set up alerts for thresholds
- Capture metrics continuously

## Troubleshooting

### JMeter Won't Start
```bash
# Check Java version
java -version  # Requires Java 8+

# Increase memory
export JVM_ARGS="-Xms1g -Xmx4g"
jmeter ...
```

### InfluxDB Connection Failed
```bash
# Verify InfluxDB is running
docker ps | grep influxdb

# Check connectivity
curl http://localhost:8086/ping

# Restart if needed
docker-compose -f docker-compose.perf.yml restart influxdb
```

### Test Data Not Found
```bash
# Regenerate test data
python3 tests/performance/scripts/generate-test-data.py

# Verify files exist
ls -lh tests/performance/test-data/
```

## Reporting

### Executive Summary Template
```
# Performance Test Report - [Date]

## Test Configuration
- Environment: Staging
- Duration: 30 minutes
- Load: 100 concurrent users
- Test Type: Load Test

## Results Summary
✅ Pass Rate: 99.8%
✅ Avg Response Time: 245ms
✅ p95 Response Time: 487ms
✅ Throughput: 523 req/sec
✅ Error Rate: 0.2%

## Key Findings
1. All endpoints met SLA targets
2. No errors under normal load
3. System stable throughout test
4. Resource utilization within limits

## Recommendations
- System ready for production deployment
- No performance issues identified
- Continue monitoring in production
```

## References
- [JMeter Best Practices](https://jmeter.apache.org/usermanual/best-practices.html)
- [Grafana Dashboards](https://grafana.com/grafana/dashboards/)
- [Performance Testing Patterns](https://www.perfmatrix.com/)

---

*Last Updated: 2024-01-10*
