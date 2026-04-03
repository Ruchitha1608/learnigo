import { useQuery } from "@tanstack/react-query";
import { getChatSessionsApi } from "@/service-apis/chat-sessions-api";
import { GetChatSessionsParams } from "@/types/chat-sessions";

interface UseGetChatSessionsParams extends GetChatSessionsParams {
  walletAddress?: string;
  isUserAuthenticated?: boolean;
}

const useGetChatSessions = (params?: UseGetChatSessionsParams) => {
  const { walletAddress, isUserAuthenticated = false, ...apiParams } = params || {};
  
  return useQuery({
    queryKey: ["chat-sessions", walletAddress, apiParams?.page, apiParams?.limit, apiParams?.searchType],
    queryFn: () => getChatSessionsApi(apiParams),
    enabled: !!walletAddress && isUserAuthenticated, // Only run query when user is authenticated
    refetchOnWindowFocus: false, // Don't refetch on window focus to avoid excessive requests
    refetchOnMount: true, // Refetch on mount to ensure fresh data when navigating routes
    staleTime: 30 * 1000, // 30 seconds - shorter stale time to ensure fresher data when navigating
    gcTime: 5 * 60 * 1000, // 5 minutes - keep in memory for better navigation performance
  });
};

export default useGetChatSessions;