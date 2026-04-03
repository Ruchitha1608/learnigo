import { useQuery } from "@tanstack/react-query";
import { getLifeTimeCreditsApi } from "@/service-apis/payment-api";

const useGetLifeTimeCredits = (walletAddress: string | undefined) => {
  return useQuery({
    queryKey: ["getLifeTimeCredits", walletAddress],
    enabled: !!walletAddress,
    queryFn: async () => {
      if (!walletAddress) return;
      return getLifeTimeCreditsApi();
    },
    refetchOnWindowFocus: false,
  });
};

export default useGetLifeTimeCredits;