import { useMutation } from "@tanstack/react-query";
import { createAtlosInvoice } from "@/service-apis/payment-api";
import {type AtlosInvoiceRequest } from "@/types/payment";

const useCreateAtlosInvoice = () => {
  return useMutation({
    mutationFn: (params: AtlosInvoiceRequest) => createAtlosInvoice(params),
  });
};

export default useCreateAtlosInvoice;
