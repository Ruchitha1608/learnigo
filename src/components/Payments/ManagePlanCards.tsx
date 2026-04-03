'use client';
import Link from 'next/link';
import { useAtom } from 'jotai';
import { format } from 'date-fns';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  CircleAlert,
  Clock,
  Info,
  Plus,
  X,
  Loader2,
} from 'lucide-react';
import { useWalletConnection } from '@/hooks/useWalletConnection';

import CountdownTimer from './CountdownTimer';
import { Skeleton } from '@/components/ui/skeleton';
import { Button, buttonVariants } from '@/components/ui/button';
import { CustomTooltip } from '@/components/ui/custom-tooltip';
import useGetCurrentPlan from '@/hooks/tanstack/payments/useGetCurrentPlan';
import { useEffect } from 'react';
import useGetSubscriptionPlanDetails from '@/hooks/tanstack/payments/useGetSubscriptionPlanDetails';
import useGetTopUpPlanDetails from '@/hooks/tanstack/payments/useGetTopUpPlanDetails';
import useGetUserCredits from '@/hooks/tanstack/payments/useGetUserCredits';
import { CancelPlan } from './CancelPlan';
import { currentPlanAtom } from '@/atom';
import { formatNumber } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { LOW_CREDITS_THRESHOLD, subscriptionPlanFeatures, SubscriptionPlanFeature } from '@/constant/plan';
import { MIN_AMOUNT_USDC } from '@/constant/wallet';

export const ManagePlanCards = () => {
  const [currentPlanState, setCurrentPlan] = useAtom(currentPlanAtom);
  const router = useRouter();
  const { address, isSolanaConnected } = useWalletConnection();
  const { data: currentPlan, isLoading } = useGetCurrentPlan(address);
  useEffect(() => {
    if (!currentPlan) return;

    setCurrentPlan(currentPlan);
  }, [currentPlan, setCurrentPlan]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-[180px] rounded-lg" />
        <Skeleton className="h-[180px] rounded-lg" />
      </div>
    );
  }
  if (!currentPlanState) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-[180px] rounded-lg" />
        <Skeleton className="h-[180px] rounded-lg" />
      </div>
    );
  }

  // Show message for Solana connections - subscriptions not supported
  if (isSolanaConnected && currentPlanState === 'SUBSCRIPTION') {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="max-w-md rounded-lg border border-yellow-500/20 bg-yellow-500/10 p-6">
          <h3 className="mb-2 text-lg font-semibold text-yellow-400">
            Subscription Management Not Available
          </h3>
          <p className="text-sm text-yellow-300/80">
            Subscription management is not available for Solana wallets. Please
            use the Top-up option to add credits to your account.
          </p>
          <Button
            onClick={() => router.push('/top-up')}
            className="mt-4 bg-yellow-500 text-black hover:bg-yellow-600"
          >
            Go to Top-up
          </Button>
        </div>
      </div>
    );
  }

  return currentPlanState === 'SUBSCRIPTION' ? (
    <SubscriptionCards />
  ) : currentPlanState === 'TOP_UP' ? (
    <TopupCards />
  ) : (
    <div className="bg-card flex h-40 items-center justify-center rounded-2xl">
      <p className="text-xl font-light">No Plan Selected</p>
    </div>
  );
};

