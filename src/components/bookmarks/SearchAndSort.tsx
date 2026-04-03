"use client";
import React from "react";
import { Input } from "@/components/ui/input";
import { SearchIcon, ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface SearchAndSortProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: string;
  onSortChange: (sortBy: string) => void;
  totalCount: number;
  className?: string;
}

export const SearchAndSort: React.FC<SearchAndSortProps> = ({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  totalCount,
  className
}) => {
  const isMobile = useIsMobile();
  
  const getSortLabel = (sortValue: string) => {
    switch (sortValue) {
      case 'recent':
        return 'Recent';
      case 'oldest':
        return 'Oldest';
      default:
        return 'Recent';
    }
  };

  return (
    <div className={cn("flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-2 w-full max-w-[1420px] mx-auto px-4", className)}>
      {/* Title Section */}
      <div className="flex items-center justify-center sm:justify-start">
        <h2 className="text-[20px] sm:text-[24px] font-poppins text-black leading-[1.35] whitespace-nowrap">
          Saved ({totalCount})
        </h2>
      </div>
      
      {/* Search and Sort Section */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-[10px] w-full sm:w-auto">
        {/* Search Input */}
        <div className="relative w-full sm:w-[280px] md:w-[320px] lg:w-[374.5px]">
          <div className="absolute left-[12px] sm:left-[17px] top-1/2 transform -translate-y-1/2 z-10">
            <SearchIcon className="w-5 h-5 sm:w-6 sm:h-6 text-text-muted" />
          </div>
          <Input
            type="text"
            placeholder={isMobile ? "Search bookmarks..." : "Search by chat name or response"}
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-[40px] sm:h-[44.4px] pl-[40px] sm:pl-[49.5px] pr-4 py-[8px] sm:py-[10.2px] border border-border-primary rounded-[16px] bg-background text-[14px] sm:text-[16px] font-poppins text-text-muted placeholder:text-text-muted focus:outline-none focus:ring focus:border-transparent"
          />
        </div>
        
        {/* Sort Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center justify-center sm:justify-start gap-[6px] px-3 sm:px-4 py-2 sm:py-0 cursor-pointer hover:bg-gray-50 rounded-lg transition-colors border sm:border-none border-border-primary sm:flex-shrink-0">
              <span className="text-[14px] sm:text-[16px] font-poppins text-text-tertiary whitespace-nowrap">
                Sort by {getSortLabel(sortBy)}
              </span>
              <ChevronDownIcon className="w-4 h-4 text-text-tertiary" />
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[160px]">
            <DropdownMenuItem 
              onClick={() => onSortChange('recent')}
              className="cursor-pointer"
            >
              Recent
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => onSortChange('oldest')}
              className="cursor-pointer"
            >
              Oldest
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default SearchAndSort;