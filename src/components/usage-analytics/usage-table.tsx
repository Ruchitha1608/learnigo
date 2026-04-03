"use client";
import { useAtom } from "jotai";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { useWalletConnection } from "@/hooks/useWalletConnection";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { flexpriceAtom } from "@/atom";
import { planLabel } from "@/constant/plan";
import { type EventType } from "@/types/usage";
import Pagination from "@/components/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { METERS_PER_PAGE } from "@/constant/wallet";
import EmptyScreenComponent from "@/components/usage-analytics/EmptyScreenComponent";
import useGetFlexpriceEvents from "@/hooks/tanstack/user/useGetOpenMeterEvents";

interface UsageTableProps {
  eventType: EventType;
}

export const UsageTable: React.FC<UsageTableProps> = ({ eventType }) => {
  const [events, setEvents] = useAtom(flexpriceAtom);
  const [currentPage, setCurrentPage] = useState(1);

  const { address } = useWalletConnection();

  const { data: dbEvents, isLoading } = useGetFlexpriceEvents(
    address,
    eventType,
  );

  const totalPages = Math.ceil(events.length / METERS_PER_PAGE);

  const getPaginatedMeters = () => {
    return events.slice(
      (currentPage - 1) * METERS_PER_PAGE,
      currentPage * METERS_PER_PAGE,
    );
  };

  useEffect(() => {
    if (!dbEvents) return;

    setEvents(dbEvents);
  }, [dbEvents, setEvents]);

  return isLoading ? (
    <UsageTableSkeleton />
  ) : events.length === 0 ? (
    <div className="flex h-[300px] w-full items-center justify-center rounded-xl border border-dashed text-sm">
      <EmptyScreenComponent
        title="No usage data found"
        description="No usage data found for the selected event type."
      />
    </div>
  ) : (
    <div className="flex flex-col gap-y-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[300px]">Date</TableHead>
            <TableHead className="text-center">Token Used</TableHead>
            <TableHead>Processor</TableHead>
            <TableHead>Current Plan</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {getPaginatedMeters().map((event) => (
            <TableRow key={event.id}>
              <TableCell className="font-medium">
                {format(new Date(event.timestamp), "dd/MM/yyyy HH:mm:ss")}
              </TableCell>
              <TableCell className="text-center">
                {event.properties.credits}
              </TableCell>
              <TableCell className="capitalize">
                {event.properties.processor || "N/A"}
              </TableCell>
              <TableCell>{planLabel[event.properties.currentPlan as unknown as keyof typeof planLabel]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Pagination
        totalPages={totalPages}
        currentPage={currentPage}
        nextPage={() => setCurrentPage((p) => p + 1)}
        prevPage={() => setCurrentPage((p) => p - 1)}
      />
    </div>
  );
};

const UsageTableSkeleton = () => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[300px]">Date</TableHead>
          <TableHead className="text-center">Token Used</TableHead>
          <TableHead>Processor</TableHead>
          <TableHead>Current Plan</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {Array.from({ length: 10 }).map((_, index) => (
          <TableRow key={index}>
            <TableCell className="font-medium">
              <Skeleton className="h-4 w-3/4" />
            </TableCell>
            <TableCell className="text-center">
              <Skeleton className="h-4 w-8 mx-auto" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-16" />
            </TableCell>
            <TableCell>
              <Skeleton className="h-4 w-20" />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};
