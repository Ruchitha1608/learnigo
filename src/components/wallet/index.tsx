"use client";
import { useAppKit } from "@/hooks/useAppKitCompat";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { Wallet as WalletIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface WalletProps {
  children?: React.ReactNode;
  className?: string;
  variant?: "default" | "outline" | "secondary" | "destructive";
}

export const Wallet: React.FC<WalletProps> = ({
  children,
  variant = "outline",
  className,
}) => {
  const { open: openWalletModal } = useAppKit();
  const { isSolanaConnected } = useWalletConnection();

  // Hide the button when Solana wallet is connected
  // (Solana wallet adapter doesn't have an account modal like RainbowKit)
  if (isSolanaConnected) {
    return null;
  }

  return (
    <Button
      size="sm"
      variant={variant}
      onClick={() => openWalletModal()}
      className={cn("justify-start gap-2 w-full text-primary", className)}
    >
      <WalletIcon className="h-4 w-4" />
      {children ?? "Open Wallet"}
    </Button>
  );
};