import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 200,
  duration: "40s",
};

const BASE_URL = "http://tomato-alb-955741339.ap-south-1.elb.amazonaws.com";

export default function () {
  // All 6 services hit simultaneously
  const responses = http.batch([
    ["GET", `${BASE_URL}/api/v1/admin/health`],
    ["GET", `${BASE_URL}/api/auth/health`],
    ["GET", `${BASE_URL}/api/restaurant/health`],
    ["GET", `${BASE_URL}/api/rider/health`],
    ["GET", `${BASE_URL}/api/v1/internal/health`],
    ["GET", `${BASE_URL}/api/health`],
  ]);

  // Check all responses
  responses.forEach((res, i) => {
    check(res, {
      "status 200": (r) => r.status === 200,
      "response < 500ms": (r) => r.timings.duration < 500,
    });
  });

  sleep(1);
}
