import { useMutation } from "@tanstack/react-query";
import { cancelSubscriptionApi } from "@/service-apis/payment-api";

const useCancelSubscription = () => {
  return useMutation({
    mutationFn: cancelSubscriptionApi,
  });
};

export default useCancelSubscription;