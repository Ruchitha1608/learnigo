/* eslint-disable @typescript-eslint/no-explicit-any */
export enum Role {
  USER = "USER",
  AI = "AI",
  ASSISTANT = "ASSISTANT"
}
 
export enum AssetType {
  PDF = "PDF",
  IMAGE = "IMAGE",
  VIDEO = "VIDEO",
  DOCUMENT = "DOCUMENT",
  OTHER = "OTHER"
}

export enum EConnectionType {
  EVM = 'evm',
  SOLANA = 'solana',
}
 
export enum PaymentPlan {
  FREE = "FREE",
  PAY_AS_YOU_GO = "PAY_AS_YOU_GO", // Alias for TOP_UP (backward compatibility)
  TOP_UP = "TOP_UP",
  SUBSCRIPTION = "SUBSCRIPTION",
}
 
export enum BillingFrequency {
  HOURLY_3 = "HOURLY_3",
  HOURLY_6 = "HOURLY_6",
  HOURLY_12 = "HOURLY_12",
  DAILY = "DAILY"
}
 
export enum BillingPeriod {
  MONTHLY = "MONTHLY",
  YEARLY = "YEARLY",
}
 
// SubscriptionTier enum matching backend Prisma schema
export enum SubscriptionTier {
  FREE = "FREE",
  STARTER = "STARTER",
  CREATOR = "CREATOR",
  EDUCATOR = "EDUCATOR",
  ACADEMY_PRO = "ACADEMY_PRO"
}
 
export interface TopUp {
  id: string;
  userId: string;
  totalCredits: number;
  creditUsage: number;
  expiryDate?: Date;
  status?: TopupStatus;
  createdAt: Date;
  updatedAt: Date;
  user: User;
}
 
export enum ChainType {
  ETHEREUM = "ETHEREUM",
  SOLANA = "SOLANA",
}
 
export interface Transaction {
  id: string;
  walletAddress: string;
  chainId: string;
  chainType: ChainType;
  amount: number;
  tokenAddress: string;
  status: TransactionStatus;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  creditsBilled?: number;
  description?: string;
  invoiceId?: string;
  invoiceRefId?: string;
  payinId?: string;
  paymentPlan: PaymentPlan;
  subscriptionDescription?: string;
  tokenDecimals: number;
  tokenSymbol?: string;
  user: User;
}
 
export enum TransactionStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  COMPLETED = "COMPLETED", // Alias for CONFIRMED
  FAILED = "FAILED",
  EXPIRED = "EXPIRED",
  CANCELED = "CANCELED",
}
 
export enum TopupStatus {
  ACTIVE = "ACTIVE",
  EXPIRED = "EXPIRED",
  PAUSED = "PAUSED",
  DONE = "DONE",
  PENDING = "PENDING",
  COMPLETED = "COMPLETED",
  FAILED = "FAILED",
}
 
 
export interface AuditLog {
  id: string;
  userId: string;
  isGlobal?: boolean;
  domain?: string;
  authors?: string;
  title: string;
  validationResults: Record<string, unknown>;
  overallAssessment: string;
  confidenceScore: number;
  spaceAssetId: string;
  createdAt: Date;
  updatedAt: Date;
 
}
 
export interface Asset {
  id: string;
  userId: string;
  key: string;
  fileName?: string;
  fileUrl?: string;
  fileSize?: string;
  createdAt: Date;
  updatedAt: Date;
  noOfPages?: string;
  auditLog?: AuditLog;
}
 
export interface Chat {
  id: string;
  query: string;
  response: string;
  sources: Array<{
    title: string;
    url: string;
    publishedDate?: string;
  }>;
  timestamp: number;
}
 
export interface ChatSession {
  id: string;
  chats: Chat[];
  lastUpdated: number;
}
 
export interface AuditResponse {
  analysis_results: {
    title: string;
    validation_results: ValidationResults;
    overall_assessment: string;
    confidence_score: number;
  };
}
 
export interface ValidationResults {
  mathematical_errors: string[];
  numerical_contradictions: string[];
  methodology_assessment: string[];
  results_interpretation: string[];
  figure_assessment: string[];
  writing_quality: string[];
  has_figure_issues: boolean;
  has_mathematical_errors: boolean;
  has_methodology_issues: boolean;
  has_numerical_contradictions: boolean;
  has_results_issues: boolean;
  has_writing_issues: boolean;
}
 
export interface AuditStats {
  totalAudits: number;
  stats: {
    mathematicalErrors: {
      count: number;
      percentage: string;
    };
    numericalContradictions: {
      count: number;
      percentage: string;
    };
    methodologyIssues: {
      count: number;
      percentage: string;
    };
    resultIssues: {
      count: number;
      percentage: string;
    };
    figureIssues: {
      count: number;
      percentage: string;
    };
    writingIssues: {
      count: number;
      percentage: string;
    };
  };
}
 
