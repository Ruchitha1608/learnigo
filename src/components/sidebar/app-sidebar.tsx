/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useAtom } from "jotai";
import { useState, useCallback, useMemo } from "react";
import Image from "next/image";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import {
  Table2,
  Zap,
  Wallet,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import UserMenu from "./user-menu";
import { ChatHistory } from "./ChatHistory";
import { resetCourseStreamAtom } from "@/atom";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { WalletConnectOptions } from "../wallet/WalletConnectOption";

import useGetUser from "@/hooks/tanstack/user/useGetuser";
import useAuthStatus from "@/hooks/useAuthStatus";
import { Button } from "../ui/button";

const homeItem = {
  title: "Courses",
  url: "/",
  icon: "/sidebar-icons/dashboard.svg",
};

export function AppSidebar() {
  const [redirecting, setRedirecting] = useState(false);
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";

  const { address } = useWalletConnection();

  const [, setResetCourseStream] = useAtom(resetCourseStreamAtom);

  // Check auth cookies first - faster than waiting for API errors
  const { data: authStatus } = useAuthStatus(!!address);

  // Only fetch user data if wallet is connected AND auth cookies exist
  const isAuthenticated = authStatus?.isAuthenticated ?? false;
  const { data: userData, isLoading } = useGetUser(
    address && isAuthenticated ? address : undefined,
  );

  // Handle click on Courses button - triggers reset of course stream
  const handleCoursesClick = useCallback(() => {
    // Increment the signal to trigger reset in page.tsx
    setResetCourseStream((prev) => prev + 1);
  }, [setResetCourseStream]);

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const homeRoute = useMemo(
    () => ({
      label: homeItem.title,
      href: homeItem.url,
      icon: homeItem.icon,
      isActive: pathname === homeItem.url && !searchParams.get("session"),
    }),
    [pathname, searchParams],
  );

  // Settings routes only - product routes removed

  const settingsRoutes = useMemo(
    () => [
      {
        label: "Bookmarks",
        href: "/bookmarks",
        icon: "/sidebar-icons/bookmarks.svg",
        isActive: pathname === "/bookmarks",
        isDisabled: false,
        tooltipMessage: "",
      },
      {
        label: "Usage Analytics",
        href: "/usage",
        icon: Table2,
        isActive: pathname === "/usage",
        isDisabled: !address,
        tooltipMessage: "Please connect your wallet to access usage analytics",
      },
      {
        label: "Plans",
        href: "/plans",
        icon: Zap,
        isActive: pathname === "/plans",
        isDisabled: false,
        tooltipMessage: "",
      },
    ],
    [pathname, address],
  );

  return (
    <Sidebar collapsible="icon" className="">
      <SidebarHeader>
        <div className="flex h-[40px] items-center justify-between">
          {isCollapsed ? (
            /* Collapsed: show small logo icon centered */
            <Link
              href="/"
              className="flex items-center justify-center w-full"
            ></Link>
          ) : (
            /* Expanded: show full logo on the left */
            <Link href="/" className="ml-2 flex items-center">
              <Image
                src="/generalized-logo.svg"
                alt="Generalized"
                width={120}
                height={28}
                className="h-7 w-auto"
              />
              <span className="flex h-[28px] ml-2 items-center text-xl font-medium font-bricolage text-primary">
                Generalized AI
              </span>
            </Link>
          )}

          {/* Custom circular arrow toggle — replaces SidebarTrigger */}
          <button
            onClick={toggleSidebar}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border bg-black shadow-md hover:bg-black/90 transition-colors cursor-pointer"
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? (
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
            ) : (
              <ChevronLeft className="h-3 w-3 text-muted-foreground" />
            )}
          </button>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex flex-col h-full overflow-hidden">
        {/* Top Section - Home (no scroll) */}
        <div className="shrink-0">
          {/* Home Section */}
          <SidebarGroup className="p-2 pb-1">
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={homeRoute.isActive}
                    className={
                      homeRoute.isActive
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }
                    tooltip={isCollapsed ? homeRoute.label : undefined}
                  >
                    <Link href={homeRoute.href} onClick={handleCoursesClick}>
                      <Image
                        src={homeRoute.icon}
                        alt={homeRoute.label}
                        width={16}
                        height={16}
                        className="h-4 w-4"
                      />
                      <span>{homeRoute.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </div>

        {/* Chat History Section - Show when user is authenticated */}
        {address && isAuthenticated && (
          <>
            {isCollapsed ? (
              // Collapsed Chat History - Icon only
              <div className="shrink-0">
                <SidebarGroup>
                  <SidebarGroupContent>
                    <SidebarMenu>
                      <SidebarMenuItem>
                        <SidebarMenuButton
                          asChild
                          tooltip="Chat History"
                          className="text-muted-foreground"
                        >
                          <Link href="/chat-history">
                            <Image
                              src="/sidebar-icons/chats.svg"
                              alt="Chat History"
                              width={16}
                              height={16}
                              className="h-4 w-4"
                            />
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    </SidebarMenu>
                  </SidebarGroupContent>
                </SidebarGroup>
              </div>
            ) : (
              // Expanded Chat History - Full component with flexible height
              <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
                <ChatHistory
                  pathname={pathname}
                  walletAddress={address}
                  isUserAuthenticated={
                    isAuthenticated && !isLoading && !!userData
                  }
                />
              </div>
            )}
          </>
        )}

        {/* Settings Section - Must be visible */}
        <div className="shrink-0 mt-auto">
          <SidebarGroup className="p-2">
            {!isCollapsed && (
              <div className="px-3 py-1">
                <span className="text-xs font-medium text-muted-foreground">
                  SETTINGS
                </span>
              </div>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {settingsRoutes.map((route) => (
                  <SidebarMenuItem key={route.label}>
                    {route.isDisabled ? (
                      <TooltipProvider delayDuration={100}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div>
                              <SidebarMenuButton
                                disabled
                                className="text-muted-foreground opacity-50 cursor-not-allowed"
                                tooltip={
                                  isCollapsed ? route.tooltipMessage : undefined
                                }
                              >
                                {typeof route.icon === "string" ? (
                                  <Image
                                    src={route.icon}
                                    alt={route.label}
                                    width={16}
                                    height={16}
                                    className="h-4 w-4 opacity-50"
                                  />
                                ) : (
                                  <route.icon className="h-4 w-4 opacity-50" />
                                )}
                                <span>{route.label}</span>
                              </SidebarMenuButton>
                            </div>
                          </TooltipTrigger>
                          {!isCollapsed && (
                            <TooltipContent side="right" className="max-w-xs">
                              <p>{route.tooltipMessage}</p>
                            </TooltipContent>
                          )}
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <SidebarMenuButton
                        asChild
                        isActive={route.isActive}
                        className={
                          route.isActive
                            ? "text-foreground"
                            : "text-muted-foreground"
                        }
                        tooltip={isCollapsed ? route.label : undefined}
                      >
                        <Link href={route.href}>
                          {typeof route.icon === "string" ? (
                            <Image
                              src={route.icon}
                              alt={route.label}
                              width={16}
                              height={16}
                              className="h-4 w-4"
                            />
                          ) : (
                            <route.icon className="h-4 w-4" />
                          )}
                          <span>{route.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
