import { PaymentPlan, SubscriptionTier } from '@/types/payment';
import {type BillingPeriod } from '@/types/payment';

export type PlanType =
  | 'FREE'
  | 'STARTER'
  | 'CREATOR'
  | 'EDUCATOR'
  | 'ACADEMY_PRO';

type SubscriptionPlan = {
  title: string;
  value: SubscriptionTier;
  segment: 'Individuals' | 'Teams & Organizations';
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  monthlyCredits: number;
  yearlyCredits: number;
  btnLabel: string;
  bestDeal?: boolean;
};

export const subscriptionPlans: SubscriptionPlan[] = [
  // Individuals Segment
  {
    title: 'Starter',
    value: SubscriptionTier.STARTER,
    segment: 'Individuals',
    description: 'Beginners and casual users exploring course creation',
    monthlyPrice: 9,
    yearlyPrice: 90,
    monthlyCredits: 70,
    yearlyCredits: 770,
    btnLabel: 'Choose Starter',
  },
  {
    title: 'Creator',
    value: SubscriptionTier.CREATOR,
    segment: 'Individuals',
    description: 'Content creators and individual learners',
    monthlyPrice: 29,
    yearlyPrice: 290,
    monthlyCredits: 230,
    yearlyCredits: 2530,
    btnLabel: 'Choose Creator',
    bestDeal: true,
  },
  {
    title: 'Educator',
    value: SubscriptionTier.EDUCATOR,
    segment: 'Individuals',
    description: 'Educators and professional instructors',
    monthlyPrice: 89,
    yearlyPrice: 890,
    monthlyCredits: 700,
    yearlyCredits: 7700,
    btnLabel: 'Choose Educator',
  },
  // Teams & Organizations Segment
  {
    title: 'Academy Pro',
    value: SubscriptionTier.ACADEMY_PRO,
    segment: 'Teams & Organizations',
    description: 'Teams, academies, and organizations',
    monthlyPrice: 149,
    yearlyPrice: 1490,
    monthlyCredits: 1200,
    yearlyCredits: 13200,
    btnLabel: 'Choose Academy Pro',
  },
];

export type ActivePlan = SubscriptionTier;

export type SubscriptionPlanFeature =
  | 'FREE'
  | 'STARTER_MONTHLY'
  | 'STARTER_YEARLY'
  | 'CREATOR_MONTHLY'
  | 'CREATOR_YEARLY'
  | 'EDUCATOR_MONTHLY'
  | 'EDUCATOR_YEARLY'
  | 'ACADEMY_PRO_MONTHLY'
  | 'ACADEMY_PRO_YEARLY';

export const subscriptionPlanFeatures: Record<
  SubscriptionPlanFeature,
  string[]
> = {
  FREE: ['2,000 Credits'],
  STARTER_MONTHLY: ['70 Credits/month'],
  STARTER_YEARLY: ['770 Credits/year'],
  CREATOR_MONTHLY: ['230 Credits/month'],
  CREATOR_YEARLY: ['2,530 Credits/year'],
  EDUCATOR_MONTHLY: ['700 Credits/month'],
  EDUCATOR_YEARLY: ['7,700 Credits/year'],
  ACADEMY_PRO_MONTHLY: ['1,200 Credits/month'],
  ACADEMY_PRO_YEARLY: ['13,200 Credits/year'],
};

export const planLabel: Record<SubscriptionTier, string> = {
  [SubscriptionTier.FREE]: 'Free',
  [SubscriptionTier.STARTER]: 'Starter',
  [SubscriptionTier.CREATOR]: 'Creator',
  [SubscriptionTier.EDUCATOR]: 'Educator',
  [SubscriptionTier.ACADEMY_PRO]: 'Academy Pro',
};

// Payment Plan labels for the main plan types
export const paymentPlanLabel: Record<string, string> = {
  FREE: 'Free',
  SUBSCRIPTION: 'Subscription',
  TOP_UP: 'Top Up',
};

export const planAmountConstants = {
  STARTER_MONTHLY: 9,
  STARTER_YEARLY: 90,
  CREATOR_MONTHLY: 29,
  CREATOR_YEARLY: 290,
  EDUCATOR_MONTHLY: 89,
  EDUCATOR_YEARLY: 890,
  ACADEMY_PRO_MONTHLY: 149,
  ACADEMY_PRO_YEARLY: 1490,
};

export const billingPeriods = [
  { label: 'Monthly', value: 'MONTHLY' as BillingPeriod },
  { label: 'Yearly', value: 'YEARLY' as BillingPeriod },
];

// Subscription tier hierarchy (lowest to highest)
export const TIER_HIERARCHY: SubscriptionTier[] = [
  SubscriptionTier.STARTER,
  SubscriptionTier.CREATOR,
  SubscriptionTier.EDUCATOR,
  SubscriptionTier.ACADEMY_PRO,
];

/**
 * Determines if upgrading from currentPlan to newPlan is an upgrade
 * @param currentPlan - Current subscription tier
 * @param newPlan - New subscription tier
 * @returns true if it's an upgrade, false otherwise
 */
export const isUpgradeFromCurrent = (
  currentPlan: SubscriptionTier,
  newPlan: SubscriptionTier
): boolean => {
  const currentTierIndex = TIER_HIERARCHY.indexOf(currentPlan);
  const newTierIndex = TIER_HIERARCHY.indexOf(newPlan);

  // Can upgrade only if moving to a higher tier
  return newTierIndex > currentTierIndex;
};

// Top-up constants
export const LOW_CREDITS_THRESHOLD = 3;
export const CREDIT_OPTIONS = [100, 500, 1000]; // $20, $100, $200 at 5 credits per dollar
