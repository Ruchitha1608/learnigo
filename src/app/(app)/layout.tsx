"use client";

import React from "react";
import { useSearchParams } from "next/navigation";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TopNavbar } from "@/components/header/top-navbar";
import { useAtom } from "jotai";
import { isCourseActiveAtom } from "@/atom";

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const searchParams = useSearchParams();
  const [isCourseActive] = useAtom(isCourseActiveAtom);

  // Check if there's an active session (when session query param exists OR course is actively being created)
  const hasActiveSession = !!searchParams?.get('session') || isCourseActive;

  return (
    <SidebarProvider defaultOpen={true} className="bg-backround">
      <AppSidebar />
      <SidebarInset>
        {/* Show top navbar (About + Profile) on all pages except active session pages */}
        {!hasActiveSession && <TopNavbar />}

        {/* Mobile Sidebar Trigger - Show only when no active session (to avoid interfering with session header) */}
        {!hasActiveSession && (
          <div className="md:hidden fixed top-4 left-4 z-50">
            <SidebarTrigger className="bg-sidebar/80 backdrop-blur-sm border border-border shadow-md hover:bg-sidebar" />
          </div>
        )}

        <main className="flex-1 flex flex-col w-full">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AppLayout;
