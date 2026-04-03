import { useQuery } from "@tanstack/react-query";
import { getCustomerBalanceAndApprovalApi } from "../../../service-apis/customer-api";

const useGetCustomerBalanceAndApproval = (
  walletAddress: string | undefined,
) => {
  return useQuery({
    queryKey: ["customerBalanceAndApproval", walletAddress],
    enabled: !!walletAddress,
    queryFn: async () => {
      if (!walletAddress) {
        return;
      }
      return getCustomerBalanceAndApprovalApi();
    },

    refetchOnWindowFocus: false,
  });
};

export default useGetCustomerBalanceAndApproval;
