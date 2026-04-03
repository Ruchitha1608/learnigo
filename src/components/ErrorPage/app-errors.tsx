import React from "react";
import Image from "next/image";
import {
  WifiOff,
  FileWarning,
  RefreshCw,
  Timer,
  PanelLeftClose,
  CreditCard,
  Zap,
  Table2,
  LifeBuoy,
  LayoutDashboard,
} from "lucide-react";

import { ErrorPageLayout, type ActionProps } from "./error-page-layout";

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

// ========== ERROR VIEWS ==========

export function NetworkError() {
  const primaryAction = {
    text: "Retry Connection",
    href: window.location.pathname,
    icon: <RefreshCw className="mr-2 h-4 w-4" />,
  };

  return (
    <ErrorPageLayout
      errorCode="NETWORK_ERROR"
      title="Connection Lost"
      description="We're having trouble connecting to our servers. Please check your internet connection and try again."
      variant="warning"
      icon={<WifiOff className="h-32 w-32 text-muted-foreground/80" />}
      primaryAction={primaryAction}
      helpActions={filterHelpActions(baseHelpActions, primaryAction)}
    />
  );
}

export function TimeoutError() {
  const primaryAction = {
    text: "Try Again",
    href: window.location.pathname,
    icon: <RefreshCw className="mr-2 h-4 w-4" />,
  };

  const secondaryAction = {
    text: "Go to Courses",
    href: "/",
    icon: <LayoutDashboard className="mr-2 h-4 w-4" />,
  };

  return (
    <ErrorPageLayout
      errorCode="TIMEOUT"
      title="Request Timeout"
      description="Your request is taking longer than expected. This might be due to network issues or high server load."
      variant="warning"
      icon={<Timer className="h-32 w-32 text-muted-foreground/80" />}
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
      helpActions={filterHelpActions(
        baseHelpActions,
        primaryAction,
        secondaryAction,
      )}
    />
  );
}

export function ContentLoadError() {
  const primaryAction = {
    text: "Reload Content",
    href: window.location.pathname,
    icon: <RefreshCw className="mr-2 h-4 w-4" />,
  };

  const secondaryAction = {
    text: "Go to Courses",
    href: "/",
    icon: <LayoutDashboard className="mr-2 h-4 w-4" />,
  };

  return (
    <ErrorPageLayout
      errorCode="CONTENT_ERROR"
      title="Content Loading Failed"
      description="We couldn't load the content you requested. This could be temporary or the content may no longer be available."
      variant="error"
      icon={<FileWarning className="h-32 w-32 text-destructive/80" />}
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
      helpActions={filterHelpActions(
        baseHelpActions,
        primaryAction,
        secondaryAction,
      )}
    />
  );
}

export function BookmarksError() {
  const primaryAction = {
    text: "Retry Load",
    href: "/bookmarks",
    icon: <LifeBuoy className="mr-2 h-4 w-4" />,
  };

  const additionalHelpActions = [
    ...baseHelpActions,
    {
      text: "Bookmarks",
      href: "/bookmarks",
      icon: (
        <Image
          src="/sidebar-icons/bookmarks.svg"
          alt="Bookmarks"
          width={16}
          height={16}
          className="h-4 w-4"
        />
      ),
    },
  ];

  return (
    <ErrorPageLayout
      errorCode="BOOKMARKS_ERROR"
      title="Bookmarks Unavailable"
      description="We couldn't load your bookmarks. They might be temporarily inaccessible."
      variant="error"
      icon={<LifeBuoy className="h-32 w-32 text-destructive/80" />}
      primaryAction={primaryAction}
      helpActions={filterHelpActions(additionalHelpActions, primaryAction)}
    />
  );
}

export function PaymentError() {
  const primaryAction = {
    text: "Try Again",
    href: window.location.pathname,
    icon: <RefreshCw className="mr-2 h-4 w-4" />,
  };

  const secondaryAction = {
    text: "View Plans",
    href: "/plans",
    icon: <Zap className="mr-2 h-4 w-4" />,
  };

  const additionalHelpActions = [
    ...baseHelpActions,
    {
      text: "Usage Analytics",
      href: "/usage",
      icon: <Table2 className="h-4 w-4" />,
    },
  ];

  return (
    <ErrorPageLayout
      errorCode="PAYMENT_ERROR"
      title="Payment Processing Failed"
      description="We encountered an issue processing your payment. Please check your payment details and try again."
      variant="error"
      icon={<CreditCard className="h-32 w-32 text-destructive/80" />}
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
      helpActions={filterHelpActions(
        additionalHelpActions,
        primaryAction,
        secondaryAction,
      )}
    />
  );
}

export function FeatureUnavailableError({ featureName = "Feature" }) {
  const primaryAction = {
    text: "Go to Courses",
    href: "/",
    icon: <LayoutDashboard className="mr-2 h-4 w-4" />,
  };

  const secondaryAction = {
    text: "View Plans",
    href: "/plans",
    icon: <Zap className="mr-2 h-4 w-4" />,
  };

  return (
    <ErrorPageLayout
      errorCode="FEATURE_UNAVAILABLE"
      title={`${featureName} Unavailable`}
      description={`The ${featureName.toLowerCase()} feature is currently unavailable. We're working to restore it as soon as possible.`}
      variant="warning"
      icon={<PanelLeftClose className="h-32 w-32 text-muted-foreground/80" />}
      primaryAction={primaryAction}
      secondaryAction={secondaryAction}
      helpActions={filterHelpActions(
        baseHelpActions,
        primaryAction,
        secondaryAction,
      )}
    />
  );
}