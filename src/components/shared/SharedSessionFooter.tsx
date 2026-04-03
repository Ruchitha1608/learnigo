'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';
import { env } from '@/env';
import { Button } from '@/components/ui/button';

interface SharedSessionFooterProps {
  className?: string;
}

export const SharedSessionFooter: React.FC<SharedSessionFooterProps> = ({
  className,
}) => {
  return (
    <footer className={cn(
      'bg-muted/50 border-t border-border py-8 mt-auto',
      className
    )}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-4">
        <p className="text-sm text-muted-foreground">
          This conversation was shared from Generalized AI - AI-powered learning platform
        </p>
        
        <Button
          onClick={() => window.open(env.NEXT_PUBLIC_APP_URL, '_blank')}
          className="gap-2 text-secondary-foreground"
        >
          Try Generalized AI for Free
          <ExternalLink className="w-4 h-4" />
        </Button>
      </div>
    </footer>
  );
};

export default SharedSessionFooter;
