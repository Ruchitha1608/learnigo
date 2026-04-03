import React from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Trash2, Bookmark, Edit3, Share2, Link2 } from "lucide-react";
import { ChatSession } from "@/types/chat-sessions";

interface BookmarkOptionsDropdownProps {
  onEditClick: () => void;
  onRemoveClick: () => void;
  onDeleteClick: () => void;
  onShareClick: () => void;
  sessionData?: ChatSession; // Add session data to check share status
  isEditing?: boolean;
  isRemoving?: boolean;
  isDeleting?: boolean;
}

export const BookmarkOptionsDropdown: React.FC<BookmarkOptionsDropdownProps> = ({
  onEditClick,
  onRemoveClick,
  onDeleteClick,
  onShareClick,
  sessionData,
  isEditing = false,
  isRemoving = false,
  isDeleting = false,
}) => {
  const isDisabled = isEditing || isRemoving || isDeleting;
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button 
          className="w-[32px] h-[32px] bg-transparent border-none hover:bg-gray-100 rounded-full flex items-center justify-center disabled:opacity-50 transition-colors"
          disabled={isDisabled}
        >
          <MoreVertical className="w-5 h-5 text-text-primary" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem 
          onClick={onEditClick}
          className="cursor-pointer"
          disabled={isDisabled}
        >
          <Edit3 className="w-4 h-4 mr-2" />
          {isEditing ? "Updating..." : "Edit title"}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={onShareClick}
          className="cursor-pointer"
          disabled={isDisabled}
        >
          {sessionData?.isShared ? (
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
        <DropdownMenuItem 
          onClick={onRemoveClick}
          className="text-orange-600 focus:text-orange-600 cursor-pointer"
          disabled={isDisabled}
        >
          <Bookmark className="w-4 h-4 mr-2" />
          {isRemoving ? "Removing..." : "Remove bookmark"}
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={onDeleteClick}
          className="text-red-600 focus:text-red-600 cursor-pointer"
          disabled={isDisabled}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          {isDeleting ? "Deleting..." : "Delete chat"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};