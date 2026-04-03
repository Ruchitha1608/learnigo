import { useQuery } from '@tanstack/react-query';
import { getChatSessionDetailsApi } from '@/service-apis/chat-sessions-api';

interface UseGetSessionDetailsParams {
  sessionId: string;
  enabled?: boolean;
}

const useGetSessionDetails = ({ sessionId, enabled = true }: UseGetSessionDetailsParams) => {
  return useQuery({
    queryKey: ['session-details', sessionId],
    queryFn: () => getChatSessionDetailsApi(sessionId),
    enabled: enabled && !!sessionId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
  });
};

export default useGetSessionDetails;