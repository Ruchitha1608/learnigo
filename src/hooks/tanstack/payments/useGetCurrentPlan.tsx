import { useQuery } from "@tanstack/react-query";
import { getCurrentPlanApi } from "@/service-apis/payment-api";

const useGetCurrentPlan = (walletAddress:string | undefined) => {
  return useQuery({
    queryKey: ["currentPlan",walletAddress],
    queryFn: async () => {
        if (!walletAddress) {
            return
        }
        return getCurrentPlanApi()
    },
    enabled: !!walletAddress,
    refetchOnWindowFocus: false,
    refetchInterval: 1000 * 60 * 2,
    staleTime: 1000 * 60 * 2, 
  });
};

export default useGetCurrentPlan;