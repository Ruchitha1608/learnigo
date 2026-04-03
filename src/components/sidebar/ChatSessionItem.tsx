import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  MoreVertical,
  Trash2,
  Bookmark,
  BookmarkCheck,
  Edit3,
  Share2,
  Link2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SidebarMenuItem } from "@/components/ui/sidebar";
import { ChatSession } from "@/types/chat-sessions";
import { getSessionUrl } from "@/utils/chat-sessions";

// Helper function to check if session is in loading/streaming state
const isSessionLoading = (session: ChatSession) => {
  // Session is loading if status is ACTIVE (still processing) or FAILED
  // COMPLETED and INACTIVE sessions are fully loaded and can be interacted with
  return session.status === "ACTIVE" || !session.sessionId;
};

interface ChatSessionItemProps {
  session: ChatSession;
  pathname: string;
  onEditTitle: (sessionId: string, title: string) => void;
  onToggleBookmark: (
    sessionId: string,
    title: string,
    isBookmarked: boolean
  ) => void;
  onShareSession: (sessionId: string, title: string) => void;
  onDeleteSession: (sessionId: string, title: string) => void;
  isAnyMutationPending: boolean;
}

export const ChatSessionItem: React.FC<ChatSessionItemProps> = ({
  session,
  pathname,
  onEditTitle,
  onToggleBookmark,
  onShareSession,
  onDeleteSession,
  isAnyMutationPending,
}) => {
  const searchParams = useSearchParams();
  
  // Get the appropriate URL for this session based on its search type
  const sessionUrl = getSessionUrl(session.searchType, session.sessionId);

  // Check if this session is currently active by comparing current URL with session URL
  // For COURSE_GENERATION type: check if session query param matches
  const currentSessionId = searchParams.get('session');
  const isActive = session.searchType === "COURSE_GENERATION" 
    ? currentSessionId === session.sessionId
    : pathname === sessionUrl;

  // Check if session is loading/streaming
  const isLoading = isSessionLoading(session);
  
  // Disable menu when loading or when any mutation is pending
  const isMenuDisabled = isLoading || isAnyMutationPending;

  return (
    <SidebarMenuItem>
      <div
        className={`flex items-center justify-between w-full px-2 py-1.5 rounded-md hover:bg-accent/20 group ${
          isActive ? "bg-accent/10" : ""
        }`}
      >
        <Link href={sessionUrl} className="flex items-center flex-1 min-w-0">
          <Image
            src="/sidebar-icons/message-text.png"
            alt="Chat"
            width={12}
            height={12}
            className={`h-3 w-3 mr-2 flex-shrink-0 ${
              isActive ? "opacity-100" : "opacity-70"
            }`}
          />
          <span
            className={`text-sm truncate ${
              isActive ? "text-foreground font-medium" : "text-muted-foreground"
            }`}
            title={session.title} 
          >
            {session.title.length > 25
              ? `${session.title.slice(0, 25)}...`
              : session.title || "Untitled Session"}
          </span>
        </Link>
        <TooltipProvider delayDuration={300}>
          {isLoading ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  className="p-1 hover:bg-accent-foreground/10 rounded disabled:opacity-50 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                  disabled
                >
                  <MoreVertical className="h-3 w-3 text-muted-foreground" />
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Session creation in progress...</p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="p-1 hover:bg-accent-foreground/10 rounded disabled:opacity-50 flex-shrink-0"
                  onClick={(e) => e.stopPropagation()}
                  disabled={isAnyMutationPending}
                >
                  <MoreVertical className="h-3 w-3 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditTitle(session.sessionId, session.title);
                  }}
                >
                  <Edit3 className="h-4 w-4 mr-2" />
                  Edit Title
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleBookmark(
                      session.sessionId,
                      session.title,
                      session.isBookmarked
                    );
                  }}
                >
                  {session.isBookmarked ? (
                    <>
                      <BookmarkCheck className="h-4 w-4 mr-2" />
                      Remove Bookmark
                    </>
                  ) : (
                    <>
                      <Bookmark className="h-4 w-4 mr-2" />
                      Bookmark Chat
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onShareSession(session.sessionId, session.title);
                  }}
                >
                  {session.isShared ? (
                    <>
                      <Link2 className="h-4 w-4 mr-2" />
                      Manage Share
                    </>
                  ) : (
                    <>
                      <Share2 className="h-4 w-4 mr-2" />
                      Share
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.sessionId, session.title);
                  }}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Chat
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </TooltipProvider>
      </div>
    </SidebarMenuItem>
  );
};
