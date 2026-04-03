import { Skeleton } from "@/components/ui/skeleton";

export const BookmarkCardSkeleton = () => (
  <div className="max-w-[340px] bg-card border-border-light rounded-[24px] p-4 flex flex-col w-full mx-auto h-[320px]">
    {/* Top Row Skeleton */}
    <div className="flex justify-between items-start mb-4">
      <Skeleton className="w-[44px] h-[44px] rounded-[16px]" />
      <Skeleton className="w-8 h-8 rounded-full" />
    </div>

    {/* Title and Description Skeletons */}
    <div className="flex flex-col gap-3 flex-1">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-full" />
        <Skeleton className="h-7 w-[85%]" />
        <div className="mt-1 flex flex-col gap-2">
          <Skeleton className="h-4 w-[60%]" />
        </div>
      </div>
    </div>
    
    {/* Bottom Content Skeleton */}
    <div className="flex flex-col gap-4 mt-auto">
      {/* Date Skeleton */}
      <div className="flex items-center gap-2">
        <Skeleton className="w-4 h-4" />
        <Skeleton className="h-4 w-24" />
      </div>
      
      {/* Button Skeleton */}
      <Skeleton className="w-full h-[48px] rounded-[12px]" />
    </div>
  </div>
);