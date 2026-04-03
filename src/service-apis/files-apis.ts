"use server";
import axios from "axios";
import { env } from "@/env";
import { getAuthHeader } from "@/lib/token";

const baseURL = env.NEXT_PUBLIC_LLM_BASE_URL;

export const getParseUrl = async ({
  fileName,
  isOCR,
}: {
  fileName: string;
  isOCR: boolean;
}) => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required ");
  }
  const response = await axios.get(
    `${baseURL}/doctronic/files/url/secure/${fileName}?isOCR=${isOCR}`,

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

export const storeMetadata = async ({
  fileKey,
  fileName,
  fileSize,
  noOfPages,
}: {
  fileKey: string;
  fileName: string;
  fileSize: string;
  noOfPages: string;
}) => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required ");
  }
  const response = await axios.post(
    `${baseURL}/doctronic/files/metadata`,
    {
      fileKey: fileKey,
      fileName: fileName,
      fileSize: fileSize,
      noOfPages: noOfPages,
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
