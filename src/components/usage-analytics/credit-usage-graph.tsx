"use client";

import { useAtom } from "jotai";
import {
  format,
  subDays,
  subMonths,
  startOfDay,
  endOfDay,
  isWithinInterval,
  eachDayOfInterval,
  eachMonthOfInterval,
  startOfMonth,
} from "date-fns";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { ChevronDown } from "lucide-react";
import { useState, useMemo } from "react";
import {
  type ChartConfig, // Add 'type' keyword here
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { flexpriceAtom } from "@/atom";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const chartConfig = {
  credits: {
    label: "Credits",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

type ActiveTab = "12-months" | "30-days" | "7-days";

const tabList: { label: string; value: ActiveTab }[] = [
  { label: "12 Months", value: "12-months" },
  { label: "30 Days", value: "30-days" },
  { label: "7 Days", value: "7-days" },
];

export function CreditUsageGraph() {
  const [events] = useAtom(flexpriceAtom);
  const [activeTab, setActiveTab] = useState<ActiveTab>("7-days");

  const getDateRange = useMemo(() => {
    const now = new Date();
    const endDate = endOfDay(now);
    let startDate: Date;

    switch (activeTab) {
      case "12-months":
        startDate = startOfMonth(subMonths(now, 12));
        break;
      case "30-days":
        startDate = startOfDay(subDays(now, 30));
        break;
      case "7-days":
        startDate = startOfDay(subDays(now, 7));
        break;
      default:
        startDate = startOfDay(subDays(now, 7));
    }

    return { startDate, endDate };
  }, [activeTab]);

  const getChartData = () => {
    if (!events || events.length === 0) return [];

    const { startDate, endDate } = getDateRange;

    // Filter events within the selected date range
    const filteredEvents = events.filter((event) =>
      isWithinInterval(new Date(event.timestamp), {
        start: startDate,
        end: endDate,
      }),
    );

    // Group events by date and sum credits
    const groupedData = filteredEvents.reduce(
      (acc, event) => {
        const date = new Date(event.timestamp);
        const dateKey = format(
          date,
          activeTab === "12-months" ? "MMM yyyy" : "yyyy-MM-dd",
        );
        acc[dateKey] = (acc[dateKey] || 0) + event.properties.credits;
        return acc;
      },
      {} as Record<string, number>,
    );

    // Generate chart data
    if (activeTab === "12-months") {
      // For 12-month view, generate one data point per month
      const allMonths = eachMonthOfInterval({ start: startDate, end: endDate });
      return allMonths.map((date) => {
        const dateKey = format(date, "MMM yyyy");
        return {
          date: dateKey,
          credits: groupedData[dateKey] || 0,
        };
      });
    } else {
      // For 7-day and 30-day views, generate one data point per day
      const allDates = eachDayOfInterval({ start: startDate, end: endDate });
      return allDates.map((date) => {
        const dateKey = format(date, "yyyy-MM-dd");
        return {
          date: format(date, "dd MMM"),
          credits: groupedData[dateKey] || 0,
        };
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-xl font-normal">Credit Usage</CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="w-[130px] justify-between">
                {tabList.find((tab) => tab.value === activeTab)?.label}
                <ChevronDown className="h-4 w-4 opacity-50" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {tabList.map((tab) => (
                <DropdownMenuItem
                  key={tab.value}
                  onClick={() => setActiveTab(tab.value)}
                >
                  {tab.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        {!events ? (
          <Skeleton className="h-[300px] w-full" />
        ) : events.length === 0 ? (
          <div className="flex h-[300px] items-center justify-center">
            <p className="text-sm">No events created yet.</p>
          </div>
        ) : (
          <ChartContainer config={chartConfig}>
            <BarChart accessibilityLayer data={getChartData()}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar
                dataKey="credits"
                fill="oklch(0% 0 0)"
                radius={8}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
