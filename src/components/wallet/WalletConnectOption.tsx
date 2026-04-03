import Image from "next/image";
import { useState } from "react";
import { Loader2, Wallet } from "lucide-react"; // X unused

import {
  Dialog,
  DialogContent,
  // DialogHeader, // unused
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CustomTooltip } from "@/components/ui/custom-tooltip";
import { SidebarMenuButton } from "@/components/ui/sidebar";

interface WalletConnectOptionsProps {
  onClick: (type: "evm" | "solana") => void;
  address?: string;
  disabled: boolean;
  isCollapsed?: boolean;
}

export const WalletConnectOptions: React.FC<WalletConnectOptionsProps> = ({
  onClick,
  // address, // unused
  disabled,
  isCollapsed = false,
}) => {
  const [open, setOpen] = useState(false);

  const handleWalletClick = (type: "evm" | "solana") => {
    setOpen(false);
    onClick(type);
  };

  return (
    <CustomTooltip
      text={isCollapsed ? "Connect Wallet" : ""}
      disabled={!isCollapsed}
    >
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {isCollapsed ? (
            <SidebarMenuButton tooltip="Connect Wallet">
              {disabled ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wallet className="h-4 w-4" />
              )}
              <span>Connect Wallet</span>
            </SidebarMenuButton>
          ) : (
            <Button variant="outline" className="w-full bg-card hover:bg-accent">
              {disabled ? (
                <>
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                  Loading
                </>
              ) : (
                <>
                  <Wallet className="mr-1 h-4 w-4" />
                  Connect Wallet
                </>
              )}
            </Button>
          )}
        </DialogTrigger>
        <DialogContent className="w-[400px] max-w-[400px]   shadow-xl rounded-2xl p-0 gap-0">
          {/* Custom Header with Close Button */}
          <div className="relative flex items-center justify-center py-6  ">
            <DialogTitle className="text-lg font-semibold text-foreground">
              Connect Wallet
            </DialogTitle>
          </div>

          {/* Wallet Options */}
          <div className="p-6">
            <div className="flex w-full items-center gap-3">
              <Button
                variant="ghost"
                className="flex-1 h-16 justify-start border border-border-primary rounded-xl p-4 transition-all duration-200 hover:border-primary"
                onClick={() => handleWalletClick("evm")}
              >
                <div className="flex items-center space-x-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                    <Image
                      src="/evm.svg"
                      alt="EVM logo"
                      height={12}
                      width={12}
                      className="rounded-[2px]"
                    />
                  </div>
                  <span className="text-base font-medium text-foreground">
                    EVM
                  </span>
                </div>
              </Button>

              <Button
                variant="ghost"
                className="flex-1 h-16 justify-start border border-border-primary rounded-xl p-4 transition-all duration-200 hover:border-primary"
                onClick={() => handleWalletClick("solana")}
              >
                <div className="flex items-center space-x-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full">
                    <Image
                      src="/Solana Logo.svg"
                      alt="Solana logo"
                      height={16}
                      width={16}
                    />
                  </div>
                  <span className="text-base font-medium text-foreground">
                    Solana
                  </span>
                </div>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </CustomTooltip>
  );
};
