import React from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SearchType } from "@/types/chat-sessions";

interface ChatSessionTabsProps {
  selectedSearchType: SearchType | 'all';
  onSearchTypeChange: (value: SearchType | 'all') => void;
  children?: React.ReactNode;
}

export const ChatSessionTabs: React.FC<ChatSessionTabsProps> = ({
  selectedSearchType,
  onSearchTypeChange,
  children
}) => {
  return (
    <Tabs 
      value={selectedSearchType} 
      onValueChange={(value) => onSearchTypeChange(value as SearchType | 'all')}
      className="mb-8"
    >
      <TabsList className="flex flex-wrap w-full justify-start gap-1 h-auto p-1 lg:w-fit">
        <TabsTrigger value="all" className="shrink-0">All</TabsTrigger>
       {/* <TabsTrigger value="COURSE_GENERATION" className="shrink-0">Course</TabsTrigger> */}
      </TabsList>
      {children}
    </Tabs>
  );
};