export const DEFAULT_STATS: AuditStats = {
  totalAudits: 0,
  stats: {
    mathematicalErrors: {
      count: 0,
      percentage: "0",
    },
    numericalContradictions: {
      count: 0,
      percentage: "0",
    },
    methodologyIssues: {
      count: 0,
      percentage: "0",
    },
    resultIssues: {
      count: 0,
      percentage: "0",
    },
    figureIssues: {
      count: 0,
      percentage: "0",
    },
    writingIssues: {
      count: 0,
      percentage: "0",
    },
  },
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
 
export interface RefreshToken {
  id: string;
  token: string;
  expiresAt: Date;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  user: User;
}
 
 
export interface User {
  id: string;
  username: string | null;
  email?: string | null;
  walletAddress: string;
  createdAt: string;
  updatedAt: string;
  currentPlan: PaymentPlan;
  customerId: string | null;
  status: UserStatus;
  currentPaymentMethodId: string | null;
  auditLog: AuditLog[];
  credits: Credits | null;
  fileUsage: FileUsage[];
  payAsYouGo?: PayAsYouGo[];
  refreshToken: RefreshToken | null;
  spaceAsset: SpaceAsset[];
  subscription: Subscription[];
  topUp: TopUp | null;
  transactions: Transaction[];
};
 
export enum UserStatus {
  ACTIVE = "ACTIVE",
  PAUSED = "PAUSED",
  BLOCKED = "BLOCKED",
}
 
 
export interface SpaceAsset {
  id: string;
  userId: string;
  key: string;
  fileName?: string | null;
  fileUrl?: string | null;
  fileSize?: string | null;
  createdAt: Date;
  updatedAt: Date;
  noOfPages?: string | null;
  auditLog?: AuditLog | null;
  user: User;
}
 
export interface Subscription {
  id: string;
  userId: string;
  subscriptionPlan: SubscriptionTier;
  billingPeriod?: BillingPeriod;
  subscriptionBuyDate?: Date;
  nextBillingDate?: Date;
  subscriptionCancelDate?: Date;
  subscriptionStatus?: SubscriptionStatus;
  totalCredits: number;
  creditUsage: number;
  subscriptionRefId?: string;
  createdAt: Date;
  updatedAt: Date;
  nextResetDate?: Date;
  user: User;
}
 
export enum SubscriptionStatus {
  CREATED = "CREATED",
  ACTIVE = "ACTIVE",
  CANCELLED = "CANCELLED",
  PAUSED = "PAUSED",
  DONE = "DONE",
}

// Pay-as-you-go types (for backward compatibility)
export enum PayAsYouGoStatus {
  ACTIVE = 'ACTIVE',
  DONE = 'DONE',
  PAUSED = 'PAUSED',
}

export interface PayAsYouGo {
  id: string;
  userId: string;
  billingFrequency?: BillingFrequency;
  nextBillingDate?: Date;
  creditUsage: number;
  createdAt: Date;
  updatedAt: Date;
  status?: PayAsYouGoStatus;
  user: User;
}

// OpenMeter types
export type MeterType =
  'course-generation';

export type OpenMeterEvent = {
  event: {
    id: string;
    source: string;
    specversion: string;
    type: MeterType;
    datacontenttype?: string;
    subject: string;
    data: {
      credits: number;
      currentPlan: PaymentPlan;
      model: string;
      requestId?: string;
    };
  };
  ingestedAt: Date;
  storedAt: Date;
};

 
export interface FileUsage {
  id: string;
  userId: string;
  fileId: string;
  createdAt: Date;
  user: User;
}
 
 
export interface Credits {
  id: string;
  userId: string;
  availableCredits: number;
  createdAt: Date;
  updatedAt: Date;
  creditUsage?: number;
  status?: FreePlanStatus;
  user: User;
}
 
export enum FreePlanStatus {
  ACTIVE = "ACTIVE",
  PAUSED = "PAUSED",
  INACTIVE = "INACTIVE",
  DONE = "DONE",
}

// Atlos Payment Types
export interface AtlosInvoiceRequest {
  orderAmount: number;
}

export interface AtlosInvoiceResponse {
  Id: string;
  PaymentLink: string;
}

export interface AtlosBlockchain {
  Code: string;
  Name: string;
  Decimals: number;
  IsEvm: boolean;
  ChainId: number | null;
  TokenAddress: string;
  ContractAddress: string | null;
}

export interface AtlosAsset {
  Code: string;
  Name: string;
  DisplayDecimals: number;
  IsToken: boolean;
  IsStable: boolean;
  Price: number;
  Amount: number;
  Blockchains: AtlosBlockchain[];
}

export interface AtlosAssetListRequest {
  orderAmount: number;
}

export interface AtlosPaymentRequest {
  invoiceId: string;
  assetCode: string;
  blockchainCode: string;
}

export interface AtlosPaymentResponse {
  Id: string;
  AssetCode: string;
  BlockchainCode: string;
  Amount: string;
  Fee: string;
  RecipientAddress: string;
  Txid: string | null;
  Status: number;
}