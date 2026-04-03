import { useMutation } from "@tanstack/react-query";
import { listAtlosAssets } from "@/service-apis/payment-api";
import { AtlosAssetListRequest } from "@/types/payment";

const useListAtlosAssets = () => {
  return useMutation({
    mutationFn: (params: AtlosAssetListRequest) => listAtlosAssets(params),
  });
};

export default useListAtlosAssets;
