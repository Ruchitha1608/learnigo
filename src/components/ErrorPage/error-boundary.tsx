"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import Image from "next/image";
import { RefreshCw, AlertTriangle } from "lucide-react";

import { ErrorPageLayout, type ActionProps } from "./error-page-layout";
import { Button } from "@/components/ui/button";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

const baseHelpActions: ActionProps[] = [
  {
    text: "Courses",
    href: "/",
    icon: (
      <Image
        src="/sidebar-icons/dashboard.svg"
        alt="Courses"
        width={16}
        height={16}
        className="h-4 w-4"
      />
    ),
  },
];

const filterHelpActions = (
  helpActions: ActionProps[],
  primaryAction?: ActionProps,
  secondaryAction?: ActionProps,
): ActionProps[] => {
  const usedHrefs = [primaryAction?.href, secondaryAction?.href].filter(
    Boolean,
  );
  return helpActions.filter((action) => !usedHrefs.includes(action.href));
};

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  resetErrorBoundary = (): void => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const errorMessage =
        this.state.error?.message || "An unexpected error occurred";

      const primaryAction = {
        text: "Reload Page",
        href: window.location.pathname,
        icon: <RefreshCw className="mr-2 h-4 w-4" />,
      };

      return (
        <ErrorPageLayout
          errorCode="ERROR"
          title="Something went wrong"
          description={errorMessage}
          variant="error"
          icon={<AlertTriangle className="h-32 w-32 text-destructive/80" />}
          primaryAction={primaryAction}
          helpActions={filterHelpActions(baseHelpActions, primaryAction)}
        />
      );
    }

    return this.props.children;
  }
}

export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  errorBoundaryProps?: Omit<ErrorBoundaryProps, "children">,
): React.FC<P> {
  const displayName = Component.displayName || Component.name || "Component";

  const ComponentWithErrorBoundary: React.FC<P> = (props) => {
    return (
      <ErrorBoundary {...errorBoundaryProps}>
        <Component {...props} />
      </ErrorBoundary>
    );
  };

  ComponentWithErrorBoundary.displayName = `withErrorBoundary(${displayName})`;

  return ComponentWithErrorBoundary;
}

export function ErrorBoundaryFallback({
  error,
  resetErrorBoundary,
}: {
  error: Error;
  resetErrorBoundary: () => void;
}) {
  return (
    <div className="p-6 rounded-lg border border-border bg-background shadow-sm flex flex-col items-center justify-center text-center space-y-4">
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <p className="text-muted-foreground">{error.message}</p>
      <Button onClick={resetErrorBoundary}>
        <RefreshCw className="mr-2 h-4 w-4" />
        Try again
      </Button>
    </div>
  );
}
