"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProfilePopover } from "@/components/sidebar/user-profile-popover";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import useAuthStatus from "@/hooks/useAuthStatus";

export function TopNavbar() {
  const router = useRouter();
  const { address: walletAddress, isConnected } = useWalletConnection();
  const { data: authStatus } = useAuthStatus(!!walletAddress);
  const isAuthenticated = authStatus?.isAuthenticated ?? false;

  return (
    <nav className="border-b border-border">
      <div className="w-full max-w-screen-2xl mx-auto px-4 md:px-10 py-4 flex items-center justify-end gap-3 md:gap-6">
        {/* Spacer for mobile sidebar trigger */}
        <div className="md:hidden flex-none w-14" />

        {isConnected && walletAddress && isAuthenticated ? (
          <ProfilePopover />
        ) : (
          <Button
            variant="default"
            className="font-medium tracking-wide uppercase rounded-none px-6 md:px-10 py-2 text-xs md:text-sm !border-primary text-primary-foreground bg-primary hover:opacity-90 whitespace-nowrap"
            onClick={() => router.push("/login")}
          >
            CONNECT WALLET &nbsp;&gt;
          </Button>
        )}
      </div>
    </nav>
  );
}
