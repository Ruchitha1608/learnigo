import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookmarkSessionApi } from "@/service-apis/chat-sessions-api";
import { toast } from "sonner";

interface UseBookmarkSessionParams {
  walletAddress?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

const useBookmarkSession = (params?: UseBookmarkSessionParams) => {
  const queryClient = useQueryClient();
  const { walletAddress, onSuccess, onError } = params || {};

  return useMutation({
    mutationFn: (sessionId: string) => bookmarkSessionApi(sessionId),
    onSuccess: () => {
      // Invalidate chat sessions queries to refresh the list
      queryClient.invalidateQueries({
        queryKey: ["chat-sessions", walletAddress]
      });
      
      // Also invalidate bookmarked sessions to include the newly bookmarked session
      queryClient.invalidateQueries({
        queryKey: ["bookmarked-sessions", walletAddress]
      });

      // Invalidate session details to update bookmark status in header
      queryClient.invalidateQueries({ queryKey: ['session-details'] });

      toast.success("Chat session bookmarked successfully");
      
      // Call custom onSuccess callback if provided
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error("Failed to bookmark chat session. Please try again.");
      
      // Call custom onError callback if provided
      onError?.(error);
    },
  });
};

export default useBookmarkSession;