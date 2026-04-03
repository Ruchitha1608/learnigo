import { useQuery } from "@tanstack/react-query";
import { getTopUpPlanDetailsApi } from "@/service-apis/payment-api";


const useGetTopUpPlanDetails = (walletAddress: string | undefined) => {
  return useQuery({
    queryKey: ["getTopUpPlanDetails", walletAddress],
      enabled: !!walletAddress,
    queryFn: async () => {
       if (!walletAddress) {
            return
        }
      return getTopUpPlanDetailsApi();
    },
    refetchOnWindowFocus: false,
  });
};

export default useGetTopUpPlanDetails;