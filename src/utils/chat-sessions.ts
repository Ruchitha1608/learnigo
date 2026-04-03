import { SearchType } from "@/types/chat-sessions";

/**
 * Maps route paths to their corresponding search types for chat session filtering
 * @param pathname - The current route pathname
 * @returns The corresponding SearchType for filtering, or undefined to show all chat sessions
 */
export const getSearchTypeFromPath = (pathname: string): SearchType | undefined => {
  const routeToSearchTypeMap: Record<string, SearchType> = {
    "/": "COURSE_GENERATION",
  };

  // Check if pathname starts with any of the route paths
  for (const [route, searchType] of Object.entries(routeToSearchTypeMap)) {
    if (pathname.startsWith(route)) {
      return searchType;
    }
  }

  return undefined;
};

/**
 * Checks if the current route supports chat history
 * @param pathname - The current route pathname
 * @returns true if the route has chat sessions, false otherwise
 */
export const routeHasChatHistory = (pathname: string): boolean => {
  return getSearchTypeFromPath(pathname) !== undefined;
};

/**
 * Maps search types to their corresponding route paths
 * @param searchType - The search type of the session
 * @returns The base route path for that search type
 */
export const getPathFromSearchType = (searchType: SearchType | null): string => {
  const searchTypeToRouteMap: Record<SearchType, string> = {
    "COURSE_GENERATION": "/",
  };

  return searchType ? searchTypeToRouteMap[searchType] : "/";
};

/**
 * Gets the session URL for navigating to a chat session
 * @param searchType - The search type of the session
 * @param sessionId - The session ID
 * @returns The full URL path to the session
 */
export const getSessionUrl = (searchType: SearchType | null, sessionId: string): string => {
  // COURSE_GENERATION - navigate to home page with session param
  if (searchType === "COURSE_GENERATION") {
    return `/?session=${sessionId}`;
  }
  
  const basePath = getPathFromSearchType(searchType);
  
  // For other search types, navigate to base path with sessionId query param
  return `${basePath}?sessionId=${sessionId}`;
};
