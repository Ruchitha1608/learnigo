import { switchBackToSubscriptionApi } from "@/service-apis/payment-api";
import { useMutation } from "@tanstack/react-query";

export const useSwitchBackToSubscription = () => {
    return useMutation({
        mutationFn: switchBackToSubscriptionApi,
    })
};
    