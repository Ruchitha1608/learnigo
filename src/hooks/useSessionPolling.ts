import { useState, useEffect, useRef, useCallback } from 'react';
import { getChatSessionDetailsApi } from '@/service-apis/chat-sessions-api';
import { ChatSessionWithMessages } from '@/types/chat-sessions';
import { Course } from '@/types/course';
import { extractCourseFromMessage, findCompletedCourseMessage } from '@/utils/course-session';

export interface SessionPollingState {
  isPolling: boolean;
  session: ChatSessionWithMessages | null;
  course: Course | null;
  error: string | null;
  pollCount: number;
  secondsUntilNextPoll: number;
}

interface UseSessionPollingOptions {
  sessionId: string | null;
  onSessionComplete?: (session: ChatSessionWithMessages, course: Course) => void;
  onError?: (error: string) => void;
  pollingInterval?: number; // in milliseconds
  maxPollingAttempts?: number; // stop polling after this many attempts
  enabled?: boolean; // whether polling is enabled
}

/**
 * Hook to poll a session status until it's completed or fails
 * Used when a session status is ACTIVE and doesn't have complete course data
 */
export function useSessionPolling({
  sessionId,
  onSessionComplete,
  onError,
  pollingInterval = 10000, // 10 seconds
  maxPollingAttempts = 60, // 10 minutes max (60 attempts * 10 seconds)
  enabled = true,
}: UseSessionPollingOptions) {
  const [state, setState] = useState<SessionPollingState>({
    isPolling: false,
    session: null,
    course: null,
    error: null,
    pollCount: 0,
    secondsUntilNextPoll: 0,
  });

  // Use refs to avoid stale closures and dependency issues
  const pollingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const pollCountRef = useRef<number>(0);
  const isMountedRef = useRef<boolean>(true);
  const isPollingRef = useRef<boolean>(false);
  
  // Store callbacks in refs to avoid dependency issues
  const onSessionCompleteRef = useRef(onSessionComplete);
  const onErrorRef = useRef(onError);
  
  // Keep refs updated
  useEffect(() => {
    onSessionCompleteRef.current = onSessionComplete;
    onErrorRef.current = onError;
  });

  // Cleanup on unmount
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  // The actual polling function
  const doPoll = useCallback(async (
    currentSessionId: string,
    interval: number,
    maxAttempts: number
  ) => {
    if (!isMountedRef.current || !isPollingRef.current) {
     // console.log('Polling skipped: not mounted or polling stopped');
      return;
    }

    // Check max attempts
    if (pollCountRef.current >= maxAttempts) {
      //console.log('Max polling attempts reached');
      isPollingRef.current = false;
      if (isMountedRef.current) {
        setState((prev) => ({
          ...prev,
          isPolling: false,
          error: 'Session processing timeout. Please try again later.',
        }));
        onErrorRef.current?.('Session processing timeout after maximum attempts');
      }
      return;
    }

    try {
      pollCountRef.current += 1;
      
      //console.log(`Polling session ${currentSessionId}, attempt ${pollCountRef.current}/${maxAttempts}`);
      
      const sessionDetails = await getChatSessionDetailsApi(currentSessionId);

      if (!isMountedRef.current || !isPollingRef.current) {
        //console.log('Polling cancelled - component unmounted or polling stopped');
        return;
      }

      //console.log(`Session status: ${sessionDetails.status}`);
      setState((prev) => ({
        ...prev,
        session: sessionDetails,
        pollCount: pollCountRef.current,
      }));

      // Check session status - if COMPLETED, try to extract course
      if (sessionDetails.status === 'COMPLETED') {
       // console.log('Session completed, extracting course data...');
        const assistantMessage = findCompletedCourseMessage(sessionDetails.messages || []);
        
        if (assistantMessage) {
          const courseData = extractCourseFromMessage(assistantMessage, currentSessionId);
          
          if (courseData) {
           // console.log('Course data extracted successfully');
            isPollingRef.current = false;
            setState((prev) => ({
              ...prev,
              isPolling: false,
              course: courseData,
              session: sessionDetails,
              secondsUntilNextPoll: 0,
            }));

            onSessionCompleteRef.current?.(sessionDetails, courseData);
            return; // Stop polling
          }
        }
        
        // Status is COMPLETED but no course data - this is an error
        console.error('Session completed but no course data found');
        isPollingRef.current = false;
        setState((prev) => ({
          ...prev,
          isPolling: false,
          error: 'Course generation completed but no course data found',
          secondsUntilNextPoll: 0,
        }));
        onErrorRef.current?.('Course generation completed but no course data found');
        return;
      }

      // Check if session has failed
      if (sessionDetails.status === 'FAILED' || sessionDetails.status === 'INACTIVE') {
       // console.log('Session failed or inactive');
        isPollingRef.current = false;
        setState((prev) => ({
          ...prev,
          isPolling: false,
          error: 'Course generation failed',
          secondsUntilNextPoll: 0,
        }));
        onErrorRef.current?.('Course generation failed');
        return;
      }

      // Status is still ACTIVE - schedule next poll
      if (sessionDetails.status === 'ACTIVE' && isMountedRef.current && isPollingRef.current) {
        //console.log(`Session still ACTIVE, scheduling next poll in ${interval / 1000} seconds`);
        
        // Set countdown state
        setState((prev) => ({
          ...prev,
          secondsUntilNextPoll: Math.ceil(interval / 1000),
        }));

        // Start countdown timer
        let secondsLeft = Math.ceil(interval / 1000);
        
        // Clear any existing countdown
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
        }
        
        countdownIntervalRef.current = setInterval(() => {
          secondsLeft -= 1;
          if (isMountedRef.current && isPollingRef.current) {
            setState((prev) => ({
              ...prev,
              secondsUntilNextPoll: Math.max(0, secondsLeft),
            }));
          }
          
          if (secondsLeft <= 0) {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
            }
          }
        }, 1000);

        // Schedule next poll
        pollingTimeoutRef.current = setTimeout(() => {
          doPoll(currentSessionId, interval, maxAttempts);
        }, interval);
      }
    } catch (error) {
      console.error('Error polling session:', error);
      
      if (!isMountedRef.current || !isPollingRef.current) return;

      // On error, retry a few times before giving up
      if (pollCountRef.current < 3) {
       // console.log('Retrying poll after error...');
        pollingTimeoutRef.current = setTimeout(() => {
          doPoll(currentSessionId, interval, maxAttempts);
        }, interval);
      } else {
        isPollingRef.current = false;
        setState((prev) => ({
          ...prev,
          isPolling: false,
          error: error instanceof Error ? error.message : 'Failed to fetch session',
          secondsUntilNextPoll: 0,
        }));
        onErrorRef.current?.(error instanceof Error ? error.message : 'Failed to fetch session');
      }
    }
  }, []);

  // Manual refresh function
  const refreshNow = useCallback(() => {
    if (!sessionId || !enabled || !isMountedRef.current) {
      return;
    }

    //console.log('Manual refresh triggered');

    // Clear existing timeouts
    if (pollingTimeoutRef.current) {
      clearTimeout(pollingTimeoutRef.current);
      pollingTimeoutRef.current = null;
    }

    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    // Reset countdown
    setState((prev) => ({
      ...prev,
      secondsUntilNextPoll: 0,
    }));

    // Poll immediately
    doPoll(sessionId, pollingInterval, maxPollingAttempts);
  }, [sessionId, enabled, pollingInterval, maxPollingAttempts, doPoll]);

  // Start polling function
  const startPolling = useCallback(() => {
    if (!sessionId || !enabled) {
      return;
    }

    // Clear any existing timeouts
    if (pollingTimeoutRef.current) {
      clearTimeout(pollingTimeoutRef.current);
      pollingTimeoutRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    // Reset state
    pollCountRef.current = 0;
    isPollingRef.current = true;

    setState({
      isPolling: true,
      session: null,
      course: null,
      error: null,
      pollCount: 0,
      secondsUntilNextPoll: 0,
    });

    // Start polling immediately
    doPoll(sessionId, pollingInterval, maxPollingAttempts);
  }, [sessionId, enabled, pollingInterval, maxPollingAttempts, doPoll]);

  // Stop polling function
  const stopPolling = useCallback(() => {
    isPollingRef.current = false;
    
    if (pollingTimeoutRef.current) {
      clearTimeout(pollingTimeoutRef.current);
      pollingTimeoutRef.current = null;
    }

    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }

    if (isMountedRef.current) {
      setState((prev) => ({
        ...prev,
        isPolling: false,
        secondsUntilNextPoll: 0,
      }));
    }
  }, []);

  // Auto-start/stop polling when sessionId or enabled changes
  useEffect(() => {
    //console.log('useSessionPolling effect - sessionId:', sessionId, 'enabled:', enabled);
    
    if (sessionId && enabled) {
      //console.log('Starting polling for session:', sessionId);
      
      // Clear any existing timeouts
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
        pollingTimeoutRef.current = null;
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }

      // Reset and start
      pollCountRef.current = 0;
      isPollingRef.current = true;

      setState({
        isPolling: true,
        session: null,
        course: null,
        error: null,
        pollCount: 0,
        secondsUntilNextPoll: 0,
      });

      // Start polling immediately - pass values directly
      doPoll(sessionId, pollingInterval, maxPollingAttempts);
    } else {
      // Stop polling
      //console.log('Stopping polling - sessionId:', sessionId, 'enabled:', enabled);
      isPollingRef.current = false;
      
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
        pollingTimeoutRef.current = null;
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }

      if (isMountedRef.current) {
        setState({
          isPolling: false,
          session: null,
          course: null,
          error: null,
          pollCount: 0,
          secondsUntilNextPoll: 0,
        });
      }
    }

    return () => {
      if (pollingTimeoutRef.current) {
        clearTimeout(pollingTimeoutRef.current);
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, [sessionId, enabled, pollingInterval, maxPollingAttempts, doPoll]);

  return {
    ...state,
    startPolling,
    stopPolling,
    refreshNow,
  };
}
