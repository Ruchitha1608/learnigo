'use client';

/**
 * Enable3 Loyalty Widget Component
 * Embeds the full Enable3 loyalty widget using iframe with enhanced UX
 */

import React, { useEffect, useState, useCallback } from 'react';
import { getUserLoyaltyWidget } from '@/actions/enable3';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Loader2,
  RefreshCw,
  AlertCircle,
  Trophy,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface Enable3WidgetProps {
  userId: string;
  height?: string;
  className?: string;
}

export function Enable3Widget({
  userId,
  height = '600px',
  className = '',
}: Enable3WidgetProps) {
  const [widgetUrl, setWidgetUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);

  const loadWidget = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      setIframeLoaded(false);

      const result = await getUserLoyaltyWidget(userId);

      if (result.success && result.widgetUrl) {
        setWidgetUrl(result.widgetUrl);
      } else {
        setError(result.error || 'Failed to load loyalty widget');
      }
    } catch (err) {
      console.error('Error loading widget:', err);
      setError(
        'An unexpected error occurred while loading the loyalty program'
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadWidget();
  }, [loadWidget]);

  const handleRetry = () => {
    setRetryCount((prev) => prev + 1);
    loadWidget();
  };

  const handleIframeLoad = () => {
    setIframeLoaded(true);
  };

  // Loading state with skeleton
  if (loading) {
    return (
      <div
        className={cn(
          'bg-background relative flex flex-col items-center justify-center overflow-hidden',
          className
        )}
        style={{ height, width: '100%' }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-primary/10" />
          <div className="absolute top-1/4 left-1/4 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute right-1/4 bottom-1/4 h-24 w-24 rounded-full bg-primary/5 blur-2xl" />
        </div>

        <div className="z-10 flex flex-col items-center gap-4">
          <div className="relative">
            <div className="rounded-full border border-primary/20 bg-primary/10 p-4">
              <Trophy className="h-8 w-8 text-primary" />
            </div>
            <div className="absolute -top-1 -right-1">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          </div>

          <div className="space-y-2 text-center">
            <h3 className="text-foreground flex items-center justify-center gap-2 text-lg font-semibold">
              Loading Loyalty Program
              <Sparkles className="h-4 w-4 text-primary" />
            </h3>
            <p className="text-muted-foreground max-w-md text-sm">
              Setting up your personalized rewards dashboard...
            </p>
          </div>

          {/* Loading skeleton */}
          <div className="mt-6 w-full max-w-md space-y-3">
            <Skeleton className="mx-auto h-4 w-3/4 bg-primary/10" />
            <Skeleton className="mx-auto h-4 w-1/2 bg-primary/10" />
            <Skeleton className="h-8 w-full bg-primary/10" />
          </div>
        </div>
      </div>
    );
  }

  // Error state with retry option
  if (error || !widgetUrl) {
    return (
      <div
        className={cn(
          'bg-background relative flex flex-col items-center justify-center overflow-hidden',
          className
        )}
        style={{ height, width: '100%' }}
      >
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="from-destructive/20 to-destructive/10 absolute inset-0 bg-gradient-to-br via-transparent" />
        </div>

        <div className="z-10 max-w-md space-y-4 p-6 text-center">
          <div className="bg-destructive/10 border-destructive/20 mx-auto w-fit rounded-full border p-4">
            <AlertCircle className="text-destructive h-8 w-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-foreground text-lg font-semibold">
              Unable to Load Loyalty Program
            </h3>
            <p className="text-muted-foreground text-sm">
              {error ||
                'The loyalty widget is currently unavailable. Please try again.'}
            </p>
            {retryCount > 0 && (
              <Badge variant="outline" className="text-xs">
                Retry attempt: {retryCount}
              </Badge>
            )}
          </div>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <Button
              onClick={handleRetry}
              size="sm"
              className="gap-2 bg-primary font-medium text-primary-foreground hover:bg-primary/90"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-primary/30 text-primary hover:bg-primary/10"
              onClick={() => window.open('https://enable3.io/', '_blank')}
            >
              <ExternalLink className="h-4 w-4" />
              Visit Enable3
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative h-full w-full overflow-hidden rounded-b-lg',
        className
      )}
      style={{ height }}
    >
      {/* Loading overlay while iframe loads */}
      {!iframeLoaded && (
        <div className="bg-background absolute inset-0 z-10 flex items-center justify-center rounded-b-lg">
          <div className="flex flex-col items-center gap-3">
            <div className="rounded-full bg-primary/10 p-3">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
            <p className="text-muted-foreground text-sm">Loading widget...</p>
          </div>
        </div>
      )}

      <iframe
        src={widgetUrl}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
          display: 'block',
          borderRadius: '0 0 0.5rem 0.5rem',
        }}
        title="Enable3 Loyalty Widget"
        allow="clipboard-read; clipboard-write; web-share"
        sandbox="allow-same-origin allow-scripts allow-popups allow-forms allow-downloads"
        loading="lazy"
        onLoad={handleIframeLoad}
        className={cn(
          'custom-scrollbar transition-opacity duration-300',
          iframeLoaded ? 'opacity-100' : 'opacity-0'
        )}
      />

      {/* Subtle border overlay */}
      <div className="border-border/50 pointer-events-none absolute inset-0 rounded-b-lg border" />
    </div>
  );
}
