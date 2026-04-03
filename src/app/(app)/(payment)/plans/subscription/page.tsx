'use client';

import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Image from 'next/image';

const SubscriptionPlanCards = dynamic(
  () =>
    import('@/components/Payments/SubscriptionPlanCards').then((mod) => ({
      default: mod.SubscriptionPlanCards,
    })),
  {
    loading: () => <Skeleton className="h-[400px] w-full rounded-xl" />,
    ssr: false,
  }
);

export default function SubscriptionPlansPage() {
  const { isWalletConnected } = useWalletConnection();
  const [billingPeriod, setBillingPeriod] = useState<'MONTHLY' | 'YEARLY'>(
    'MONTHLY'
  );

  // Show connect wallet message if no wallet connected
  if (!isWalletConnected) {
    return (
      <div className="bg-card mx-auto mt-0 flex h-full w-full max-w-[1200px] flex-1 flex-col gap-y-8 overflow-y-auto rounded-xl p-5 px-6 py-8">
        <div className="flex flex-col gap-y-1">
          <h1 className="text-foreground text-xl">Subscription Plans</h1>
          <p className="text-muted-foreground max-w-lg text-sm">
            Choose the perfect subscription plan for your needs.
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
            Please connect your EVM or Solana wallet to view and manage
            subscription plans.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-sidebar mx-auto mt-0 flex h-full w-full max-w-[1200px] flex-1 flex-col gap-y-8 overflow-y-auto rounded-xl p-5 px-6 py-8">
      <div className="flex flex-col gap-y-1">
        <h1 className="text-foreground text-xl">Subscription Plans</h1>
        <p className="text-muted-foreground max-w-lg text-sm">
          Choose the perfect subscription plan for your needs. Save more with
          yearly billing.
        </p>
      </div>

      {/* Billing Period Toggle */}
      <div className="flex items-center justify-center">
        <div className="bg-muted flex items-center rounded-lg p-1">
          <Button
            variant={billingPeriod === 'MONTHLY' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setBillingPeriod('MONTHLY')}
            className={cn(
              'px-6 py-2 text-sm font-medium transition-all',
              billingPeriod === 'MONTHLY'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Monthly
          </Button>
          <Button
            variant={billingPeriod === 'YEARLY' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setBillingPeriod('YEARLY')}
            className={cn(
              'px-6 py-2 text-sm font-medium transition-all',
              billingPeriod === 'YEARLY'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Yearly
            <span className="bg-secondary text-secondary-foreground ml-2 rounded-full px-2 py-0.5 text-xs">
              Save ~17%
            </span>
          </Button>
        </div>
      </div>

      {/* Subscription Plan Cards */}
      <SubscriptionPlanCards type={billingPeriod} />
    </div>
  );
}
