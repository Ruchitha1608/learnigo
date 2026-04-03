import React from "react";
import Link from "next/link";
import { Calendar, Clock, MessageSquare, BookmarkCheck, MoreVertical, Share2, Edit3, Bookmark, BookmarkMinus, Trash2, Link2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { ChatSession, SearchType } from "@/types/chat-sessions";
import { getSessionUrl } from "@/utils/chat-sessions";

const searchTypeLabels: Record<SearchType, string> = {
  COURSE_GENERATION: "Course"
};

const searchTypeColors: Record<SearchType, string> = {
  COURSE_GENERATION: "bg-indigo-100 text-indigo-800 border-indigo-200"
};

interface ChatSessionCardProps {
  session: ChatSession;
  onEdit: (sessionId: string, title: string) => void;
  onToggleBookmark: (sessionId: string, title: string, isBookmarked: boolean) => void;
  onDelete: (sessionId: string, title: string) => void;
  onShare: (sessionId: string, title: string) => void;
  isDisabled: boolean;
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const ChatSessionCard: React.FC<ChatSessionCardProps> = ({ 
  session,
  onEdit,
  onToggleBookmark,
  onDelete,
  onShare,
  isDisabled
}) => {
  const sessionUrl = getSessionUrl(session.searchType, session.sessionId);
  const searchType = session.searchType as SearchType;

  return (
    <Card className="group hover:shadow-md transition-shadow border-border-primary h-full flex flex-col">
      <CardContent className="p-6 bg-card! flex flex-col h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <Link href={sessionUrl} className="block">
              <h3 className="text-lg font-medium text-text-primary mb-2 line-clamp-2 hover:text-primary transition-colors">
                {session.title || `${searchTypeLabels[searchType] || 'Chat'} Session`}
              </h3>
            </Link>
            
            {session.searchType && (
              <Badge className={`${searchTypeColors[searchType]} text-xs font-medium mb-3`}>
                {searchTypeLabels[searchType]}
              </Badge>
            )}
          </div>
          
          <div className="flex items-center gap-1 ml-4">
            {session.isBookmarked && (
              <BookmarkCheck className="w-4 h-4 text-yellow-600" />
            )}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="h-8 w-8 p-0"
                  disabled={isDisabled}
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(session.sessionId, session.title || '')}>
                  <Edit3 className="w-4 h-4 mr-2" />
                  Edit Title
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onShare(session.sessionId, session.title || '')}>
                  {session.isShared ? (
                    <>
                      <Link2 className="w-4 h-4 mr-2" />
                      Manage Share
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 mr-2" />
                      Share Session
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onToggleBookmark(session.sessionId, session.title || '', session.isBookmarked)}>
                  {session.isBookmarked ? (
                    <>
                      <BookmarkMinus className="w-4 h-4 mr-2" />
                      Remove Bookmark
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4 mr-2" />
                      Add Bookmark
                    </>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => onDelete(session.sessionId, session.title || '')}
                  className="text-destructive"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Session
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {/* Bottom content - always at bottom */}
        <div className="flex flex-col gap-3 mt-auto">
          <div className="flex items-center gap-4 text-sm text-text-secondary">
            {/* <div className="flex items-center gap-1">
              <MessageSquare className="w-4 h-4" />
              <span>{session.totalMessages} messages</span>
            </div> */}
            {/* <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{session.totalCreditsUsed || 0} credits</span>
            </div> */}
          </div>
          
          <div className="flex items-center justify-between text-sm text-text-muted">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>Created {formatDate(session.createdAt)}</span>
            </div>
            {/* <span>Last active {formatDate(session.lastActivity)}</span> */}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};