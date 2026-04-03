"use client";

import { CreditCard, Star, Zap } from "lucide-react";
import { useRouter } from "next/navigation";
import { CREDIT_PER_DOLLAR_TOP_UP } from "@/constant/wallet";
import { subscriptionPlans } from "@/constant/plan";

const starterPlan = subscriptionPlans.find((p) => p.title === "Starter")!;
const creatorPlan = subscriptionPlans.find((p) => p.title === "Creator")!;

export function PricingSection() {
  const router = useRouter();

  return (
    <div className="w-full py-20 px-4 md:px-8" style={{ backgroundColor: "#FFFFFF" }}>
      <div className="w-full max-w-5xl mx-auto">
        {/* Section Header */}
        <div className="mb-16 space-y-4 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" />
            <span className="font-jetbrains text-[10px] leading-none tracking-[2px] uppercase text-foreground font-normal">
              Pricing Plans
            </span>
          </div>
          <h2 className="font-bricolage text-[52px] leading-none tracking-[-2px] font-normal text-foreground">
            Pricing
          </h2>
          <p className="text-muted-foreground text-sm max-w-md mx-auto leading-relaxed">
            Simple, transparent pricing. Pick the plan that fits your workflow
            — or top up whenever you need.
          </p>
        </div>

        {/* Plan Cards — three column grid, Creator card slightly elevated */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-5 items-center">
          {/* ── Starter ── */}
          <div className="bg-card border border-border rounded-2xl p-7 flex flex-col gap-6 relative overflow-hidden hover:shadow-md transition-shadow duration-300 h-full">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-muted flex items-center justify-center">
                <Zap className="w-4 h-4 text-muted-foreground" />
              </div>
              <span className="font-jetbrains text-[10px] tracking-[2px] uppercase text-muted-foreground">
                Starter
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-1">
                <span className="font-bricolage text-5xl font-bold text-foreground tracking-tight leading-none">
                  $9
                </span>
                <span className="text-muted-foreground text-sm">/month</span>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed mt-1">
                {starterPlan.description}
              </p>
            </div>

            <div className="h-px bg-border" />

            <div className="flex-1" />

            <button
              onClick={() => router.push("/plans/subscription")}
              className="w-full h-11 rounded-xl text-xs font-medium tracking-wide border border-foreground/20 text-foreground bg-transparent hover:bg-foreground hover:text-card transition-colors duration-200 cursor-pointer"
            >
              Get Started
            </button>
          </div>

          {/* ── Creator (Featured) ── */}
          <div className="bg-foreground rounded-2xl p-7 flex flex-col gap-6 relative overflow-hidden shadow-2xl scale-[1.04] z-10 h-full">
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

            {/* Popular badge */}
            <div className="absolute top-5 right-5">
              <div className="flex items-center gap-1.5 border border-primary-foreground/15 rounded-full bg-primary-foreground/10 px-2.5 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                <span className="font-jetbrains text-[9px] tracking-[1.5px] uppercase text-brand-orange font-semibold">
                  Popular
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-card/10 flex items-center justify-center">
                <Star className="w-4 h-4 text-card" />
              </div>
              <span className="font-jetbrains text-[10px] tracking-[2px] uppercase text-card/50">
                Creator
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-1">
                <span className="font-bricolage text-5xl font-bold text-card tracking-tight leading-none">
                  $29
                </span>
                <span className="text-card/50 text-sm">/month</span>
              </div>
              <p className="text-card/50 text-xs leading-relaxed mt-1">
                {creatorPlan.description}
              </p>
            </div>

            <div className="h-px bg-card/10" />

            <div className="flex-1" />

            <button
              onClick={() => router.push("/plans/subscription")}
              className="w-full h-11 rounded-xl text-xs font-medium tracking-wide bg-card text-foreground hover:bg-card/90 transition-colors duration-200 cursor-pointer"
            >
              Choose Creator
            </button>
          </div>

          {/* ── Top-up Credits ── */}
          <div className="bg-muted border border-border rounded-2xl p-7 flex flex-col gap-6 relative overflow-hidden hover:shadow-md transition-shadow duration-300 h-full">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-card border border-border flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-muted-foreground" />
              </div>
              <span className="font-jetbrains text-[10px] tracking-[2px] uppercase text-muted-foreground">
                Top-up
              </span>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex items-baseline gap-1.5">
                <span className="font-bricolage text-5xl font-bold text-foreground tracking-tight leading-none">
                  $1
                </span>
                <span className="text-muted-foreground text-sm">
                  / {CREDIT_PER_DOLLAR_TOP_UP} credits
                </span>
              </div>
              <p className="text-muted-foreground text-xs leading-relaxed mt-1">
                Pay exactly for what you need — no recurring charges.
              </p>
            </div>

            <div className="h-px bg-border" />

            <div className="flex-1" />

            <button
              onClick={() => router.push("/top-up")}
              className="w-full h-11 rounded-xl text-xs font-medium tracking-wide border border-foreground/20 text-foreground bg-transparent hover:bg-foreground hover:text-card transition-colors duration-200 cursor-pointer"
            >
              Add Credits
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
