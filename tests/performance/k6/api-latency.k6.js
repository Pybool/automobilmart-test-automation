import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Counter, Trend, Rate } from 'k6/metrics';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:8000';
const EMAIL = __ENV.TEST_EMAIL || 'loadtest@automobilmart.com';

const errorRate = new Rate('error_rate');
const apiLatency = new Trend('api_latency');
const requestCount = new Counter('request_count');

export const options = {
  stages: [
    { duration: '30s', target: 10 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000', 'p(99)<4000'],
    http_req_failed: ['rate<0.05'],
    error_rate: ['rate<0.05'],
  },
};

export default function () {
  group('Home Endpoint', () => {
    const start = Date.now();
    const res = http.get(`${BASE_URL}/api/v1/`);
    apiLatency.add(Date.now() - start);
    requestCount.add(1);
    const success = check(res, {
      'status is 200': (r) => r.status === 200,
      'response time < 2000ms': (r) => r.timings.duration < 2000,
    });
    errorRate.add(!success);
    sleep(0.5);
  });

  group('Listings Endpoint', () => {
    const res = http.get(`${BASE_URL}/api/v1/admin/listings?page=1&limit=10`);
    const success = check(res, {
      'status is 200': (r) => r.status === 200,
      'has data': (r) => JSON.parse(r.body).status === true,
      'response time < 2000ms': (r) => r.timings.duration < 2000,
    });
    errorRate.add(!success);
    requestCount.add(1);
    sleep(0.5);
  });

  group('Search Endpoint', () => {
    const queries = ['Toyota', 'BMW', 'SUV', 'Sedan', 'Automatic'];
    const q = queries[Math.floor(Math.random() * queries.length)];
    const res = http.get(`${BASE_URL}/api/v1/search?q=${encodeURIComponent(q)}`);
    const success = check(res, {
      'status is 200': (r) => r.status === 200,
      'response time < 3000ms': (r) => r.timings.duration < 3000,
    });
    errorRate.add(!success);
    requestCount.add(1);
    sleep(0.5);
  });

  group('Categories Endpoint', () => {
    const res = http.get(`${BASE_URL}/api/v1/admin/categories`);
    check(res, {
      'status is 200': (r) => r.status === 200,
    });
    requestCount.add(1);
    sleep(0.3);
  });

  group('Brands Endpoint', () => {
    const res = http.get(`${BASE_URL}/api/v1/admin/brands`);
    check(res, {
      'status is 200': (r) => r.status === 200,
    });
    requestCount.add(1);
    sleep(0.3);
  });
}

export function handleSummary(data) {
  return {
    'reports/k6/api-latency-summary.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data, { indent: '  ', enableColors: true }),
  };
}

function textSummary(data, opts = {}) {
  const indent = opts.indent || '';
  const metrics = data.metrics;
  let output = `\n${indent}=== K6 Performance Summary ===\n`;
  if (metrics['http_req_duration']) {
    const d = metrics['http_req_duration'].values;
    output += `${indent}HTTP Req Duration:\n`;
    output += `${indent}  avg: ${d.avg?.toFixed(2)}ms\n`;
    output += `${indent}  p95: ${d['p(95)']?.toFixed(2)}ms\n`;
    output += `${indent}  p99: ${d['p(99)']?.toFixed(2)}ms\n`;
  }
  if (metrics['http_req_failed']) {
    output += `${indent}Failure Rate: ${(metrics['http_req_failed'].values.rate * 100).toFixed(2)}%\n`;
  }
  if (metrics['request_count']) {
    output += `${indent}Total Requests: ${metrics['request_count'].values.count}\n`;
  }
  return output;
}
