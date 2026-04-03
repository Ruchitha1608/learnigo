import { useCallback, useState } from "react";
import { useGetChatSessions, useDeleteChatSession, useBookmarkSession, useUnbookmarkSession, useUpdateChatSession } from "@/hooks/tanstack/chat-sessions";
import { SearchType, ChatSession } from "@/types/chat-sessions";

interface UseChatSessionManagerProps {
  walletAddress?: string;
  currentSearchType?: SearchType;
  limit?: number;
  isUserAuthenticated?: boolean;
  pathname?: string;
}

export const useChatSessionManager = ({ walletAddress, currentSearchType, limit = 50, isUserAuthenticated = false, pathname }: UseChatSessionManagerProps) => {
  // Dialog states
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<{ id: string; title: string } | null>(null);
  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState(false);
  const [sessionToBookmark, setSessionToBookmark] = useState<{ id: string; title: string; isBookmarked: boolean } | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [sessionToEdit, setSessionToEdit] = useState<{ id: string; title: string } | null>(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [sessionToShare, setSessionToShare] = useState<{ id: string; title: string; sessionData?: ChatSession } | null>(null);

  // Fetch chat sessions
  const chatSessionsQuery = useGetChatSessions({
    walletAddress,
    searchType: currentSearchType,
    limit,
    isUserAuthenticated,
  });

  // Mutations
  const deleteChatSessionMutation = useDeleteChatSession({
    walletAddress,
    pathname,
    onSuccess: () => {
      setDeleteDialogOpen(false);
      setSessionToDelete(null);
    },
  });

  const bookmarkSessionMutation = useBookmarkSession({
    walletAddress,
    onSuccess: () => {
      setBookmarkDialogOpen(false);
      setSessionToBookmark(null);
    },
  });

  const unbookmarkSessionMutation = useUnbookmarkSession({
    walletAddress,
    onSuccess: () => {
      setBookmarkDialogOpen(false);
      setSessionToBookmark(null);
    },
  });

  const updateChatSessionMutation = useUpdateChatSession({
    walletAddress,
    onSuccess: () => {
      setEditDialogOpen(false);
      setSessionToEdit(null);
      setEditedTitle("");
    },
  });

  // Handlers
  const handleDeleteSession = useCallback((sessionId: string, sessionTitle: string) => {
    setSessionToDelete({ id: sessionId, title: sessionTitle });
    setDeleteDialogOpen(true);
  }, []);

  const handleToggleBookmark = useCallback((sessionId: string, sessionTitle: string, isBookmarked: boolean) => {
    if (isBookmarked) {
      setSessionToBookmark({ id: sessionId, title: sessionTitle, isBookmarked });
      setBookmarkDialogOpen(true);
    } else {
      bookmarkSessionMutation.mutate(sessionId);
    }
  }, [bookmarkSessionMutation]);

  const handleEditTitle = useCallback((sessionId: string, sessionTitle: string) => {
    setSessionToEdit({ id: sessionId, title: sessionTitle });
    setEditedTitle(sessionTitle || "");
    setEditDialogOpen(true);
  }, []);

  const handleShareSession = useCallback((sessionId: string, sessionTitle: string) => {
    // Find the session data to pass share information
    const sessionData = chatSessionsQuery.data?.sessions.find(s => s.sessionId === sessionId);
    setSessionToShare({ id: sessionId, title: sessionTitle, sessionData });
    setShareDialogOpen(true);
  }, [chatSessionsQuery.data?.sessions]);

  // Confirm actions
  const confirmEditTitle = useCallback(() => {
    if (sessionToEdit && editedTitle.trim() !== "") {
      updateChatSessionMutation.mutate({
        sessionId: sessionToEdit.id,
        data: { title: editedTitle.trim() }
      });
    }
  }, [updateChatSessionMutation, sessionToEdit, editedTitle]);

  const confirmRemoveBookmark = useCallback(() => {
    if (sessionToBookmark && sessionToBookmark.isBookmarked) {
      unbookmarkSessionMutation.mutate(sessionToBookmark.id);
    }
  }, [unbookmarkSessionMutation, sessionToBookmark]);

  const confirmDeleteSession = useCallback(() => {
    if (sessionToDelete) {
      deleteChatSessionMutation.mutate(sessionToDelete.id);
    }
  }, [deleteChatSessionMutation, sessionToDelete]);

  // Cancel actions
  const cancelDelete = useCallback(() => {
    setDeleteDialogOpen(false);
    setSessionToDelete(null);
  }, []);

  const cancelBookmark = useCallback(() => {
    setBookmarkDialogOpen(false);
    setSessionToBookmark(null);
  }, []);

  const cancelEdit = useCallback(() => {
    setEditDialogOpen(false);
    setSessionToEdit(null);
    setEditedTitle("");
  }, []);

  const cancelShare = useCallback(() => {
    setShareDialogOpen(false);
    setSessionToShare(null);
  }, []);

  return {
    // Data
    chatSessions: chatSessionsQuery.data?.sessions || [],
    isLoading: chatSessionsQuery.isLoading,
    error: chatSessionsQuery.error,
    pagination: chatSessionsQuery.data?.pagination,
    
    // Dialog states
    deleteDialog: {
      isOpen: deleteDialogOpen,
      session: sessionToDelete,
      isDeleting: deleteChatSessionMutation.isPending,
      onConfirm: confirmDeleteSession,
      onCancel: cancelDelete,
      onOpenChange: setDeleteDialogOpen,
    },
    
    bookmarkDialog: {
      isOpen: bookmarkDialogOpen,
      session: sessionToBookmark,
      isRemoving: unbookmarkSessionMutation.isPending,
      onConfirm: confirmRemoveBookmark,
      onCancel: cancelBookmark,
      onOpenChange: setBookmarkDialogOpen,
    },
    
    editDialog: {
      isOpen: editDialogOpen,
      session: sessionToEdit,
      title: editedTitle,
      isUpdating: updateChatSessionMutation.isPending,
      onTitleChange: setEditedTitle,
      onConfirm: confirmEditTitle,
      onCancel: cancelEdit,
      onOpenChange: setEditDialogOpen,
    },
    
    shareDialog: {
      isOpen: shareDialogOpen,
      session: sessionToShare,
      onCancel: cancelShare,
      onOpenChange: setShareDialogOpen,
    },
    
    // Actions
    handleDeleteSession,
    handleToggleBookmark,
    handleEditTitle,
    handleShareSession,
    
    // Mutation states
    isAnyMutationPending: 
      deleteChatSessionMutation.isPending || 
      bookmarkSessionMutation.isPending || 
      unbookmarkSessionMutation.isPending || 
      updateChatSessionMutation.isPending,
  };
};