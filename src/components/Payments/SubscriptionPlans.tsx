import { SubscriptionPlanCards } from "./SubscriptionPlanCards";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const SubscriptionPlans = () => {
  return (
    <div className="min-h-screen w-full flex items-start justify-center py-3 sm:py-6 md:py-8 px-3 sm:px-6 md:px-8">
      <div className="bg-card max-w-[1200px] w-full flex flex-col gap-y-4 rounded-lg p-4 md:px-6 md:py-8">
        <div className="flex flex-col gap-y-4">
          <div className="flex flex-col gap-y-1">
            <h1 className="text-xl text-foreground">
              Payment Plans / Subscription Plans
            </h1>
            <p className="max-w-lg text-sm text-muted-foreground">
              Upgrade, downgrade, or cancel your plan at any time. Changes will
              take effect at the start of your next billing cycle.
            </p>
          </div>

          <Tabs defaultValue="monthly" className="relative z-10">
            <TabsList className="flex w-fit items-start justify-start space-x-2 p-1 bg-muted border border-border">
              <TabsTrigger
                value="monthly"
                className="data-[state=active]:bg-primary rounded-md data-[state=active]:text-primary-foreground text-foreground hover:text-foreground"
              >
                Monthly billing
              </TabsTrigger>
              <TabsTrigger
                value="yearly"
                className="data-[state=active]:bg-primary rounded-md data-[state=active]:text-primary-foreground text-foreground hover:text-foreground"
              >
                Annual billing
                <span className="ml-3 flex h-5 items-center bg-secondary rounded-full px-2 text-xs text-secondary-foreground">
                  Save ~17%
                </span>
              </TabsTrigger>
            </TabsList>
            <div className="flex flex-col items-start">
              <TabsContent value="monthly">
                <SubscriptionPlanCards type="MONTHLY" />
              </TabsContent>
              <TabsContent value="yearly">
                <SubscriptionPlanCards type="YEARLY" />
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
};
