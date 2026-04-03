import { useQuery } from "@tanstack/react-query";
import { getUserApi } from "../../../service-apis/user-api";

const useGetUser = (walletAddress: string | undefined) => {
  return useQuery({
    queryKey: ["user", walletAddress],
    queryFn: getUserApi,
    enabled: !!walletAddress,
    refetchOnWindowFocus: false,
  });
};

export default useGetUser;
