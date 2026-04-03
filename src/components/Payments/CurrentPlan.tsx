'use client';
import Link from 'next/link';
import { CreditCard } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Skeleton } from '@/components/ui/skeleton';
import { buttonVariants } from '@/components/ui/button';
import { PaymentPlan } from '@/types/payment';
import { paymentPlanLabel } from '@/constant/plan';

interface CurrentPlanProps {
  className?: string;
  description?: string;
  currentPlan: PaymentPlan | null;
}

export const CurrentPlan: React.FC<CurrentPlanProps> = ({
  className,
  currentPlan,
  description,
}) => {
  return !currentPlan ? (
    <Skeleton className="h-4 w-20" />
  ) : !currentPlan ? (
    <p>No plan found</p>
  ) : (
    <>
      <div>
        <p className={cn('text-lg', className)}>
          {paymentPlanLabel[currentPlan]}
        </p>
        <p className="text-muted-foreground text-sm">{description}</p>
      </div>

      <div className="mt-auto w-full pt-4 sm:absolute sm:right-4 sm:bottom-4 sm:w-auto sm:pt-0">
        <Link
          href={currentPlan === 'FREE' ? '/plans' : '/manage-plans'}
          className={cn(
            buttonVariants({ variant: 'default' }),
            'w-full sm:w-auto text-secondary-foreground'
          )}
        >
          <CreditCard className="mr-1 h-4 w-4" />
          Manage Plan
        </Link>
      </div>
    </>
  );
};
