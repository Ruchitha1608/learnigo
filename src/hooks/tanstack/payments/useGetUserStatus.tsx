import { useQuery } from "@tanstack/react-query";
import { getUserStatusApi } from "@/service-apis/payment-api";

const useGetUserStatus = (walletAddress: string | undefined) => {

  return useQuery({
    queryKey: ["getUserStatus", walletAddress],
    enabled: !!walletAddress,
    queryFn: async () => {
      if (!walletAddress) {
        return
      }
      return getUserStatusApi();
    },
    refetchOnWindowFocus: false,
  });
};

export default useGetUserStatus;