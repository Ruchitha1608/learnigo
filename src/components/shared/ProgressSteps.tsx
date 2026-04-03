"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUp, ChevronDown, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ProgressStep {
  id: string;
  title: string;
  description?: string;
  timestamp: string;
  status: 'pending' | 'in-progress' | 'completed';
}

interface ProgressStepsProps {
  steps: ProgressStep[];
  isLoading?: boolean;
  currentStep?: string;
}

export function ProgressSteps({ steps, isLoading = false, currentStep }: ProgressStepsProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const completedSteps = steps.filter(step => step.status === 'completed').length;
  const totalSteps = steps.length;

  return (
    <div className="bg-card border border-border rounded-lg p-4">
      {/* Header with Toggle */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-medium text-foreground">Progress</h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm text-muted-foreground hover:text-foreground gap-2"
        >
          {isExpanded ? 'Hide' : 'Show'} {totalSteps} event{totalSteps !== 1 ? 's' : ''}
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Enhanced Steps Display */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div 
            className="space-y-3"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            {steps.map((step, index) => (
              <motion.div 
                key={step.id} 
                className={`flex items-start gap-3 p-3 rounded-lg ${
                  step.status === 'completed' 
                    ? 'bg-primary/5 border-l-2 border-primary' 
                    : step.status === 'in-progress'
                    ? 'bg-accent border-l-2 border-primary'
                    : 'bg-muted/30 border-l-2 border-muted-foreground/30'
                }`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ 
                  opacity: 1, 
                  x: 0,
                  ...(step.status === 'in-progress' && {
                    backgroundColor: ["rgba(var(--accent))", "rgba(var(--accent), 0.5)", "rgba(var(--accent))"]
                  })
                }}
                transition={{ 
                  delay: index * 0.1,
                  duration: 0.3,
                  ...(step.status === 'in-progress' && {
                    backgroundColor: {
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }
                  })
                }}
                whileHover={{ scale: 1.02, x: 5 }}
              >
              {/* Enhanced Icon */}
              <div className="shrink-0 mt-0.5">
                {step.status === 'completed' ? (
                  <div className="relative">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 500, delay: 0.2 }}
                    >
                      <CheckCircle2 className="h-5 w-5 text-primary" />
                    </motion.div>
                    <motion.div 
                      className="absolute inset-0 rounded-full bg-primary/20"
                      animate={{ 
                        scale: [0, 2, 0],
                        opacity: [0.5, 0, 0.5]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeOut"
                      }}
                    />
                  </div>
                ) : step.status === 'in-progress' ? (
                  <div className="relative">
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
                    <motion.div 
                      className="absolute inset-0 rounded-full bg-primary/20"
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.6, 0.3]
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut"
                      }}
                    />
                  </div>
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground" />
                )}
              </div>

              {/* Enhanced Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-sm font-medium truncate ${
                    step.status === 'completed' 
                      ? 'text-primary' 
                      : step.status === 'in-progress'
                      ? 'text-foreground'
                      : 'text-muted-foreground'
                  }`}>
                    {step.title}
                  </h4>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {step.timestamp}
                  </span>
                </div>
                {step.description && (
                  <p className={`text-xs mt-1 line-clamp-2 ${
                    step.status === 'completed'
                      ? 'text-primary/80'
                      : step.status === 'in-progress'
                      ? 'text-foreground/80' 
                      : 'text-muted-foreground'
                  }`}>
                    {step.description}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
      </AnimatePresence>

      {/* Current Status when Collapsed */}
      {!isExpanded && currentStep && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
          <span>{currentStep}</span>
          <span className="ml-auto">
            {completedSteps}/{totalSteps} complete
          </span>
        </div>
      )}
    </div>
  );
}
