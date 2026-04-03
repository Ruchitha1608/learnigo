/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import React from 'react';
import Link from 'next/link';

import { format } from 'date-fns';
import {
  ArrowRight,
  CircleAlert,
  Clock,
  CreditCard,
  Info,
  RefreshCw,
} from 'lucide-react';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import { useQueryClient } from '@tanstack/react-query';

// import { currentPlanAtom } from "~/atom";
import { CurrentPlan } from './CurrentPlan';
import CountdownTimer from './CountdownTimer';
import { Skeleton } from '@/components/ui/skeleton';
import { buttonVariants } from '@/components/ui/button';
import { CustomTooltip } from '@/components/ui/custom-tooltip';

import { cn, formatNumber, getDateDifference } from '@/lib/utils';

import {
  PaymentPlan,
  SubscriptionTier,
} from '@/types/payment';
import useGetCurrentPlan from '@/hooks/tanstack/payments/useGetCurrentPlan';
import useGetPendingPayment from '@/hooks/tanstack/payments/useGetPendingPayment';
import useGetUserCredits from '@/hooks/tanstack/payments/useGetUserCredits';
import useGetSubscriptionPlanDetails from '@/hooks/tanstack/payments/useGetSubscriptionPlanDetails';
import { LOW_CREDITS_THRESHOLD, planAmountConstants } from '@/constant/plan';


const isValidDate = (date: any): date is string => {
  return (
    date &&
    typeof date === 'string' &&
    date.length > 0 &&
    !isNaN(new Date(date).getTime())
  );
};

export const DashboardCards = () => {
  const { address } = useWalletConnection();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const { data: currentPlan } = useGetCurrentPlan(address);

  const { data: pendingAmount, isLoading: fetchingPendingAmount } =
    useGetPendingPayment(address);
  const { data: credits, isLoading: isCreditLoading } = useGetUserCredits(
    address,
    'usage'
  );
  const { data: totalcredits, isLoading: isTotalCreditLoading } =
    useGetUserCredits(address, 'total');

  const handleRefreshCredits = async () => {
    setIsRefreshing(true);
    queryClient.invalidateQueries({
      queryKey: ['userCredits', address, 'usage'],
    });
    queryClient.invalidateQueries({
      queryKey: ['userCredits', address, 'total'],
    });

    await new Promise((resolve) => setTimeout(resolve, 3000));
    setIsRefreshing(false);
  };

  if (!currentPlan) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="animate-pulse-light h-[180px] w-full bg-muted" />
        <Skeleton className="animate-pulse-light h-[180px] w-full bg-muted" />
      </div>
    );
  }

  return currentPlan === PaymentPlan.SUBSCRIPTION ? (
    <SubscriptionLayout />
  ) : currentPlan === PaymentPlan.TOP_UP ? (
    <TopUpLayout />
  ) : (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="bg-card border-border relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="text-foreground text-sm font-medium"> Credit Usage</p>
            {totalcredits?.credits != null && credits?.credits != null && (
              <>
                <CustomTooltip
                  text={`Remaining Credits: ${formatNumber(
                    totalcredits.credits
                  )}${
                    totalcredits.credits < LOW_CREDITS_THRESHOLD
                      ? ' - Low credits! Please renew your credits.'
                      : ''
                  }`}
                >
                  {totalcredits.credits < LOW_CREDITS_THRESHOLD ? (
                    <CircleAlert className="h-3.5 w-3.5 text-red-500" />
                  ) : (
                    <Info className="text-primary h-3.5 w-3.5" />
                  )}
                </CustomTooltip>
              </>
            )}
          </div>
          <button
            onClick={handleRefreshCredits}
            className="text-foreground transition-colors hover:text-muted-foreground"
            disabled={isRefreshing || isCreditLoading || isTotalCreditLoading}
          >
            <RefreshCw
              className={cn(
                'text-foreground h-4 w-4 cursor-pointer',
                (isRefreshing || isCreditLoading || isTotalCreditLoading) &&
                  'animate-spin'
              )}
            />
          </button>
        </div>

        <p
          className={cn(
            'text-3xl font-medium',
            totalcredits?.credits != null &&
              totalcredits.credits < LOW_CREDITS_THRESHOLD
              ? 'text-red-500'
              : 'text-foreground'
          )}
        >
          {credits?.credits?.toFixed(2) ?? '0.00'} /{' '}
          {((credits?.credits ?? 0) + (totalcredits?.credits ?? 0)).toFixed(2)}
        </p>

        {totalcredits?.credits != null &&
          credits?.credits != null &&
          totalcredits.credits < LOW_CREDITS_THRESHOLD && (
            <div className="mt-auto w-full pt-4 sm:absolute sm:right-4 sm:bottom-4 sm:w-auto sm:pt-0">
              <Link
                href="/plans"
                className={cn(
                  buttonVariants({ variant: 'default' }),
                  'w-full sm:w-auto text-secondary-foreground'
                )}
              >
                <CreditCard className="mr-1 h-4 w-4" />
                Renew Credits
              </Link>
            </div>
          )}
      </div>

      <div className="bg-card border-border relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <p className="text-foreground text-sm font-medium">Your Plan</p>

        <CurrentPlan currentPlan={PaymentPlan.FREE} />
      </div>
    </div>
  );
};

