"use server";

import { env } from "@/env";
import axios from "axios";
import { decodeJwt } from "jose";
import { cookies } from "next/headers";
import { clearAuthCookies } from "./set-cookies";

const isTokenExpired = (token: string) => {
  try {
    const { exp } = decodeJwt(token);
    if (!exp) return true;
    return Date.now() >= exp * 1000;
  } catch {
    return true;
  }
};

interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  userId: string;
}

const refreshAccessToken = async (refreshToken: string): Promise<RefreshTokenResponse | null> => {
  if (!env.NEXT_PUBLIC_LLM_BASE_URL) {
    throw new Error("NEXT_PUBLIC_LLM_BASE_URL is not defined");
  }
  const response = await axios.post(
    `${env.NEXT_PUBLIC_LLM_BASE_URL}/user/auth/refresh-token`,
    { refreshToken },
    {
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    },
  );
  return response.data as RefreshTokenResponse | null;
};

export const getAuthHeader = async (): Promise<string | undefined> => {
  const Cookies = await cookies();
  const accessToken = Cookies.get("accessToken")?.value;
  const refreshToken = Cookies.get("refreshToken")?.value;

  if (accessToken && !isTokenExpired(accessToken)) {
    return `Bearer ${accessToken}`;
  }

  if (refreshToken && !isTokenExpired(refreshToken)) {
    try {
      const tokenResponse = await refreshAccessToken(refreshToken);
      if (tokenResponse?.accessToken) {
        const ACCESS_TOKEN_EXPIRY_HOURS = 3; // 3 hours - must match set-cookies.ts
        const REFRESH_TOKEN_EXPIRY_DAYS = 7; // 7 days - must match set-cookies.ts
        
        const cookieOptions = {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "strict" as const,
          path: "/",
        };
        
        Cookies.set("accessToken", tokenResponse.accessToken, {
          ...cookieOptions,
          maxAge: ACCESS_TOKEN_EXPIRY_HOURS * 60 * 60,
        });
        
        if (tokenResponse.refreshToken) {
          Cookies.set("refreshToken", tokenResponse.refreshToken, {
            ...cookieOptions,
            maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60,
          });
        }
        return `Bearer ${tokenResponse.accessToken}`;
      }
    } catch (error) {
      // Only clear cookies if it's an authentication error (401/403)
      // For network errors or other failures, don't clear - let user retry
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        if (status === 401 || status === 403) {
          // Refresh token is invalid/expired according to backend
          await clearAuthCookies();
          return undefined;
        }
      }
      // For other errors (network, 500, etc.), return undefined but don't clear tokens
      // User can retry on next request
      // console.error("Token refresh failed (non-auth error):", error);
      return undefined;
    }
  }
  
  // Only clear cookies if refresh token is actually expired (based on JWT exp claim)
  // Not just missing - user might not be logged in yet
  if (refreshToken && isTokenExpired(refreshToken)) {
    await clearAuthCookies();
  }
  
  return undefined;
};
