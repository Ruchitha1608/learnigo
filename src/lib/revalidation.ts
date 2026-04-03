import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

interface InvalidateQueriesParams {
    walletAddress?: string;
    networkId?: string;
    type?: string;
    eventType?: string;
}

export const useInvalidateAllQueries = () => {
    const queryClient = useQueryClient();
    const [isInvalidating, setIsInvalidating] = useState(false);

    const invalidateAllPaymentQueries = async ({
        walletAddress,
        networkId,
        type,
        eventType
    }: InvalidateQueriesParams = {}) => {
        setIsInvalidating(true);

        try {
            const invalidationPromises = [];

            // Payment-related Query Keys
            if (walletAddress) {
                invalidationPromises.push(
                    queryClient.invalidateQueries({ queryKey: ["getCredits", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getpendingamount", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getSubscriptionPlanDetails", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getPayAsYouGoPlanDetails", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getLifeTimeCredits", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getActiveSubscription", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getTopUpPlanDetails", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getUserStatus", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["getTransactions", walletAddress] })
                );
            }

            // Query key without wallet address
            invalidationPromises.push(queryClient.invalidateQueries({ queryKey: ["currentPlan"] }));

            // Network-specific query
            if (networkId) {
                invalidationPromises.push(queryClient.invalidateQueries({ queryKey: ["listPaymentType", networkId] }));
            }

            // Customer-related Query Keys
            invalidationPromises.push(queryClient.invalidateQueries({ queryKey: ["customerBalanceAndApproval"] }));

            // User-related Query Keys
            if (walletAddress) {
                invalidationPromises.push(
                    queryClient.invalidateQueries({ queryKey: ["creditsDetails", walletAddress] }),
                    queryClient.invalidateQueries({ queryKey: ["user", walletAddress] })
                );

                // If type is provided, invalidate specific userCredits query, otherwise invalidate all userCredits for the wallet
                if (type) {
                    invalidationPromises.push(queryClient.invalidateQueries({ queryKey: ["userCredits", walletAddress, type] }));
                } else {
                    invalidationPromises.push(queryClient.invalidateQueries({ queryKey: ["userCredits", walletAddress] }));
                }
            }

            await Promise.all(invalidationPromises);
        } finally {
            setIsInvalidating(false);
        }
    };

    // Convenience functions for specific use cases
    const invalidateUserQueries = async (walletAddress: string, type?: string) => {
        await invalidateAllPaymentQueries({ walletAddress, type });
    };

    const invalidatePaymentQueries = async (walletAddress: string) => {
        setIsInvalidating(true);

        try {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["getCredits", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getpendingamount", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getSubscriptionPlanDetails", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getPayAsYouGoPlanDetails", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getLifeTimeCredits", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getActiveSubscription", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getTopUpPlanDetails", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getUserStatus", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["getTransactions", walletAddress] }),
                queryClient.invalidateQueries({ queryKey: ["currentPlan"] })
            ]);
        } finally {
            setIsInvalidating(false);
        }
    };

    const invalidateCustomerQueries = async () => {
        setIsInvalidating(true);

        try {
            await queryClient.invalidateQueries({ queryKey: ["customerBalanceAndApproval"] });
        } finally {
            setIsInvalidating(false);
        }
    };

    // Invalidate all queries with partial matching (useful for broader invalidation)
    const invalidateAllQueriesByPattern = async () => {
        setIsInvalidating(true);

        try {
            await queryClient.invalidateQueries({
                predicate: (query) => {
                    const queryKey = query.queryKey[0] as string;
                    return [
                        'getCredits',
                        'getpendingamount',
                        'getSubscriptionPlanDetails',
                        'getPayAsYouGoPlanDetails',
                        'getLifeTimeCredits',
                        'getActiveSubscription',
                        'currentPlan',
                        'getTopUpPlanDetails',
                        'listPaymentType',
                        'getUserStatus',
                        'getTransactions',
                        'customerBalanceAndApproval',
                        'userCredits',
                        'creditsDetails',
                        'user'
                    ].includes(queryKey);
                }
            });
        } finally {
            setIsInvalidating(false);
        }
    };

    return {
        invalidateAllPaymentQueries,
        invalidateUserQueries,
        invalidatePaymentQueries,
        invalidateCustomerQueries,
        invalidateAllQueriesByPattern,
        isInvalidating
    };
};