const TopUpLayout = () => {
  const { address } = useWalletConnection();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const { data: creditsAvl, isLoading: isLoadingAvl } = useGetUserCredits(
    address,
    'total'
  );

  const { data: creditsUsage, isLoading: isLoadingUsage } = useGetUserCredits(
    address,
    'usage'
  );

  const handleRefreshCredits = async () => {
    setIsRefreshing(true);
    queryClient.invalidateQueries({
      queryKey: ['userCredits', address, 'usage'],
    });
    queryClient.invalidateQueries({
      queryKey: ['userCredits', address, 'total'],
    });

    // Minimum 3-second spin for better UX
    await new Promise((resolve) => setTimeout(resolve, 3000));
    setIsRefreshing(false);
  };

  if (isLoadingAvl || isLoadingUsage) {
    return (
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-[180px] w-full" />
        <Skeleton className="h-[180px] w-full" />
        <Skeleton className="h-[180px] w-full" />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="bg-card border-border relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <div className="flex items-center justify-between">
          <p className="text-foreground text-sm font-medium">Credit Usage</p>
          <button
            onClick={handleRefreshCredits}
            className="text-foreground transition-colors hover:text-muted-foreground"
            disabled={isRefreshing || isLoadingUsage}
          >
            <RefreshCw
              className={cn(
                'h-4 w-4',
                (isRefreshing || isLoadingUsage) && 'animate-spin'
              )}
            />
          </button>
        </div>

        <p className="text-foreground text-3xl font-medium">
          {creditsUsage?.credits?.toFixed(2) ?? '0.00'}
        </p>

        <div className="mt-auto w-full pt-4 sm:absolute sm:right-4 sm:bottom-4 sm:w-auto sm:pt-0">
          <Link
            href="/paymentHistory"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'w-full sm:w-auto'
            )}
          >
            <Clock className="mr-1 h-4 w-4" />
            Transaction History
          </Link>
        </div>
      </div>

      <div className="bg-card border-border relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <div className="flex items-center justify-between">
          <p className="text-foreground text-sm font-medium">Credits Remaining</p>
          {creditsAvl && creditsAvl.credits < LOW_CREDITS_THRESHOLD && (
            <CustomTooltip text="Low credits! Please renew your credits.">
              <CircleAlert className="h-4 w-4 text-red-500" />
            </CustomTooltip>
          )}
        </div>

        {creditsAvl && (
          <p
            className={`text-lg ${creditsAvl.credits < LOW_CREDITS_THRESHOLD ? 'text-red-500' : 'text-foreground'}`}
          >
            {formatNumber(creditsAvl.credits)}
          </p>
        )}
      </div>

      <div className="border-border bg-card relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <p className="text-foreground text-sm font-medium">Your Plan</p>

        <CurrentPlan currentPlan={PaymentPlan.TOP_UP} />
      </div>
    </div>
  );
};

