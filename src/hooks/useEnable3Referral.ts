'use client';

/**
 * Custom Hook for Enable3 Referral System
 * Handles referral code from URL parameters
 *
 * IMPORTANT: Pass the internal user.id (cuid), NOT wallet address
 * Example: useReferral(user?.id) where user is from useGetUser hook
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
// import { trackReferral } from '~/actions/enable3';

/**
 * @param userId - The internal user ID (cuid like 'clx1abc...'), NOT wallet address
 */
export function useReferral(userId?: string) {
  const searchParams = useSearchParams();
  const [referralCode, setReferralCode] = useState<string | null>(null);
  const [referralProcessed, setReferralProcessed] = useState(false);

  useEffect(() => {
    // Get referral code from URL
    const ref = searchParams.get('ref');
    if (ref) {
      setReferralCode(ref);

      // Store in localStorage for later processing (after user signs up)
      if (typeof window !== 'undefined') {
        localStorage.setItem('enable3_referral_code', ref);
      }
    } else {
      // Check if there's a stored referral code
      if (typeof window !== 'undefined') {
        const storedRef = localStorage.getItem('enable3_referral_code');
        if (storedRef) {
          setReferralCode(storedRef);
        }
      }
    }
  }, [searchParams]);

  useEffect(() => {
    // Process referral after user signs up
    if (userId && referralCode && !referralProcessed) {
      processReferral(userId, referralCode);
    }
  }, [userId, referralCode, referralProcessed]);

  const processReferral = async (newUserId: string, refCode: string) => {
    try {
      // Extract referrer ID from referral code
      // Format: REF{userId} -> extract userId (full cuid)
      const referrerId = refCode.replace('REF', '');

      // Don't allow self-referral
      if (referrerId.toLowerCase() === newUserId.toLowerCase()) {
        //  console.log('Self-referral not allowed');
        return;
      }

      // Track the referral
      const { trackReferral } = await import('@/actions/enable3');
      const result = await trackReferral(referrerId, newUserId);

      if (result.success) {
        //  console.log('Referral processed successfully');
        setReferralProcessed(true);

        // Clear stored referral code
        if (typeof window !== 'undefined') {
          localStorage.removeItem('enable3_referral_code');
        }
      }
    } catch (error) {
      console.error('Error processing referral:', error);
    }
  };

  /**
   * Generate a referral link for sharing
   * @param baseUrl - The base URL of your app (e.g., 'https://lifeorg.app')
   * @param referrerUserId - The internal user.id (cuid) of the referrer
   */
  const generateReferralLink = (baseUrl: string, referrerUserId: string) => {
    return `${baseUrl}?ref=REF${referrerUserId}`;
  };

  return {
    referralCode,
    hasReferral: !!referralCode,
    processReferral,
    generateReferralLink,
  };
}
