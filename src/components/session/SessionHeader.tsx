import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

interface SessionHeaderProps {
  title: string;
  processor: string;
  sessionId?: string;
  onBack: () => void;
}

export const SessionHeader: React.FC<SessionHeaderProps> = ({
  title,
  processor,
  onBack,
}) => {
  return (
    <div className="flex items-center gap-4 mb-8">
      <Button onClick={onBack} className='!bg-card' variant="outline" size="sm">
        <ArrowLeft className="h-4 w-4" />
        
      </Button>
      <div className="flex-1">
        <h1 className="text-2xl font-semibold text-foreground truncate">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Processor: {processor}
          {/* {sessionId && ` • Session: ${sessionId}`} */}
        </p>
      </div>
    </div>
  );
};
