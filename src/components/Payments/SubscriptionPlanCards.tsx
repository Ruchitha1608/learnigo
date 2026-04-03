'use client';

import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import { Check, Layers2, Star } from 'lucide-react';

import { Button } from '@/components/ui/button';
import CryptoIcon from '@/components/Payments/CryptoIcon';
import useGetSubscriptionPlanDetails from '@/hooks/tanstack/payments/useGetSubscriptionPlanDetails';
import useGetCurrentPlan from '@/hooks/tanstack/payments/useGetCurrentPlan';
import { isUpgradeFromCurrent, subscriptionPlans } from '@/constant/plan';

interface SubscriptionPlanCardsProps {
  type: 'MONTHLY' | 'YEARLY';
}

export const SubscriptionPlanCards: React.FC<SubscriptionPlanCardsProps> = ({
  type,
}) => {
  const router = useRouter();
  const { address, isSolanaConnected } = useWalletConnection();
  const { data: currentPlan } = useGetCurrentPlan(address);
  const { data, isLoading } = useGetSubscriptionPlanDetails(address);

  if (isLoading) {
    return (
      <div className="flex justify-center py-10">
        <p className="text-muted-foreground text-sm">Loading plans...</p>
      </div>
    );
  }

  if (isSolanaConnected) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="bg-card border border-border max-w-md rounded-2xl p-6">
          <h3 className="text-foreground mb-2 text-lg font-semibold">
            Subscription Not Available
          </h3>
          <p className="text-muted-foreground text-sm">
            Subscription plans are not available for Solana wallets. Please use
            the Top-up option to add credits to your account.
          </p>
          <Button
            onClick={() => router.push('/top-up')}
            variant="default"
            className="mt-4"
          >
            Go to Top-up
          </Button>
        </div>
      </div>
    );
  }

  const handleUpgrade = (planValue: string, period: 'MONTHLY' | 'YEARLY') => {
    if (!address) {
      toast.error('Please connect your wallet first');
      return;
    }

    if (data?.subscription?.subscriptionStatus === 'CANCELLED') {
      toast.error(
        'Your current subscription is cancelled. You cannot upgrade.'
      );
      return;
    }

    router.push(`/subscription?plan=${planValue}&period=${period}`);
  };

  const renderPlanCard = (plan: (typeof subscriptionPlans)[0]) => {
    const activePlan =
      currentPlan === 'SUBSCRIPTION' &&
      data?.subscription?.subscriptionPlan === plan.value &&
      data?.subscription?.billingPeriod === type;

    const isSameTier =
      currentPlan === 'SUBSCRIPTION' &&
      data?.subscription?.subscriptionPlan === plan.value;

    const shouldShowUpgrade = () => {
      if (!data?.subscription) return false;
      if (currentPlan !== 'SUBSCRIPTION') return false;

      const currentTier = data.subscription?.subscriptionPlan;

      if (isSameTier) return false;
      if (!currentTier) return false;

      return isUpgradeFromCurrent(currentTier, plan.value);
    };

    const price = type === 'MONTHLY' ? plan.monthlyPrice : plan.yearlyPrice;
    const credits =
      type === 'MONTHLY' ? plan.monthlyCredits : plan.yearlyCredits;

    const isFeatured = plan.bestDeal;

    return (
      <div
        key={plan.value}
        className={`relative flex h-full w-full flex-col overflow-hidden rounded-2xl p-6 lg:p-7 transition-shadow duration-300 ${
          isFeatured
            ? 'bg-foreground shadow-2xl scale-[1.03] z-10'
            : 'bg-card border border-border hover:shadow-md'
        }`}
      >
        {isFeatured && (
          <>
            <div
              className="absolute inset-0 pointer-events-none opacity-[0.07]"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }}
            />
            <div className="absolute top-0 left-8 right-8 h-px bg-linear-to-r from-transparent via-brand-orange to-transparent opacity-60" />
          </>
        )}

        {activePlan && (
          <div className="absolute top-0 right-0 flex h-9 items-center gap-x-1.5 rounded-bl-xl bg-primary px-3 text-xs text-primary-foreground">
            <Check className="h-3 w-3" />
            <span>Active</span>
          </div>
        )}

        {isFeatured && !activePlan && (
          <div className="absolute top-4 right-4">
            <div className="flex items-center gap-1.5 border border-card/15 rounded-full bg-card/10 px-2.5 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
              <span className="font-jetbrains text-[9px] tracking-[1.5px] uppercase text-brand-orange font-semibold">
                Popular
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2.5 mb-5">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              isFeatured ? 'bg-card/10' : 'bg-muted'
            }`}
          >
            {isFeatured ? (
              <Star className="w-4 h-4 text-card" />
            ) : (
              <Layers2 className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
          <span
            className={`font-jetbrains text-[10px] tracking-[2px] uppercase ${
              isFeatured ? 'text-card/50' : 'text-muted-foreground'
            }`}
          >
            {plan.title}
          </span>
        </div>

        <div className="flex flex-col gap-1 mb-5">
          <div className="flex items-baseline gap-1 flex-wrap">
            <span
              className={`font-bricolage text-4xl lg:text-5xl font-bold tracking-tight leading-none ${
                isFeatured ? 'text-card' : 'text-foreground'
              }`}
            >
              ${price}
            </span>
            <span
              className={`text-sm ${
                isFeatured ? 'text-card/50' : 'text-muted-foreground'
              }`}
            >
              {type === 'MONTHLY' ? '/month' : '/year'}
            </span>

            {type === 'YEARLY' && (
              <span
                className={`text-xs line-through ${
                  isFeatured ? 'text-card/30' : 'text-muted-foreground/60'
                }`}
              >
                ${plan.monthlyPrice * 12}
              </span>
            )}
          </div>

          <p
            className={`text-xs leading-relaxed mt-1 line-clamp-2 ${
              isFeatured ? 'text-card/50' : 'text-muted-foreground'
            }`}
          >
            {plan.description}
          </p>
        </div>

        <div
          className={`h-px mb-5 ${isFeatured ? 'bg-card/10' : 'bg-border'}`}
        />

        <div className="flex items-center gap-2 mb-5">
          <div
            className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
              isFeatured
                ? 'bg-brand-orange/20'
                : 'bg-muted border border-border'
            }`}
          >
            <Check
              className={`w-2.5 h-2.5 ${
                isFeatured ? 'text-brand-orange' : 'text-foreground'
              }`}
              strokeWidth={2.5}
            />
          </div>

          <span
            className={`text-xs ${
              isFeatured ? 'text-card/70' : 'text-muted-foreground'
            }`}
          >
            {credits.toLocaleString()} credits
            {type === 'MONTHLY' ? ' / month' : ' / year'}
          </span>
        </div>

        <div className="flex-1" />

        {isSameTier ? (
          <button
            disabled
            className={`w-full h-11 rounded-xl text-xs font-medium tracking-wide cursor-not-allowed opacity-50 border ${
              isFeatured
                ? 'border-card/20 text-card bg-transparent'
                : 'border-border text-foreground bg-transparent'
            }`}
          >
            Current Plan
          </button>
        ) : shouldShowUpgrade() ? (
          <button
            onClick={() => handleUpgrade(plan.value, type)}
            className={`w-full h-11 rounded-xl text-xs font-medium tracking-wide transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              isFeatured
                ? 'bg-card text-foreground hover:bg-card/90'
                : 'bg-foreground text-card hover:bg-foreground/90'
            }`}
          >
            Upgrade Plan
            <CryptoIcon />
          </button>
        ) : (
          <button
            onClick={() => handleUpgrade(plan.value, type)}
            className={`w-full h-11 rounded-xl text-xs font-medium tracking-wide transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2 ${
              isFeatured
                ? 'bg-card text-foreground hover:bg-card/90'
                : 'border border-foreground/20 text-foreground bg-transparent hover:bg-foreground hover:text-card'
            }`}
          >
            <span>{plan.btnLabel}</span>
            <CryptoIcon />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-[1400px] flex-col gap-6 px-4 sm:gap-8 sm:px-6 lg:px-8">
      <div className="w-full">
        <h2 className="text-foreground mb-3 text-xl font-semibold sm:mb-4 sm:text-2xl">
          Subscription Plans
        </h2>

        <div className="grid w-full auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-2 lg:gap-6 items-center">
          {subscriptionPlans.map((plan) => renderPlanCard(plan))}
        </div>
      </div>
    </div>
  );
};