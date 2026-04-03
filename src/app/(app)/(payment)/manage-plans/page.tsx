'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { MoveLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import Image from 'next/image';

const SubscriptionPlanCards = dynamic(
  () =>
    import('@/components/Payments/SubscriptionPlanCards').then((mod) => ({
      default: mod.SubscriptionPlanCards,
    })),
  {
    loading: () => <Skeleton className="h-[300px] w-full rounded-xl" />,
    ssr: false,
  }
);

const LifeTimeCredits = dynamic(
  () =>
    import('@/components/Payments/LifeTimeCredits').then((mod) => ({
      default: mod.LifeTimeCredits,
    })),
  { loading: () => <Skeleton className="h-6 w-20" />, ssr: false }
);

const ManagePlanCards = dynamic(
  () =>
    import('@/components/Payments/ManagePlanCards').then((mod) => ({
      default: mod.ManagePlanCards,
    })),
  {
    loading: () => <Skeleton className="h-[300px] w-full rounded-xl" />,
    ssr: false,
  }
);

export default function ManagePlans() {
  const { isWalletConnected } = useWalletConnection();
    // Show connect wallet message if no wallet connected
       if (!isWalletConnected) {
         return (
           <div className="bg-card mx-auto mt-0 flex h-full w-full max-w-[1200px] flex-1 flex-col gap-y-8 overflow-y-auto rounded-xl p-5 px-6 py-8">
             <div className="flex flex-col gap-y-1">
               <h1 className="text-foreground text-xl">Manage Plan</h1>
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
                Please connect your EVM or Solana wallet to view and manage your plan.
               </p>
             </div>
           </div>
         );
       }

  return (
    <div className="flex h-full flex-col gap-y-4 rounded-lg p-3 sm:p-6 md:px-6 md:py-8">
      <Link
        href="/usage"
        className={cn(
          buttonVariants({ variant: 'outline' }),
          ' !bg-card w-fit'
        )}
      >
        <MoveLeft className="h-4 w-4" />
        Back
      </Link>

      <div className="bg-sidebar flex h-full flex-col gap-y-4 rounded-lg p-4 md:px-6 md:py-8">
        <div className="flex flex-col gap-y-2 sm:flex-row sm:items-center sm:justify-between sm:gap-y-0">
          <h3 className="text-lg font-light sm:text-xl">Manage Plan</h3>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-muted-foreground text-xs sm:text-sm">
              Lifetime Credits Usage:
            </p>
            <LifeTimeCredits />
          </div>
        </div>

        <ManagePlanCards />
      </div>

      <div className="bg-sidebar flex flex-col gap-y-4 rounded-lg p-4 sm:gap-y-8 md:px-6 md:py-8">
        <div className="flex flex-col gap-y-1">
          <h3 className="text-lg font-light sm:text-xl">Manage Plan</h3>
          <p className="text-muted-foreground text-xs sm:text-sm">
            Upgrade, downgrade, or cancel your plan at any time. Changes will
            take effect at the start of your next billing cycle.
          </p>
        </div>

        <Tabs defaultValue="monthly" className="relative z-50 w-full">
          <div className="mb-6 flex w-full justify-center sm:justify-start">
            <TabsList className="bg-muted flex w-full items-center justify-center space-x-1 border border-border p-1 sm:w-fit sm:space-x-2">
              <TabsTrigger
                value="monthly"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-foreground hover:text-foreground flex-1 rounded-md text-xs sm:flex-none sm:text-sm"
              >
                Monthly billing
              </TabsTrigger>
              <TabsTrigger
                value="yearly"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-foreground hover:text-foreground flex-1 rounded-md text-xs sm:flex-none sm:text-sm"
              >
                <span className="hidden sm:inline">Annual billing</span>
                <span className="sm:hidden">Annual</span>
                <span className="bg-secondary text-secondary-foreground ml-1 flex h-5 items-center rounded-full px-2 text-xs sm:ml-3">
                  Save ~17%
                </span>
              </TabsTrigger>
            </TabsList>
          </div>
          <div className="flex w-full flex-col items-start gap-y-4">
            <TabsContent value="monthly" className="w-full">
              <SubscriptionPlanCards type="MONTHLY" />
            </TabsContent>
            <TabsContent value="yearly" className="w-full">
              <SubscriptionPlanCards type="YEARLY" />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
