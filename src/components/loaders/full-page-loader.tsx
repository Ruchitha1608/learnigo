"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { LoadingDots } from "@/components/animation/animation-loader";
import { cn } from "@/lib/utils";

export interface FullPageLoaderProps {
  message?: string;
  showPattern?: boolean;
  className?: string;
  variant?: "default" | "minimal" | "branded";
}

export function FullPageLoader({
  message = "Loading...",
  showPattern = true,
  className,
  variant = "default",
}: FullPageLoaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className={cn(
        "fixed inset-0 z-60 flex items-center justify-center",
        className,
      )}
      style={{
        backgroundImage: showPattern ? "url(/pattern.svg)" : undefined,
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
      }}
    >
      {/* Background overlay with gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background/80 via-background/90 to-background/95" />

      {/* Animated floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/20 rounded-full"
            initial={{
              x:
                Math.random() *
                (typeof window !== "undefined" ? window.innerWidth : 1920),
              y:
                Math.random() *
                (typeof window !== "undefined" ? window.innerHeight : 1080),
              opacity: 0,
            }}
            animate={{
              y: [null, -100],
              opacity: [0, 0.6, 0],
            }}
            transition={{
              duration: Math.random() * 4 + 3,
              repeat: Infinity,
              delay: Math.random() * 3,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Dotted background decoration */}
      {variant !== "minimal" && (
        <motion.div
          className="absolute top-4 right-4 opacity-10"
          initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
          animate={{
            opacity: 0.1,
            scale: 1,
            rotate: 0,
            y: [0, -10, 0],
          }}
          transition={{
            duration: 0.8,
            y: {
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            },
          }}
        >
          <div className="relative h-[120px] w-[200px]">
            <Image
              src="/dotted-bg.svg"
              alt="dotted-background"
              fill
              className="object-contain"
            />
          </div>
        </motion.div>
      )}

      {/* Central loading content */}
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.6,
          delay: 0.2,
          ease: "easeOut",
        }}
        className="relative z-10 flex flex-col items-center gap-6 text-center px-4"
      >
        {/* Logo or branded element */}
        {variant === "branded" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative"
          >
            <div className="relative h-16 w-16 mb-2">
              <Image
                src="/generalized-logo.svg"
                alt="Logo"
                fill
                className="object-contain"
              />
            </div>
            <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse" />
          </motion.div>
        )}

        {/* Main loader animation */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="relative"
        >
          {variant === "minimal" ? (
            <div className="h-8 w-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          ) : (
            <>
              {/* Glow effect behind dots */}
              <div className="absolute inset-0 blur-md">
                <LoadingDots className="!h-2 !w-2 bg-primary/50" />
              </div>
              {/* Main loading dots */}
              <LoadingDots className="!h-1.5 !w-1.5 bg-primary relative z-10" />
            </>
          )}
        </motion.div>

        {/* Loading message */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="space-y-2"
        >
          <h3 className="text-lg font-semibold text-foreground">{message}</h3>
          {variant !== "minimal" && (
            <p className="text-sm text-muted-foreground">
              Please wait while we prepare everything for you
            </p>
          )}
        </motion.div>

        {/* Progress bar effect */}
        {variant === "branded" && (
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "100%" }}
            transition={{ duration: 1, delay: 0.7 }}
            className="w-full max-w-xs"
          >
            <div className="h-1 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-full"
                animate={{ x: ["-100%", "100%"] }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </div>
          </motion.div>
        )}
      </motion.div>

      {/* Corner decorative elements */}
      {variant !== "minimal" && (
        <>
          <motion.div
            className="absolute bottom-4 left-4 opacity-5"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 0.05, x: 0 }}
            transition={{ duration: 1, delay: 0.8 }}
          >
            <div className="w-16 h-16 border border-primary/20 rounded-full animate-pulse" />
          </motion.div>
          <motion.div
            className="absolute top-1/3 left-8 opacity-5"
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 0.05, scale: 1 }}
            transition={{ duration: 1, delay: 1 }}
          >
            <div className="w-8 h-8 bg-primary/10 rounded-full animate-ping" />
          </motion.div>
        </>
      )}
    </motion.div>
  );
}
