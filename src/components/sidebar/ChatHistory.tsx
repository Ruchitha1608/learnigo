import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronUp, ChevronDown } from "lucide-react";
import { SidebarGroup, SidebarMenu, SidebarMenuItem } from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ChatSessionItem } from "./ChatSessionItem";
import { useChatSessionManager } from "@/hooks/useChatSessionManager";
import { getSearchTypeFromPath } from "@/utils/chat-sessions";
import { DeleteChatSessionDialog } from "./DeleteChatSessionDialog";
import { RemoveBookmarkDialog } from "./RemoveBookmarkDialog";
import { EditTitleDialog } from "./EditTitleDialog";
import { ShareDialog } from "@/components/shared";

interface ChatHistoryProps {
  pathname: string;
  walletAddress?: string;
  isUserAuthenticated?: boolean;
}

export const ChatHistory: React.FC<ChatHistoryProps> = ({
  pathname,
  walletAddress,
  isUserAuthenticated = false,
}) => {
  const [chatHistoryExpanded, setChatHistoryExpanded] = useState(true);
  
  // Get current search type based on pathname
  const currentSearchType = getSearchTypeFromPath(pathname);
  
  // Get context-aware empty message
  const getEmptyMessage = () => {
    return "No chat sessions yet";
  };
  
  // Use the chat session manager hook
  const {
    chatSessions,
    isLoading,
    error,
    pagination,
    deleteDialog,
    bookmarkDialog,
    editDialog,
    shareDialog,
    handleDeleteSession,
    handleToggleBookmark,
    handleEditTitle,
    handleShareSession,
    isAnyMutationPending,
  } = useChatSessionManager({
    walletAddress,
    currentSearchType,
    limit: 50,
    isUserAuthenticated,
    pathname,
  });

  // Memoize the chat sessions to prevent unnecessary re-renders
  const memoizedChatSessions = useMemo(() => chatSessions, [chatSessions]);

  return (
    <>
      <div className="flex-1 min-h-0 flex flex-col">
        <SidebarGroup className="h-full flex flex-col p-2">
          <div className="px-3 py-1 flex-shrink-0">
            <button
              onClick={() => setChatHistoryExpanded(!chatHistoryExpanded)}
              className="flex w-full items-center justify-between text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>CHAT HISTORY</span>
              {chatHistoryExpanded ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>
          </div>
          
          {chatHistoryExpanded && (
            <div className="flex-1 min-h-0 ">
              <ScrollArea className="h-full pr-1">
                <SidebarMenu className="pr-2">
                {/* Loading state */}
                {isLoading && (
                  <>
                    {[...Array(5)].map((_, i) => (
                      <SidebarMenuItem key={`skeleton-${i}`}>
                        <div className="flex items-center justify-between w-full px-2 py-1.5 rounded-md">
                          <div className="flex items-center flex-1 min-w-0">
                            <div className="h-3 w-3 mr-2 flex-shrink-0 bg-primary/20 rounded animate-pulse" />
                            <div className="h-3 bg-primary/20 rounded animate-pulse flex-1 mr-2" />
                          </div>
                          <div className="h-3 w-3 bg-primary/20 rounded animate-pulse" />
                        </div>
                      </SidebarMenuItem>
                      ))}
                    </>
                  )}
                  
                  {/* Error state */}
                  {error && (
                    <div className="px-2 py-2 text-sm text-muted-foreground">
                      Failed to load chat history
                    </div>
                  )}
                  
                  {/* Empty state */}
                  {!isLoading && !error && memoizedChatSessions.length === 0 && (
                    <div className="px-2 py-2 text-center text-sm text-muted-foreground">
                      {getEmptyMessage()}
                    </div>
                  )}
                  
                  {/* Chat sessions */}
                  {!isLoading && !error && memoizedChatSessions.map((session) => (
                    <ChatSessionItem
                      key={session.sessionId}
                      session={session}
                      pathname={pathname}
                      onEditTitle={handleEditTitle}
                      onToggleBookmark={handleToggleBookmark}
                      onShareSession={handleShareSession}
                      onDeleteSession={handleDeleteSession}
                      isAnyMutationPending={isAnyMutationPending}
                    />
                  ))}
                
                {/* Show "View All" link if there are more chats available */}
                {!isLoading && !error && pagination?.hasNext && (
                  <div className="px-2 py-1 border-t border-border/50 mt-1">
                    <Link 
                      href="/chat-history" 
                      className="flex items-center justify-center w-full px-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                    >
                      View all chat history →
                    </Link>
                  </div>
                )}
              </SidebarMenu>
              </ScrollArea>
            </div>
          )}
        </SidebarGroup>
      </div>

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
        onClose={shareDialog.onCancel}
        sessionId={shareDialog.session?.id || ""}
        sessionTitle={shareDialog.session?.title || ""}
        sessionData={shareDialog.session?.sessionData}
      />
    </>
  );
};