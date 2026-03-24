import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate } from 'k6/metrics';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:8000';
const soakErrors = new Rate('soak_errors');
const totalRequests = new Counter('soak_total_requests');

export const options = {
  stages: [
    { duration: '5m', target: 50 },
    { duration: '30m', target: 50 },
    { duration: '5m', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<2500'],
    http_req_failed: ['rate<0.05'],
    soak_errors: ['rate<0.05'],
  },
};

export default function () {
  const urls = [
    `${BASE_URL}/api/v1/`,
    `${BASE_URL}/api/v1/admin/listings?page=1&limit=5`,
    `${BASE_URL}/api/v1/admin/brands`,
    `${BASE_URL}/api/v1/search?q=Toyota`,
  ];

  for (const url of urls) {
    const res = http.get(url);
    totalRequests.add(1);
    const ok = check(res, {
      'status ok': (r) => r.status < 500,
      'latency ok': (r) => r.timings.duration < 2500,
    });
    soakErrors.add(!ok);
    sleep(1);
  }
}

export function handleSummary(data) {
  return {
    'reports/k6/soak-test-summary.json': JSON.stringify(data, null, 2),
  };
}
