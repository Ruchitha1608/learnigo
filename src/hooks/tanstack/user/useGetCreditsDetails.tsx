import { useQuery } from "@tanstack/react-query";
import { getCreditsDetailsApi } from "../../../service-apis/user-api";

const useGetCreditsDetails = (walletAddress: string | undefined) => {
  return useQuery({
    queryKey: ["creditsDetails", walletAddress],
    queryFn: async () => {
      if (!walletAddress) return;
      return getCreditsDetailsApi();
    },
    enabled: !!walletAddress,
    refetchOnWindowFocus: false,
  });
};

export default useGetCreditsDetails;
