"use client";

import React from 'react';
import { ArrowLeft, MoreVertical } from 'lucide-react';

export const SessionSkeletonLoader: React.FC = () => {
  return (
    <div className="min-h-screen bg-background animate-pulse">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header Skeleton */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            {/* Back Button */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-muted rounded-md flex items-center justify-center">
                <ArrowLeft className="w-4 h-4 text-muted-foreground/30" />
              </div>
              <div className="space-y-1">
                {/* Title skeleton */}
                <div className="h-6 w-48 bg-muted rounded" />
                {/* Subtitle skeleton */}
                <div className="h-4 w-24 bg-muted rounded" />
              </div>
            </div>
            
            {/* Three dots menu */}
            <div className="w-8 h-8 bg-muted rounded-md flex items-center justify-center">
              <MoreVertical className="w-4 h-4 text-muted-foreground/30" />
            </div>
          </div>
        </div>

        {/* User Message Skeleton */}
        <div className="flex justify-end mb-6">
          <div className="flex items-start gap-3 max-w-[85%]">
            <div className="bg-muted rounded-2xl px-4 py-3 min-w-[200px]">
              <div className="space-y-2">
                <div className="h-4 w-48 bg-muted-foreground/20 rounded" />
              </div>
            </div>
            {/* User Avatar skeleton */}
            <div className="w-8 h-8 bg-muted rounded-full flex-shrink-0" />
          </div>
        </div>

        {/* Response Component Skeleton */}
        <div className="bg-[#E4E8EE] border border-border rounded-2xl p-4">
          <div className="bg-card rounded-2xl px-4 py-3">
            {/* Tabs Header Skeleton */}
            <div className="flex items-center justify-between mb-6 border-b border-border pb-3">
              <div className="flex gap-4">
                {/* Research Summary Tab */}
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-muted rounded" />
                  <div className="h-4 w-32 bg-muted rounded" />
                </div>
                {/* Citations Tab */}
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-muted rounded" />
                  <div className="h-4 w-24 bg-muted rounded" />
                </div>
              </div>
              
              {/* Export Button Skeleton */}
              <div className="h-9 w-24 bg-muted rounded-md" />
            </div>

            {/* Content Skeleton */}
            <div className="space-y-4 mb-6">
              {/* Paragraph lines */}
              <div className="space-y-3">
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-11/12 bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-10/12 bg-muted rounded" />
              </div>
              
              <div className="space-y-3 mt-6">
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-9/12 bg-muted rounded" />
              </div>

              <div className="space-y-3 mt-6">
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-11/12 bg-muted rounded" />
                <div className="h-4 w-full bg-muted rounded" />
                <div className="h-4 w-8/12 bg-muted rounded" />
              </div>
            </div>

            {/* Action Buttons Skeleton */}
            <div className="flex gap-3 pt-4 border-t border-border">
              <div className="w-8 h-8 bg-muted rounded-md" />
              <div className="w-8 h-8 bg-muted rounded-md" />
            </div>
          </div>
        </div>

        {/* Follow-up Input Skeleton */}
        <div className="mt-6">
          <div className="bg-card border border-border rounded-lg p-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-10 bg-muted rounded-md" />
              <div className="w-10 h-10 bg-primary/20 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
