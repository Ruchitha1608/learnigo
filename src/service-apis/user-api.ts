/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";
// import { cookies } from "@/lib/auth";
import axios from "axios";
import { env } from "@/env";
import { getAuthHeader } from "@/lib/token";
import { User } from "@/types/payment";
import { EventType, FlexPriceEvent } from "@/types/usage";
import { flexpriceAxios } from "@/lib/flexprice"
import { cookies } from "next/headers";

const baseURL = env.NEXT_PUBLIC_LLM_BASE_URL;

export const getUserApi = async (): Promise<User> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.get(
    `${env.NEXT_PUBLIC_LLM_BASE_URL}/user/get-user`,
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data;
};

export const getUserCreditsApi = async (
  type: "total" | "usage" = "total",
): Promise<{ credits: number; type: 'total' | 'usage' } | null> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch user credits");
  }

  const response = await axios.get(`${baseURL}/payments/user-credits`, {
    params: { type },
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (!response.data) {
    throw new Error("Invalid response format");
  }

  return response.data as { credits: number; type: 'total' | 'usage' } | null;
};

export const getCreditsDetailsApi = async (): Promise<{
  availableCredits?: number;
  creditUsage: number;
}> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch credits details");
  }

  const response = await axios.get(`${baseURL}/payments/credits-details`, {
    params: { type: "available" },
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (!response.data) {
    throw new Error("Invalid response format");
  }

  return response.data;
};

export const getOpenMeterEventsApi = async (
  eventType: EventType,
): Promise<FlexPriceEvent[] | undefined> => {
  try {
    const userData = await getUserApi();
    if (!userData || !userData.id) {
      return [];
    }

    const response = await flexpriceAxios.post("/events/query", {
      external_customer_id: userData.id,
      event_name: eventType,
      page_size: 500,
      order: "desc",
      sort: "timestamp",
    });

    const data = response.data;

    if (!data || !Array.isArray(data.events)) {
      console.warn("[Flexprice] No events returned or invalid format", {
        status: response.status,
        dataType: typeof data,
      });
      return [];
    }

    return data.events as FlexPriceEvent[];
  } catch (error: any) {
    console.error("[Flexprice] Failed to fetch events:", {
      message: error?.message,
      code: error?.code,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      responseData: error?.response?.data,
      ...(error?.cause && { cause: String(error.cause) }),
    });
    throw new Error(
      `Failed to fetch Flexprice events: ${error?.message || "Unknown error"}`
    );
  }
};

// export const getUserContextApi = async () => {
//   const response = await axiosClient.get("/user/context");
//   if (!response.data) {
//     throw new Error("Invalid response format");
//   }
//   return response.data;
// };

export const updateUserApi = async ({ name, email }: { name?: string; email?: string }) => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }
  
  // Build request body with only provided fields
  const requestBody: { username?: string; email?: string } = {};
  if (name !== undefined) requestBody.username = name;
  if (email !== undefined) requestBody.email = email;
  
  const response = await axios.patch(
    `${baseURL}/user/update-details`,
    requestBody,
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );
  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data;
};

// export const getAccessToken = async () => {
//   const accessToken = cookies.get("accessToken");
//   return accessToken;
// };

export const getAccessToken = async () => {
  const cookieStore = await cookies();

  const accessToken = cookieStore.get("accessToken")?.value;
  
  if (!accessToken) {
    throw new Error("You must be logged in to access this resource.");
  }
  
  return accessToken;
};
