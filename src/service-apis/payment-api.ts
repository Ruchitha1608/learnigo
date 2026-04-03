/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import axios from "axios";
import { env } from "@/env";
import { getAuthHeader } from "@/lib/token";
import {
  AtlosAssetListRequest,
  AtlosInvoiceRequest,
  BillingFrequency,
  BillingPeriod,
  PayAsYouGo,
  PaymentPlan,
  Subscription,
  SubscriptionTier,
  TopUp,
  Transaction,
  UserStatus,
} from "@/types/payment";

export interface PaymentType {
  address: string;
  dateCreated: number;
  decimals: number;
  merchantId: string;
  networkId: number;
  symbol: string;
  tokenId: string;
}

export interface PaymentTypeResponseDto {
  paymentTypes: PaymentType[];
  totalResults: number;
}
export interface CancelSubPlanResponse {
  success: boolean;
  message: string;
  subscriptionId?: string;
  nextBillingDate?: Date;
  cancellationDate?: Date;
  daysUntilCancellation?: number;
}

const baseURL = env.NEXT_PUBLIC_LLM_BASE_URL;

export const getPendingPaymentAmt = async (): Promise<number> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch pending payment amount");
  }

  const response = await axios.get(
    `${baseURL}/payments/pending-payment-amount`,
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  if (response.status !== 200) {
    throw new Error("Failed to fetch pending payment amount");
  }

  // Handle empty response or missing amount
  if (
    !response.data ||
    typeof response.data !== "object" ||
    response.data === null
  ) {
    return 0; // No pending amount
  }

  // Check if amount exists and is a number
  if (typeof response.data.amount === "number") {
    return response.data.amount;
  }

  // If amount is missing or not a number, return 0
  return 0;
};
export const getUserStatusApi = async (): Promise<UserStatus> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch user status");
  }

  const response = await axios.get(`${baseURL}/payments/user-status`, {
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (response.status !== 200) {
    throw new Error("Failed to fetch user status");
  }
  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data.status as UserStatus;
};

export const getActiveSubscriptionApi = async (): Promise<SubscriptionTier> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch active subscription");
  }

  const response = await axios.get(`${baseURL}/payments/active-subscription`, {
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data.subscription as SubscriptionTier;
};

export const getTopUpPlanDetailsApi = async (): Promise<TopUp> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch top-up plan details");
  }

  const response = await axios.get(`${baseURL}/payments/top-up-plan-details`, {
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data.subscription as TopUp;
};

export const getPayAsYouGoPlanDetailsApi = async (): Promise<PayAsYouGo> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error(
      "Access token is required to fetch pay-as-you-go plan details",
    );
  }

  const response = await axios.get(
    `${baseURL}/payments/pay-as-you-go-plan-details`,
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
  return response.data as PayAsYouGo;
};

export const getSubscriptionPlanDetailsApi = async (): Promise<{
  subscription: Subscription;
  plan: PaymentPlan;
}> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error(
      "Access token is required to fetch subscription plan details",
    );
  }

  const response = await axios.get(
    `${baseURL}/payments/subscription-plan-details`,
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

export const getCreditsApi = async (
  type: "total" | "usage" = "total"
): Promise<{
  credits: number;
  type: "total" | "usage";
}> => {
  const accessToken = await getAuthHeader();

  if (!accessToken) {
    throw new Error("Access token is required to fetch user credits");
  }

  const response = await axios.get(
    `${baseURL}/payments/user-credits?type=${type}`,
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    }
  );

  if (!response?.data) {
    throw new Error("Invalid response format");
  }

  return response.data;
};


export const getLifeTimeCreditsApi = async (): Promise<number> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch lifetime credits");
  }

  const response = await axios.get(`${baseURL}/payments/lifetime-credits`, {
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data.totalCredits as number;
};

export const getTransactionsApi = async (): Promise<Transaction[]> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch transactions");
  }

  const response = await axios.get(`${baseURL}/payments/transaction-history`, {
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data.transactions as Transaction[];
};

export const createPayAsYouGoTypeApi = async ({
  amount,
  billingFrequency,
}: {
  amount: string;
  billingFrequency: BillingFrequency;
}): Promise<boolean> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to create pay-as-you-go plan");
  }

  const response = await axios.post(
    `${baseURL}/payments/create-pay-as-you-go`,
    {
      amount: amount,
      billingFrequency: billingFrequency,
    },
    {
      headers: {
        Authorization: accessToken,
        "Content-Type": "application/json",
      },
    },
  );

  return response.status >= 200 && response.status < 300;
};

