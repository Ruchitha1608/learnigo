import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createShareLinkApi } from '@/service-apis/chat-sessions-api';
import { ShareLinkResponse } from '@/types/chat-sessions';
import { toast } from 'sonner';

interface UseCreateShareLinkOptions {
  walletAddress?: string;
  onSuccess?: (data: ShareLinkResponse) => void;
  onError?: (error: Error) => void;
}

export const useCreateShareLink = ({ 
  walletAddress, 
  onSuccess, 
  onError 
}: UseCreateShareLinkOptions = {}) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createShareLinkApi,
    onSuccess: (data) => {
      // Invalidate relevant queries to refresh the data
      if (walletAddress) {
        queryClient.invalidateQueries({ queryKey: ['chat-sessions', walletAddress] });
        queryClient.invalidateQueries({ queryKey: ['bookmarked-sessions', walletAddress] });
      }
      // Invalidate session details to update share status in header
      queryClient.invalidateQueries({ queryKey: ['session-details'] });
      
      onSuccess?.(data);
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create share link');
      onError?.(error);
    },
  });
};

export default useCreateShareLink;