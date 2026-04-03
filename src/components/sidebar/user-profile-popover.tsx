"use client";

import Image from "next/image";
import {
  useAppKitAccount,
  useAppKitNetwork,
  useDisconnect,
  useAppKit,
} from "@/hooks/useAppKitCompat";
import { useWallet } from "@solana/wallet-adapter-react";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  Copy,
  LogOut,
  RotateCcw,
  Trophy,
  User,
  Wallet as WalletIcon,
  Wifi,
  WifiOff,
} from "lucide-react";
import { LoyaltyDialog } from "@/components/enable3";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import { Button } from "@/components/ui/button";
import { CustomTooltip } from "@/components/ui/custom-tooltip";
import { Avatar } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useGetUserStatus from "@/hooks/tanstack/payments/useGetUserStatus";
import useGetUser from "@/hooks/tanstack/user/useGetuser";

import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "../ui/skeleton";

import useGetUserCredits from "@/hooks/tanstack/user/useGetUserCredits";
import useGetSubscriptionPlanDetails from "@/hooks/tanstack/payments/useGetSubscriptionPlanDetails";
import { clearAuthCookies } from "@/lib/set-cookies";
import { toast } from "sonner";

import { useState } from "react";
import { UserStatus } from "@/types/payment";
import { cn, formatNumber } from "@/lib/utils";
import {
  LOW_CREDITS_THRESHOLD,
  paymentPlanLabel,
  planLabel,
} from "@/constant/plan";

import { Wallet } from "../wallet";
import { EditUserDialog } from "./username";
import { mainnet, polygon, base, bsc, arbitrum } from "wagmi/chains";
import type { Chain } from "wagmi/chains";
import { useSwitchChain } from "wagmi";
import useGetCurrentPlan from "@/hooks/tanstack/payments/useGetCurrentPlan";

// EVM chain icons mapping by chain ID
const chainIcons: Record<number, string> = {
  1: "/chains/ethereum.svg",
  137: "/chains/polygon.svg",
  56: "/chains/bsc.svg",
  8453: "/chains/base.svg",
  11155111: "/chains/ethereum.svg",
  42161: "/chains/arbitrum-one.svg",
};

// EVM networks only
const evmNetworks: Chain[] = [mainnet, polygon, base, bsc, arbitrum];

