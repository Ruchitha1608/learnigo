"use client";
import React, { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { useGetChatSessions } from "@/hooks/tanstack/chat-sessions";
import { SearchType, ChatSession } from "@/types/chat-sessions";
import { DeleteChatSessionDialog } from "@/components/sidebar/DeleteChatSessionDialog";
import { RemoveBookmarkDialog } from "@/components/sidebar/RemoveBookmarkDialog";
import { EditTitleDialog } from "@/components/sidebar/EditTitleDialog";
import { useChatSessionManager } from "@/hooks/useChatSessionManager";
import { ShareDialog } from "@/components/shared";
import useGetUser from "@/hooks/tanstack/user/useGetuser";
import { 
  SearchAndFilters, 
  ChatSessionTabs, 
  ChatSessionGrid 
} from "@/components/chat-history";

const searchTypeLabels: Record<SearchType, string> = {
  COURSE_GENERATION: "Course"
};

export default function ChatHistoryPage() {
  const searchParams = useSearchParams();
  const initialSearchType = searchParams.get('type') as SearchType | null;
  
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<'recent' | 'oldest'>('recent');
  const [page, setPage] = useState(1);
  const [selectedSearchType, setSelectedSearchType] = useState<SearchType | 'all'>(
    initialSearchType || 'all'
  );

  // Share dialog state
  const [shareDialog, setShareDialog] = useState({
    isOpen: false,
    sessionId: '',
    sessionTitle: '',
    sessionData: undefined as ChatSession | undefined
  });
  
  const { address: walletAddress } = useWalletConnection();

  // Get user data to ensure proper authentication
  const { data: userData, isLoading: isUserLoading } = useGetUser(walletAddress);
  const isUserAuthenticated = !isUserLoading && !!userData;

  // Get chat sessions with pagination
  const chatSessionsQuery = useGetChatSessions({
    walletAddress,
    searchType: selectedSearchType === 'all' ? undefined : selectedSearchType,
    limit: 12,
    page: page,
    isUserAuthenticated,
  });

  // Get dialog management functionality
  const {
    deleteDialog,
    bookmarkDialog,
    editDialog,
    handleDeleteSession,
    handleToggleBookmark,
    handleEditTitle,
    isAnyMutationPending,
  } = useChatSessionManager({
    walletAddress,
    currentSearchType: selectedSearchType === 'all' ? undefined : selectedSearchType,
    limit: 12,
    isUserAuthenticated,
  });

  const isLoading = chatSessionsQuery.isLoading;
  const error = chatSessionsQuery.error;
  const pagination = chatSessionsQuery.data?.pagination;

  // Reset to first page when filters change
  useEffect(() => {
    setPage(1);
  }, [selectedSearchType, searchQuery]);

  // Filter and sort sessions based on search query and sort preference
  const filteredAndSortedSessions = useMemo(() => {
    const chatSessions = chatSessionsQuery.data?.sessions || [];
    let filtered = chatSessions;

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(session => 
        (session.title || '').toLowerCase().includes(query) ||
        (session.searchType && searchTypeLabels[session.searchType as SearchType]?.toLowerCase().includes(query))
      );
    }

    // Sort sessions
    return filtered.sort((a, b) => {
      if (sortBy === 'recent') {
        return new Date(b.lastActivity).getTime() - new Date(a.lastActivity).getTime();
      } else {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
    });
  }, [chatSessionsQuery.data?.sessions, searchQuery, sortBy]);

  // Pagination handlers
  const handlePreviousPage = () => {
    setPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setPage(prev => Math.min(pagination?.pages || 1, prev + 1));
  };

  // Share handler
  const handleShare = (sessionId: string, sessionTitle: string) => {
    // Find the session data
    const sessionData = filteredAndSortedSessions.find(s => s.sessionId === sessionId);
    setShareDialog({
      isOpen: true,
      sessionId,
      sessionTitle,
      sessionData
    });
  };

  const handleCloseShareDialog = () => {
    setShareDialog({
      isOpen: false,
      sessionId: '',
      sessionTitle: '',
      sessionData: undefined
    });
  };

  if (!walletAddress) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-text-primary mb-2">Connect Your Wallet</h2>
          <p className="text-text-secondary">Please connect your wallet to view your chat history.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="flex flex-col gap-6 items-center justify-center px-6 py-16">
        <div className="flex flex-col gap-2 items-center justify-center text-center">
          <h1 className="text-[48px] font-poppins text-text-primary tracking-[-0.96px] leading-normal">
            Your Learning Journey.
          </h1>
          <div className="flex gap-2.5 items-center justify-center px-0.5 py-1">
            <p className="text-[22px] font-poppins text-text-secondary tracking-[-0.88px]">
              Revisit and continue your courses anytime.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="px-6 pb-16">
        <div className="max-w-355 mx-auto">
          {/* Search and Filters */}
          <SearchAndFilters
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sortBy={sortBy}
            onSortChange={setSortBy}
            totalCount={pagination?.total || 0}
          />

          {/* Search Type Filter Tabs and Grid */}
          <ChatSessionTabs
            selectedSearchType={selectedSearchType}
            onSearchTypeChange={setSelectedSearchType}
          >
            <ChatSessionGrid
              selectedSearchType={selectedSearchType}
              sessions={filteredAndSortedSessions}
              isLoading={isLoading}
              error={error}
              pagination={pagination}
              searchQuery={searchQuery}
              onEdit={handleEditTitle}
              onToggleBookmark={handleToggleBookmark}
              onDelete={handleDeleteSession}
              onShare={handleShare}
              isAnyMutationPending={isAnyMutationPending}
              onPreviousPage={handlePreviousPage}
              onNextPage={handleNextPage}
            />
          </ChatSessionTabs>
        </div>
      </section>

      {/* Dialogs */}
      <DeleteChatSessionDialog
        isOpen={deleteDialog.isOpen}
        sessionTitle={deleteDialog.session?.title || ""}
        isDeleting={deleteDialog.isDeleting}
        onConfirm={deleteDialog.onConfirm}
        onCancel={deleteDialog.onCancel}
        onOpenChange={deleteDialog.onOpenChange}
      />

      <RemoveBookmarkDialog
        isOpen={bookmarkDialog.isOpen}
        sessionTitle={bookmarkDialog.session?.title || ""}
        isRemoving={bookmarkDialog.isRemoving}
        onConfirm={bookmarkDialog.onConfirm}
        onCancel={bookmarkDialog.onCancel}
        onOpenChange={bookmarkDialog.onOpenChange}
      />

      <EditTitleDialog
        isOpen={editDialog.isOpen}
        title={editDialog.title}
        onTitleChange={editDialog.onTitleChange}
        onConfirm={editDialog.onConfirm}
        onCancel={editDialog.onCancel}
        onOpenChange={editDialog.onOpenChange}
        isUpdating={editDialog.isUpdating}
      />

      <ShareDialog
        isOpen={shareDialog.isOpen}
        onClose={handleCloseShareDialog}
        sessionId={shareDialog.sessionId}
        sessionTitle={shareDialog.sessionTitle}
        sessionData={shareDialog.sessionData}
      />
    </div>
  );
}