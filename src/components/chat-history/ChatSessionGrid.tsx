import React from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TabsContent } from "@/components/ui/tabs";
import { ChatSession, SearchType, Pagination } from "@/types/chat-sessions";
import { ChatSessionCard } from "./ChatSessionCard";
import { ChatSessionSkeleton } from "./ChatSessionSkeleton";

const searchTypeLabels: Record<SearchType, string> = {
  COURSE_GENERATION: "Course Generation"
};

interface ChatSessionGridProps {
  selectedSearchType: SearchType | 'all';
  sessions: ChatSession[];
  isLoading: boolean;
  error: Error | null;
  pagination?: Pagination;
  searchQuery: string;
  onEdit: (sessionId: string, title: string) => void;
  onToggleBookmark: (sessionId: string, title: string, isBookmarked: boolean) => void;
  onDelete: (sessionId: string, title: string) => void;
  onShare: (sessionId: string, title: string) => void;
  isAnyMutationPending: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

export const ChatSessionGrid: React.FC<ChatSessionGridProps> = ({
  selectedSearchType,
  sessions,
  isLoading,
  error,
  pagination,
  searchQuery,
  onEdit,
  onToggleBookmark,
  onDelete,
  onShare,
  isAnyMutationPending,
  onPreviousPage,
  onNextPage
}) => {
  const getEmptyMessage = () => {
    if (searchQuery.trim()) {
      return "No chat sessions found matching your search.";
    }
    if (selectedSearchType !== 'all') {
      return `No ${searchTypeLabels[selectedSearchType as SearchType]} sessions yet.`;
    }
    return "No chat sessions yet. Start a conversation to see your history here.";
  };

  return (
    <TabsContent value={selectedSearchType} className="mt-6">
      {/* Loading State */}
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <ChatSessionSkeleton key={i} />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="text-center py-12">
          <div className="text-destructive mb-2">Failed to load chat sessions</div>
          <p className="text-text-muted">Please try refreshing the page.</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && sessions.length === 0 && (
        <div className="text-center py-12">
          <MessageSquare className="w-16 h-16 text-text-muted mx-auto mb-4" />
          <h3 className="text-lg font-medium text-text-primary mb-2">
            {searchQuery.trim() ? "No Results Found" : "No Chat Sessions"}
          </h3>
          <p className="text-text-muted max-w-md mx-auto">
            {getEmptyMessage()}
          </p>
        </div>
      )}

      {/* Chat Sessions Grid */}
      {!isLoading && !error && sessions.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {sessions.map((session) => (
              <ChatSessionCard
                key={session.sessionId}
                session={session}
                onEdit={onEdit}
                onToggleBookmark={onToggleBookmark}
                onDelete={onDelete}
                onShare={onShare}
                isDisabled={isAnyMutationPending}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.pages > 1 && (
            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={onPreviousPage}
                disabled={!pagination.hasPrev || isLoading}
                className="border-border-primary !bg-black text-white"
              >
                Previous
              </Button>
              
              <span className="text-sm text-text-muted">
                Page {pagination.page} of {pagination.pages}
              </span>
              
              <Button
                variant="outline"
                onClick={onNextPage}
                disabled={!pagination.hasNext || isLoading}
                className="border-border-primary !bg-black text-white"
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </TabsContent>
  );
};