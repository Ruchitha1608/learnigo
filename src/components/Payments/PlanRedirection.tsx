'use client';

import { Loader2, MoveRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import CryptoIcon from './CryptoIcon';
import { Button } from '@/components/ui/button';
import { PaymentPlan, SubscriptionTier } from '@/types/payment';
import { toast } from 'sonner';
import { useWalletConnection } from '@/hooks/useWalletConnection';

type ActivePlan = PaymentPlan;

interface PlanRedirectionProps {
  label: string;
  activePlan?: ActivePlan;
  currentPlan: SubscriptionTier;
  disabled?: boolean;
}

export const PlanRedirection: React.FC<PlanRedirectionProps> = ({
  activePlan,
  label,
  currentPlan,
  disabled = false,
}) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { isWalletConnected } = useWalletConnection();

  // Determine the href based on the currentPlan (SubscriptionTier)
  const getPlanHref = (plan: SubscriptionTier) => {
    switch (plan) {
      case 'FREE':
        return '/plans'; // Navigate to plans page to upgrade from free
      case 'STARTER':
      case 'CREATOR':
      case 'EDUCATOR':
      case 'ACADEMY_PRO':
        return '/plans/subscription'; // Navigate to subscription plans page
      default:
        return '/plans'; // Fallback to plans page
    }
  };

  const handleClick = () => {
    if (!isWalletConnected) {
      toast.error('Please connect your EVM or Solana wallet first');
      return;
    }
    setIsLoading(true);
    // Navigate to the appropriate page
    router.push(getPlanHref(currentPlan));
  };

  return (
    <Button
      onClick={handleClick}
      disabled={disabled || isLoading}
      className="mt-20 w-full text-secondary-foreground"
      variant={'default'}
    >
      {disabled || isLoading ? (
        <Loader2 className="mr-1 h-4 w-4 animate-spin" />
      ) : (
        <>
          <CryptoIcon fill="white" />
          {label}
        </>
      )}
      <MoveRight className="ml-1 h-4 w-4" />
    </Button>
  );
};
