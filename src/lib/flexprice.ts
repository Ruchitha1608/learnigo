import axios from "axios";
import http from "http";
import https from "https";

import { env } from "@/env";

/**
 * HTTP client for Flexprice API calls.
 * Forces IPv4 to avoid IPv6 connectivity issues in K8s/Docker deployments.
 * Auth uses x-api-key header (Flexprice standard).
 */
export const flexpriceAxios = axios.create({
  baseURL: env.NEXT_PUBLIC_FLEXPRICE_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    "x-api-key": env.FLEXPRICE_API_KEY,
  },
  // Force IPv4 to avoid IPv6 connectivity issues in K8s
  httpAgent: new http.Agent({ family: 4, timeout: 30000 }),
  httpsAgent: new https.Agent({ family: 4, timeout: 30000 }),
  timeout: 15000,
});
