'use client';

import { Calendar, Check, Zap, PanelTopOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PlanRedirection } from './PlanRedirection';

import useGetPendingPayment from '@/hooks/tanstack/payments/useGetPendingPayment';
import useGetCurrentPlan from '@/hooks/tanstack/payments/useGetCurrentPlan';
import useGetSubscriptionPlanDetails from '@/hooks/tanstack/payments/useGetSubscriptionPlanDetails';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import { PaymentPlan, SubscriptionTier } from '@/types/payment';
import { subscriptionPlans } from '@/constant/plan';



type ActivePlan = PaymentPlan;

export const PaymentPlans = () => {
  const { walletAddress } = useWalletConnection();

  const { data: activePlan, isLoading: loadingPlan } =
    useGetCurrentPlan(walletAddress);
  const { data: subscriptionDetails, isLoading: loadingSubscription } =
    useGetSubscriptionPlanDetails(walletAddress);
  const { data: pendingAmount, isLoading: loadingPending } =
    useGetPendingPayment(walletAddress);

  // Get the current subscription tier if user has an active subscription
  const currentSubscriptionTier =
    subscriptionDetails?.subscription?.subscriptionPlan;

  // Determine if a plan is currently active
  const isPlanActive = (planTier: SubscriptionTier) => {
    if (planTier === 'FREE') {
      return activePlan === 'FREE';
    }
    // For subscription tiers, check if user has subscription plan and it matches
    return (
      activePlan === 'SUBSCRIPTION' && currentSubscriptionTier === planTier
    );
  };

  const getSubscriptionIcon = (tier: SubscriptionTier) => {
    switch (tier) {
      case 'FREE':
        return <Zap className="text-primary h-6 w-6" />;
      case 'STARTER':
      case 'CREATOR':
      case 'EDUCATOR':
      case 'ACADEMY_PRO':
        return <Calendar className="text-primary h-6 w-6" />;
      default:
        return <Calendar className="text-primary h-6 w-6" />;
    }
  };

  return (
    <>
      {/* {loadingPlan && loadingPending && (
        <FullPageLoader message="Loading payment plans..." variant="branded" />
      )} */}

      <div className="relative overflow-auto py-2">
        <div className="grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {subscriptionPlans.map((plan) => (
            <div
              key={plan.value}
              className={cn(
                'bg-card relative flex flex-col gap-y-4 overflow-hidden rounded-lg p-5 lg:p-6',
                {
                  'border-primary bg-background border': isPlanActive(
                    plan.value
                  ),
                }
              )}
            >
              {isPlanActive(plan.value) ? (
                <div className="absolute top-0 right-0">
                  <div className="text-primary-foreground bg-primary flex items-center justify-center gap-x-2 rounded-bl-lg px-5 py-2 text-sm">
                    <p>Active Plan</p>
                    <Check className="h-4 w-4" />
                  </div>
                </div>
              ) : (
                plan.bestDeal &&
                activePlan !== 'SUBSCRIPTION' && (
                  <div className="absolute -top-1 right-5">
                    <div className="bg-primary flex items-center justify-center gap-x-2 rounded-b-lg px-8 py-2 text-sm">
                      <p className="text-primary-foreground">Recommended</p>
                    </div>
                  </div>
                )
              )}

              {getSubscriptionIcon(plan.value)}

              <h3 className="text-foreground text-xl font-semibold">
                {plan.title}
              </h3>
              <p className="text-muted-foreground text-sm">
                {plan.description}
              </p>

              {plan.bestDeal ? (
                <p className="text-foreground">
                  Starts from <br />
                  <span className="text-primary text-3xl font-semibold">
                    ${plan.monthlyPrice}
                  </span>
                  /mo
                </p>
              ) : (
                <p className="text-foreground text-3xl font-semibold">
                  ${plan.monthlyPrice}{' '}
                  <span className="text-foreground text-sm font-normal">
                    Per month <br />
                  </span>{' '}
                  {plan.monthlyCredits.toLocaleString()}{' '}
                  <span className="text-primary text-sm font-normal">
                    Credits
                  </span>
                </p>
              )}

              <div className="mt-auto w-full">
                <PlanRedirection
                  disabled={
                    loadingPending || loadingPlan || loadingSubscription
                  }
                  currentPlan={plan.value}
                  activePlan={activePlan ?? undefined}
                  label={
                    isPlanActive(plan.value)
                      ? 'Manage Plan'
                      : activePlan
                        ? activePlan === 'TOP_UP'
                          ? 'Switch to Subscription'
                          : activePlan === 'SUBSCRIPTION'
                            ? 'Change Plan'
                            : 'Upgrade Plan'
                        : plan.btnLabel
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};
