import { useQuery } from "@tanstack/react-query";
import { getPendingPaymentAmt } from "@/service-apis/payment-api";

const useGetPendingPayment = (walletAddress:string | undefined) => {
  return useQuery({
    queryKey: ["getpendingamount",walletAddress],
      enabled: !!walletAddress,
      queryFn: async () => {
        if (!walletAddress) {
            return
        }
        return getPendingPaymentAmt();
      },
    refetchOnWindowFocus: false,
  });
};

export default useGetPendingPayment;