export const cancelSubscriptionApi =
  async (): Promise<CancelSubPlanResponse> => {
    const accessToken = await getAuthHeader();
    if (!accessToken) {
      throw new Error("Access token is required to cancel subscription");
    }

    const response = await axios.post(
      `${baseURL}/payments/cancel-subscription`,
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
    return response.data as CancelSubPlanResponse;
  };

export const getCurrentPlanApi = async (): Promise<PaymentPlan> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch current plan");
  }

  const response = await axios.get(`${baseURL}/payments/current-plan`, {
    headers: {
      Authorization: accessToken,
      "Content-Type": "application/json",
    },
  });

  if (!response.data) {
    throw new Error("Invalid response format");
  }
  return response.data.currentPlan as PaymentPlan;
};

export const getListPaymentTypeApi = async (
  networkId: number,
): Promise<PaymentTypeResponseDto> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch payment types");
  }

  const response = await axios.get(
    `${baseURL}/payments/list-payment-types?networkId=${networkId}`,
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
  return response.data as PaymentTypeResponseDto;
};

export const switchBackToSubscriptionApi = async (): Promise<boolean> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to fetch payment types");
  }

  const response = await axios.post(
    `${baseURL}/payments/switch-back-to-subscription`,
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
  return response.data.status as boolean;
};

export interface CancelPayAsYouGoResponse {
  success: boolean;
  message: string;
  payAsYouGoId?: string;
  newCurrentPlan?: string;
  switchedToFreePlan?: boolean;
}

export const cancelPayAsYouGoApi =
  async (): Promise<CancelPayAsYouGoResponse> => {
    const accessToken = await getAuthHeader();
    if (!accessToken) {
      throw new Error("Access token is required to cancel subscription");
    }

    const response = await axios.post(
      `${baseURL}/payments/cancel-pay-as-you-go`,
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

export interface CancelAtlosSubscriptionResponse {
  success: boolean;
  message: string;
  subscriptionId: string;
  subscriptionRefId: string;
}

export const cancelAtlosSubscription =
  async (): Promise<CancelAtlosSubscriptionResponse> => {
    const accessToken = await getAuthHeader();
    if (!accessToken) {
      throw new Error(
        "Access token is required to cancel Atlos subscription",
      );
    }

    const response = await axios.post(
      `${baseURL}/payments/cancel-atlos-subscription`,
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
    return response.data as CancelAtlosSubscriptionResponse;
  };

export interface CreateSubscriptionRequest {
  subscriptionTier: SubscriptionTier;
  billingPeriod: BillingPeriod;
  subscriptionRefId?: string;
  invoiceId?: string;
  isUpgrade?: boolean;
}

export interface CreateSubscriptionResponse {
  success: boolean;
  subscriptionId: string;
  subscriptionRefId: string;
  message: string;
}

export const createSubscription = async (
  data: CreateSubscriptionRequest,
): Promise<CreateSubscriptionResponse> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to create subscription");
  }

  const response = await axios.post(
    `${baseURL}/payments/create-subscription`,
    data,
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
  return response.data as CreateSubscriptionResponse;
};

export interface CreateAtlosInvoiceRequest {
  orderId: string;
  orderAmount: number;
}

export const createAtlosInvoice = async (
  data: AtlosInvoiceRequest,
): Promise<any> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to create Atlos invoice");
  }

  const response = await axios.post(
    `${baseURL}/payments/atlos/invoice/create`,
    data,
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

export interface ListAtlosAssetsRequest {
  orderAmount: number;
  orderCurrency: string;
}

export const listAtlosAssets = async (
  data: AtlosAssetListRequest,
): Promise<any> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to list Atlos assets");
  }

  const response = await axios.post(
    `${baseURL}/payments/atlos/asset/list`,
    data,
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

export interface CreateAtlosPaymentRequest {
  invoiceId: string;
  assetCode: string;
  blockchainCode: string;
}

export const createAtlosPayment = async (
  data: CreateAtlosPaymentRequest,
): Promise<any> => {
  const accessToken = await getAuthHeader();
  if (!accessToken) {
    throw new Error("Access token is required to create Atlos payment");
  }

  const response = await axios.post(
    `${baseURL}/payments/atlos/payment/create`,
    data,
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
