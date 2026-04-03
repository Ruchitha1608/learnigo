import { useMutation } from "@tanstack/react-query";
import { createCustomerApi } from "../../../service-apis/customer-api";

const useCreateCustomer = () => {
  return useMutation({
    mutationFn: ({
      authorizationSignature,
      customerRefId,
      tokenAddress,
      networkId,
    }: {
      authorizationSignature: string;
      customerRefId: string;
      tokenAddress: string;
      networkId: number;
    }) =>
      createCustomerApi({
        authorizationSignature,
        customerRefId,
        tokenAddress,
        networkId,
      }),
  });
};

export default useCreateCustomer;
