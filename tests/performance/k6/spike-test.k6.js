import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const BASE_URL = __ENV.API_BASE_URL || 'http://localhost:8000';
const errorRate = new Rate('spike_error_rate');

export const options = {
  stages: [
    { duration: '10s', target: 5 },
    { duration: '5s', target: 200 },
    { duration: '20s', target: 200 },
    { duration: '5s', target: 5 },
    { duration: '10s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<5000'],
    http_req_failed: ['rate<0.10'],
    spike_error_rate: ['rate<0.10'],
  },
};

export default function () {
  const endpoints = [
    { url: `${BASE_URL}/api/v1/`, method: 'GET' },
    { url: `${BASE_URL}/api/v1/admin/listings?page=1&limit=5`, method: 'GET' },
    { url: `${BASE_URL}/api/v1/search?q=Toyota`, method: 'GET' },
    { url: `${BASE_URL}/api/v1/admin/brands`, method: 'GET' },
    { url: `${BASE_URL}/api/v1/admin/categories`, method: 'GET' },
  ];

  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  const res = http.get(endpoint.url);

  const success = check(res, {
    'not a 5xx error': (r) => r.status < 500,
    'response time under spike threshold': (r) => r.timings.duration < 5000,
  });

  errorRate.add(!success);
  sleep(0.1);
}

export function handleSummary(data) {
  return {
    'reports/k6/spike-test-summary.json': JSON.stringify(data, null, 2),
  };
}
