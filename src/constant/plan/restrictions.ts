import { PaymentPlan, SubscriptionTier } from "@/types/payment";

/**
 * Plan-based feature restrictions
 * 
 * Rules:
 * 1. Ultra Processors (ultra2x, ultra4x, ultra8x): Not on FREE or PAY_AS_YOU_GO
 * 2. Ultra 8x: Not available on STARTER or INDIVIDUAL subscription tiers
 * 
 * Note: PAY_AS_YOU_GO is postpaid (shows credits used, not credits left),
 * so we can't validate available credits for high-cost features
 */

export interface PlanAccess {
  hasUltraProcessors: boolean;
  upgradeMessage: string;
}

/**
 * Check if a feature is available for the current plan and subscription tier
 */
export function getPlanAccess(
  currentPlan: PaymentPlan | null,
  subscriptionTier?: SubscriptionTier | null
): PlanAccess {
  // Default - no access
  if (!currentPlan) {
    return {
      hasUltraProcessors: false,
      upgradeMessage: "Connect your wallet to access this feature",
    };
  }

  // PAY_AS_YOU_GO - No Ultra Processors (postpaid - can't check credits left)
  if (currentPlan === PaymentPlan.PAY_AS_YOU_GO) {
    return {
      hasUltraProcessors: false,
      upgradeMessage: "Upgrade to a subscription plan to unlock this feature",
    };
  }

  // TOP_UP
  if (currentPlan === PaymentPlan.TOP_UP) {
    return {
      hasUltraProcessors: true,
      upgradeMessage: "",
    };
  }

  // SUBSCRIPTION - Check tier
  // if (currentPlan === PaymentPlan.SUBSCRIPTION) {
  //   // STARTER TIER
  //   if (subscriptionTier === SubscriptionTier.STARTER) {
  //     return {
  //       hasUltraProcessors: true,
  //       upgradeMessage: "",
  //     };
  //   }

  //   // INDIVIDUAL and above - Full access
  //   if (
  //     subscriptionTier === SubscriptionTier.INDIVIDUAL ||
  //     subscriptionTier === SubscriptionTier.PREMIUM ||
  //     subscriptionTier === SubscriptionTier.BUSINESS ||
  //     subscriptionTier === SubscriptionTier.CORPORATE ||
  //     subscriptionTier === SubscriptionTier.ENTERPRISE
  //   ) {
  //     return {
  //       hasUltraProcessors: true,
  //       upgradeMessage: "",
  //     };
  //   }
  // }

  // Fallback - no access
  return {
    hasUltraProcessors: false,
    upgradeMessage: "Upgrade your plan to access this feature",
  };
}

/**
 * Check if Ultra Processors (ultra2x, ultra4x, ultra8x) are available
 */
export function canAccessUltraProcessors(
  currentPlan: PaymentPlan | null
): boolean {
  if (!currentPlan) return false;

  // Not on FREE or PAY_AS_YOU_GO
  if (
    currentPlan === PaymentPlan.FREE ||
    currentPlan === PaymentPlan.PAY_AS_YOU_GO
  ) {
    return false;
  }

  return true;
}

/**
 * Check if Ultra 8x Processor is available
 * Ultra 8x is not available on STARTER or INDIVIDUAL subscription tiers
 */
export function canAccessUltra8x(
  currentPlan: PaymentPlan | null,
  subscriptionTier?: SubscriptionTier | null
): boolean {
  if (!currentPlan) return false;

  // Not on FREE or PAY_AS_YOU_GO
  if (
    currentPlan === PaymentPlan.FREE ||
    currentPlan === PaymentPlan.PAY_AS_YOU_GO
  ) {
    return false;
  }

  // For SUBSCRIPTION STARTER/INDIVIDUAL tier, ultra8x is not available
  // if (
  //   currentPlan === PaymentPlan.SUBSCRIPTION &&
  //   (subscriptionTier === SubscriptionTier.STARTER ||
  //     subscriptionTier === SubscriptionTier.INDIVIDUAL)
  // ) {
  //   return false;
  // }

  return true;
}

/**
 * Get appropriate upgrade message for a feature
 */
export function getUpgradeMessage(
  feature: "ultra-processors" | "ultra8x" | "ultra4x",
  currentPlan: PaymentPlan | null,
  subscriptionTier?: SubscriptionTier | null
): string {
  if (!currentPlan) {
    return "Connect your wallet to access this feature";
  }

  switch (feature) {
    case "ultra-processors":
      if (currentPlan === PaymentPlan.FREE) {
        return "Upgrade to a paid plan to unlock Ultra Processors";
      }
      if (currentPlan === PaymentPlan.PAY_AS_YOU_GO) {
        return "Switch to a subscription or top-up plan to unlock Ultra Processors";
      }
      break;
    
    case "ultra4x":
      if (
        currentPlan === PaymentPlan.SUBSCRIPTION 
      ) {
        return "Upgrade to PREMIUM or higher plan to unlock Ultra 4x";
      }
      break;

    case "ultra8x":
      if (currentPlan === PaymentPlan.FREE) {
        return "Upgrade to a paid plan to unlock Ultra 8x";
      }
      if (currentPlan === PaymentPlan.PAY_AS_YOU_GO) {
        return "Switch to a subscription or top-up plan to unlock Ultra 8x";
      }
      if (
        currentPlan === PaymentPlan.SUBSCRIPTION 
      ) {
        return "Upgrade to PREMIUM or higher plan to unlock Ultra 8x";
      }
      break;
  }

  return "Upgrade your plan to access this feature";
}
