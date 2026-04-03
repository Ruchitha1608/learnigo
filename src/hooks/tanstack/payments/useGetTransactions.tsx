import { useQuery } from "@tanstack/react-query";
import { getTransactionsApi } from "@/service-apis/payment-api";

const useGetTransactions = (walletAddress: string | undefined) => {
  return useQuery({
    queryKey: ["getTransactions", walletAddress],
      enabled: !!walletAddress,
    queryFn: async () => {
       if (!walletAddress) {
            return
        }
      return getTransactionsApi();
    },
    refetchOnWindowFocus: false,
  });
};
  
export default useGetTransactions;