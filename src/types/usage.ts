/* eslint-disable @typescript-eslint/no-explicit-any */

export type EventType = "course-generation";

export type FlexPriceEvent = {
  id: string;
  event_name: string;
  external_customer_id: string;
  timestamp: string;
  properties: {
    credits: number;
    processor: string;
    model: string;
    requestId: string;
    currentPlan: 'FREE' | 'TOP_UP' | 'SUBSCRIPTION';
  };
};

export type LoopCrypto = {
  customerId: string;
  customerRefId: string;
  paymentMethods: {
    paymentMethodId: string;
    paymentMethodName: string;
    networkId: number;
    merchantId: string;
    walletAddress: string;
    isDefault?: boolean;
    token?: any;
    preAuthorization?: any;
  }[];
  dateCreated: number;
};

export type ConvertedFileType = {
  response: {
    Files: {
      FileName: string;
      FileExt: string;
      FileSize: number;
      FileId: string;
      Url: string;
    }[];
  };
};
