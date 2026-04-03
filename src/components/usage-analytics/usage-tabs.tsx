"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { type EventType } from "@/types/usage";
import { CreditUsageGraph } from "./credit-usage-graph";
import { UsageTable } from "@/components/usage-analytics/usage-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
type TabListItem = { value: EventType; label: string };

const tabs: TabListItem[] = [
   {
     value: "course-generation",
     label: "Course Generation",
   },
];

export const UsageTabs = () => {
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (val: EventType) => {
    const tabIndex = tabs.findIndex((tab) => tab.value === val);

    if (tabIndex === -1) return;

    setActiveTab(tabIndex);
  };

  return (
    <Tabs
      value={tabs[activeTab]?.value}
      onValueChange={(val) => handleTabChange(val as EventType)}
      defaultValue="search-engine"
      className="flex w-full flex-col gap-y-4 overflow-x-hidden"
    >
      <div className="flex items-center justify-between">
        {/* Mobile Dropdown (shown on small screens) */}
        <div className="lg:hidden w-full">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center justify-between w-full px-4 py-2 bg-muted text-sm font-medium rounded-md">
              <span>{tabs[activeTab]?.label}</span>
              <ChevronDown className="h-4 w-4 ml-2" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-full min-w-[200px]">
              {tabs.map((tab, index) => (
                <DropdownMenuItem
                  key={tab.value}
                  className={activeTab === index ? "bg-accent" : ""}
                  onClick={() => handleTabChange(tab.value)}
                >
                  {tab.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Desktop Tabs (hidden on small screens) */}
        <TabsList className="z-10 w-fit hidden lg:flex">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              className="h-8 w-[150px]"
              value={tab.value}
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {/* <Card className="relative z-10 w-full overflow-hidden border-none ">
        <CardHeader>
          <div className="flex w-full max-w-2xl flex-col gap-2 text-left">
            <div className="flex w-fit items-center gap-2 rounded-full bg-background px-3 py-2 text-sm">
              <Globe className="h-4 w-4 text-primary" />
              <p>Token</p>
            </div>

            <h1 className="text-2xl text-muted-foreground md:text-4xl md:leading-[103%] md:tracking-[-2.56px]">
              {tabs[activeTab]!.label} Usage
            </h1>
          </div>

          <div className="absolute inset-0 left-auto right-0 top-0 -z-10">
            {
              <Image
                sizes="100vh"
                height={100}
                width={100}
                alt="credit-banner-bg"
                className="h-full w-full object-cover opacity-50"
                src={"/credit-banner-bg.svg"}
              />
            }
          </div>

          <div className="absolute -bottom-[10%] left-auto right-[5%] hidden md:block">
           
          </div>
        </CardHeader>
      </Card> */}

      <CreditUsageGraph />

      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          <UsageTable eventType={tab.value} />
        </TabsContent>
      ))}
    </Tabs>
  );
};
