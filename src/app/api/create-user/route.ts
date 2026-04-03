import { NextResponse } from "next/server";
import { env } from "@/env";
import { setAuthCookies } from "@/lib/set-cookies";
import { EConnectionType } from "@/types/payment";


export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { walletAddress, signMessage, type } = body;

    if (!walletAddress || !signMessage) {
      return NextResponse.json(
        { status: "error", message: "Invalid input types" },
        { status: 400 }
      );
    }

    if (!Object.values(EConnectionType).includes(type)) {
      return NextResponse.json(
        { status: "error", message: "Invalid type value" },
        { status: 400 }
      );
    }

    const response = await fetch(`${env.NEXT_PUBLIC_LLM_BASE_URL}/user/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        walletAddress,
        signature: signMessage,
      }),
    });

    if (!response.ok) {
      console.error("User login failed", response.status, response);
      return NextResponse.json(
        { status: "error", message: "User login failed" },
        { status: 500 }
      );
    }

    const loginData = await response.json();

    if (loginData.accessToken && loginData.refreshToken) {
      const cookies = await setAuthCookies(
        loginData.accessToken,
        loginData.refreshToken
      );

      if (!cookies) {
        return NextResponse.json(
          { status: "error", message: "Failed to set cookies" },
          { status: 500 }
        );
      }

      return NextResponse.json({
        accessToken: loginData.accessToken,
        refreshToken: loginData.refreshToken,
      });
    }

    console.error("Login response did not contain tokens", loginData);
    return NextResponse.json(
      { status: "error", message: "Token generation failed" },
      { status: 500 }
    );
  } catch (error) {
    console.error("Create user error:", error);
    return NextResponse.json(
      { status: "error", message: "User creation failed" },
      { status: 500 }
    );
  }
}