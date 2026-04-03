import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteChatSessionApi } from "@/service-apis/chat-sessions-api";
import { toast } from "sonner";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

interface UseDeleteChatSessionParams {
  walletAddress?: string;
  pathname?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

const useDeleteChatSession = (params?: UseDeleteChatSessionParams) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const currentPathname = usePathname();
  const searchParams = useSearchParams();
  const { walletAddress, pathname, onSuccess, onError } = params || {};

  return useMutation({
    mutationFn: (sessionId: string) => deleteChatSessionApi(sessionId),
    onSuccess: (data, sessionId) => {
      // Use provided pathname or get from hook
      const pathToCheck = pathname || currentPathname;
      
      // Check if the deleted session is currently open
      // For routes with session in query param (e.g., /?session=xxx)
      const currentSessionId = searchParams.get('session') || searchParams.get('sessionId');
      const isCurrentSessionDeleted = currentSessionId === sessionId;
      
      // For routes with session in path (e.g., /chat/session-id)
      const isInPath = pathToCheck && pathToCheck.includes(sessionId);
      
      if (isCurrentSessionDeleted || isInPath) {
        // Navigate to home page
        router.push('/');
      }
      
      // Invalidate chat sessions queries to refresh the list
      queryClient.invalidateQueries({
        queryKey: ["chat-sessions", walletAddress]
      });
      
      // Also invalidate bookmarked sessions in case the deleted session was bookmarked
      queryClient.invalidateQueries({
        queryKey: ["bookmarked-sessions", walletAddress]
      });

      toast.success("Chat session deleted successfully");
      
      // Call custom onSuccess callback if provided
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error("Failed to delete chat session. Please try again.");
      
      // Call custom onError callback if provided
      onError?.(error);
    },
  });
};

export default useDeleteChatSession;