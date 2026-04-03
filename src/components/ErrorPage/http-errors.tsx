import React from "react";
import Image from "next/image";
import {
  Lock,
  ServerCrash,
  RefreshCw,
  Ban,
  UserX,
  FileQuestion,
  Hourglass,
  ServerOff,
  Zap,
  Table2,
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

export function UnauthorizedError() {
  const primaryAction = {
    text: "Connect Wallet",
    href: "/connect",
    icon: <Lock className="mr-2 h-4 w-4" />,
  };

  return (
    <ErrorPageLayout
      errorCode={401}
      title="Authentication Required"
      description="You need to be logged in to access this page. Please sign in to continue."
      variant="error"
      icon={<UserX className="h-32 w-32 text-destructive/80" />}
      primaryAction={primaryAction}
      helpActions={filterHelpActions(baseHelpActions, primaryAction)}
    />
  );
}

export function ForbiddenError() {
  const primaryAction = {
    text: "Go to Courses",
    href: "/",
    icon: (
      <Image
        src="/sidebar-icons/dashboard.svg"
        alt="Courses"
        width={16}
        height={16}
        className="mr-2 h-4 w-4"
      />
    ),
  };

  const secondaryAction = {
    text: "View Plans",
    href: "/plans",
    icon: <Zap className="mr-2 h-4 w-4" />,
  };

  return (
    <ErrorPageLayout
      errorCode={403}
      title="Access Denied"
      description="You don't have permission to access this resource. Please contact your administrator if you believe this is an error."
      variant="error"
      icon={<Ban className="h-32 w-32 text-destructive/80" />}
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

export function NotFoundError() {
  const primaryAction = {
    text: "Go to Courses",
    href: "/",
    icon: (
      <Image
        src="/sidebar-icons/dashboard.svg"
        alt="Courses"
        width={16}
        height={16}
        className="mr-2 h-4 w-4"
      />
    ),
  };

  // const secondaryAction = {
  //   text: "Open Radar",
  //   href: "/radar",
  //   icon: (
  //     <Image
  //       src="/sidebar-icons/web-search.svg"
  //       alt="Radar"
  //       width={16}
  //       height={16}
  //       className="mr-2 h-4 w-4"
  //     />
  //   ),
  // };

  return (
    <ErrorPageLayout
      errorCode={404}
      title="Page Not Found"
      description="The page you're looking for doesn't exist or has been moved."
      variant="info"
      icon={<FileQuestion className="h-24 w-24 sm:h-32 sm:w-32 text-muted-foreground/80" />}
      primaryAction={primaryAction}
    //  secondaryAction={secondaryAction}
      helpActions={filterHelpActions(
        baseHelpActions,
        primaryAction,
      //  secondaryAction,
      )}
    />
  );
}

export function RateLimitedError() {
  const primaryAction = {
    text: "Try Again",
    href: window.location.pathname,
    icon: <RefreshCw className="mr-2 h-4 w-4" />,
  };

  const additionalHelpActions = [
    ...baseHelpActions,
    {
      text: "Upgrade Plan",
      href: "/plans",
      icon: <Zap className="h-4 w-4" />,
    },
    {
      text: "Usage Analytics",
      href: "/usage",
      icon: <Table2 className="h-4 w-4" />,
    },
  ];

  return (
    <ErrorPageLayout
      errorCode={429}
      title="Too Many Requests"
      description="You've made too many requests. Please wait a moment before trying again."
      variant="warning"
      icon={<Hourglass className="h-32 w-32 text-muted-foreground/80" />}
      primaryAction={primaryAction}
      helpActions={filterHelpActions(additionalHelpActions, primaryAction)}
    />
  );
}

export function ServerError() {
  const primaryAction = {
    text: "Reload Page",
    href: window.location.pathname,
    icon: <RefreshCw className="mr-2 h-4 w-4" />,
  };

  const secondaryAction = {
    text: "Go to Courses",
    href: "/",
    icon: (
      <Image
        src="/sidebar-icons/dashboard.svg"
        alt="Courses"
        width={16}
        height={16}
        className="mr-2 h-4 w-4"
      />
    ),
  };

  return (
    <ErrorPageLayout
      errorCode={500}
      title="Internal Server Error"
      description="We're experiencing some issues. Our team has been notified and we're working to fix it."
      variant="error"
      icon={<ServerCrash className="h-32 w-32 text-destructive/80" />}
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

export function ServiceUnavailableError() {
  const primaryAction = {
    text: "Go to Courses",
    href: "/",
    icon: (
      <Image
        src="/sidebar-icons/dashboard.svg"
        alt="Courses"
        width={16}
        height={16}
        className="mr-2 h-4 w-4"
      />
    ),
  };

  return (
    <ErrorPageLayout
      errorCode={503}
      title="Service Unavailable"
      description="Our service is currently undergoing maintenance. We'll be back shortly."
      variant="warning"
      icon={<ServerOff className="h-32 w-32 text-muted-foreground/80" />}
      primaryAction={primaryAction}
      helpActions={filterHelpActions(baseHelpActions, primaryAction)}
    />
  );
}