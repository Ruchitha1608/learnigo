import { useQuery } from "@tanstack/react-query";
import { getUserCreditsApi } from "../../../service-apis/user-api";

const useGetUserCredits = (
  walletAddress: string | undefined,
  type: "total" | "usage" = "total",
) => {
  return useQuery({
    queryKey: ["userCredits", walletAddress, type],
    queryFn: async () => {
      if (!walletAddress) return;
      return getUserCreditsApi(type);
    },
    enabled: !!walletAddress,
    refetchOnWindowFocus: false,
  });
};

export default useGetUserCredits;
