"use client";
import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarIcon, MoreVerticalIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { getSessionUrl } from "@/utils/chat-sessions";
import { SearchType } from "@/types/chat-sessions";
import Image from "next/image";

interface BookmarkCardProps {
  title: string;
  description: string;
  date: string;
  sessionId: string;
  searchType: SearchType | null;
  onNavigateToResponse?: () => void; // Made optional since we'll use Link for navigation
  onShowOptions?: () => void;
  optionsContent?: React.ReactNode; // Allow custom dropdown content
  className?: string;
}

export const BookmarkCard: React.FC<BookmarkCardProps> = ({
  title,
  description,
  date,
  sessionId,
  searchType,
  onShowOptions,
  optionsContent,
  className
}) => {
  // Generate the session URL for navigation
  const sessionUrl = sessionId ? getSessionUrl(searchType, sessionId) : '#';
  return (
    <Card className={cn(
      "max-w-[340px] bg-card border-border-light rounded-[24px] p-4 flex flex-col h-full",
      className
    )}>
      <CardContent className="p-0 flex flex-col h-full">
        {/* Top Content Row */}
        <div className="flex justify-between items-start mb-4">
          {/* Icon */}
          <div className="w-[44px] h-[44px] bg-[#F9FAFB] border border-[#E5E7EB] rounded-[16px] flex items-center justify-center">
            <Image 
              src="/bookmarks/save-add.svg" 
              alt="Bookmark" 
              width={20} 
              height={20}
              className="w-5 h-5"
            />
          </div>

          {/* Options Dropdown */}
          <div className="flex-shrink-0 -mr-2 -mt-1">
            {optionsContent || (
              <Button
                variant="ghost"
                size="icon"
                onClick={onShowOptions}
                className="w-8 h-8 bg-transparent! hover:bg-gray-100 rounded-full"
              >
                <MoreVerticalIcon className="w-5 h-5 text-text-primary" />
              </Button>
            )}
          </div>
        </div>
        
        {/* Title and Description */}
        <div className="flex flex-col gap-3 flex-1">
          <div className="flex flex-col gap-2">
            <h3 className="text-[20px] font-poppins text-text-primary font-medium line-clamp-2 leading-tight">
              {title}
            </h3>
            {/* <p className="text-[16px] font-poppins text-text-secondary line-clamp-2 leading-normal">
              {description}
            </p> */}
          </div>
        </div>
        
        {/* Bottom Content - always at bottom */}
        <div className="flex flex-col gap-4 mt-auto">
          {/* Date Section */}
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-text-tertiary" />
            <span className="text-[16px] font-poppins text-text-tertiary">
              {date}
            </span>
          </div>
          
          {/* Action Buttons */}
          <div className="w-full">
            {sessionId ? (
              <Link href={sessionUrl} className="w-full">
                <Button
                  variant="outline"
                  className="w-full bg-transparent! border-[1.5px]! border-border-primary! text-text-primary text-[16px] font-poppins py-[12px] px-4 rounded-[12px] hover:bg-gray-50 transition-all font-medium"
                >
                  Go to saved conversation
                </Button>
              </Link>
            ) : (
              <Button
                variant="outline"
                disabled
                className="w-full bg-transparent! border-[1.5px]! border-border-primary text-text-primary text-[16px] font-poppins py-[12px] px-4 rounded-[12px] opacity-50 font-medium"
              >
                Go to saved conversation
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BookmarkCard;