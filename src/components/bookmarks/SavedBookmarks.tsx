"use client";
import React, { useState, useMemo } from "react";
import { SearchAndSort } from "./SearchAndSort";
import { BookmarkCard } from "./BookmarkCard";
import { BookmarkCardSkeleton } from "./BookmarkCardSkeleton";
import { RemoveBookmarkDialog } from "./RemoveBookmarkDialog";
import { DeleteChatDialog } from "./DeleteChatDialog";
import { BookmarkOptionsDropdown } from "./BookmarkOptionsDropdown";
import { EditTitleDialog } from "./EditTitleDialog";
import { ShareDialog } from "@/components/shared";
import { filterAndSortBookmarks } from "./bookmarks.utils";
import { cn } from "@/lib/utils";
import { useGetBookmarkedSessions, useUnbookmarkSession, useDeleteChatSession, useUpdateChatSession } from "@/hooks/tanstack/chat-sessions";
import { ChatSession } from "@/types/chat-sessions";
import Pagination from "@/components/Pagination";
import { useWalletConnection } from "@/hooks/useWalletConnection";

interface SavedBookmarksProps {
  className?: string;
}

export const SavedBookmarks: React.FC<SavedBookmarksProps> = ({ 
  className 
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [currentPage, setCurrentPage] = useState(1);
  const [isRemoveDialogOpen, setIsRemoveDialogOpen] = useState(false);
  const [sessionToUnbookmark, setSessionToUnbookmark] = useState<string | null>(null);
  const [bookmarkTitleToRemove, setBookmarkTitleToRemove] = useState<string>("");
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState<string | null>(null);
  const [chatTitleToDelete, setChatTitleToDelete] = useState<string>("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [sessionToEdit, setSessionToEdit] = useState<string | null>(null);
  const [editedTitle, setEditedTitle] = useState<string>("");
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [sessionToShare, setSessionToShare] = useState<string>("");
  const [shareSessionTitle, setShareSessionTitle] = useState<string>("");
  const [shareSessionData, setShareSessionData] = useState<ChatSession | undefined>(undefined);
  const pageSize = 20;

  // Get wallet address for authentication
  const { address: walletAddress } = useWalletConnection();

  // Fetch bookmarked sessions from API
  const { 
    data: bookmarksResponse, 
    isLoading, 
    error, 
    refetch 
  } = useGetBookmarkedSessions({
    walletAddress,
    page: currentPage,
    limit: pageSize
  });

  // Unbookmark mutation
  const unbookmarkMutation = useUnbookmarkSession({
    walletAddress,
    onSuccess: () => {
      setIsRemoveDialogOpen(false);
      setSessionToUnbookmark(null);
      setBookmarkTitleToRemove("");
    },
  });
  
  // Delete chat mutation
  const deleteChatMutation = useDeleteChatSession({
    walletAddress,
    onSuccess: () => {
      setIsDeleteDialogOpen(false);
      setSessionToDelete(null);
      setChatTitleToDelete("");
    },
  });

  // Update chat session mutation
  const updateChatMutation = useUpdateChatSession({
    walletAddress,
    onSuccess: () => {
      setIsEditDialogOpen(false);
      setSessionToEdit(null);
      setEditedTitle("");
    },
  });

  // Convert API data to compatible format and filter/sort
  const filteredAndSortedBookmarks = useMemo(() => {
    const sessionsData = bookmarksResponse?.sessions || [];
    return filterAndSortBookmarks(sessionsData, searchQuery, sortBy);
  }, [bookmarksResponse?.sessions, searchQuery, sortBy]);

  const handleRemoveBookmarkClick = (sessionId: string, bookmarkTitle: string) => {
    setSessionToUnbookmark(sessionId);
    setBookmarkTitleToRemove(bookmarkTitle);
    setIsRemoveDialogOpen(true);
  };

  const handleDeleteChatClick = (sessionId: string, chatTitle: string) => {
    setSessionToDelete(sessionId);
    setChatTitleToDelete(chatTitle);
    setIsDeleteDialogOpen(true);
  };

  const handleEditTitleClick = (sessionId: string, currentTitle: string) => {
    setSessionToEdit(sessionId);
    setEditedTitle(currentTitle || "");
    setIsEditDialogOpen(true);
  };

  const handleShareClick = (sessionId: string, sessionTitle: string) => {
    // Find the session data
    const sessionData = bookmarksResponse?.sessions.find(s => s.sessionId === sessionId);
    setSessionToShare(sessionId);
    setShareSessionTitle(sessionTitle);
    setShareSessionData(sessionData);
    setIsShareDialogOpen(true);
  };

  const handleCloseShareDialog = () => {
    setIsShareDialogOpen(false);
    setSessionToShare("");
    setShareSessionTitle("");
    setShareSessionData(undefined);
  };

  const handleConfirmRemove = () => {
    if (sessionToUnbookmark) {
      unbookmarkMutation.mutate(sessionToUnbookmark, {
        onSuccess: () => {
          setIsRemoveDialogOpen(false);
          setSessionToUnbookmark(null);
          setBookmarkTitleToRemove("");
        },
        onError: () => {
          // Keep dialog open on error so user can try again
        }
      });
    }
  };

  const handleConfirmDelete = () => {
    if (sessionToDelete) {
      deleteChatMutation.mutate(sessionToDelete);
    }
  };

  const handleCancelRemove = () => {
    setIsRemoveDialogOpen(false);
    setSessionToUnbookmark(null);
    setBookmarkTitleToRemove("");
  };

  const handleCancelDelete = () => {
    setIsDeleteDialogOpen(false);
    setSessionToDelete(null);
    setChatTitleToDelete("");
  };

  const handleConfirmEdit = () => {
    if (sessionToEdit && editedTitle.trim() !== "") {
      updateChatMutation.mutate({
        sessionId: sessionToEdit,
        data: { title: editedTitle.trim() }
      });
    }
  };

  const handleCancelEdit = () => {
    setIsEditDialogOpen(false);
    setSessionToEdit(null);
    setEditedTitle("");
  };



  // Not connected state
  if (!walletAddress) {
    return (
      <div className={cn("flex flex-col gap-[30px] items-center w-full", className)}>
        <SearchAndSort
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalCount={0}
        />
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-[18px] font-poppins text-text-secondary">
            Connect your wallet to view bookmarks
          </p>
          <p className="text-[14px] font-poppins text-text-muted mt-2">
            Sign in to access your saved research sessions
          </p>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <div className={cn("flex flex-col gap-[30px] items-center w-full", className)}>
        <SearchAndSort
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalCount={0}
        />
        {/* Skeleton Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 w-full max-w-[1420px] px-[10px]">
          {Array.from({ length: 8 }).map((_, index) => (
            <BookmarkCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className={cn("flex flex-col gap-[30px] items-center w-full", className)}>
        <SearchAndSort
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalCount={0}
        />
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-[18px] font-poppins text-red-500">
            Failed to load bookmarks
          </p>
          <p className="text-[14px] font-poppins text-text-muted mt-2">
            {error instanceof Error ? error.message : "An unexpected error occurred"}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-[30px] items-center w-full", className)}>
      {/* Search and Sort Header */}
      <SearchAndSort
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        sortBy={sortBy}
        onSortChange={setSortBy}
        totalCount={bookmarksResponse?.pagination.total || filteredAndSortedBookmarks.length}
      />
      
      {/* Bookmarks Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 w-full max-w-[1420px] px-[10px]">
        {filteredAndSortedBookmarks.map((bookmark) => {
          const session = bookmarksResponse?.sessions.find(s => s.id === bookmark.id);

          const optionsDropdown = (
            <BookmarkOptionsDropdown
              onEditClick={() => session && handleEditTitleClick(session.sessionId, bookmark.title)}
              onRemoveClick={() => session && handleRemoveBookmarkClick(session.sessionId, bookmark.title)}
              onDeleteClick={() => session && handleDeleteChatClick(session.sessionId, bookmark.title)}
              onShareClick={() => session && handleShareClick(session.sessionId, bookmark.title)}
              sessionData={session}
              isEditing={updateChatMutation.isPending}
              isRemoving={unbookmarkMutation.isPending}
              isDeleting={deleteChatMutation.isPending}
            />
          );

          return (
            <BookmarkCard
              key={bookmark.id}
              title={bookmark.title}
              description={bookmark.description}
              date={bookmark.date}
              sessionId={session?.sessionId || ''}
              searchType={session?.searchType || null}
              optionsContent={optionsDropdown}
              className="w-full max-w-[340px] mx-auto"
            />
          );
        })}
      </div>
      
      {/* Empty State */}
      {filteredAndSortedBookmarks.length === 0 && !searchQuery.trim() && (
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-[18px] font-poppins text-text-secondary">
            No bookmarked sessions yet
          </p>
          <p className="text-[14px] font-poppins text-text-muted mt-2">
            Start exploring and bookmark your favorite research sessions!
          </p>
        </div>
      )}
      
      {/* Search No Results */}
      {filteredAndSortedBookmarks.length === 0 && searchQuery.trim() && (
        <div className="flex flex-col items-center justify-center py-16">
          <p className="text-[18px] font-poppins text-text-secondary">
            No bookmarks found for &quot;{searchQuery}&quot;
          </p>
          <p className="text-[14px] font-poppins text-text-muted mt-2">
            Try adjusting your search terms
          </p>
        </div>
      )}

      {/* Pagination - if needed for large datasets */}
      {bookmarksResponse?.pagination && bookmarksResponse.pagination.pages > 1 && (
        <div className="mt-8 w-full max-w-[1420px]">
          <Pagination
            currentPage={currentPage}
            totalPages={bookmarksResponse.pagination.pages}
            nextPage={() => setCurrentPage(prev => prev + 1)}
            prevPage={() => setCurrentPage(prev => Math.max(1, prev - 1))}
          />
        </div>
      )}

      {/* Remove Bookmark Confirmation Dialog */}
      <RemoveBookmarkDialog
        isOpen={isRemoveDialogOpen}
        bookmarkTitle={bookmarkTitleToRemove}
        isRemoving={unbookmarkMutation.isPending}
        onConfirm={handleConfirmRemove}
        onCancel={handleCancelRemove}
        onOpenChange={setIsRemoveDialogOpen}
      />

      {/* Delete Chat Confirmation Dialog */}
      <DeleteChatDialog
        isOpen={isDeleteDialogOpen}
        chatTitle={chatTitleToDelete}
        isDeleting={deleteChatMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        onOpenChange={setIsDeleteDialogOpen}
      />

      {/* Edit Title Dialog */}
      <EditTitleDialog
        isOpen={isEditDialogOpen}
        title={editedTitle}
        onTitleChange={setEditedTitle}
        onConfirm={handleConfirmEdit}
        onCancel={handleCancelEdit}
        onOpenChange={setIsEditDialogOpen}
        isUpdating={updateChatMutation.isPending}
      />

      {/* Share Dialog */}
      <ShareDialog
        isOpen={isShareDialogOpen}
        onClose={handleCloseShareDialog}
        sessionId={sessionToShare}
        sessionTitle={shareSessionTitle}
        sessionData={shareSessionData}
      />
    </div>
  );
};

export default SavedBookmarks;