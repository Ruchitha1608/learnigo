'use client';
import React from 'react';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import { ArrowLeft, MoreVertical, Bookmark, ChevronRight, FileDown } from 'lucide-react';
import { ChatSession, ChatSessionWithMessages } from '@/types/chat-sessions';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

// Optional className props for this component. Pass any className to the component to style it as per your need.
interface HeaderProps {
  className?: string;
  userPlan?: string | null; // Add userPlan to check for FREE plan
  sessionInfo?: {
    title: string;
    processor: string;
    sessionId: string;
    isBookmarked?: boolean;
    isLoading?: boolean; // Explicitly indicate if session is still loading/streaming
    sessionStatus?: "ACTIVE" | "INACTIVE" | "COMPLETED" | "FAILED" | null; // Session status from backend
    sessionData?: ChatSession | ChatSessionWithMessages | Pick<ChatSession, 'isShared' | 'shareUrl'>; // Add session data for share status
    onBack: () => void;
    onEditTitle: () => void;
    onBookmark: () => void;
    onDelete: () => void;
    onShare: () => void;
    onExport?: (format: 'pdf' | 'docx' | 'txt' | 'rtf' | 'md' | 'ppt') => void;
  };
}

export function Header({ className, userPlan, sessionInfo }: HeaderProps) {
  // Determine if header is in loading state - check if status is ACTIVE (still processing)
  // or if session is explicitly marked as loading or doesn't have a sessionId
  const isHeaderLoading = sessionInfo 
    ? (sessionInfo.sessionStatus === "ACTIVE" || sessionInfo.isLoading || !sessionInfo.sessionId)
    : false;
  const isFreeUser = userPlan === 'FREE';

  return (
    // <header className="flex-shrink-0 w-full sticky top-0 z-40">
      <div
        className={cn(
          'flex items-center justify-between gap-3 px-6 py-3 bg-sidebar backdrop-blur supports-backdrop-filter:bg-sidebar ',
          className
        )}
      >
        {/* Left side - Sidebar trigger or Back button with session info */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* Sidebar Trigger for mobile devices (only show when no session info) */}
          {!sessionInfo && (
            <div className="flex items-center md:hidden">
              <SidebarTrigger />
            </div>
          )}
          
          {/* Session info */}
          {sessionInfo && (
            <>
              <Button 
                onClick={sessionInfo.onBack} 
                variant="ghost" 
                size="sm"
                className="shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex-1 min-w-0 overflow-hidden">
                <div className="text-sm sm:text-lg font-semibold text-foreground truncate max-w-50 sm:max-w-75 md:max-w-100 lg:max-w-none">
                  {isHeaderLoading && !sessionInfo.title ? (
                    <Skeleton className="h-5 w-48" />
                  ) : (
                    <span title={sessionInfo.title}>{sessionInfo.title}</span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {sessionInfo.processor === "..." ? (
                    <Skeleton className="h-3 w-24 mt-1" />
                  ) : (
                    `Processor: ${sessionInfo.processor}`
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        
        {/* Right side - Session actions menu or other components */}
        <div className="flex items-center gap-3 ml-auto">
          {sessionInfo && (
            <TooltipProvider delayDuration={300}>
              {isHeaderLoading ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      disabled
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Session creation in progress...</p>
                  </TooltipContent>
                </Tooltip>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={sessionInfo.onEditTitle}>
                      <span className="flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                          <path d="m15 5 4 4" />
                        </svg>
                        Edit Title
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={sessionInfo.onBookmark}>
                      <span className="flex items-center gap-2">
                        <Bookmark 
                          className={cn("w-4 h-4", sessionInfo.isBookmarked && "fill-current")} 
                        />
                        {sessionInfo.isBookmarked ? 'Remove Bookmark' : 'Bookmark Chat'}
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={sessionInfo.onShare}>
                      <span className="flex items-center gap-2">
                        {sessionInfo.sessionData?.isShared ? (
                          <>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M9 12l2 2 4-4" />
                              <path d="M21 2l-9 9" />
                              <path d="m21 2-9 9-4-4" />
                              <path d="M3 11v3a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-3" />
                            </svg>
                            Manage Share
                          </>
                        ) : (
                          <>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                              <polyline points="16,6 12,2 8,6" />
                              <line x1="12" x2="12" y1="2" y2="15" />
                            </svg>
                            Share Session
                          </>
                        )}
                      </span>
                    </DropdownMenuItem>
                    {sessionInfo.onExport && (
                      <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                          <span className="flex items-center gap-2">
                            <FileDown className="h-4 w-4" />
                            Export

                          </span>
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent>
                          <DropdownMenuItem onClick={() => sessionInfo.onExport?.('pdf')}>
                            Export as PDF
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => sessionInfo.onExport?.('docx')}>
                            Export as DOCX
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => sessionInfo.onExport?.('txt')}>
                            Export as TXT
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => sessionInfo.onExport?.('md')}>
                            Export as Markdown
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => sessionInfo.onExport?.('rtf')}>
                            Export as RTF
                          </DropdownMenuItem>
                          {isFreeUser ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div>
                                  <DropdownMenuItem 
                                    disabled
                                    className="cursor-not-allowed opacity-50"
                                  >
                                    Export as PPT
                                  </DropdownMenuItem>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent side="left">
                                <p>Upgrade your plan to export as PPT</p>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <DropdownMenuItem onClick={() => sessionInfo.onExport?.('ppt')}>
                              Export as PPT
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuSubContent>
                      </DropdownMenuSub>
                    )}
                    <DropdownMenuItem 
                      onClick={sessionInfo.onDelete}
                      className="text-destructive focus:text-destructive"
                    >
                      <span className="flex items-center gap-2">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                        </svg>
                        Delete Chat
                      </span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </TooltipProvider>
          )}
        </div>
      </div>
  );
}
