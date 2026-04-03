"use client";

import React from "react";
import { Calendar, Eye, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { env } from "@/env";
import Image from "next/image";
import { toast } from "sonner";

interface SharedSessionHeaderProps {
  title: string;
  processor?: string;
  sharedAt?: string;
  viewCount?: number;
  className?: string;
}

export const SharedSessionHeader: React.FC<SharedSessionHeaderProps> = ({
  title,
  processor,
  sharedAt,
  viewCount,
  className,
}) => {
  const formattedDate = sharedAt
    ? new Date(sharedAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied successfully");
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  return (
    <header className={cn("bg-card border-b border-border", className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Logo and Title */}
          <div className="flex items-center gap-4 min-w-0 flex-1">
            {/* Generalized Logo/Name */}
            <a
              href={env.NEXT_PUBLIC_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors shrink-0"
            >
              <Image
                src="/generalized-logo.svg"
                alt="Generalized Logo"
                width={24}
                height={24}
                className="w-6 h-6 rounded"
              />
              <span className="text-sm font-semibold text-foreground hidden sm:inline">
                Generalized AI
              </span>
            </a>

            {/* Divider */}
            <div className="w-px h-6 bg-border hidden sm:block" />

            {/* Session Info */}
            <div className="min-w-0 flex-1">
              <h1 className="font-semibold text-foreground truncate text-base sm:text-lg">
                {title}
              </h1>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                {processor && (
                  <span className="px-1.5 py-0.5 bg-muted rounded text-xs font-medium capitalize">
                    {processor}
                  </span>
                )}
                {formattedDate && (
                  <div className="hidden sm:flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>Shared {formattedDate}</span>
                  </div>
                )}
                {viewCount !== undefined && viewCount > 0 && (
                  <div className="flex items-center gap-1">
                    <Eye className="w-3 h-3" />
                    <span>{viewCount} views</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Share Button */}
          <button
            onClick={handleShare}
            className="flex cursor-pointer items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg transition-colors text-sm font-medium shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default SharedSessionHeader;
