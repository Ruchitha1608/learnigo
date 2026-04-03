export type SearchType = 
  | "COURSE_GENERATION";

export interface StreamingEvent {
  type: 'agent_start' | 'phase_start' | 'phase_complete' | 'progress_update' | 'final_response' | 'complete' | 'task_run.progress_stats' | 'task_run.state' | 'mastra_agent_start' | 'mastra_final_response' | 'mastra_complete' | string;
  data: {
    agent?: string;
    phases?: number;
    message?: string;
    timestamp?: string;
    step?: string;
    phase?: number;
    description?: string;
    total_phases?: number;
    current_step?: string;
    elapsed_time?: string;
    metrics?: {
      total_processing_time?: string;
    };
    response?: string;
    answer?: string;
    status?: 'running' | 'completed' | 'failed';
    processor?: string;
    sessionId?: string;
    [key: string]: unknown;
  };
}

export interface ChatSession {
  sessionId: string;
  id: string;
  title: string;
  status: "ACTIVE" | "INACTIVE" | "COMPLETED" | "FAILED";
  isBookmarked: boolean;
  bookmarkedAt: string | null;
  conversationalMode: boolean;
  totalMessages: number;
  totalQueries: number;
  totalCreditsUsed: number;
  searchType: SearchType | null;
  createdAt: string;
  lastActivity: string;
  updatedAt: string;
  // Share-related fields
  isShared?: boolean;
  sharedAt?: string | null;
  shareToken?: string | null;
  shareUrl?: string | null;
  shareViewCount?: number;
  lastSharedViewAt?: string | null;
  messages: never[];
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface GetBookmarkedSessionsResponse {
  sessions: ChatSession[];
  pagination: Pagination;
}

export interface GetBookmarkedSessionsParams {
  page?: number;
  limit?: number;
}

export interface GetChatSessionsResponse {
  sessions: ChatSession[];
  pagination: Pagination;
}

export interface GetChatSessionsParams {
  page?: number;
  limit?: number;
  searchType?: SearchType;
}

export interface CreateChatSessionParams {
  title?: string;
  conversationalMode?: boolean;
}

export interface Message {
  messageId: string;
  role: "USER" | "ASSISTANT";
  content: string | null;
  messageType: "QUERY" | "RESPONSE";
  searchType?: SearchType;
  processor?: string;
  status: "PENDING" | "COMPLETED" | "FAILED" | "PROCESSING";
  creditsUsed?: number;
  sentAt: string;
  completedAt?: string;
  streamingEvents?: StreamingEvent[];
  isPartialResult?: boolean;
  responseData?: {
    agent?: string;
    answer?: string;
    courseMetadata?: {
      level?: string;
      title?: string;
      duration?: string;
      description?: string;
      imagesCount?: number;
      lessonsCount?: number;
      modulesCount?: number;
    };
    courseStructure?: unknown;
    [key: string]: unknown;
  };
  finalMetrics?: {
    metrics?: {
      total_processing_time?: string;
      processor?: string;
      processingTime?: string;
    };
    course?: unknown;
    courseStructure?: unknown;
  };
}

export interface ChatSessionWithMessages extends Omit<ChatSession, 'messages'> {
  messages: Message[];
}

export type CreateChatSessionResponse = ChatSessionWithMessages;

export type GetChatSessionDetailsResponse = ChatSessionWithMessages;

export interface GetChatSessionMessagesParams {
  page?: number;
  limit?: number;
}

export interface GetChatSessionMessagesResponse {
  messages: Message[];
  pagination: Pagination;
}

// Share types
export interface ShareLinkResponse {
  message?: string;
  sessionId: string;
  action?: string;
  shareToken: string;
  shareUrl: string;
  sharedAt: string;
}