const SubscriptionLayout = () => {
  const { address } = useWalletConnection();
  const queryClient = useQueryClient();
  const [isRefreshing, setIsRefreshing] = React.useState(false);

  const { data, isLoading } = useGetSubscriptionPlanDetails(address);
  const { data: credits, isLoading: isCreditLoading } = useGetUserCredits(
    address,
    'usage'
  );
  const { data: totalCredits } = useGetUserCredits(address, 'total');

  const handleRefreshCredits = async () => {
    setIsRefreshing(true);
    queryClient.invalidateQueries({
      queryKey: ['userCredits', address, 'usage'],
    });
    queryClient.invalidateQueries({
      queryKey: ['userCredits', address, 'total'],
    });

    // Minimum 3-second spin for better UX
    await new Promise((resolve) => setTimeout(resolve, 3000));
    setIsRefreshing(false);
  };
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Skeleton className="h-[180px] w-full" />
        <Skeleton className="h-[180px] w-full" />
        <Skeleton className="h-[180px] w-full" />
        <Skeleton className="h-[180px] w-full" />
      </div>
    );
  }

  const isMonthly = data?.subscription?.billingPeriod === 'MONTHLY';

  const subscriptionAmt: Record<SubscriptionTier, number> = {
    FREE: 0,
    STARTER: isMonthly
      ? planAmountConstants.STARTER_MONTHLY
      : planAmountConstants.STARTER_YEARLY,
    CREATOR: isMonthly
      ? planAmountConstants.CREATOR_MONTHLY
      : planAmountConstants.CREATOR_YEARLY,
    EDUCATOR: isMonthly
      ? planAmountConstants.EDUCATOR_MONTHLY
      : planAmountConstants.EDUCATOR_YEARLY,
    ACADEMY_PRO: isMonthly
      ? planAmountConstants.ACADEMY_PRO_MONTHLY
      : planAmountConstants.ACADEMY_PRO_YEARLY,
  };
  //  console.log(credits, "credits from subscription layout")

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div className="border-border bg-card relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <p className="text-foreground text-sm font-medium">Credit Usage</p>
            <CustomTooltip
              text={`Remaining Credits: ${formatNumber(
                (data?.subscription?.totalCredits ?? 0) -
                  (credits?.credits ?? 0)
              )}`}
            >
              <Info className="text-primary h-3.5 w-3.5" />
            </CustomTooltip>
            {data?.subscription?.totalCredits &&
              credits?.credits &&
              data.subscription.totalCredits - credits.credits <
                LOW_CREDITS_THRESHOLD && (
                <CustomTooltip text="Low credits! Please renew your credits.">
                  <CircleAlert className="h-3.5 w-3.5 text-red-500" />
                </CustomTooltip>
              )}
          </div>
          <button
            onClick={handleRefreshCredits}
            className="text-foreground transition-colors hover:text-muted-foreground"
            disabled={isRefreshing || isCreditLoading}
          >
            <RefreshCw
              className={cn(
                'text-foreground h-4 w-4',
                (isRefreshing || isCreditLoading) && 'animate-spin'
              )}
            />
          </button>
        </div>

        <p
          className={cn(
            'text-3xl font-medium',
            data?.subscription?.totalCredits &&
              credits?.credits &&
              data.subscription.totalCredits - credits.credits <
                LOW_CREDITS_THRESHOLD
              ? 'text-red-500'
              : 'text-foreground'
          )}
        >
          {credits?.credits?.toFixed(2) ?? '0.00'} /{' '}
          {data?.subscription?.totalCredits?.toFixed(2) ?? '0.00'}
        </p>

        <div className="mt-auto w-full pt-4 sm:absolute sm:right-4 sm:bottom-4 sm:w-auto sm:pt-0">
          <Link
            href="/paymentHistory"
            className={cn(
              buttonVariants({ variant: 'default' }),
              'w-full sm:w-auto'
            )}
          >
            <Clock className="mr-1 h-4 w-4" />
            Transaction History
          </Link>
        </div>
      </div>

      <div className="border-border bg-card relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <p className="text-foreground text-sm font-medium">Your Plan</p>

        <CurrentPlan
          currentPlan={PaymentPlan.SUBSCRIPTION}
          description={`${
            data?.subscription?.subscriptionPlan.charAt(0) +
            (data?.subscription?.subscriptionPlan.slice(1).toLowerCase() ?? '')
          } Tier | ${
            data?.subscription?.billingPeriod?.charAt(0) +
            (data?.subscription?.billingPeriod?.slice(1).toLowerCase() ?? '')
          }`}
        />
      </div>

      <div className="border-border bg-card relative flex min-h-[180px] flex-col gap-y-2 rounded-lg border p-4 md:p-6">
        <p className="text-foreground text-sm font-medium">Billing Cycle</p>

        <div className="text-foreground flex items-center gap-x-2 text-base md:text-lg">
          {isValidDate(data?.subscription?.subscriptionBuyDate) && (
            <p>
              {format(
                new Date(data.subscription.subscriptionBuyDate),
                'dd/MM/yyyy'
              )}
            </p>
          )}

          {isValidDate(data?.subscription?.subscriptionBuyDate) &&
            isValidDate(data?.subscription?.nextBillingDate) && (
              <ArrowRight className="text-foreground h-4 w-4" />
            )}

          {isValidDate(data?.subscription?.nextBillingDate) && (
            <p>
              {format(
                new Date(data.subscription.nextBillingDate),
                'dd/MM/yyyy'
              )}
            </p>
          )}
        </div>

        {isValidDate(data?.subscription?.nextBillingDate) && (
          <p className="text-muted-foreground text-xs">
            {getDateDifference(
              new Date(),
              new Date(data.subscription.nextBillingDate)
            )}
          </p>
        )}

        {data?.subscription?.subscriptionCancelDate &&
          isValidDate(data?.subscription?.nextBillingDate) && (
            <p className="mt-2 text-xs">
              Your plan is scheduled to be cancelled on{' '}
              {format(
                new Date(data.subscription.nextBillingDate),
                'yyyy/MM/dd'
              )}
            </p>
          )}
      </div>
    </div>
  );
};
