"use client";

import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { LoadingDots } from "@/components/animation/animation-loader";
import { cn } from "@/lib/utils";

export interface InlineLoaderProps {
  size?: "sm" | "md" | "lg";
  variant?: "dots" | "spinner" | "pulse" | "wave";
  className?: string;
  message?: string;
  color?: "primary" | "muted" | "foreground";
}

export function InlineLoader({
  size = "md",
  variant = "dots",
  className,
  message,
  color = "primary",
}: InlineLoaderProps) {
  const sizeClasses = {
    sm: "h-4 w-4",
    md: "h-6 w-6",
    lg: "h-8 w-8",
  };

  const dotSizeClasses = {
    sm: "!h-1 !w-1",
    md: "!h-1.5 !w-1.5",
    lg: "!h-2 !w-2",
  };

  const colorClasses = {
    primary: "text-primary",
    muted: "text-muted-foreground",
    foreground: "text-foreground",
  };

  const renderLoader = () => {
    switch (variant) {
      case "spinner":
        return (
          <Loader2
            className={cn(
              "animate-spin",
              sizeClasses[size],
              colorClasses[color],
              className,
            )}
          />
        );

      case "pulse":
        return (
          <motion.div
            className={cn(
              "rounded-full bg-current animate-pulse",
              sizeClasses[size],
              colorClasses[color],
              className,
            )}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 1, 0.5],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        );

      case "wave":
        return (
          <div className={cn("flex items-center gap-1", className)}>
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                className={cn(
                  "rounded-full bg-current",
                  size === "sm"
                    ? "h-1 w-1"
                    : size === "md"
                      ? "h-1.5 w-1.5"
                      : "h-2 w-2",
                  colorClasses[color],
                )}
                animate={{
                  y: [0, -4, 0],
                }}
                transition={{
                  duration: 0.6,
                  repeat: Infinity,
                  delay: i * 0.1,
                  ease: "easeInOut",
                }}
              />
            ))}
          </div>
        );

      case "dots":
      default:
        return (
          <LoadingDots
            className={cn(
              dotSizeClasses[size],
              color === "primary"
                ? "bg-primary"
                : color === "muted"
                  ? "bg-muted-foreground"
                  : "bg-foreground",
              className,
            )}
          />
        );
    }
  };

  return (
    <div className="flex items-center gap-3">
      {renderLoader()}
      {message && (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={cn("text-sm", colorClasses[color])}
        >
          {message}
        </motion.span>
      )}
    </div>
  );
}
