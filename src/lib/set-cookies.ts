"use server";

import { cookies } from "next/headers";

interface CookieOptions {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "strict" | "lax" | "none";
  path: string;
  maxAge?: number;
}

const ACCESS_TOKEN_EXPIRY_HOURS = 3; // 3 hours
const REFRESH_TOKEN_EXPIRY_DAYS = 7; // 7 days

export async function setAuthCookies(
  accessToken: string,
  refreshToken: string,
) {
  const cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  };

  const cookieStore = await cookies();

  cookieStore.set("accessToken", accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_TOKEN_EXPIRY_HOURS * 60 * 60,
  });

  cookieStore.set("refreshToken", refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60,
  });

  return new Response(null, {
    status: 200,
    headers: {
      "Set-Cookie": [
        `accessToken=${accessToken}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${ACCESS_TOKEN_EXPIRY_HOURS * 60 * 60}`,
        `refreshToken=${refreshToken}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60}`,
      ].join(", "),
    },
  });
}

export async function hasAccessToken() {
  const cookieStore = await cookies();

  const hasAccessToken = cookieStore.has("accessToken");

  return hasAccessToken;
}

export async function clearAuthCookies() {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get("accessToken");
  if (accessToken) {
    cookieStore.delete("accessToken");
  }

  const refreshToken = cookieStore.get("refreshToken");
  if (refreshToken) {
    cookieStore.delete("refreshToken");
  }
}
