import {
  useAppKitNetwork,
  useDisconnect,
} from "@/hooks/useAppKitCompat";
import { useWalletConnection } from "@/hooks/useWalletConnection";
import { ArrowUpRight, Copy, User, CircleAlert, RotateCcw } from "lucide-react";
// import { UserProfilePopover } from "./user-profile-popover";
import { Popover, PopoverTrigger } from "@/components/ui/popover";
import { planLabel, paymentPlanLabel, LOW_CREDITS_THRESHOLD } from "@/constant/plan";
import { PaymentPlan } from "@/types/payment";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { formatNumber, getTruncatedText } from "@/lib/utils";
import { CustomTooltip } from "@/components/ui/custom-tooltip";
import { SidebarMenuButton } from "@/components/ui/sidebar";
import useGetUserStatus from "@/hooks/tanstack/payments/useGetUserStatus";
import useGetUserCredits from "@/hooks/tanstack/user/useGetUserCredits";
import useGetCurrentPlan from "@/hooks/tanstack/payments/useGetCurrentPlan";
import useGetSubscriptionPlanDetails from "@/hooks/tanstack/payments/useGetSubscriptionPlanDetails";
import { useQueryClient } from "@tanstack/react-query";
import { UserStatus } from "@/types/payment";
import { clearAuthCookies } from "@/lib/set-cookies";
import { toast } from "sonner";
import useGetUser from "@/hooks/tanstack/user/useGetuser";

interface UserMenuProps {
  isLoading: boolean;
  username: string | null;
  email?: string | null;
  isCollapsed?: boolean;
}