export function ProfilePopover() {
  const { address: evmAddress } = useAppKitAccount();
  const { publicKey: solanaPublicKey, connected: solanaConnected } =
    useWallet();

  const address =
    solanaConnected && solanaPublicKey
      ? solanaPublicKey.toBase58()
      : evmAddress;

  const { data: status } = useGetUserStatus(address);
  const { data: currentPlan } = useGetCurrentPlan(address);
  const { data: totalCredits } = useGetUserCredits(address, "total");
  const { data: usageCredits } = useGetUserCredits(address, "usage");
  const { data: subscriptionPlan } = useGetSubscriptionPlanDetails(address);
  const queryClient = useQueryClient();
  const { data: user } = useGetUser(address);
  const { chainId } = useAppKitNetwork();
  const { disconnect } = useDisconnect();
  const { open: openWalletModal } = useAppKit();
  const { switchChain } = useSwitchChain();
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const displayCredits = totalCredits?.credits;

  const isLowCredits =
    displayCredits !== undefined &&
    displayCredits !== null &&
    displayCredits < LOW_CREDITS_THRESHOLD;

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAddress(true);
      toast.success("Address copied to clipboard!");
      setTimeout(() => setCopiedAddress(false), 2000);
    } catch (error) {
      toast.error("Failed to copy address");
    }
  };

  const handleDisconnect = async () => {
    try {
      disconnect();
      await clearAuthCookies();
      window.location.replace("/");
    } catch (error) {
      toast.error("Failed to disconnect wallet. Please try again.");
    }
  };

  const reloadData = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["getUserStatus"] }),
        queryClient.invalidateQueries({ queryKey: ["currentPlan"] }),
        queryClient.invalidateQueries({ queryKey: ["getCredits"] }),
        queryClient.invalidateQueries({ queryKey: ["userCredits"] }),
        queryClient.invalidateQueries({
          queryKey: ["getSubscriptionPlanDetails"],
        }),
      ]);
      toast.success("Data refreshed successfully");
    } catch (error) {
      toast.error("Failed to refresh data");
    } finally {
      setTimeout(() => setIsRefreshing(false), 1000);
    }
  };

  const formatAddress = (addr: string | undefined) => {
    if (!addr) return "Not Connected";
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

  const getPlanDisplayName = () => {
    if (!currentPlan) return "Free";
    if (
      currentPlan === "SUBSCRIPTION" &&
      subscriptionPlan?.subscription?.subscriptionPlan
    ) {
      return (
        planLabel[subscriptionPlan.subscription.subscriptionPlan] ||
        "Subscription"
      );
    }
    return paymentPlanLabel[currentPlan] || currentPlan;
  };

  const getPlanStatusColor = () => {
    if (status === UserStatus.PAUSED)
      return "text-amber-600 dark:text-amber-400";
    if (currentPlan === "FREE") return "text-btn-primary dark:text-blue-400";
    if (currentPlan === "SUBSCRIPTION")
      return "text-btn-primary dark:text-emerald-400";
    return "text-btn-primary dark:text-purple-400";
  };

  const currentNetwork = evmNetworks.find((net) => net.id === chainId);

  const avatarInitial = user?.username
    ? user.username.charAt(0).toUpperCase()
    : "G";

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button
           className="font-medium tracking-wide uppercase rounded-none px-10 py-2 text-sm bg-black text-white hover:bg-black/90 flex items-center gap-2 h-auto"
           >
          <User className="h-4 w-4" />
            <span>PROFILE</span>
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className="border-border/50 bg-card-bg w-[340px] rounded-2xl border p-0 shadow-xl backdrop-blur-md"
          align="end"
        >
          {/* ── Header ── */}
          <div className="flex items-center justify-between px-4 pt-5 pb-4">
            <div className="flex items-center gap-3">
              {/* Teal rounded-square avatar */}
              <div className="h-12 w-12 rounded-xl bg-[#4a9e8e] flex items-center justify-center flex-shrink-0">
                <span className="text-white text-lg font-semibold leading-none">
                  {avatarInitial}
                </span>
              </div>

              <div className="flex flex-col">
                <p className="text-foreground text-[15px] font-semibold leading-tight">
                  {user?.username ?? "Guest"}
                </p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  {formatAddress(address)}
                </p>
              </div>
            </div>

            {/* Copy / dropdown button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => address && copyToClipboard(address)}
              className="h-8 w-8 p-0 rounded-lg bg-muted/60 hover:bg-muted"
              disabled={!address}
            >
              {copiedAddress ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4 text-muted-foreground" />
              )}
            </Button>
          </div>

          {/* ── Plan / Credits row ── */}
          <div className="px-4 pb-3">
            <div className="flex items-start justify-between">
              {/* Left: Current Plan */}
              <div className="flex flex-col gap-0.5">
                <span className="text-muted-foreground text-xs font-medium">
                  Current Plan
                </span>
                {currentPlan ? (
                  <div className="flex items-center gap-1.5">
                    <span className={`text-sm font-bold ${getPlanStatusColor()}`}>
                      {getPlanDisplayName()}
                    </span>
                    {status === UserStatus.PAUSED && (
                      <CustomTooltip text="User is paused">
                        <CircleAlert className="h-3.5 w-3.5 text-amber-500" />
                      </CustomTooltip>
                    )}
                  </div>
                ) : (
                  <Skeleton className="h-5 w-24" />
                )}
              </div>

              {/* Right: Credits Remaining */}
              <div className="flex flex-col items-end gap-0.5">
                <div className="flex items-center gap-1">
                  <span className="text-muted-foreground text-xs font-medium">
                    Credits Remaining
                  </span>
                  <button
                    onClick={reloadData}
                    disabled={isRefreshing}
                    className="p-0 bg-transparent border-none cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <RotateCcw
                      className={cn(
                        "h-3.5 w-3.5 transition-transform duration-700",
                        isRefreshing && "animate-spin",
                      )}
                    />
                  </button>
                </div>
                {currentPlan ? (
                  <div className="flex items-center gap-1.5">
                    <span
                      className={cn(
                        "text-sm font-bold text-foreground",
                        isLowCredits && "text-red-500",
                      )}
                    >
                      {formatNumber(displayCredits ?? 0)}
                    </span>
                    {isLowCredits && (
                      <CustomTooltip text="Low credits! Please renew your credits.">
                        <CircleAlert className="h-3.5 w-3.5 text-red-500" />
                      </CustomTooltip>
                    )}
                  </div>
                ) : (
                  <Skeleton className="h-5 w-16" />
                )}
              </div>
            </div>
          </div>

          {/* ── Divider ── */}
          <div className="mx-4 h-px bg-border/50" />

          {/* ── Menu Items Card ── */}
          <div className="mx-4 my-3 rounded-xl border border-border/40 bg-muted/30 overflow-hidden">

            {/* Network row */}
            {!solanaConnected ? (
              <div className="flex items-center justify-between px-3 py-3 border-b border-border/40">
                <div className="flex items-center gap-2.5">
                  <Wifi className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Network</span>
                </div>
                {currentNetwork ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto gap-1.5 px-2 py-0.5 text-xs font-medium rounded-full border border-border/50 bg-background hover:bg-muted"
                      >
                        <div className="h-2 w-2 rounded-full bg-blue-500" />
                        <span>{currentNetwork.name}</span>
                        <ChevronDown className="h-3 w-3 opacity-60" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                      {evmNetworks.map((network: Chain) => (
                        <DropdownMenuItem
                          key={network.id}
                          onClick={() => {
                            try {
                              switchChain({ chainId: network.id });
                              toast.success(`Switching to ${network.name}`);
                            } catch (error) {
                              toast.error(
                                "Failed to switch network. Please switch manually in your wallet.",
                              );
                            }
                          }}
                          className="flex cursor-pointer items-center gap-2"
                        >
                          {chainIcons[network.id] ? (
                            <Image
                              src={chainIcons[network.id] ?? ""}
                              alt={network.name}
                              width={18}
                              height={18}
                              className="rounded-full"
                            />
                          ) : (
                            <div className="bg-primary/20 h-[18px] w-[18px] rounded-full" />
                          )}
                          <span>{network.name}</span>
                          {chainId === network.id && (
                            <span className="text-primary ml-auto text-xs">●</span>
                          )}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-red-500">
                    <WifiOff className="h-3.5 w-3.5" />
                    <span>Disconnected</span>
                  </div>
                )}
              </div>
            ) : (
              /* Solana network row */
              <div className="flex items-center justify-between px-3 py-3 border-b border-border/40">
                <div className="flex items-center gap-2.5">
                  <Wifi className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-foreground">Network</span>
                </div>
                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full border border-border/50 bg-background text-xs font-medium">
                  <div className="h-2 w-2 rounded-full bg-blue-500" />
                  <Image
                    src="/chains/solana.svg"
                    alt="Solana"
                    width={14}
                    height={14}
                    className="rounded-full"
                  />
                  <span>Solana</span>
                  <ChevronDown className="h-3 w-3 opacity-60" />
                </div>
              </div>
            )}

            {/* Edit User row */}
            <div className="border-b border-border/40">
              <EditUserDialog
                currentUsername={user?.username ?? ""}
                currentEmail={user?.email ?? ""}
                trigger={
                  <button className="w-full flex items-center justify-between px-3 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-2.5">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>Edit User</span>
                    </div>
                  </button>
                }
              />
            </div>

            {/* Rewards & Referrals row */}
            {user?.id && (
              <div className="border-b border-border/40">
                <LoyaltyDialog
                  userId={user.id}
                  trigger={
                    <button className="w-full flex items-center justify-between px-3 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-2.5">
                        <Trophy className="h-4 w-4 text-muted-foreground" />
                        <span>Rewards &amp; Referrals</span>
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-muted-foreground" />
                    </button>
                  }
                />
              </div>
            )}

            {/* Open Wallet row */}
            {!solanaConnected && (
              <div>
                <button 
                  onClick={() => openWalletModal()}
                  className="w-full flex items-center justify-between px-3 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <WalletIcon className="h-4 w-4 text-muted-foreground" />
                    <span>Open Wallet</span>
                  </div>
                </button>
              </div>
            )}

          </div>

          {/* ── Disconnect Button ── */}
          <div className="px-4 pb-5">
            <Button
              className="w-full bg-brand-orange hover:bg-brand-orange/90 text-white font-semibold rounded-xl h-11 text-sm flex items-center justify-center gap-2 shadow-none border-none"
              onClick={handleDisconnect}
            >
              <span>Disconnect Wallet</span>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}