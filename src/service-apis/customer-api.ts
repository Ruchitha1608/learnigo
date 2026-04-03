"use server";
import axios from "axios";
import { env } from "@/env";
import { getAuthHeader } from "@/lib/token";
import {
  BillingFrequency,
  BillingPeriod,
  PaymentPlan,
  SubscriptionTier,
} from "@/types/payment";

const baseURL = env.NEXT_PUBLIC_LLM_BASE_URL;

export const createCustomerApi = async ({
  authorizationSignature,
  customerRefId,
  tokenAddress,
  networkId,
}: {
  authorizationSignature: string;
  customerRefId: string;
  tokenAddress: string;
  networkId: number;
}): Promise<string> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to create customer");
  }

  const response = await axios.post(
    `${baseURL}/payments/create-customer`,
    {
      authorizationSignature,
      customerRefId,
      tokenAddress,
      networkId,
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
  return response.data.customerId as string;
};

export const getCustomerBalanceAndApprovalApi = async (): Promise<{
  balance: string;
  authorization: string;
  tokenAddress: string;
  decimals: number;
}> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch customer balance");
  }

  const response = await axios.get(`${baseURL}/payments/customer-balance`, {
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

export const createPayInApi = async ({
  amount,
  billDate = 0,
  subscriptionRefId = undefined,
  paymentPlan,
  billingPeriod = undefined,
  subscriptionTier = undefined,
  BillingFrequency = undefined,
  description = undefined,
}: {
  amount: string;
  billDate?: number;
  subscriptionRefId?: string;
  paymentPlan: PaymentPlan;
  billingPeriod?: BillingPeriod;
  subscriptionTier?: SubscriptionTier;
  BillingFrequency?: BillingFrequency;
  description?: string;
}): Promise<unknown> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to create pay-in");
  }

  const response = await axios.post(
    `${baseURL}/payments/create-payin`,
    {
      amount,
      billDate,
      subscriptionRefId,
      paymentPlan,
      billingPeriod,
      subscriptionTier,
      BillingFrequency,
      description,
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
