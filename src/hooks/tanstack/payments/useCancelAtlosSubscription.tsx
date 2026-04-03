import { useMutation } from "@tanstack/react-query";
import { cancelAtlosSubscription } from "@/service-apis/payment-api";

const useCancelAtlosSubscription = () => {
  return useMutation({
    mutationFn: cancelAtlosSubscription,
  });
};

export default useCancelAtlosSubscription;
