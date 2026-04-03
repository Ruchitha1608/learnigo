"use client";
import React from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronLeft, HelpCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const backgroundVariants = cva("fixed inset-0 w-full h-full -z-10", {
  variants: {
    variant: {
      default:
        "bg-gradient-to-br from-background/80 via-background to-background",
      error:
        "bg-gradient-to-br from-destructive/10 via-destructive/5 to-background",
      warning:
        "bg-gradient-to-br from-muted-foreground/10 via-muted-foreground/5 to-background",
      info: "bg-gradient-to-br from-foreground/5 via-foreground/3 to-background",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const errorCodeVariants = cva(
  "text-6xl sm:text-7xl md:text-8xl lg:text-9xl font-bold tracking-tight drop-shadow-2xl select-none",
  {
    variants: {
      variant: {
        default: "text-foreground",
        error: "text-destructive drop-shadow-[0_0_30px_rgba(220,38,38,0.4)]",
        warning: "text-muted-foreground drop-shadow-[0_0_30px_rgba(116,116,116,0.4)]",
        info: "text-foreground drop-shadow-[0_0_30px_rgba(0,0,0,0.2)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const glowVariants = cva(
  "absolute inset-0 rounded-full blur-3xl opacity-20 animate-pulse",
  {
    variants: {
      variant: {
        default: "bg-foreground/30",
        error: "bg-destructive/40",
        warning: "bg-muted-foreground/40",
        info: "bg-foreground/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface ActionProps {
  text: string;
  href: string;
  icon?: React.ReactNode;
}

export interface ErrorPageLayoutProps
  extends VariantProps<typeof backgroundVariants> {
  errorCode: string | number;
  title: string;
  description: string;
  characterIcon?: string;
  characterAlt?: string;
  icon?: React.ReactNode;
  primaryAction?: ActionProps;
  secondaryAction?: ActionProps;
  helpActions?: ActionProps[];
  variant?: "default" | "error" | "warning" | "info";
}

export function ErrorPageLayout({
  errorCode,
  title,
  description,
  characterIcon,
  characterAlt = "Error illustration",
  icon,
  primaryAction,
  secondaryAction,
  helpActions,
  variant = "default",
}: ErrorPageLayoutProps) {
  const router = useRouter();

  const handleGoBack = () => {
    router.back();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16 relative overflow-hidden">
      {/* Enhanced animated background with glow effect */}
      <div className={cn(backgroundVariants({ variant }))} />

      {/* Floating animated particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/20 rounded-full"
            initial={{
              x: Math.random() * window.innerWidth,
              y: Math.random() * window.innerHeight,
              opacity: 0,
            }}
            animate={{
              y: [null, -100],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: Math.random() * 3 + 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      {/* Central glow orb */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        <div className={cn(glowVariants({ variant }), "w-96 h-96")} />
      </motion.div>

      {/* Dotted background with glow */}
      <div className="absolute top-0 right-0 opacity-20 pointer-events-none">
        <div className="relative h-[200px] w-[350px]">
          <Image src="/dotted-bg.svg" alt="dotted-background" fill />
        </div>
      </div>

      <div className="flex flex-col items-center max-w-5xl text-center gap-8 sm:gap-10 md:gap-12 z-10 relative px-4">
        {/* Error code with enhanced glow and animation */}
        <motion.div
          initial={{ opacity: 0, y: -50, rotateX: 90 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{
            duration: 0.8,
            ease: "easeOut",
            type: "spring",
            stiffness: 100,
          }}
          className="relative"
        >
          {/* Glow behind error code */}
          <div
            className={cn(
              errorCodeVariants({ variant }),
              "absolute inset-0 blur-xl opacity-30",
            )}
            style={{ transform: "translateZ(-1px)" }}
          >
            {errorCode}
          </div>
          <div className={cn(errorCodeVariants({ variant }), "relative z-10")}>
            {errorCode}
          </div>
        </motion.div>

        {/* Enhanced icon/character with floating animation */}
        {icon ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateY: 0,
              y: [0, -10, 0],
            }}
            transition={{
              duration: 0.8,
              delay: 0.2,
              y: {
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
            className="relative"
          >
            {/* Glow behind icon */}
            <div className={cn(glowVariants({ variant }), "w-40 h-40")} />
            <div className="relative z-10 drop-shadow-2xl">{icon}</div>
          </motion.div>
        ) : characterIcon ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
            animate={{
              opacity: 1,
              scale: 1,
              rotateY: 0,
              y: [0, -10, 0],
            }}
            transition={{
              duration: 0.8,
              delay: 0.2,
              y: {
                duration: 3,
                repeat: Infinity,
                ease: "easeInOut",
              },
            }}
            className="w-28 h-28 sm:w-32 sm:h-32 relative"
          >
            {/* Glow behind character */}
            <div className={cn(glowVariants({ variant }), "w-full h-full")} />
            <Image
              src={characterIcon}
              alt={characterAlt}
              fill
              className="object-contain relative z-10 drop-shadow-2xl"
            />
          </motion.div>
        ) : null}

        {/* Enhanced title and description with improved typography */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="space-y-4 max-w-2xl mx-auto"
        >
          <motion.h1
            className="text-xl sm:text-2xl md:text-3xl font-semibold bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent drop-shadow-sm tracking-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            {title}
          </motion.h1>
          <motion.p
            className="text-muted-foreground text-base sm:text-lg max-w-xl mx-auto leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            {description}
          </motion.p>
        </motion.div>

        {/* Enhanced action buttons with improved spacing and hover effects */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 w-full max-w-lg mx-auto justify-center items-center"
        >
          {primaryAction && (
            <motion.div
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="w-full sm:w-auto"
            >
              <Button
                size="lg"
                className="w-full sm:w-auto min-w-[140px] relative overflow-hidden group shadow-md hover:shadow-xl transition-all duration-300 bg-brand-orange hover:bg-brand-orange/90 text-white"
                onClick={() => router.push(primaryAction.href)}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-brand-orange/0 via-white/10 to-brand-orange/0 group-hover:via-white/20 transition-all duration-300" />
                <span className="relative z-10 flex items-center justify-center font-medium">
                  {primaryAction.icon}
                  {primaryAction.text}
                </span>
              </Button>
            </motion.div>
          )}

          <motion.div
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 15 }}
            className="w-full sm:w-auto"
          >
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto min-w-[120px] shadow-sm hover:shadow-md transition-all duration-300 border-border/60 hover:border-border bg-background/50 hover:bg-background/80 backdrop-blur-sm"
              onClick={handleGoBack}
            >
              <ChevronLeft className="mr-1 h-4 w-4" />
              Go Back
            </Button>
          </motion.div>

          {secondaryAction && (
            <motion.div
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: "spring", stiffness: 400, damping: 15 }}
              className="w-full sm:w-auto"
            >
              <Button
                variant="secondary"
                size="lg"
                className="w-full sm:w-auto min-w-[140px] shadow-sm hover:shadow-md transition-all duration-300 bg-secondary/80 hover:bg-secondary backdrop-blur-sm"
                onClick={() => router.push(secondaryAction.href)}
              >
                <span className="flex items-center justify-center font-medium">
                  {secondaryAction.icon}
                  {secondaryAction.text}
                </span>
              </Button>
            </motion.div>
          )}
        </motion.div>

        {/* Enhanced quick access links with improved glass morphism effect */}
        {helpActions && helpActions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="relative mt-8"
          >
            {/* Enhanced glass morphism background */}
            <div className="absolute inset-0 bg-background/20 backdrop-blur-md rounded-2xl border border-border/30 shadow-lg" />

            <div className="relative z-10 p-6 rounded-2xl">
              <div className="flex items-center text-sm text-muted-foreground/80 w-full justify-center mb-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                >
                  <HelpCircle className="h-4 w-4 mr-2" />
                </motion.div>
                <span className="font-medium">Quick Links</span>
              </div>
              <div className="flex flex-wrap gap-3 justify-center">
                {helpActions.map((action, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: 0.8 + index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto px-4 py-2.5 text-sm flex items-center rounded-xl border border-border/30 bg-background/10 backdrop-blur-sm hover:bg-background/20 hover:border-border/50 transition-all duration-300 shadow-sm hover:shadow-md"
                      onClick={() => router.push(action.href)}
                    >
                      {action.icon && (
                        <span className="mr-2 opacity-80">{action.icon}</span>
                      )}
                      <span className="font-medium">{action.text}</span>
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
