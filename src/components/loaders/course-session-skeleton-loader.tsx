"use client";

import React from 'react';
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from '@/lib/utils';

export const CourseSessionSkeletonLoader: React.FC = () => {
  return (
    <div className="h-screen overflow-hidden bg-background flex flex-col">
      {/* Header Skeleton */}
      <div className="border-b border-border bg-background">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Back button and title */}
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <Skeleton className="w-9 h-9 rounded-lg shrink-0" />
              <div className="space-y-2 flex-1 min-w-0 max-w-md">
                <Skeleton className="h-6 w-full max-w-xs" />
                <Skeleton className="h-4 w-24" />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <Skeleton className="w-9 h-9 rounded-lg hidden sm:block" />
              <Skeleton className="w-9 h-9 rounded-lg hidden sm:block" />
              <Skeleton className="w-9 h-9 rounded-lg" />
              <Skeleton className="w-28 h-9 rounded-lg hidden md:block" />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-4 h-full">
          <div className="flex h-full gap-4">
            {/* Desktop Sidebar Skeleton - Hidden on mobile */}
            <div className="hidden lg:block w-95 shrink-0">
              <div className="bg-card border border-border rounded-xl shadow-sm h-full overflow-hidden flex flex-col">
                {/* Course Header in Sidebar */}
                <div className="p-5 border-b border-border">
                  <Skeleton className="w-full h-32 rounded-lg mb-4" />
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </div>

                {/* Module List Skeleton */}
                <div className="flex-1 overflow-y-auto">
                  {[1, 2, 3].map((moduleIdx) => (
                    <div key={moduleIdx} className="border-b border-border last:border-b-0">
                      {/* Module Header */}
                      <div className="px-5 py-3.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2.5 flex-1">
                            <Skeleton className="w-5 h-5 rounded-full" />
                            <Skeleton className="h-5 w-3/4" />
                          </div>
                          <Skeleton className="w-5 h-5" />
                        </div>
                        <Skeleton className="h-3 w-20 mt-2" />
                      </div>

                      {/* Lessons Skeleton (only for first module to show expanded state) */}
                      {moduleIdx === 1 && (
                        <div className="px-3 pb-3 space-y-1.5">
                          {[1, 2, 3].map((lessonIdx) => (
                            <div key={lessonIdx} className="px-4 py-2.5">
                              <Skeleton className="h-4 w-full" />
                            </div>
                          ))}
                          {/* Quiz button skeleton */}
                          <div className="px-4 py-2.5 mt-2">
                            <Skeleton className="h-4 w-2/3" />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content Skeleton */}
            <div className="flex-1 overflow-y-auto">
              <div className="max-w-5xl mx-auto">
                {/* Mobile Navigation Dropdown Skeleton - Only visible on mobile/tablet */}
                <div className="lg:hidden mb-4">
                  <Skeleton className="w-full h-12 rounded-lg" />
                </div>

                {/* Lesson Content Skeleton */}
                <div className="space-y-8">
                  {/* Lesson Header */}
                  <div className="space-y-3 pb-4 border-b border-border">
                    <Skeleton className="h-5 w-64" />
                    <Skeleton className="h-9 w-full max-w-2xl" />
                    <Skeleton className="h-4 w-32" />
                  </div>

                  {/* Learning Objectives Skeleton */}
                  <div className="bg-primary/5 border border-primary/10 rounded-lg p-6 space-y-3">
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-5 h-5 rounded-full" />
                      <Skeleton className="h-6 w-48" />
                    </div>
                    <div className="space-y-2">
                      {[1, 2, 3].map((idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <Skeleton className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" />
                          <Skeleton className="h-4 w-full" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Visual Resources Skeleton */}
                  <div className="space-y-3">
                    <Skeleton className="h-6 w-40" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Skeleton className="w-full h-48 rounded-lg" />
                      <Skeleton className="w-full h-48 rounded-lg" />
                    </div>
                  </div>

                  {/* Content Paragraphs Skeleton */}
                  <div className="space-y-4">
                    {[1, 2, 3, 4].map((blockIdx) => (
                      <div key={blockIdx} className="space-y-3">
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="h-5 w-full" />
                        <Skeleton className="h-5 w-11/12" />
                        {blockIdx < 4 && <div className="h-4" />}
                      </div>
                    ))}
                  </div>

                  {/* Key Takeaways Skeleton */}
                  <div className="bg-accent/30 border border-border rounded-lg p-6 space-y-3">
                    <div className="flex items-center gap-2">
                      <Skeleton className="w-5 h-5 rounded-full" />
                      <Skeleton className="h-6 w-36" />
                    </div>
                    <div className="space-y-2">
                      {[1, 2, 3].map((idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <Skeleton className="w-1.5 h-1.5 rounded-full mt-2 shrink-0" />
                          <Skeleton className="h-4 w-full" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Navigation Buttons Skeleton */}
                  <div className="flex items-center justify-between pt-6 border-t border-border">
                    <Skeleton className="h-10 w-32 rounded-lg" />
                    <div className="flex items-center gap-3">
                      <Skeleton className="h-10 w-40 rounded-lg" />
                      <Skeleton className="h-10 w-32 rounded-lg" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
