import { env } from "@/env";
import axios, { AxiosError } from "axios";

export const apiClient = axios.create({
  baseURL: env.NEXT_PUBLIC_LLM_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add interface for API error response
interface ApiErrorResponse {
  success: boolean;
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  errorCode: string;
  message: string;
}

// Extended error interface
interface ExtendedError extends Error {
  code?: string;
  statusCode?: number;
  cause?: unknown;
}

export const handleAxiosError = (err: unknown): never => {
  if (axios.isAxiosError(err)) {
    const axiosError = err as AxiosError;

    if (axiosError.response) {
      // Server responded with error status
      const responseData = axiosError.response.data as unknown;

      // Check if response follows the API error format
      if (
        responseData &&
        typeof responseData === "object" &&
        "success" in responseData
      ) {
        const apiError = responseData as ApiErrorResponse;
        const errorMessage =
          apiError.message || `API Error: ${axiosError.response.status}`;
        const errorCode = apiError.errorCode || "UNKNOWN_ERROR";

        // Create a structured error
        const customError: ExtendedError = new Error(errorMessage);
        customError.code = errorCode;
        customError.statusCode = apiError.statusCode || axiosError.response.status;
        customError.cause = {
          ...apiError,
          originalError: errorCode,
        };
        throw customError;
      }

      // Fallback for non-standard error format
      const customError: ExtendedError = new Error(`API Error: ${axiosError.response.status} - ${axiosError.response.statusText}`);
      customError.statusCode = axiosError.response.status;
      customError.cause = axiosError.response.data;
      throw customError;
    } else if (axiosError.request) {
      // Request was made but no response received
      const customError: ExtendedError = new Error("No response received from API server");
      customError.code = "TIMEOUT";
      customError.cause = axiosError.request;
      throw customError;
    }
  }

  // For unknown error types, throw a generic error
  const customError: ExtendedError = new Error("Unknown error occurred");
  customError.cause = err;
  throw customError;
};
