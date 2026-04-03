import { useMutation } from "@tanstack/react-query";
import { createSubscription } from "@/service-apis/payment-api";
import { BillingFrequency, BillingPeriod, SubscriptionTier } from "@/types/payment";

const useCreateSubscription = () => {
  return useMutation({
    mutationFn: ({
      subscriptionTier,
      billingPeriod,
      subscriptionRefId,
      invoiceId,
      isUpgrade,
    }: {
      subscriptionTier: SubscriptionTier;
      billingPeriod: BillingPeriod;
      subscriptionRefId?: string;
      invoiceId?: string;
      isUpgrade?: boolean;
    }) =>
      createSubscription({
        subscriptionTier,
        billingPeriod,
        subscriptionRefId,
        invoiceId,
        isUpgrade,
      }),
  });
};

export default useCreateSubscription;
