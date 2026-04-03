"use client";

import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface ProcessingLoaderProps {
  title?: string;
  description?: string;
  progress?: number;
  steps?: string[];
  currentStep?: number;
  variant?: "default" | "compact" | "detailed";
  className?: string;
  icon?: React.ReactNode;
}

export function ProcessingLoader({
  title = "Processing...",
  description = "Please wait while we process your request",
  progress,
  steps = [],
  currentStep = 0,
  variant = "default",
  className,
  icon,
}: ProcessingLoaderProps) {
  const defaultSteps = [
    "Initializing...",
    "Processing data...",
    "Finalizing results...",
  ];

  const displaySteps = steps.length > 0 ? steps : defaultSteps;

  const renderSpinner = () => (
    <div className="relative h-20 w-20">
      <div className="absolute h-20 w-20 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
      <div className="absolute h-20 w-20 animate-pulse rounded-full border-4 border-primary/10" />
      {icon && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-primary">{icon}</div>
        </div>
      )}
    </div>
  );

  const renderProgressBar = () => (
    <div className="w-full max-w-md">
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress || 0}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
      {progress !== undefined && (
        <div className="mt-2 text-center text-sm text-muted-foreground">
          {Math.round(progress)}% Complete
        </div>
      )}
    </div>
  );

  const renderSkeletonLines = () => (
    <div className="w-full max-w-md space-y-3">
      <Skeleton className="h-2 w-full rounded-full" />
      <Skeleton className="h-2 w-3/4 rounded-full" />
      <Skeleton className="h-2 w-1/2 rounded-full" />
    </div>
  );

  const renderSteps = () => (
    <div className="w-full max-w-md space-y-3">
      {displaySteps.map((step, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, x: -20 }}
          animate={{
            opacity: index <= currentStep ? 1 : 0.5,
            x: 0,
          }}
          transition={{
            delay: index * 0.1,
            duration: 0.3,
          }}
          className={cn(
            "flex items-center gap-3 text-sm",
            index < currentStep && "text-green-500",
            index === currentStep && "text-primary",
            index > currentStep && "text-muted-foreground",
          )}
        >
          <div className="flex-shrink-0">
            {index < currentStep ? (
              <CheckCircle className="h-4 w-4" />
            ) : index === currentStep ? (
              <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            ) : (
              <div className="h-4 w-4 border-2 border-muted-foreground/30 rounded-full" />
            )}
          </div>
          <span>{step}</span>
        </motion.div>
      ))}
    </div>
  );

  if (variant === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn(
          "flex items-center gap-4 p-4 rounded-lg bg-muted/20 border",
          className,
        )}
      >
        <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
        <div>
          <div className="font-medium text-sm">{title}</div>
          {description && (
            <div className="text-xs text-muted-foreground">{description}</div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "flex flex-col items-center justify-center space-y-6 p-8 text-center",
        className,
      )}
    >
      {/* Main spinner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {renderSpinner()}
      </motion.div>

      {/* Title and description */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="space-y-2"
      >
        <h3 className="text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </motion.div>

      {/* Progress or steps */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.4 }}
        className="w-full flex flex-col items-center"
      >
        {variant === "detailed" && steps.length > 0
          ? renderSteps()
          : progress !== undefined
            ? renderProgressBar()
            : renderSkeletonLines()}
      </motion.div>

      {/* Additional info for detailed variant */}
      {variant === "detailed" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.4 }}
          className="text-xs text-muted-foreground"
        >
          Step {currentStep + 1} of {displaySteps.length}
        </motion.div>
      )}
    </motion.div>
  );
}
