// Нагрузочный тест (k6): k6 run -e TOKEN=<jwt> docs/load.js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  vus: 50,
  duration: '30s',
  thresholds: { http_req_duration: ['p(95)<500'] }
};

export default function () {
  const r = http.get('http://localhost:4000/api/tasks?page=1', {
    headers: { Authorization: `Bearer ${__ENV.TOKEN}` }
  });
  check(r, { 'status 200': (x) => x.status === 200 });
}
