import { ChatSession } from "@/types/chat-sessions";

export interface BookmarkData {
  id: string;
  title: string;
  description: string;
  date: string;
  chatId?: string;
  responseId?: string;
}

// Helper function to convert ChatSession to BookmarkData for compatibility
export const convertSessionToBookmark = (session: ChatSession): BookmarkData => ({
  id: session.id,
  title: session.title,
  description: `${session.totalMessages} ${session.totalMessages === 1 ? 'message' : 'messages'}`,
  date: new Date(session.bookmarkedAt || new Date()).toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "2-digit"
  }),
  chatId: session.sessionId,
  responseId: session.id,
});

// Filter and sort bookmarks
export const filterAndSortBookmarks = (
  sessions: ChatSession[],
  searchQuery: string,
  sortBy: string
): BookmarkData[] => {
  let bookmarksData = sessions.map(convertSessionToBookmark);
  
  // Filter based on search query
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase();
    bookmarksData = bookmarksData.filter(bookmark => 
      bookmark.title.toLowerCase().includes(query) ||
      bookmark.description.toLowerCase().includes(query)
    );
  }
  
  // Sort based on selected option
  const sorted = [...bookmarksData].sort((a, b) => {
    const aSession = sessions.find(s => s.id === a.id);
    const bSession = sessions.find(s => s.id === b.id);
    
    switch (sortBy) {
      case 'oldest':
        // Sort by bookmarkedAt date (oldest first)
        return new Date(aSession?.bookmarkedAt || '').getTime() - new Date(bSession?.bookmarkedAt || '').getTime();
      case 'recent':
      default:
        // Sort by bookmarkedAt date (newest first)
        return new Date(bSession?.bookmarkedAt || '').getTime() - new Date(aSession?.bookmarkedAt || '').getTime();
    }
  });
  
  return sorted;
};