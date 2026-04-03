"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CheckCircle2, AlertCircle, RefreshCw, ChevronUp, ChevronDown, Loader2 } from 'lucide-react';
import MarkdownRenderer from '@/components/markdown/MarkdownRenderer';
import { StreamingEvent } from '@/types/chat-sessions';

interface ProcessingStateDisplayProps {
  query: string;
  partialContent?: string;
  streamingEvents: StreamingEvent[];
  sessionId: string;
  onBack: () => void;
  onRefreshStatus?: () => void;
  error?: string | null;
  errorCode?: string | number | null;
  researchType?: 'quick';
}

interface ProgressEvent {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'in-progress' | 'pending';
}

export const ProcessingStateDisplay: React.FC<ProcessingStateDisplayProps> = ({
  query,
  partialContent,
  streamingEvents,
  onBack,
  onRefreshStatus,
  error,
  errorCode,
  researchType = 'quick'
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dismissedError, setDismissedError] = useState(false);

  // Detect error from streaming events
  const streamError = streamingEvents.find(event => event.type === 'error' || event.type === 'failed');
  const hasError = error || streamError;
  const effectiveErrorCode = (errorCode || streamError?.data?.code || streamError?.data?.error_code) as string | number | null;
  const effectiveErrorMessage = (error || streamError?.data?.message || streamError?.data?.error || 'An unknown error occurred') as string;

  // Extract metrics and progress events from mastra streaming events
  const extractStreamingData = () => {
    // console.log('[ProcessingStateDisplay] Total streaming events:', streamingEvents.length);
    // console.log('[ProcessingStateDisplay] Streaming events types:', streamingEvents.map(e => e.type));
    
    // Extract progress messages (exec_status and search)
    const progressMsgExecStatusEvents = streamingEvents.filter(e => e.type === 'task_run.progress_msg.exec_status');
    const progressMsgSearchEvents = streamingEvents.filter(e => e.type === 'task_run.progress_msg.search');
    
    const latestExecStatusMsg = progressMsgExecStatusEvents[progressMsgExecStatusEvents.length - 1];
    const latestSearchMsg = progressMsgSearchEvents[progressMsgSearchEvents.length - 1];
    
    const execStatusData = latestExecStatusMsg?.data as Record<string, unknown> | undefined;
    const searchData = latestSearchMsg?.data as Record<string, unknown> | undefined;
    
    const execStatusMessage = (execStatusData?.message as string) || null;
    const searchMessage = (searchData?.message as string) || null;
    
    // Default handling
    // Get the latest progress stats
    const progressStatsEvents = streamingEvents.filter(e => e.type === 'task_run.progress_stats');
    const latestProgressStats = progressStatsEvents[progressStatsEvents.length - 1];
    
    // console.log('[ProcessingStateDisplay] Progress stats events found:', progressStatsEvents.length);
    // if (latestProgressStats) {
    //   console.log('[ProcessingStateDisplay] Latest progress stats:', latestProgressStats.data);
    // }
    
    // Type assertions for accessing nested properties
    const progressData = latestProgressStats?.data as Record<string, unknown> | undefined;
    const statsData = progressData?.stats as Record<string, unknown> | undefined;
    const sourceStats = statsData?.source_stats as Record<string, unknown> | undefined;
    
    const numSourcesRead = (sourceStats?.num_sources_read as number) || 0;
    const numSourcesConsidered = (sourceStats?.num_sources_considered as number) || 0;
    const progressMeter = (statsData?.progress_meter as number) || 0;
    const sourcesReadSample = (sourceStats?.sources_read_sample as string[]) || [];
    
    // console.log('[ProcessingStateDisplay] Extracted metrics:', {
    //   numSourcesRead,
    //   numSourcesConsidered,
    //   progressMeter,
    //   sourcesReadSampleCount: sourcesReadSample.length
    // });
    
    // Get agent info
    const agentStartEvent = streamingEvents.find(e => e.type === 'mastra_agent_start');
    const agentData = agentStartEvent?.data as Record<string, unknown> | undefined;
    const agentName = (agentData?.agent as string) || 'ResearchAI';
    
    // Get task run state info
    const taskRunStateEvent = streamingEvents.find(e => e.type === 'task_run.state');
    const taskRunData = taskRunStateEvent?.data as Record<string, unknown> | undefined;
    const runData = taskRunData?.run as Record<string, unknown> | undefined;
    const processor = (runData?.processor as string) || (taskRunData?.processor as string) || 'base';
    const isRunning = (runData?.status || taskRunData?.status) === 'running';
    const isCompleted = (runData?.status || taskRunData?.status) === 'completed' || 
                        streamingEvents.some(e => e.type === 'mastra_final_response' || e.type === 'mastra_complete');
    
    // Build progress events list
    const defaultProgressEvents: ProgressEvent[] = [];
    
    // Research Initialized event
    if (agentStartEvent) {
      const timestamp = (agentData?.timestamp as string) || '';
      defaultProgressEvents.push({
        id: 'agent-start',
        title: 'Radar Initialized',
        description: `Agent ${agentName} starting`,
        timestamp: timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : '',
        status: 'completed',
      });
    }
    
    // Research Running event
    if (taskRunStateEvent && isRunning) {
      const timestamp = (taskRunData?.timestamp as string) || '';
      defaultProgressEvents.push({
        id: 'research-running',
        title: 'Research Running',
        description: `Processing with ${processor} processor`,
        timestamp: timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : '',
        status: isCompleted ? 'completed' : 'in-progress',
      });
    }
    
    // Research Completed event (only show when actually completed)
    if (isCompleted) {
      const completeEvent = streamingEvents.find(e => e.type === 'mastra_complete' || e.type === 'mastra_final_response');
      const completeData = completeEvent?.data as Record<string, unknown> | undefined;
      const timestamp = (completeData?.timestamp as string) || '';
      defaultProgressEvents.push({
        id: 'research-complete',
        title: 'Research Complete',
        description: 'Analysis finished',
        timestamp: timestamp ? new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : '',
        status: 'completed',
      });
    }
    
    return {
      sourcesRead: numSourcesRead,
      sourcesConsidered: numSourcesConsidered,
      progressMeter,
      sourcesReadSample,
      agentName,
      processor,
      isRunning,
      isCompleted,
      progressEvents: defaultProgressEvents,
      // Progress messages
      execStatusMessage,
      searchMessage,
    };
  };

  // Check for mastra events (including entity explorer events)
  const hasMastraEvents = streamingEvents.some(event => 
    event.type === 'mastra_agent_start' || 
    event.type === 'task_run.state' || 
    event.type === 'task_run.progress_stats' ||
    event.type === 'research_progress'
  );
  
  const streamingData = hasMastraEvents ? extractStreamingData() : null;
  const hasStarted = streamingEvents.length > 0;

  // Use streaming data metrics
  const sourcesRead = streamingData?.sourcesRead || 0;
  const sourcesConsidered = streamingData?.sourcesConsidered || 0;
  const progressMeter = streamingData?.progressMeter || 0;
  const sourcesReadSample = streamingData?.sourcesReadSample || [];
  const progressEvents = streamingData?.progressEvents || [];
  
  // Extract progress messages
  const execStatusMessage = (streamingData as Record<string, unknown>)?.execStatusMessage as string | null || null;
  const searchMessage = (streamingData as Record<string, unknown>)?.searchMessage as string | null || null;
  
  // Build current phase text - prioritize actual progress over generic status messages
  const currentPhase = sourcesRead > 0 && sourcesConsidered > 0 
    ? `Reading sources... (${sourcesRead}/${sourcesConsidered})`
    : execStatusMessage || 'Processing...';

  // Progress events collapsible state
  const [isProgressExpanded, setIsProgressExpanded] = useState(true);

  // Determine refresh interval based on research type
  const refreshInterval = 30;
  const refreshIntervalMs = refreshInterval * 1000;

  const [nextRefreshIn, setNextRefreshIn] = useState(refreshInterval);

  // Handle manual refresh with debouncing
  const handleManualRefresh = async () => {
    if (!onRefreshStatus || isRefreshing) return;
    
    setIsRefreshing(true);
    try {
      await onRefreshStatus();
      // Reset the countdown when manually refreshing
      setNextRefreshIn(refreshInterval);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Single interval timer - checks based on research type interval and handles countdown
  useEffect(() => {
    if (!onRefreshStatus) return;

    // Don't auto-refresh if there's a persistent error (unless dismissed)
    if (hasError && !dismissedError) return;

    let isMounted = true;

    // Single interval that handles both refresh and countdown
    const interval = setInterval(() => {
      if (isMounted && !isRefreshing && !(hasError && !dismissedError)) {
        onRefreshStatus();
        setNextRefreshIn(refreshInterval); // Reset countdown after refresh
      }
    }, refreshIntervalMs);

    // Countdown timer (runs every second)
    const countdownInterval = setInterval(() => {
      if (isMounted) {
        setNextRefreshIn(prev => prev > 0 ? prev - 1 : refreshInterval);
      }
    }, 1000);

    return () => {
      isMounted = false;
      clearInterval(interval);
      clearInterval(countdownInterval);
    };
  }, [onRefreshStatus, isRefreshing, hasError, dismissedError, refreshInterval, refreshIntervalMs]);

  // Reset dismissedError when error clears
  useEffect(() => {
    if (!hasError && dismissedError) {
      setDismissedError(false);
    }
  }, [hasError, dismissedError]);

  // Helper function to get user-friendly error message
  const getErrorMessage = (code?: string | number | null): { title: string; description: string; actionable: boolean } => {
    const codeStr = code?.toString().toUpperCase();
    
    switch (codeStr) {
      case '400':
      case 'BAD_REQUEST':
        return {
          title: 'Invalid Request',
          description: 'The research request contains invalid parameters or formatting. Please try starting a new research session.',
          actionable: true
        };
      case '401':
      case 'UNAUTHORIZED':
        return {
          title: 'Authentication Required',
          description: 'Your session has expired or authentication is missing. Please reconnect your wallet and try again.',
          actionable: true
        };
      case '403':
      case 'FORBIDDEN':
      case 'INSUFFICIENT_CREDITS':
        return {
          title: 'Insufficient Credits',
          description: 'You don\'t have enough credits to complete this research. Please top up your account and try again.',
          actionable: true
        };
      case '404':
      case 'NOT_FOUND':
      case 'SESSION_NOT_FOUND':
        return {
          title: 'Session Not Found',
          description: 'This research session could not be found. It may have been deleted or expired.',
          actionable: false
        };
      case '408':
      case 'TIMEOUT':
      case 'REQUEST_TIMEOUT':
        return {
          title: 'Request Timeout',
          description: 'The research request took too long to process. This can happen with very complex queries. Please try again with a more specific query.',
          actionable: true
        };
      case '429':
      case 'RATE_LIMIT':
      case 'TOO_MANY_REQUESTS':
        return {
          title: 'Rate Limit Exceeded',
          description: 'You\'ve made too many requests in a short time. Please wait a few minutes before trying again.',
          actionable: true
        };
      case '500':
      case 'INTERNAL_SERVER_ERROR':
      case 'SERVER_ERROR':
        return {
          title: 'Server Error',
          description: 'An internal server error occurred while processing your research. Our team has been notified. Please try again later.',
          actionable: true
        };
      case '502':
      case '503':
      case 'SERVICE_UNAVAILABLE':
      case 'BAD_GATEWAY':
        return {
          title: 'Service Temporarily Unavailable',
          description: 'The research service is temporarily unavailable. Please try again in a few minutes.',
          actionable: true
        };
      case '504':
      case 'GATEWAY_TIMEOUT':
        return {
          title: 'Gateway Timeout',
          description: 'The request timed out while connecting to the research service. Please check your connection and try again.',
          actionable: true
        };
      case 'NETWORK_ERROR':
      case 'CONNECTION_ERROR':
        return {
          title: 'Network Error',
          description: 'Unable to connect to the research service. Please check your internet connection and try again.',
          actionable: true
        };
      case 'PROCESSING_ERROR':
        return {
          title: 'Processing Error',
          description: 'An error occurred while processing your research query. Please try again or rephrase your query.',
          actionable: true
        };
      case 'QUOTA_EXCEEDED':
        return {
          title: 'Quota Exceeded',
          description: 'You\'ve reached your usage quota for this period. Please upgrade your plan or wait until your quota resets.',
          actionable: false
        };
      default:
        return {
          title: 'Research Error',
          description: effectiveErrorMessage,
          actionable: true
        };
    }
  };

  const errorInfo = hasError ? getErrorMessage(effectiveErrorCode) : null;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Header */}
        {/* <div className="mb-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Quick Research
          </Button>
        </div> */}

        {/* Error Display - Show at the top if there's an error and not dismissed */}
        {hasError && !dismissedError && errorInfo && (
          <div className="bg-destructive/10 border-2 border-destructive rounded-lg p-6 mb-6">
            <div className="flex items-start gap-4">
              <AlertCircle className="w-6 h-6 text-destructive flex-shrink-0 mt-1" />
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-semibold text-destructive mb-2">{errorInfo.title}</h2>
                <p className="text-foreground mb-4">{errorInfo.description}</p>
                
                {effectiveErrorCode && (
                  <p className="text-sm text-muted-foreground mb-4">
                    Error Code: <code className="px-2 py-1 bg-muted rounded">{effectiveErrorCode}</code>
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  {errorInfo.actionable && onRefreshStatus && (
                    <Button 
                      onClick={async () => {
                        setDismissedError(true);
                        await handleManualRefresh();
                      }}
                      variant="default"
                      className="gap-2"
                      disabled={isRefreshing}
                    >
                      <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                      {isRefreshing ? 'Retrying...' : 'Retry'}
                    </Button>
                  )}
                  <Button 
                    onClick={() => setDismissedError(true)}
                    variant="outline"
                  >
                    Dismiss
                  </Button>
                  <Button variant="outline" onClick={onBack}>
                    <span className="hidden sm:inline">Back to Research List</span>
                    <span className="sm:hidden">Back</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Research in Progress Card */}
        <div className="bg-card border border-border rounded-2xl p-4 mb-6">
          <div className="bg-sidebar rounded-2xl px-4 py-3 min-w-0 flex-1">
            {/* Current Phase Header */}
            <div className="flex items-center gap-2 mb-4">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin flex-shrink-0"></div>
              <span className="text-sm font-medium text-foreground">
                {currentPhase}
              </span>
            </div>

            {/* Looping Progress Bar */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">Processing</span>
                {onRefreshStatus && (
                  <span className="text-xs text-muted-foreground">Next check in {nextRefreshIn}s</span>
                )}
              </div>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-primary via-primary/80 to-primary rounded-full"
                  style={{ width: '30%' }}
                  animate={{ 
                    x: ['-100%', '400%']
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                />
              </div>
            </div>

            {/* Metrics Grid */}
            <motion.div 
              className="grid grid-cols-3 gap-4 mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="text-center p-4 bg-background rounded-lg"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <motion.div 
                  className="text-2xl font-bold text-primary mb-1"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.8, 1, 0.8]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  {sourcesRead}
                </motion.div>
                <div className="text-xs text-muted-foreground">
                  Sources Read
                </div>
              </motion.div>
              <motion.div 
                className="text-center p-4 bg-background rounded-lg"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <motion.div 
                  className="text-2xl font-bold text-primary mb-1"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.8, 1, 0.8]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.3
                  }}
                >
                  {sourcesConsidered}
                </motion.div>
                <div className="text-xs text-muted-foreground">
                  Sources Considered
                </div>
              </motion.div>
              <motion.div 
                className="text-center p-4 bg-background rounded-lg"
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <motion.div 
                  className="text-2xl font-bold text-primary mb-1"
                  animate={{ 
                    scale: [1, 1.1, 1],
                    opacity: [0.8, 1, 0.8]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 0.6
                  }}
                >
                    {progressMeter}%
                </motion.div>
                <div className="text-xs text-muted-foreground">
                  Progress
                </div>
              </motion.div>
            </motion.div>

            {/* Search Message Display */}
            {searchMessage && (
              <motion.div 
                className="mb-6 p-4 bg-background border border-primary/20 rounded-lg"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0 animate-pulse"></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-foreground mb-2">Search Strategy</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap break-words">
                      {searchMessage}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Sources Being Analyzed */}
            {sourcesReadSample.length > 0 && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-foreground">
                    Sources Being Analyzed 
                  </h4>
                </div>
                <div className="bg-background rounded-lg p-3 max-h-32 overflow-hidden relative">
                  <motion.div 
                    className="space-y-2"
                    animate={{ 
                      y: [0, -50] 
                    }}
                    transition={{
                      duration: 10,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                  >
                    {/* Deduplicate sources and show unique hostnames */}
                    {[...new Set(sourcesReadSample)].slice(0, 10).map((source, index) => {
                      // Safely parse hostname
                      let hostname = source;
                      try {
                        const url = new URL(source.startsWith('http') ? source : `https://${source}`);
                        hostname = url.hostname;
                      } catch {
                        hostname = source.slice(0, 40) + (source.length > 40 ? '...' : '');
                      }
                      
                      return (
                        <motion.div 
                          key={index} 
                          className="text-xs text-muted-foreground flex items-center gap-2"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ 
                            delay: index * 0.1,
                            duration: 0.3
                          }}
                        >
                          <motion.div 
                            className="w-2 h-2 bg-primary rounded-full flex-shrink-0"
                            animate={{ 
                              scale: [1, 1.2, 1],
                              opacity: [0.7, 1, 0.7]
                            }}
                            transition={{
                              duration: 1.5,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: index * 0.2
                            }}
                          />
                          <span className="truncate">
                            {hostname}
                          </span>
                        </motion.div>
                      );
                    })}
                  </motion.div>
                  <div className="absolute bottom-0 left-0 right-0 h-4 bg-gradient-to-t from-background to-transparent"></div>
                </div>
              </div>
            )}
          </div>

          {/* Progress Events */}
          {progressEvents.length > 0 && (
            <div className="bg-card border border-border rounded-lg p-4 mt-4">
              {/* Header with Toggle */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-medium text-foreground">Progress</h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsProgressExpanded(!isProgressExpanded)}
                  className="text-sm text-muted-foreground hover:text-foreground gap-2"
                >
                  {isProgressExpanded ? 'Hide' : 'Show'} {progressEvents.length} event{progressEvents.length !== 1 ? 's' : ''}
                  {isProgressExpanded ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Events List */}
              <AnimatePresence>
                {isProgressExpanded && (
                  <motion.div 
                    className="space-y-3"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    {progressEvents.map((event, index) => (
                      <motion.div 
                        key={event.id} 
                        className={`flex items-start gap-3 p-3 rounded-lg ${
                          event.status === 'completed' 
                            ? 'bg-primary/5 border-l-2 border-primary' 
                            : event.status === 'in-progress'
                            ? 'bg-accent border-l-2 border-primary'
                            : 'bg-muted/30 border-l-2 border-muted-foreground/30'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1, duration: 0.3 }}
                      >
                        {/* Icon */}
                        <div className="flex-shrink-0 mt-0.5">
                          {event.status === 'completed' ? (
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: "spring", stiffness: 500, delay: 0.2 }}
                            >
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                            </motion.div>
                          ) : event.status === 'in-progress' ? (
                            <motion.div
                              animate={{ rotate: 360 }}
                              transition={{ 
                                duration: 1,
                                repeat: Infinity,
                                ease: "linear"
                              }}
                            >
                              <Loader2 className="h-5 w-5 text-primary" />
                            </motion.div>
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className={`text-sm font-medium truncate ${
                              event.status === 'completed' 
                                ? 'text-primary' 
                                : event.status === 'in-progress'
                                ? 'text-foreground'
                                : 'text-muted-foreground'
                            }`}>
                              {event.title}
                            </h4>
                            {event.timestamp && (
                              <span className="text-xs text-muted-foreground whitespace-nowrap">
                                {event.timestamp}
                              </span>
                            )}
                          </div>
                          {event.description && (
                            <p className="text-xs text-muted-foreground mt-1 truncate">
                              {event.description}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Query Display */}
        <div className="bg-card border border-border rounded-lg p-6 mb-6">
          <div className="mb-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">
                Your Query:
              </h3>
            </div>
            <p className="text-foreground break-words line-clamp-3 sm:line-clamp-none">{query}</p>
          </div>

          {/* Partial Content */}
          {partialContent && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-foreground mb-3">Partial Results:</h3>
              <div className="bg-muted/50 rounded-lg p-4">
                <MarkdownRenderer content={partialContent} />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              onClick={handleManualRefresh}
              variant="outline"
              className="gap-2"
              disabled={isRefreshing}
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              {isRefreshing ? 'Checking...' : 'Check Status'}
            </Button>
            <Button variant="outline" onClick={onBack}>
              <span className="hidden sm:inline">Back to Research List</span>
              <span className="sm:hidden">Back</span>
            </Button>
          </div>

          {/* Info Note */}
          {hasError && !dismissedError ? (
            <div className="mt-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 text-destructive mt-0.5" />
                <div className="text-sm text-foreground">
                  <strong>Troubleshooting Tips:</strong>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Check your internet connection and try again</li>
                    <li>Ensure you have sufficient credits in your account</li>
                    <li>Try rephrasing your query if it&apos;s very complex</li>
                    <li>Wait a few minutes before retrying if you&apos;ve hit rate limits</li>
                    <li>Contact support if the issue persists</li>
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <div className="flex gap-2">
                <AlertCircle className="w-4 h-4 text-primary mt-0.5" />
                <div className="text-sm text-foreground">
                  <strong>Note:</strong> {hasStarted 
                    ? 'This research session is processing in the background.' 
                    : 'Your research request is in the queue and will start processing shortly.'
                  } The page automatically refreshes every 30 seconds to check for updates. 
                  You can also manually check the status using the button above.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};