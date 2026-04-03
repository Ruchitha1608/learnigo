"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpen, Layout, ImageIcon, Headphones, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CourseStreamingState } from "@/types/course";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User } from "lucide-react";

interface CourseStreamingProgressProps {
  streamState: CourseStreamingState;
  query?: string;
  className?: string;
}

// --- Stepper Step Node ---
interface StepNodeProps {
  name: string;
  icon: React.ReactNode;
  isActive: boolean;
  isComplete: boolean;
  index: number;
}

const StepNode: React.FC<StepNodeProps> = ({
  name,
  icon,
  isActive,
  isComplete,
  index,
}) => {
  return (
    <motion.div
      className="flex flex-col items-center gap-2 relative z-10"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 + 0.2, duration: 0.4, ease: "easeOut" }}
    >
      {/* Icon circle */}
      <div className="relative">
        {/* Active ring pulse */}
        {isActive && !isComplete && (
          <motion.div
            className="absolute -inset-1.5 rounded-full bg-brand-orange/20"
            animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0, 0.6] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
        <motion.div
          className={cn(
            "w-11 h-11 rounded-full flex items-center justify-center transition-colors duration-500 relative",
            isComplete && "bg-emerald-500 text-white shadow-sm",
            isActive && !isComplete && "bg-brand-orange text-white shadow-md shadow-brand-orange/25",
            !isActive && !isComplete && "bg-muted text-muted-foreground",
          )}
          animate={isActive && !isComplete ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
          <AnimatePresence mode="wait">
            {isComplete ? (
              <motion.div
                key="check"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Check className="w-5 h-5" strokeWidth={2.5} />
              </motion.div>
            ) : (
              <motion.div
                key="icon"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {icon}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Label */}
      <div className="text-center">
        <p
          className={cn(
            "font-jetbrains text-[11px] font-medium tracking-wider uppercase transition-colors duration-300",
            isActive && !isComplete && "text-brand-orange",
            isComplete && "text-emerald-600",
            !isActive && !isComplete && "text-muted-foreground",
          )}
        >
          {name}
        </p>
      </div>
    </motion.div>
  );
};

// --- Connecting Line Between Steps ---
interface ConnectorLineProps {
  isComplete: boolean;
  isActive: boolean;
  index: number;
}

const ConnectorLine: React.FC<ConnectorLineProps> = ({
  isComplete,
  isActive,
  index,
}) => {
  return (
    <div className="flex-1 flex items-start pt-5.5 -mx-1 z-0">
      <div className="w-full h-0.5 bg-muted rounded-full overflow-hidden relative">
        <motion.div
          className={cn(
            "h-full rounded-full",
            isComplete && "bg-emerald-400",
            isActive && !isComplete && "bg-brand-orange/60",
          )}
          initial={{ width: "0%" }}
          animate={{
            width: isComplete ? "100%" : isActive ? "50%" : "0%",
          }}
          transition={{
            duration: 0.6,
            delay: index * 0.15,
            ease: "easeOut",
          }}
        />
        {/* Shimmer on active connector */}
        {isActive && !isComplete && (
          <motion.div
            className="absolute top-0 h-full w-8 bg-linear-to-r from-transparent via-brand-orange/30 to-transparent"
            animate={{ left: ["-2rem", "100%"] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
        )}
      </div>
    </div>
  );
};

// --- Main Component ---
export const CourseStreamingProgress: React.FC<
  CourseStreamingProgressProps
> = ({ streamState, query, className }) => {
  const steps = [
    { name: "Research", icon: <BookOpen className="w-4.5 h-4.5" /> },
    { name: "Structure", icon: <Layout className="w-4.5 h-4.5" /> },
    { name: "Images", icon: <ImageIcon className="w-4.5 h-4.5" /> },
    { name: "Podcast", icon: <Headphones className="w-4.5 h-4.5" /> },
  ];

  const getStepStatus = (stepIndex: number) => {
    const stepNumber = stepIndex + 1;
    const currentStep = streamState.currentStepNumber;

    return {
      isActive: currentStep === stepNumber,
      isComplete:
        currentStep > stepNumber ||
        (stepNumber === 4 && streamState.progress >= 95),
    };
  };

  // Dynamic header message based on current step
  const headerMessage =
    streamState.progressMessage || "Preparing your course...";

  return (
    <div className={cn("space-y-6 mb-6", className)}>
      {/* User Query Bubble */}
      {query && (
        <motion.div
          className="flex justify-end"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-start gap-3 max-w-[85%] sm:max-w-[75%]">
            <div className="bg-card text-text-muted rounded-2xl px-4 py-3 min-w-0 overflow-hidden border border-border-light">
              <p className="text-sm font-poppins wrap-break-word line-clamp-3 sm:line-clamp-none sm:whitespace-pre-wrap">
                {query}
              </p>
            </div>
            <Avatar className="w-8 h-8 shrink-0">
              <AvatarFallback className="bg-primary/10">
                <User className="w-4 h-4 text-primary" />
              </AvatarFallback>
            </Avatar>
          </div>
        </motion.div>
      )}

      {/* Progress Card */}
      <motion.div
        className="bg-card border border-border rounded-2xl overflow-hidden"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        {/* Header section */}
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center gap-3">
            {/* Animated spinner */}
            <div className="relative w-5 h-5 shrink-0">
              <motion.div
                className="w-5 h-5 rounded-full border-2 border-brand-orange/30 border-t-brand-orange"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
            </div>
            <div className="min-w-0">
              <h3 className="font-poppins text-sm font-semibold text-foreground truncate">
                {headerMessage}
              </h3>
              <p className="font-jetbrains text-[11px] text-muted-foreground mt-0.5 tracking-wide">
                This may take a few minutes
              </p>
            </div>
          </div>
        </div>

        {/* Stepper section */}
        <div className="px-6 pb-2">
          <div className="flex items-start">
            {steps.map((step, index) => {
              const { isActive, isComplete } = getStepStatus(index);
              const nextStatus = index < steps.length - 1 ? getStepStatus(index + 1) : null;
              const connectorComplete = isComplete;
              const connectorActive = isActive || (isComplete && nextStatus && !nextStatus.isComplete && !nextStatus.isActive);

              return (
                <React.Fragment key={step.name}>
                  <StepNode
                    name={step.name}
                    icon={step.icon}
                    isActive={isActive}
                    isComplete={isComplete}
                    index={index}
                  />
                  {index < steps.length - 1 && (
                    <ConnectorLine
                      isComplete={connectorComplete}
                      isActive={!!connectorActive}
                      index={index}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Progress bar section */}
        <div className="px-6 pt-3 pb-5">
          <div className="flex items-center justify-between mb-2">
            <span className="font-jetbrains text-[10px] text-muted-foreground tracking-widest uppercase">
              Progress
            </span>
            <span className="font-jetbrains text-[10px] text-muted-foreground tabular-nums">
              {Math.round(streamState.progress)}%
            </span>
          </div>
          <div className="w-full bg-muted rounded-full h-1.5 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-linear-to-r from-brand-orange via-brand-orange to-emerald-400"
              initial={{ width: 0 }}
              animate={{ width: `${streamState.progress}%` }}
              transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default CourseStreamingProgress;
