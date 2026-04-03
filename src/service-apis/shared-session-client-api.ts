/**
 * Client-side API for public shared sessions
 * This file contains API calls that run on the client and don't require authentication
 */

import axios from "axios";
import { env } from "@/env";
import { GetChatSessionDetailsResponse } from "@/types/chat-sessions";

const baseURL = env.NEXT_PUBLIC_LLM_BASE_URL;

/**
 * Get a shared session by its share token (public, no auth required)
 * This endpoint is accessible without authentication for viewing shared sessions
 * 
 * IMPORTANT: This is a client-side function and should only be called from client components
 */
export const getSharedSessionApi = async (shareToken: string): Promise<GetChatSessionDetailsResponse> => {
  try {
    const response = await axios.get(
      `${baseURL}/shared/${shareToken}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
        // Ensure no auth token is sent
        withCredentials: false,
      },
    );

    if (!response.data) {
      throw new Error("Invalid response format");
    }

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        throw new Error("Shared session not found");
      }
      if (error.response?.status === 401) {
        throw new Error("This session is not publicly shared");
      }
      throw new Error(error.response?.data?.message || "Failed to load shared session");
    }
    throw error;
  }
};
