'use client';

import React, { useEffect, useState } from 'react';
import { useParams, notFound } from 'next/navigation';
import { 
  SharedSessionHeader, 
  SharedSessionFooter, 
  SharedCourseViewer 
} from '@/components/shared';
import { getSharedSessionApi } from '@/service-apis/shared-session-client-api';
import { extractCourseFromMessage, findCompletedCourseMessage } from '@/utils/course-session';
import { Course } from '@/types/course';
import { GetChatSessionDetailsResponse } from '@/types/chat-sessions';
import { Loader2, AlertCircle, ExternalLink } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { env } from '@/env';

export default function SharedPage() {
  const params = useParams();
  const shareToken = params?.shareToken as string;
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionData, setSessionData] = useState<GetChatSessionDetailsResponse | null>(null);
  const [course, setCourse] = useState<Course | null>(null);

  useEffect(() => {
    if (!shareToken) {
      notFound();
      return;
    }

    const fetchSharedSession = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getSharedSessionApi(shareToken);
        setSessionData(data);

        // Extract course from the session messages
        if (data.messages && data.messages.length > 0) {
          const assistantMessage = findCompletedCourseMessage(data.messages);
          if (assistantMessage) {
            // Use shareToken as sessionId if sessionId is not available
            const sessionId = data.sessionId || shareToken;
            const extractedCourse = extractCourseFromMessage(assistantMessage, sessionId);
            if (extractedCourse) {
              setCourse(extractedCourse);
            } else {
              console.error('Could not extract course from message:', assistantMessage);
              setError('Could not load course content from this session');
            }
          } else {
            console.error('No assistant message with course data found');
            setError('No completed course found in this session');
          }
        } else {
          setError('This session has no content');
        }
      } catch (err) {
        console.error('Error fetching shared session:', err);
        setError('Session not found or no longer available');
      } finally {
        setIsLoading(false);
      }
    };

    fetchSharedSession();
  }, [shareToken]);

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading shared session...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !sessionData || !course) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-8 w-8 text-destructive" />
            </div>
            <CardTitle className="text-xl">Unable to Load Session</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              {error || 'This shared session is no longer available.'}
            </p>
            
            <div className="space-y-2">
              <Button
                onClick={() => window.open(env.NEXT_PUBLIC_APP_URL, '_blank')}
                className="w-full gap-2 text-secondary-foreground"
              >
                Try Generalized AI for Free
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="pt-4 border-t">
              <p className="text-xs text-muted-foreground">
                Generalized AI - AI-powered learning platform
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Get processor from the user message if available
  const userMessage = sessionData.messages?.find((m) => m.role === 'USER');
  const processor = userMessage?.processor || undefined;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <SharedSessionHeader
        title={sessionData.title}
        processor={processor}
        sharedAt={sessionData.sharedAt || undefined}
        viewCount={sessionData.shareViewCount}
      />

      {/* Main Content */}
      <main className="flex-1 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SharedCourseViewer course={course} />
        </div>
      </main>

      {/* Footer */}
      <SharedSessionFooter />
    </div>
  );
}