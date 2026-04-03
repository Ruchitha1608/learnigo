import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteShareLinkApi } from '@/service-apis/chat-sessions-api';
import { toast } from 'sonner';

interface UseDeleteShareLinkOptions {
  walletAddress?: string;
  onSuccess?: () => void;
  onError?: (error: Error) => void;
}

export const useDeleteShareLink = ({ 
  walletAddress, 
  onSuccess, 
  onError 
}: UseDeleteShareLinkOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteShareLinkApi,
    onSuccess: () => {
      // Invalidate relevant queries to refresh the data
      if (walletAddress) {
        queryClient.invalidateQueries({ queryKey: ['chat-sessions', walletAddress] });
        queryClient.invalidateQueries({ queryKey: ['bookmarked-sessions', walletAddress] });
      }
      // Invalidate session details to update share status in header
      queryClient.invalidateQueries({ queryKey: ['session-details'] });
      
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to delete share link');
      onError?.(error);
    },
  });
};

export default useDeleteShareLink;