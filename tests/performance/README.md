# Performance & Load Testing Suite

## Overview
Comprehensive performance testing strategy for Car Purchase Application using JMeter, k6, and Grafana for monitoring.

## Tools
- **JMeter 5.6+**: Load testing, stress testing
- **JMeter Plugins Manager**: Advanced graphs and metrics
- **InfluxDB**: Time-series metrics storage
- **Grafana**: Real-time dashboards
- **k6** (Optional): Modern load testing alternative

## Test Scenarios

### 1. API Load Tests
- **Normal Load**: 100 concurrent users, 30 minutes
- **Peak Load**: 500 concurrent users, 15 minutes
- **Stress Test**: Ramp up to failure point
- **Spike Test**: Sudden traffic surge simulation
- **Endurance Test**: 8 hours sustained load

### 2. Critical API Endpoints
- Authentication (Login/Register)
- Car Search (AI & Traditional)
- Car Details/Listing
- Payment Processing
- KYC Document Upload
- Admin Operations

### 3. Performance Metrics
- **Response Time**: p50, p95, p99
- **Throughput**: Requests/second
- **Error Rate**: % failed requests
- **Latency**: Network + processing time
- **Resource Utilization**: CPU, Memory, DB connections

## Quick Start

### Run Load Test
```bash
# Normal load test
npm run perf:normal

# Stress test
npm run perf:stress

# Endurance test (8 hours)
npm run perf:endurance

# Custom test
jmeter -n -t tests/performance/jmx/api-load-test.jmx -l results.jtl -e -o reports/
```

### View Results
```bash
# Generate HTML report
npm run perf:report

# Start Grafana dashboard
docker-compose -f infrastructure/docker/docker-compose.perf.yml up -d

# View at http://localhost:3000
```

## Performance Benchmarks

### API Response Times (Target)
| Endpoint | p50 | p95 | p99 |
|----------|-----|-----|-----|
| Login | 100ms | 200ms | 300ms |
| Search (Traditional) | 200ms | 400ms | 600ms |
| Search (AI) | 300ms | 600ms | 1000ms |
| Car Details | 150ms | 300ms | 500ms |
| Payment | 500ms | 1000ms | 1500ms |
| KYC Upload | 1000ms | 2000ms | 3000ms |

### Throughput (Target)
- **Peak Capacity**: 1000 requests/second
- **Sustained Load**: 500 requests/second
- **Error Rate**: < 0.1% under normal load

## Test Data
- User pool: 10,000 test accounts
- Car inventory: 5,000 test vehicles
- Payment cards: Stripe test cards only
- Documents: Sample PDFs/images for KYC
