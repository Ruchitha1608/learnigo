import { useMutation } from "@tanstack/react-query";
import { createPayInApi } from "../../../service-apis/customer-api";

const useCreatePayIn = (options = {}) => {
  return useMutation({
    mutationFn: createPayInApi,
    ...options,
  });
};

export default useCreatePayIn;
