/**
 * Enable3 Loyalty Platform Integration Types
 * Documentation: https://docs.enable3.io/enable3/tech/endpoints
 */

export interface Enable3Config {
  apiKey: string;
  baseUrl?: string;
}

export interface Enable3User {
  operatorUserId: string;
}

export interface Enable3Event {
  id: string;
  userId: string;
  eventId: string;
  eventTags?: string[];
  value: number;
  createdAt: string;
}

export interface Enable3WidgetResponse {
  url: string;
}

export interface Enable3TokenResponse {
  token: string;
}

export interface Enable3BalanceResponse {
  balance: string;
  userExists: boolean;
}

export interface Enable3RevenueData {
  requestId: string;
  revenue: number;
  date: string;
}

export interface Enable3Segment {
  id: string;
  name: string;
}

export interface Enable3UserSegment {
  userId: string;
  segments: Enable3Segment[];
}

export interface Enable3WebsiteConfig {
  websites: string[];
}

// Mission Types
export enum Enable3MissionType {
  EVENT_BASED = "event_based",
  MANUAL = "manual",
  SOCIAL_MEDIA = "social_media",
}

// Social Media Platform Types
export enum SocialMediaPlatform {
  TWITTER = "twitter",
  DISCORD = "discord",
  TELEGRAM = "telegram",
}

// Twitter Mission Actions
export enum TwitterMissionAction {
  FOLLOW = "follow",
  RETWEET = "retweet",
  LIKE = "like",
  REPLY = "reply",
  QUOTE = "quote",
}

export interface SocialMediaMission {
  type: Enable3MissionType.SOCIAL_MEDIA;
  platform: SocialMediaPlatform;
  action: TwitterMissionAction;
  targetUrl?: string;
  targetUsername?: string;
  reward: number;
  description: string;
  title: string;
}

export interface ReferralData {
  referrerId: string;
  referredUserId: string;
  reward: number;
  timestamp: string;
}

// API Response Types
export interface Enable3ApiResponse<T = void> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface Enable3Error {
  message: string;
  statusCode: number;
  timestamp: string;
}
