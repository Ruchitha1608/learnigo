import {
  CourseGenerateRequest,
  CourseStreamEvent,
  CourseStreamEventType,
} from '@/types/course';

/**
 * Sleep function for retry delays
 */
const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Stream course generation using POST request with server-sent events
 * Calls the /courses/generate/stream endpoint
 */
export const streamCourseGeneration = async (
  request: CourseGenerateRequest,
  onEvent: (event: CourseStreamEvent) => void,
  onError?: (error: string) => void,
  onComplete?: () => void
): Promise<void> => {
  const url = '/api/courses/generate/stream';

  // Validate and normalize the request
  const normalizedRequest = {
    message: request.message,
    processor: request.processor.toLowerCase() as CourseGenerateRequest['processor'],
    title: request.title,
    // Only include sessionId if it exists
    ...(request.sessionId && { sessionId: request.sessionId }),
  };

  let controller: AbortController | null = null;
  let streamTimeout: NodeJS.Timeout | null = null;
  let retryCount = 0;
  const maxRetries = 3;

  const attemptRequest = async (): Promise<void> => {
    try {
      // Create abort controller for manual cancellation
      controller = new AbortController();

      // Set timeout for streaming requests (30 minutes for course generation)
      streamTimeout = setTimeout(() => {
        controller?.abort();
        onError?.('Stream timeout - request took too long to complete');
      }, 1800000); // 30 minutes

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Accept: 'text/event-stream',
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
        body: JSON.stringify(normalizedRequest),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');

        // Handle specific error cases
        if (response.status === 429) {
          // Rate limiting - retry with exponential backoff
          if (retryCount < maxRetries) {
            retryCount++;
            const delay = Math.pow(2, retryCount) * 1000; // 2s, 4s, 8s
            await sleep(delay);
            return attemptRequest();
          } else {
            throw new Error('Too many requests. Please try again later.');
          }
        }

        if (response.status === 422) {
          // Validation error - don't retry
          throw new Error(`Invalid request format: ${errorText}`);
        }

        throw new Error(
          `HTTP ${response.status}: ${response.statusText}. ${errorText}`
        );
      }

      if (!response.body) {
        throw new Error('Response body is not readable');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        // Reset timeout on each chunk received
        if (streamTimeout) {
          clearTimeout(streamTimeout);
          streamTimeout = setTimeout(() => {
            controller?.abort();
            onError?.('Stream timeout - no new data received');
          }, 1800000); // 30 minutes
        }

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');

        // Keep the last incomplete line in buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim() === '') continue;

          if (line.startsWith('id:')) {
            // Skip id lines for now
            continue;
          }

          if (line.startsWith('data:')) {
            try {
              const dataStr = line.substring(5).trim();

              // Check for error messages
              if (dataStr.startsWith('Streaming error:')) {
                const errorMsg = dataStr.replace('Streaming error:', '').trim();
                onError?.(errorMsg);
                continue;
              }

              // Skip empty data
              if (!dataStr || dataStr === '[DONE]') {
                continue;
              }

              const data = JSON.parse(dataStr);

              // Handle the event based on type
              const eventType = data.type as CourseStreamEventType;

              if (eventType) {
                const event: CourseStreamEvent = {
                  type: eventType,
                  data: data.data || data,
                };
                onEvent(event);
              }
            } catch (parseError) {
              // Log parse errors but continue processing
              console.warn('Failed to parse SSE data:', line, parseError);
            }
          }
        }
      }

      // Clear timeout on successful completion
      if (streamTimeout) {
        clearTimeout(streamTimeout);
      }

      onComplete?.();
    } catch (error) {
      // Clear timeout on error
      if (streamTimeout) {
        clearTimeout(streamTimeout);
      }

      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          onError?.('Request was cancelled');
        } else {
          // Retry on network errors
          if (
            retryCount < maxRetries &&
            (error.message.includes('network') ||
              error.message.includes('fetch'))
          ) {
            retryCount++;
            const delay = Math.pow(2, retryCount) * 1000;
            await sleep(delay);
            return attemptRequest();
          }
          onError?.(error.message);
        }
      } else {
        onError?.('An unknown error occurred');
      }
    }
  };

  await attemptRequest();
};

/**
 * Cancel any ongoing course generation stream
 * This is a placeholder - actual implementation would need to track the controller
 */
export const cancelCourseGeneration = (): void => {
  // This would be implemented with a ref to the abort controller in the hook
  //console.log('Cancel course generation requested');
};
