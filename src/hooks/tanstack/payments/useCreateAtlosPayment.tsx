import { useMutation } from "@tanstack/react-query";
import { createAtlosPayment } from "@/service-apis/payment-api";
import {type AtlosPaymentRequest } from "@/types/payment";

const useCreateAtlosPayment = () => {
  return useMutation({
    mutationFn: (params: AtlosPaymentRequest) => createAtlosPayment(params),
  });
};

export default useCreateAtlosPayment;
