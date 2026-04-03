import { useQuery } from "@tanstack/react-query";
import { getSubscriptionPlanDetailsApi } from "@/service-apis/payment-api";


const useGetSubscriptionPlanDetails = (walletAddress: string | undefined) => {
  return useQuery({
    queryKey: ["getSubscriptionPlanDetails", walletAddress],
    enabled: !!walletAddress,
    queryFn: async () => {
      if (!walletAddress) {
        return;
      }
      return getSubscriptionPlanDetailsApi();
    },
    refetchOnWindowFocus: false,
  });
};

export default useGetSubscriptionPlanDetails;