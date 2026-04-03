import { useMutation, useQueryClient } from "@tanstack/react-query";
import { unbookmarkSessionApi } from "@/service-apis/chat-sessions-api";
import { toast } from "sonner";

interface UseUnbookmarkSessionParams {
  walletAddress?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

const useUnbookmarkSession = (params?: UseUnbookmarkSessionParams) => {
  const queryClient = useQueryClient();
  const { walletAddress, onSuccess, onError } = params || {};

  return useMutation({
    mutationFn: (sessionId: string) => unbookmarkSessionApi(sessionId),
    onSuccess: () => {
      // Invalidate chat sessions queries to refresh the list
      queryClient.invalidateQueries({
        queryKey: ["chat-sessions", walletAddress]
      });
      
      // Invalidate and refetch bookmarked sessions to update the list
      queryClient.invalidateQueries({
        queryKey: ["bookmarked-sessions", walletAddress]
      });

      // Invalidate session details to update bookmark status in header
      queryClient.invalidateQueries({ queryKey: ['session-details'] });
      
      toast.success("Bookmark removed successfully");
      
      // Call custom onSuccess callback if provided
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error("Failed to remove bookmark. Please try again.");
      
      // Call custom onError callback if provided
      onError?.(error);
    }
  });
};

export default useUnbookmarkSession;