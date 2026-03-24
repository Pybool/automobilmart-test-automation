import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:8000';
const stressErrorRate = new Rate('stress_error_rate');
const stressLatency = new Trend('stress_latency');

export const options = {
  stages: [
    { duration: '2m', target: 50 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<4000'],
    http_req_failed: ['rate<0.15'],
    stress_error_rate: ['rate<0.15'],
  },
};

export default function () {
  const scenarios = [
    () => http.get(`${BASE_URL}/api/v1/admin/listings?page=1&limit=10`),
    () => http.get(`${BASE_URL}/api/v1/search?q=BMW&page=1&limit=10`),
    () => http.get(`${BASE_URL}/api/v1/admin/brands?page=1&limit=10`),
    () => http.get(`${BASE_URL}/api/v1/admin/categories`),
    () => http.get(`${BASE_URL}/api/v1/`),
    () => http.post(
      `${BASE_URL}/api/v1/auth/email/request-otp`,
      JSON.stringify({ email: `stress_${Date.now()}@test.com` }),
      { headers: { 'Content-Type': 'application/json' } }
    ),
  ];

  const scenarioFn = scenarios[Math.floor(Math.random() * scenarios.length)];
  const start = Date.now();
  const res = scenarioFn();
  stressLatency.add(Date.now() - start);

  const success = check(res, {
    'not 5xx': (r) => r.status < 500,
    'under 4s': (r) => r.timings.duration < 4000,
  });

  stressErrorRate.add(!success);
  sleep(Math.random() * 2);
}

export function handleSummary(data) {
  return {
    'reports/k6/stress-test-summary.json': JSON.stringify(data, null, 2),
  };
}