const UserMenu = ({
  isLoading,
  username,
  email,
  isCollapsed = false,
}: UserMenuProps) => {
  const { address } = useWalletConnection();
  
  // Get user data to access userId for Enable3
  const { data: userData } = useGetUser(address);
  
  const { data: status } = useGetUserStatus(address);

  const { data: currentPlan } = useGetCurrentPlan(address);

  const { data: balance } = useGetUserCredits(address, "total");

  const { data: subscriptionPlan } = useGetSubscriptionPlanDetails(address);
  const { caipNetwork } = useAppKitNetwork();

  const queryClient = useQueryClient();
  const reloadData = async () => {
    await queryClient.invalidateQueries({
      queryKey: ["getUserStatus"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["currentPlan"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["getCredits"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["userCredits"],
    });
    await queryClient.invalidateQueries({
      queryKey: ["getSubscriptionPlanDetails"],
    });
  };

  const { disconnect } = useDisconnect();
  const handleDisconnect = async () => {
    try {
      await disconnect();
      await clearAuthCookies();
      window.location.replace("/");
    } catch (error) {
      toast.error("Failed to disconnect wallet. Please try again.");
    }
  };

 //console.log("CapNetwork", caipNetwork?.name);
  
  return (
    <>
      {isCollapsed ? (
        <CustomTooltip text={username || "Guest"}>
          <Popover>
            <PopoverTrigger asChild>
              <SidebarMenuButton tooltip="Profile">
                <User className="h-4 w-4" />
                <span>Profile</span>
              </SidebarMenuButton>
            </PopoverTrigger>
            {/* <UserProfilePopover
              username={username}
              email={email}
              address={address}
              networkName={caipNetwork?.name}
              networkId={caipNetwork?.id}
              userId={userData?.id}
              onDisconnect={handleDisconnect}
            /> */}
          </Popover>
        </CustomTooltip>
      ) : (
        <Popover>
          <PopoverTrigger asChild>
            <div className="group flex w-full cursor-pointer flex-col gap-y-4 rounded-lg bg-card p-3 transition-colors hover:bg-card/90">
              {" "}
              {/* Add 'group' here */}
              <div className="flex items-end justify-between">
                <div className="flex flex-col gap-y-1 text-xs text-muted-foreground">
                  <div className="flex items-center gap-x-2">
                    <p>Current Plan</p>

                    {currentPlan === PaymentPlan.FREE && (
                      <CustomTooltip
                        text={
                          status === UserStatus.PAUSED
                            ? "User is paused"
                            : (balance?.credits ?? 0) < LOW_CREDITS_THRESHOLD
                            ? `Available Credits: ${formatNumber(balance?.credits ?? 0)}\nLow credits! Please renew your credits.`
                            : `Available Credits: ${formatNumber(balance?.credits ?? 0)} `
                        }
                      >
                        <CircleAlert className={`h-3 w-3 ${(balance?.credits ?? 0) < LOW_CREDITS_THRESHOLD ? "text-red-500" : ""}`} />
                      </CustomTooltip>
                    )}

                    {currentPlan === PaymentPlan.SUBSCRIPTION && (
                      <CustomTooltip
                        text={
                          status === UserStatus.PAUSED
                            ? "User is paused"
                            : status === UserStatus.ACTIVE && (balance?.credits ?? 0) < LOW_CREDITS_THRESHOLD
                            ? `${subscriptionPlan?.subscription.subscriptionPlan.toString() ?? ""}\nAvailable Credits: ${formatNumber(balance?.credits ?? 0)}\nLow credits! Please renew your credits.`
                            : (subscriptionPlan?.subscription.subscriptionPlan.toString() ??
                              "")
                        }
                      >
                        <CircleAlert className={`h-3 w-3 ${(balance?.credits ?? 0) < LOW_CREDITS_THRESHOLD ? "text-red-500" : ""}`} />
                      </CustomTooltip>
                    )}
                  </div>
                  {currentPlan ? (
                    <p className="text-base font-medium text-foreground">
                      {paymentPlanLabel[currentPlan]}{" "}
                      {status === UserStatus.PAUSED && (
                        <span className="text-xs">(Paused)</span>
                      )}
                    </p>
                  ) : (
                    <Skeleton className="h-4 w-full" />
                  )}
                </div>

                <div className="flex flex-col items-end gap-y-1">
                  <div className="flex items-center gap-x-1">
                    <span className="text-xs text-muted-foreground">
                      Credits Left
                    </span>
                  </div>
                  {!currentPlan ? (
                    <Skeleton className="h-4 w-full" />
                  ) : (
                    <span>
                      {formatNumber(balance?.credits ?? 0)}
                    </span>
                  )}
                </div>
              </div>
              <Separator className="bg-black" />
              <div className="flex flex-col gap-2"></div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-x-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                    <User className="h-5 w-5" />
                  </div>
                  <div className="flex flex-col gap-y-1">
                    {isLoading ? (
                      <Skeleton className="h-4 w-20" />
                    ) : (
                      <span className="text-sm font-medium capitalize">
                        {username ?? "Guest"}
                      </span>
                    )}

                    {isLoading ? (
                      <Skeleton className="h-3 w-32" />
                    ) : (
                      <div className="flex items-center gap-x-1">
                        <CustomTooltip text={address ?? ""}>
                          <span className="text-xs text-muted-foreground">
                            {getTruncatedText(address ?? "", 10)}
                          </span>
                        </CustomTooltip>
                        <CustomTooltip text="Copy address">
                          <Copy
                            className="h-3 w-3 cursor-pointer text-foreground hover:text-primary"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (address) {
                                navigator.clipboard.writeText(address);
                                toast.success(
                                  " Wallet Address copied to clipboard",
                                );
                              }
                            }}
                          />
                        </CustomTooltip>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-2 text-muted-foreground">
                  <ArrowUpRight className="h-4 w-4 text-black" />
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      void reloadData();
                      const icon =
                        e.currentTarget.querySelector(".rotate-ccw-icon");
                      if (icon) {
                        icon.classList.add("-rotate-[360deg]");
                        setTimeout(() => {
                          icon.classList.remove("-rotate-[360deg]");
                        }, 1000);
                      }
                    }}
                    className=""
                  >
                    <RotateCcw className="rotate-ccw-icon h-3.5 w-3.5 text-primary transition-transform duration-1000" />
                  </div>
                </div>
              </div>
            </div>
          </PopoverTrigger>

          {/* <UserProfilePopover
            username={username}
            email={email}
            address={address}
            networkName={caipNetwork?.name}
            networkId={caipNetwork?.id}
            userId={userData?.id}
            onDisconnect={handleDisconnect}
          /> */}
        </Popover>
      )}
    </>
  );
};

export default UserMenu;
