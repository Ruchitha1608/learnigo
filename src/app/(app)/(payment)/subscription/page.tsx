'use client';

import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import Image from 'next/image';

const PlanSelection = dynamic(
  () =>
    import('@/components/Payments/PlanSelection').then((mod) => ({
      default: mod.PlanSelection,
    })),
  { ssr: false }
);

function PlanSelectionSkeleton() {
  return (
    <div className="grid h-[72vh] grid-cols-1 gap-4 lg:grid-cols-6">
      <div className="flex flex-col gap-y-4 lg:col-span-4">
        <div className="bg-card z-10 flex h-full flex-col gap-y-4 rounded-xl border border-border p-6">
          <Skeleton className="h-14 w-48" />
          <Skeleton className="h-10 w-64" />
          <div className="mt-auto flex gap-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
        <div className="bg-card z-10 flex h-full flex-col gap-y-4 rounded-xl border border-border p-6">
          <Skeleton className="h-14 w-48" />
          <Skeleton className="h-10 w-64" />
          <div className="mt-auto flex gap-4">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        </div>
      </div>
      <div className="lg:col-span-2">
        <div className="bg-card z-10 flex h-full flex-col gap-y-2 rounded-xl border border-border p-4 sm:p-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
        </div>
      </div>
    </div>
  );
}

export default function SubscriptionPage() {
  const { isWalletConnected } = useWalletConnection();
  // Show connect wallet message if no wallet connected
     if (!isWalletConnected) {
       return (
         <div className="bg-card mx-auto mt-0 flex h-full w-full max-w-[1200px] flex-1 flex-col gap-y-8 overflow-y-auto rounded-xl p-5 px-6 py-8">
           <div className="flex flex-col gap-y-1">
             <h1 className="text-foreground text-xl">Complete Your Purchase</h1>
             <p className="text-muted-foreground max-w-lg text-sm">
               Upgrade, downgrade, or cancel your plan at any time. Changes will take
               effect at the start of your next billing cycle.
             </p>
           </div>
   
           <div className="flex flex-col items-center justify-center py-16 text-center">
             <div className="bg-transparent mb-4 rounded-full p-4">
             <Image
                           src="/generalized-logo.svg"
                           alt="Generalized Logo"
                           height={100}
                           width={100}
                           className="relative z-10"
                         />
             </div>
             <h2 className="text-foreground mb-2 text-xl font-semibold">
               Connect Your Wallet
             </h2>
             <p className="text-muted-foreground max-w-md">
              Please connect your EVM or Solana wallet to view and manage subscription plans.
             </p>
           </div>
         </div>
       );
     }

  return (
    <div className="flex flex-col gap-y-4 p-2 px-3 md:p-5 md:px-6">
      <div className="flex flex-col gap-y-1">
        <h3 className="text-foreground text-xl font-light md:text-2xl">
          Complete Your Purchase
        </h3>
        <p className="text-muted-foreground max-w-xl text-sm md:text-base">
          Upgrade, downgrade, or cancel your plan at any time. Changes will take
          effect at the start of your next billing cycle.
        </p>
      </div>

      <Suspense fallback={<PlanSelectionSkeleton />}>
        <PlanSelection />
      </Suspense>
    </div>
  );
}
