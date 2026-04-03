import { useQuery } from "@tanstack/react-query";
import { getBookmarkedSessionsApi } from "@/service-apis/chat-sessions-api";
import { GetBookmarkedSessionsParams } from "@/types/chat-sessions";

interface UseGetBookmarkedSessionsParams extends GetBookmarkedSessionsParams {
  walletAddress?: string;
}

const useGetBookmarkedSessions = (params?: UseGetBookmarkedSessionsParams) => {
  const { walletAddress, ...apiParams } = params || {};
  
  return useQuery({
    queryKey: ["bookmarked-sessions", walletAddress, apiParams?.page, apiParams?.limit],
    queryFn: () => getBookmarkedSessionsApi(apiParams),
    enabled: !!walletAddress, // Only run query when user is authenticated
    refetchOnWindowFocus: true, // Refetch when returning to tab
    refetchOnMount: "always", // Always refetch when component mounts (page visits)
    staleTime: 30 * 1000, // 30 seconds - shorter cache time for bookmarks
    gcTime: 5 * 60 * 1000, // 5 minutes - keep in memory but allow refresh
  });
};

export default useGetBookmarkedSessions;