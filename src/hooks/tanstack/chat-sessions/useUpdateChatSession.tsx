import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateChatSessionApi } from "@/service-apis/chat-sessions-api";
import { toast } from "sonner";

interface UpdateChatSessionParams {
  title: string;
}

interface UseUpdateChatSessionParams {
  walletAddress?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

const useUpdateChatSession = (params?: UseUpdateChatSessionParams) => {
  const queryClient = useQueryClient();
  const { walletAddress, onSuccess, onError } = params || {};

  return useMutation({
    mutationFn: ({ sessionId, data }: { sessionId: string; data: UpdateChatSessionParams }) => 
      updateChatSessionApi(sessionId, data),
    onSuccess: () => {
      // Invalidate chat sessions queries to refresh the list
      queryClient.invalidateQueries({
        queryKey: ["chat-sessions", walletAddress]
      });
      
      // Also invalidate bookmarked sessions in case the updated session was bookmarked
      queryClient.invalidateQueries({
        queryKey: ["bookmarked-sessions", walletAddress]
      });

      // Invalidate session details to update title in header
      queryClient.invalidateQueries({ queryKey: ['session-details'] });

      toast.success("Chat title updated successfully");
      
      // Call custom onSuccess callback if provided
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error("Failed to update chat title. Please try again.");
      
      // Call custom onError callback if provided
      onError?.(error);
    },
  });
};

export default useUpdateChatSession;