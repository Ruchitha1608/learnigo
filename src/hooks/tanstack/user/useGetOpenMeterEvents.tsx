import { getOpenMeterEventsApi } from "@/service-apis/user-api";
// import { MeterType } from "@/types/payment"; // unused
import { EventType } from "@/types/usage";
import { useQuery } from "@tanstack/react-query";

const useGetFlexpriceEvents = (
  walletAddress: string | undefined,
  eventType: EventType,
) => {
  return useQuery({
    queryKey: ["openMeterEvents", walletAddress, eventType],
    queryFn: async () => {
      if (!walletAddress) return;
      return getOpenMeterEventsApi(eventType);
    },
    enabled: !!walletAddress && !!eventType,
    refetchOnWindowFocus: false,
  });
};

export default useGetFlexpriceEvents;
