'use client';

/**
 * Loyalty Quick Access Dialog
 * Shows loyalty balance and quick access to widget with enhanced UX
 */

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Trophy, Sparkles, Gift, X, Maximize2, Minimize2 } from 'lucide-react';
import { Enable3Widget } from '@/components/enable3';
import { cn } from '@/lib/utils';

interface LoyaltyDialogProps {
  userId: string;
  trigger?: React.ReactNode;
}

export function LoyaltyDialog({ userId, trigger }: LoyaltyDialogProps) {
  const [open, setOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Handle fullscreen toggle
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Handle escape key to close dialog
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button
            variant="outline"
            size="sm"
            className={cn(
              'relative gap-2 border-primary/30 hover:border-primary/50',
              'group transition-all duration-300 hover:bg-primary/10',
              'bg-gradient-to-r from-primary/5 to-transparent',
              'shine-effect overflow-hidden'
            )}
          >
            <Trophy className="h-4 w-4 text-primary transition-transform group-hover:scale-110" />
            <span className="font-medium text-primary">Loyalty Rewards</span>
            <Badge
              variant="outline"
              className="ml-1 border-transparent bg-primary/20 px-1.5 py-0.5 text-xs text-primary"
            >
              <Sparkles className="mr-1 h-3 w-3" />
              New
            </Badge>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent
        className={cn(
          'border-border/50 bg-background flex flex-col gap-0 p-0',
          'transition-all duration-300 ease-in-out',
          isFullscreen
            ? 'h-[100vh] w-[100vw] max-w-[100vw] rounded-none'
            : 'h-[600px] w-[90vw] max-w-3xl rounded-lg'
        )}
        showCloseButton={false}
      >
        {/* Custom Header */}
        <DialogHeader className="border-border/50 flex shrink-0 flex-row items-center justify-between border-b bg-gradient-to-r from-primary/10 to-transparent px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/20 p-1.5">
              <Trophy className="h-4 w-4 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-foreground flex items-center gap-2 text-base font-semibold">
                Loyalty Program
                <Badge
                  variant="outline"
                  className="border-transparent bg-primary/20 px-1.5 py-0.5 text-xs text-primary"
                >
                  <Gift className="mr-1 h-3 w-3" />
                  Rewards
                </Badge>
              </DialogTitle>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleFullscreen}
              className="text-muted-foreground size-8 transition-colors hover:bg-primary/10 hover:text-primary"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setOpen(false)}
              className="hover:bg-destructive/10 text-muted-foreground hover:text-destructive size-8 transition-colors"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* Widget Container */}
        <div className="min-h-0 flex-1 overflow-hidden rounded-b-lg">
          <Enable3Widget
            userId={userId}
            height="100%"
            className="h-full w-full"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
