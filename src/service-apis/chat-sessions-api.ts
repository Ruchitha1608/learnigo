"use server";
import axios from "axios";
import { env } from "@/env";
import { getAuthHeader } from "@/lib/token";
import { 
  GetBookmarkedSessionsResponse, 
  GetBookmarkedSessionsParams,
  GetChatSessionsResponse,
  GetChatSessionsParams,
  CreateChatSessionParams,
  CreateChatSessionResponse,
  GetChatSessionDetailsResponse,
  GetChatSessionMessagesParams,
  GetChatSessionMessagesResponse,
  ShareLinkResponse
} from "@/types/chat-sessions";

const baseURL = env.NEXT_PUBLIC_LLM_BASE_URL;

export const createChatSessionApi = async ({
  title,
  conversationalMode = true
}: CreateChatSessionParams = {}): Promise<CreateChatSessionResponse> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.post(
    `${baseURL}/chat/sessions`,
    {
      title,
      conversationalMode
    },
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

export const getBookmarkedSessionsApi = async ({
  page = 1,
  limit = 20
}: GetBookmarkedSessionsParams = {}): Promise<GetBookmarkedSessionsResponse> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.get(
    `${baseURL}/chat/sessions/bookmarks`,
    {
      params: {
        page,
        limit
      },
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

export const unbookmarkSessionApi = async (sessionId: string): Promise<void> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.post(
    `${baseURL}/chat/sessions/${sessionId}/unbookmark`,
    {},
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  if (response.status !== 200 && response.status !== 204) {
    throw new Error("Failed to unbookmark session");
  }
};

export const deleteChatSessionApi = async (sessionId: string): Promise<void> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.delete(
    `${baseURL}/chat/sessions/${sessionId}`,
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  if (response.status !== 200 && response.status !== 204) {
    throw new Error("Failed to delete session");
  }
};

export const updateChatSessionApi = async (sessionId: string, data: { title: string }): Promise<void> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.patch(
    `${baseURL}/chat/sessions/${sessionId}`,
    data,
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  if (response.status !== 200 && response.status !== 204) {
    throw new Error("Failed to update session");
  }
};

export const bookmarkSessionApi = async (sessionId: string): Promise<void> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.post(
    `${baseURL}/chat/sessions/${sessionId}/bookmark`,
    {},
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  if (response.status !== 200 && response.status !== 204) {
    throw new Error("Failed to bookmark session");
  }
};

export const getChatSessionsApi = async ({
  page = 1,
  limit = 20,
  searchType
}: GetChatSessionsParams = {}): Promise<GetChatSessionsResponse> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const params: Record<string, string | number> = {
    page,
    limit
  };

  if (searchType) {
    params.searchType = searchType;
  }

  const response = await axios.get(
    `${baseURL}/chat/sessions`,
    {
      params,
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

export const getChatSessionDetailsApi = async (sessionId: string): Promise<GetChatSessionDetailsResponse> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.get(
    `${baseURL}/chat/sessions/${sessionId}`,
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

export const getChatSessionMessagesApi = async (
  sessionId: string,
  { page = 1, limit = 50 }: GetChatSessionMessagesParams = {}
): Promise<GetChatSessionMessagesResponse> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.get(
    `${baseURL}/chat/sessions/${sessionId}/messages`,
    {
      params: {
        page,
        limit
      },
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

// Share API functions
export const createShareLinkApi = async (sessionId: string): Promise<ShareLinkResponse> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.post(
    `${baseURL}/chat/sessions/${sessionId}/share`,
    {},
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

export const deleteShareLinkApi = async (sessionId: string): Promise<void> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required");
  }

  const response = await axios.delete(
    `${baseURL}/chat/sessions/${sessionId}/share`,
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  if (response.status !== 200 && response.status !== 204) {
    throw new Error("Failed to delete share link");
  }
};
