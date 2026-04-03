'use client';
import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, ArrowLeft, ExternalLink } from 'lucide-react';
import { env } from '@/env';

export default function SharedNotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle className="text-xl">Session Not Found</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <p className="text-sm text-muted-foreground">
            This shared session is no longer available. It may have been removed or the link is incorrect.
          </p>
          
          <div className="space-y-2">
            <Link 
              href="/"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all h-9 px-4 w-full bg-primary text-primary-foreground shadow-xs hover:bg-primary/90"
            >
              <ArrowLeft className="h-4 w-4" />
              Go to Generalized AI
            </Link>
            
            <button
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all h-9 px-4 w-full border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground"
              onClick={() => window.open(env.NEXT_PUBLIC_APP_URL, '_blank')}
            >
              Try Generalized AI for Free
              <ExternalLink className="h-4 w-4" />
            </button>
          </div>
          
          <div className="pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              Generalized AI- AI-powered learning platform
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}