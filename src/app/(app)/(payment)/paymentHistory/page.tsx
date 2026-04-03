/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import Link from 'next/link';
import { JSXElementConstructor, Key, ReactElement, ReactNode, ReactPortal, useState } from 'react';
import { format } from 'date-fns';
import { formatUnits } from 'viem';
import { Check, MoveLeft, X } from 'lucide-react';
import { useWalletConnection } from '@/hooks/useWalletConnection';
import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import Pagination from '@/components/Pagination';
import { Skeleton } from '@/components/ui/skeleton';
import { buttonVariants } from '@/components/ui/button';
import { LifeTimeCredits } from '@/components/Payments/LifeTimeCredits';
import useGetTransactions from '@/hooks/tanstack/payments/useGetTransactions';

const TRANSACTIONS_PER_PAGE = 7;

function TransactionHistoryContent() {
  const { address } = useWalletConnection();
  const { data: transactions, isLoading } = useGetTransactions(address);

  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(
    (transactions?.length ?? 0) / TRANSACTIONS_PER_PAGE
  );

  const paginatedTransactions = (transactions ?? []).slice(
    (currentPage - 1) * TRANSACTIONS_PER_PAGE,
    currentPage * TRANSACTIONS_PER_PAGE
  );

  // Show connect wallet message if no wallet connected
     if (!address) {
       return (
         <div className="bg-card mx-auto mt-0 flex h-full w-full max-w-[1200px] flex-1 flex-col gap-y-8 overflow-y-auto rounded-xl p-5 px-6 py-8">
           <div className="flex flex-col gap-y-1">
             <h1 className="text-foreground text-xl">Payment History</h1>
             <p className="text-muted-foreground max-w-lg text-sm">
               View your transaction history and manage your payments.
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
              Please connect your EVM or Solana wallet to view and manage your payment history.
             </p>
           </div>
         </div>
       );
     }
  return (
    <div className="flex flex-1 flex-col gap-y-4 overflow-y-auto md:p-5">
      <Link
        href="/usage"
        className={cn(
          buttonVariants({ variant: 'outline' }),
          '!bg-card w-fit'
        )}
      >
        <MoveLeft className="h-4 w-4" />
        Back
      </Link>

      {/* flex h-full flex-col gap-y-4 p-3 sm:p-6 md:px-6 md:py-8 */}
      <div className="bg-card flex h-full flex-col gap-y-4 rounded-lg p-4 md:px-6 md:py-8">
        <div className="z-10 flex flex-1 flex-col gap-6 rounded-xl">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-light">Transaction History</h2>

              <div className="flex flex-col gap-y-2 text-right text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-muted-foreground text-lg">
                    Lifetime Credits Usage:
                  </p>

                  <LifeTimeCredits />
                </div>
              </div>
            </div>

            <div className="flex h-[24rem] flex-col justify-between">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent!">
                    <TableHead className="text-foreground text-sm font-normal">
                      Date
                    </TableHead>
                    <TableHead className="text-foreground text-sm font-normal">
                      Amount Billed
                    </TableHead>
                    <TableHead className="text-foreground text-sm font-normal">
                      Credits Billed
                    </TableHead>
                    <TableHead className="text-foreground text-sm font-normal">
                      Status
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {isLoading ? (
                    <HistorySkeleton />
                  ) : paginatedTransactions.length === 0 ? (
                    <TableRow className="hover:bg-transparent!">
                      <TableCell
                        colSpan={4}
                        className="text-muted-foreground h-[16rem] text-center"
                      >
                        <div className="flex h-full items-center justify-center">
                          No data
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedTransactions.map((transaction, index) => {
                      const amount =
                        typeof transaction.amount === 'number'
                          ? transaction.amount
                          : Number(
                              formatUnits(
                                BigInt(transaction.amount),
                                transaction.tokenDecimals
                              )
                            );

                      return (
                        <TableRow key={index} className="hover:bg-transparent!">
                          <TableCell>
                            {format(
                              transaction.createdAt,
                              'dd/MM/yyyy HH:mm:ss'
                            )}
                          </TableCell>
                          <TableCell>
                            {amount.toLocaleString()} {transaction.tokenSymbol}
                          </TableCell>
                          <TableCell>
                            {(transaction.creditsBilled ?? 0).toLocaleString()}
                          </TableCell>
                          <TableCell className="flex items-center gap-x-2">
                            <div
                              className={cn(
                                'text-background flex h-4 w-4 items-center justify-center rounded-full text-sm font-medium',
                                {
                                  'bg-green-500':
                                    transaction.status === 'CONFIRMED',
                                  'bg-red-500': transaction.status === 'FAILED',
                                  'bg-yellow-500':
                                    transaction.status === 'PENDING',
                                }
                              )}
                            >
                              {transaction.status === 'CONFIRMED' ? (
                                <Check className="h-3 w-3 stroke-[3px]" />
                              ) : transaction.status === 'FAILED' ? (
                                <X className="h-3 w-3 stroke-[3px]" />
                              ) : (
                                '!'
                              )}
                            </div>

                            <p className="text-muted-foreground text-sm">
                              {transaction.status.charAt(0).toUpperCase() +
                                transaction.status.slice(1).toLowerCase()}
                            </p>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>

              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                nextPage={() => setCurrentPage((prev) => prev + 1)}
                prevPage={() => setCurrentPage((prev) => prev - 1)}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TransactionHistory() {
  return <TransactionHistoryContent />;
}

const HistorySkeleton = () => {
  return Array.from({ length: 7 }).map((_, index) => (
    <TableRow key={index} className="hover:bg-transparent!">
      <TableCell>
        <Skeleton className="animate-pulse-light h-4 w-1/2" />
      </TableCell>
      <TableCell>
        <Skeleton className="animate-pulse-light h-4 w-12" />
      </TableCell>
      <TableCell>
        <Skeleton className="animate-pulse-light h-4 w-20" />
      </TableCell>
      <TableCell>
        <Skeleton className="animate-pulse-light h-4 w-20" />
      </TableCell>
    </TableRow>
  ));
};
