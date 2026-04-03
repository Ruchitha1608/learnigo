"use client";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { CreditCard, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import useGetCurrentPlan from "@/hooks/tanstack/payments/useGetCurrentPlan";
import { subscriptionPlans } from "@/constant/plan";
import { CREDIT_PER_DOLLAR_TOP_UP } from "@/constant/wallet";
import { toast } from "sonner";

export default function SubscriptionPage() {
  const { isWalletConnected, walletAddress } = useWalletConnection();
  const router = useRouter();
  const { data: activePlan } = useGetCurrentPlan(walletAddress);

  const handleSubscriptionClick = () => {
    if (!isWalletConnected) {
      toast.error("Please connect your wallet to view subscription plans.");
      return;
    }
    router.push("/plans/subscription");
  };

  const handleTopUpClick = () => {
    if (!isWalletConnected) {
      toast.error("Please connect your wallet to add credits.");
      return;
    }
    router.push("/top-up");
  };

  const lowestPrice = Math.min(
    ...subscriptionPlans
      .filter((p) => p.segment === "Individuals")
      .map((p) => p.monthlyPrice),
  );

  return (
    <div className="bg-sidebar mx-auto mt-0 flex h-full w-full max-w-300 flex-1 flex-col overflow-y-auto rounded-xl px-6 py-8">
      {/* Page header */}
      <div className="flex flex-col gap-y-2 mb-10">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
          <span className="font-jetbrains text-[10px] leading-none tracking-[2px] uppercase text-foreground font-normal">
            Payment Plans
          </span>
        </div>
        <h1 className="font-bricolage text-3xl font-normal text-foreground tracking-tight">
          Choose your plan
        </h1>
        <p className="text-muted-foreground text-sm max-w-lg leading-relaxed">
          Choose between subscription plans for regular usage or top-up credits
          as needed.
        </p>

        {!isWalletConnected && (
          <div className="mt-3 rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Connect your EVM or Solana wallet to purchase a plan or add
              credits.
            </p>
          </div>
        )}
      </div>

      {/* Cards */}
      <div className="flex flex-1 items-center justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl w-full items-center">

          {/* ── Subscription (Featured / Dark) ── */}
          <div className="bg-foreground rounded-2xl p-8 flex flex-col gap-6 relative overflow-hidden shadow-2xl md:scale-[1.04] z-10 h-full">
            {/* Dot-grid texture overlay */}
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.07]"
              style={{
                backgroundImage:
                  "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
                backgroundSize: "18px 18px",
              }}
            />
            {/* Top edge accent line */}
            <div className="absolute top-0 left-8 right-8 h-px bg-linear-to-r from-transparent via-brand-orange to-transparent opacity-60" />

            {/* Active plan badge or Popular badge */}
            {isWalletConnected && activePlan === "SUBSCRIPTION" ? (
              <div className="absolute top-0 right-0">
                <div className="bg-brand-orange text-card flex items-center justify-center gap-x-2 rounded-bl-xl px-5 py-2 text-xs font-semibold font-jetbrains tracking-wide">
                  Active Plan
                </div>
              </div>
            ) : (
              <div className="absolute top-5 right-5">
                <div className="flex items-center gap-1.5 border border-primary-foreground/15 rounded-full bg-primary-foreground/10 px-2.5 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                  <span className="font-jetbrains text-[9px] tracking-[1.5px] uppercase text-brand-orange font-semibold">
                    Popular
                  </span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-card/10 flex items-center justify-center">
                <Star className="w-4 h-4 text-card" />
              </div>
              <span className="font-jetbrains text-[10px] tracking-[2px] uppercase text-card/50">
                Subscription
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-bricolage text-2xl font-bold text-card tracking-tight">
                Subscription Plans
              </h3>
              <p className="text-card/50 text-xs leading-relaxed mt-1">
                Auto-renewing plans with the best value for regular users. Get
                more credits at lower rates.
              </p>
            </div>

            <div className="h-px bg-card/10" />

            <div className="flex flex-col gap-1">
              <p className="text-card/40 text-[10px] font-jetbrains tracking-widest uppercase">Starting from</p>
              <div className="flex items-baseline gap-1">
                <span className="font-bricolage text-5xl font-bold text-card tracking-tight leading-none">
                  ${lowestPrice}
                </span>
                <span className="text-card/50 text-sm">/month</span>
              </div>
            </div>

            <div className="flex-1" />

            <button
              onClick={handleSubscriptionClick}
              className="w-full h-11 rounded-xl text-xs font-medium tracking-wide bg-card text-foreground hover:bg-card/90 transition-colors duration-200 cursor-pointer"
            >
              View Subscription Plans
            </button>
          </div>

          {/* ── Top-up (Light) ── */}
          <div className="bg-muted border border-border rounded-2xl p-8 flex flex-col gap-6 relative overflow-hidden hover:shadow-md transition-shadow duration-300 h-full">
            {isWalletConnected && activePlan === "TOP_UP" && (
              <div className="absolute top-0 right-0">
                <div className="bg-foreground text-card flex items-center justify-center gap-x-2 rounded-bl-xl px-5 py-2 text-xs font-semibold font-jetbrains tracking-wide">
                  Active Plan
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-muted-foreground" />
              </div>
              <span className="font-jetbrains text-[10px] tracking-[2px] uppercase text-muted-foreground">
                Top-up
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-bricolage text-2xl font-bold text-foreground tracking-tight">
                Top-up Credits
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed mt-1">
                Pay as you go. Add credits whenever you need them without
                monthly commitments.
              </p>
            </div>

            <div className="h-px bg-border" />

            <div className="flex items-baseline gap-1.5">
              <span className="font-bricolage text-5xl font-bold text-foreground tracking-tight leading-none">
                $1
              </span>
              <span className="text-muted-foreground text-sm">
                / {CREDIT_PER_DOLLAR_TOP_UP} credits
              </span>
            </div>

            <div className="flex-1" />

            <button
              onClick={handleTopUpClick}
              className="w-full h-11 rounded-xl text-xs font-medium tracking-wide border border-foreground/20 text-foreground bg-transparent hover:bg-foreground hover:text-card transition-colors duration-200 cursor-pointer"
            >
              Add Credits Now
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
