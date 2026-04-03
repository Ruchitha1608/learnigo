"use client";
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Share2, Copy, CheckCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { env } from '@/env';
import { useCreateShareLink, useDeleteShareLink } from '@/hooks/tanstack/chat-sessions';
import { ChatSession, ChatSessionWithMessages } from '@/types/chat-sessions';
import { useWalletConnection } from '@/hooks/useWalletConnection';

interface ShareDialogProps {
  isOpen: boolean;
  onClose: () => void;
  sessionId: string;
  sessionTitle: string;
  sessionData?: ChatSession | ChatSessionWithMessages | Pick<ChatSession, 'isShared' | 'shareUrl'> & Partial<Pick<ChatSession, 'shareViewCount' | 'lastSharedViewAt'>>; // Allow both types and partial
  onShared?: (shareUrl: string) => void; // Callback when session is successfully shared with the URL
  onUnshared?: () => void; // Callback when share link is disabled
}

export const ShareDialog: React.FC<ShareDialogProps> = ({
  isOpen,
  onClose,
  sessionId,
  sessionTitle,
  sessionData,
  onShared,
  onUnshared,
}) => {
  const { address: walletAddress } = useWalletConnection();
  
  const [shareUrl, setShareUrl] = useState<string>('');
  const [isCopied, setIsCopied] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);

  // Mutations
  const createShareMutation = useCreateShareLink({
    walletAddress,
    onSuccess: (response) => {
      const url = `${env.NEXT_PUBLIC_APP_URL}/shared/${response.shareToken}`;
      setShareUrl(url);
      setHasGenerated(true);
      toast.success('Share link generated successfully!');
      onShared?.(url); // Call the callback with the URL when share is successful
    },
  });

  const deleteShareMutation = useDeleteShareLink({
    walletAddress,
    onSuccess: () => {
      setShareUrl('');
      setHasGenerated(false);
      toast.success('Share link disabled successfully!');
      onUnshared?.(); // Call the callback when share link is deleted
    },
  });

  // Check if session is already shared and set the initial state
  useEffect(() => {
    if (sessionData?.isShared && sessionData.shareUrl) {
      setShareUrl(sessionData.shareUrl);
      setHasGenerated(true);
    } else {
      setShareUrl('');
      setHasGenerated(false);
    }
  }, [sessionData]);

  const generateShareLink = () => {
    createShareMutation.mutate(sessionId);
  };

  const deleteShareLink = () => {
    deleteShareMutation.mutate(sessionId);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setIsCopied(true);
      toast.success('Link copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      toast.error('Failed to copy link to clipboard.');
    }
  };

  const handleClose = () => {
    // Reset state when not already shared
    if (!sessionData?.isShared) {
      setShareUrl('');
      setHasGenerated(false);
    }
    setIsCopied(false);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Share Chat Session
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="text-sm text-muted-foreground mb-2">
              {hasGenerated 
                ? `Public share link for "${sessionTitle}". Anyone with this link can view the conversation.`
                : `Create a public share link for "${sessionTitle}". Anyone with this link can view the conversation.`
              }
            </p>
            <div className="bg-muted/50 p-3 rounded-md">
              <h4 className="font-medium text-sm mb-2">What gets shared:</h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• All messages in the conversation</li>
                <li>• Research results and findings</li>
                <li>• Session metadata (title, type, creation date)</li>
              </ul>
            </div>
          </div>

          {!hasGenerated ? (
            <Button
              onClick={generateShareLink}
              disabled={createShareMutation.isPending}
              className="w-full text-white"
            >
              {createShareMutation.isPending ? 'Generating...' : 'Generate Share Link'}
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Input
                  value={shareUrl}
                  readOnly
                  className="flex-1"
                  placeholder="Share link will appear here"
                />
                <Button
                  onClick={copyToClipboard}
                  variant="outline"
                  size="icon"
                  className="shrink-0"
                >
                  {isCopied ? (
                    <CheckCheck className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

            {sessionData?.shareViewCount !== undefined && (
                <div className="text-xs text-muted-foreground">
                  {sessionData.lastSharedViewAt && (
                    <span className="ml-2">
                      Last viewed: {new Date(sessionData.lastSharedViewAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              )}
              <div className="flex gap-2">
                <Button 
                  onClick={deleteShareLink}
                  disabled={deleteShareMutation.isPending}
                  className="flex-1 text-white"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {deleteShareMutation.isPending ? 'Disabling...' : 'Disable Sharing'}
                </Button>
                <Button onClick={copyToClipboard} className="flex-1 text-white">
                  {isCopied ? 'Copied!' : 'Copy Link'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