const SubscriptionCards = () => {
  const router = useRouter();
  const { address } = useWalletConnection();
  const { data, isLoading } = useGetSubscriptionPlanDetails(address);
  const { data: creditsData } = useGetUserCredits(address, 'total');
  const { data: creditsUsage } = useGetUserCredits(address, 'usage');

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-y-4">
          <Skeleton className="h-[180px] rounded-lg" />
          <Skeleton className="h-[180px] rounded-lg" />
        </div>
        <Skeleton className="h-full rounded-lg" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="flex flex-col gap-y-4">
        <div className="text-foreground bg-card relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-6">
          <p className="text-foreground text-sm">Active Plan</p>
          <p className="text-primary text-xl">Subscription</p>

          <div className="mt-auto w-full pt-4 md:absolute md:right-4 md:bottom-4 md:w-auto md:pt-0">
            <CustomTooltip
              text={`Need more credits? Simply pay the $${MIN_AMOUNT_USDC} top-up amount, and the additional credits will be added to your current subscription plan.`}
            >
              <Button
                variant="default"
                size="sm"
                onClick={() => router.push('/top-up')}
                className="w-full text-xs md:w-auto"
              >
                <Plus className="mr-1 h-3 w-3" />
                Add Credits
              </Button>
            </CustomTooltip>
          </div>
        </div>
        <div className="text-foreground bg-card relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-6">
          <p className="text-foreground text-sm">Next Payment in</p>
          {data?.subscription?.nextBillingDate && (
            <CountdownTimer
              nextBillingDate={data?.subscription?.nextBillingDate}
            />
          )}

          {data?.subscription?.nextBillingDate && (
            <p className="text-foreground text-xs">
              (
              {format(
                data?.subscription?.nextBillingDate,
                "yyyy/MM/dd HH:mm:ss 'IST'"
              )}
              )
            </p>
          )}

          {!data?.subscription?.subscriptionCancelDate && (
            <div className="mt-auto w-full pt-4 md:absolute md:right-4 md:bottom-4 md:w-auto md:pt-0">
              <CancelPlan />
            </div>
          )}
        </div>
      </div>

      <div className="text-foreground bg-card flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-6 md:h-full">
        <div className="flex items-center gap-2">
          <p className="text-foreground text-sm">Credit Usage</p>
          <CustomTooltip
            text={`Remaining Credits: ${formatNumber(
              (data?.subscription?.totalCredits ?? 0) -
                (creditsUsage?.credits ?? 0)
            )}`}
          >
            <Info className="text-primary h-3.5 w-3.5" />
          </CustomTooltip>
          {data?.subscription?.totalCredits &&
            creditsUsage?.credits &&
            data.subscription.totalCredits - creditsUsage.credits <
              LOW_CREDITS_THRESHOLD && (
              <CustomTooltip text="Low credits! Please renew your credits.">
                <CircleAlert className="h-3.5 w-3.5 text-red-500" />
              </CustomTooltip>
            )}
        </div>
        <p
          className={cn(
            'text-3xl font-medium',
            data?.subscription?.totalCredits &&
              creditsUsage?.credits &&
              data.subscription.totalCredits - creditsUsage.credits <
                LOW_CREDITS_THRESHOLD
              ? 'text-red-500'
              : 'text-primary'
          )}
        >
          {creditsUsage?.credits?.toFixed(2) ?? '0.00'} /{' '}
          {data?.subscription?.totalCredits?.toFixed(2) ?? '0.00'}
        </p>

        <p className="text-foreground mt-4 text-sm">Your Current Benefits</p>

        {data && data.subscription && data.subscription.billingPeriod && (
          <div className="flex flex-col gap-y-2">
            {subscriptionPlanFeatures[
              data.subscription.subscriptionPlan === 'FREE'
                ? 'FREE'
                : (`${data.subscription.subscriptionPlan}_${data.subscription.billingPeriod}` as SubscriptionPlanFeature)
            ].map((feature: string, index: number) => (
              <div key={index} className="flex items-center gap-x-2">
                <div className="bg-muted flex h-4 w-4 items-center justify-center rounded-full">
                  <Check className="h-3 w-3" />
                </div>

                <p className="text-primary text-sm">{feature}</p>
              </div>
            ))}
          </div>
        )}

        {data?.subscription?.subscriptionCancelDate && (
          <p className="mt-2">
            Your plan is scheduled to be cancelled on{' '}
            {data?.subscription?.nextBillingDate &&
              format(data?.subscription?.nextBillingDate, 'yyyy/MM/dd')}
          </p>
        )}
      </div>
    </div>
  );
};

const TopupCards = () => {
  const router = useRouter();
  const { address } = useWalletConnection();
  const [isNavigating, setIsNavigating] = useState(false);

  const { data: topUp, isLoading } = useGetTopUpPlanDetails(address);

  const { data: creditsAvl, isLoading: isLoadingAvl } = useGetUserCredits(
    address,
    'total'
  );

  const handleNavigateToTopUp = () => {
    setIsNavigating(true);
    router.push('/top-up');
  };
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-[180px] rounded-lg" />
        <Skeleton className="h-[180px] rounded-lg" />
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="bg-card relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-6">
          <p className="text-foreground text-sm">Active Plan</p>
          <p className="text-primary text-xl">Top-Up</p>

          <div className="mt-auto w-full pt-4 sm:absolute sm:right-4 sm:bottom-4 sm:w-auto sm:pt-0">
            <Button
              onClick={handleNavigateToTopUp}
              disabled={isNavigating}
              variant={'default'}
              className="w-full sm:w-auto"
            >
              {isNavigating ? (
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-1 h-4 w-4" />
              )}
              {isNavigating ? 'Loading...' : 'Add Credits'}
            </Button>
          </div>
        </div>
        <div className="bg-card flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm">Credits Remaining</p>
            {creditsAvl && creditsAvl.credits < LOW_CREDITS_THRESHOLD && (
              <CustomTooltip text="Low credits! Please renew your credits.">
                <CircleAlert className="h-4 w-4 text-red-500" />
              </CustomTooltip>
            )}
          </div>
          {creditsAvl && (
            <p
              className={`text-xl ${creditsAvl.credits < LOW_CREDITS_THRESHOLD ? 'text-red-500' : 'text-primary'}`}
            >
              {formatNumber(creditsAvl.credits)}
            </p>
          )}
        </div>
      </div>
    </>
  );
};
