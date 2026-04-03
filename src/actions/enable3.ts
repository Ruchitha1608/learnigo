'use server';

/**
 * Enable3 Server Actions for Loyalty Platform
 * Focused on Referral and X (Twitter) missions only
 *
 * IMPORTANT: All userId parameters should be the internal user.id (cuid like 'clx1abc...')
 * NOT the wallet address. This ensures consistency with backend and Enable3 webhook.
 */

import { getEnable3Client } from '@/lib/enable3/client';
import type { Enable3Event } from '@/lib/enable3/types';

/**
 * Track Twitter/X Follow Event
 * @param userId - Internal user ID (cuid), NOT wallet address
 * @param twitterUsername - Twitter handle to follow
 */
export async function trackTwitterFollow(
  userId: string,
  twitterUsername: string
) {
  try {
    const client = getEnable3Client();

    const event: Enable3Event = {
      id: `twitter_follow_${Date.now()}`,
      userId,
      eventId: 'twitter_follow',
      eventTags: ['social', 'twitter', 'follow', twitterUsername],
      value: 1,
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };

    const result = await client.sendEvent(event);

    if (result.success) {
      return { success: true, message: 'Twitter follow tracked successfully' };
    }

    return { success: false, error: result.error };
  } catch (error) {
    console.error('Error tracking Twitter follow:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Track Twitter/X Retweet Event
 */
export async function trackTwitterRetweet(userId: string, tweetUrl: string) {
  try {
    const client = getEnable3Client();

    const event: Enable3Event = {
      id: `twitter_retweet_${Date.now()}`,
      userId,
      eventId: 'twitter_retweet',
      eventTags: ['social', 'twitter', 'retweet', tweetUrl],
      value: 1,
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };

    const result = await client.sendEvent(event);

    if (result.success) {
      return { success: true, message: 'Twitter retweet tracked successfully' };
    }

    return { success: false, error: result.error };
  } catch (error) {
    console.error('Error tracking Twitter retweet:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Track Twitter/X Like Event
 */
export async function trackTwitterLike(userId: string, tweetUrl: string) {
  try {
    const client = getEnable3Client();

    const event: Enable3Event = {
      id: `twitter_like_${Date.now()}`,
      userId,
      eventId: 'twitter_like',
      eventTags: ['social', 'twitter', 'like', tweetUrl],
      value: 1,
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };

    const result = await client.sendEvent(event);

    if (result.success) {
      return { success: true, message: 'Twitter like tracked successfully' };
    }

    return { success: false, error: result.error };
  } catch (error) {
    console.error('Error tracking Twitter like:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Track Referral Event
 * When a user refers someone successfully
 */
export async function trackReferral(
  referrerId: string,
  referredUserId: string
) {
  try {
    const client = getEnable3Client();

    const event: Enable3Event = {
      id: `referral_${Date.now()}`,
      userId: referrerId,
      eventId: 'user_referral',
      eventTags: ['referral', referredUserId],
      value: 1,
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };

    const result = await client.sendEvent(event);

    if (result.success) {
      return { success: true, message: 'Referral tracked successfully' };
    }

    return { success: false, error: result.error };
  } catch (error) {
    console.error('Error tracking referral:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get User's Loyalty Widget URL
 */
export async function getUserLoyaltyWidget(userId: string) {
  try {
    const client = getEnable3Client();
    const result = await client.getWidgetUrl(userId);

    if (result.success && result.data) {
      return { success: true, widgetUrl: result.data.url };
    }

    return { success: false, error: result.error };
  } catch (error) {
    console.error('Error getting loyalty widget:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get User's Token Balance
 */
export async function getUserLoyaltyBalance(userId: string) {
  try {
    const client = getEnable3Client();
    const result = await client.getUserBalance(userId);

    if (result.success && result.data) {
      return {
        success: true,
        balance: result.data.balance,
        userExists: result.data.userExists,
      };
    }

    return { success: false, error: result.error };
  } catch (error) {
    console.error('Error getting loyalty balance:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}