import { useQuery } from "@tanstack/react-query";

import { getCreditsApi } from "@/service-apis/payment-api";
const useGetUserCredits = (walletAddress: string | undefined, type: "total" | "usage" = "total") => {
  return useQuery({
    queryKey: ["userCredits", walletAddress, type],
    queryFn: async () => {
      if (!walletAddress) return;
      return getCreditsApi(type);
    },
    enabled: !!walletAddress,
    refetchOnWindowFocus: false,
  });
};

export default useGetUserCredits;