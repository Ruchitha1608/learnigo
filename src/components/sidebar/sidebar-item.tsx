"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { CustomTooltip } from "@/components/ui/custom-tooltip";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export interface SubItemProps {
  key?: string; // Add key property for unique identification
  href: string;
  label: string;
  icon: (isActive: boolean) => React.ReactNode;
  subItems?: SubItemProps[];
}

export interface SidebarItemProps {
  key?: string; // Add key property here too
  href?: string;
  label: string;
  icon: (isActive: boolean) => React.ReactNode;
  isCollapsed: boolean;
  subItems?: SubItemProps[];
  comingSoon?: boolean;
  onItemClick?: () => void;
  onNavigationClick?: () => void;
  isExpanded?: boolean;
}

export const SidebarItem = ({
  href,
  label,
  icon,
  isCollapsed,
  subItems,
  comingSoon = false,
  onItemClick,
  onNavigationClick,
  isExpanded = false,
}: SidebarItemProps) => {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [isNestedOpen, setIsNestedOpen] = useState<Record<string, boolean>>({});

  // Use isExpanded prop to control the open state when item is clicked in collapsed mode
  useEffect(() => {
    if (isExpanded && subItems?.length) {
      setIsOpen(true);
    }
  }, [isExpanded, subItems]);

  // Open menu items with subItems by default (except coming soon items)
  useEffect(() => {
    if (subItems?.length && !isCollapsed && !comingSoon) {
      setIsOpen(true);

      // Also open nested items by default
      const initialNestedState: Record<string, boolean> = {};
      subItems.forEach((item) => {
        if (item.subItems && item.subItems.length > 0) {
          initialNestedState[item.key || item.label] = true;
        }
      });
      setIsNestedOpen((prev) => ({ ...prev, ...initialNestedState }));
    }
  }, [subItems, isCollapsed, comingSoon]);

  // Reset open state when collapsed state changes
  useEffect(() => {
    if (isCollapsed) {
      // Keep open state if the item is active
      const isItemActive = subItems?.some((item) => {
        if (pathname === item.href) return true;
        if (item.subItems) {
          return item.subItems.some(
            (nestedItem) => pathname === nestedItem.href,
          );
        }
        return false;
      });

      if (!isItemActive) {
        setIsOpen(false);
      }
    }
  }, [isCollapsed, pathname, subItems]);

  // Check if any subitem or nested subitem is active to keep the menu open
  useEffect(() => {
    const checkActive = (items?: SubItemProps[]): boolean => {
      if (!items) return false;

      return items.some((item) => {
        if (pathname === item.href) return true;
        if (item.subItems) return checkActive(item.subItems);
        return false;
      });
    };

    if (checkActive(subItems)) {
      setIsOpen(true);

      // Also set nested menus to open if they contain the active item
      if (subItems) {
        const newNestedState: Record<string, boolean> = {};

        subItems.forEach((item) => {
          if (item.subItems) {
            const hasActiveChild = checkActive(item.subItems);
            if (hasActiveChild) {
              newNestedState[item.key || item.label] = true;
            }
          }
        });

        setIsNestedOpen((prev) => ({ ...prev, ...newNestedState }));
      }
    }
  }, [pathname, subItems]);

  // If it's a regular item with no subitems
  if (!subItems?.length) {
    const isActive = pathname === href;

    return (
      <div className="w-full">
        {comingSoon && !isCollapsed && (
          <div className="mb-1 px-2 text-[10px] uppercase text-muted-foreground">
            Coming Soon
          </div>
        )}
        <CustomTooltip text={label} disabled={!isCollapsed}>
          {comingSoon ? (
            <div className="cursor-not-allowed">
              <Button
                variant="ghost"
                disabled
                className={cn(
                  "group flex w-full items-center rounded-lg py-2 text-sm font-medium transition-colors hover:bg-accent/50",
                  isCollapsed
                    ? "justify-center px-0"
                    : "justify-start gap-3 px-2",
                  "opacity-60 cursor-not-allowed",
                )}
              >
                <span
                  className={cn(
                    "flex h-[28px] w-[28px] items-center justify-center rounded",
                  )}
                >
                  {icon(false)}
                </span>
                {!isCollapsed && (
                  <div className="flex items-center">
                    <span>{label}</span>
                  </div>
                )}
              </Button>
            </div>
          ) : (
            <Link href={href || "#"} onClick={onNavigationClick}>
              <Button
                variant="ghost"
                className={cn(
                  "group flex w-full items-center rounded-lg py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-accent",
                  isCollapsed
                    ? "justify-center px-0"
                    : "justify-start gap-3 px-2",
                )}
              >
                <span
                  className={cn(
                    "flex h-[28px] w-[28px] items-center justify-center rounded",
                    {
                      "bg-gradient-to-b from-[#E2FF91] to-[#D2FFBE] dark:from-banner dark:to-banner":
                        isActive,
                    },
                  )}
                >
                  {icon(isActive)}
                </span>
                {!isCollapsed && (
                  <div className="flex items-center">
                    <span>{label}</span>
                  </div>
                )}
              </Button>
            </Link>
          )}
        </CustomTooltip>
      </div>
    );
  }

  // For collapsible items with subitems
  const isActive = subItems.some((item) => {
    if (pathname === item.href) return true;
    if (item.subItems) {
      return item.subItems.some((subItem) => pathname === subItem.href);
    }
    return false;
  });

  // Render a nested submenu item
  const renderSubItem = (item: SubItemProps, index: number) => {
    const isSubItemActive = pathname === item.href;
    const uniqueKey = item.key || `${item.label}-${index}`;

    // If this subitem has its own subitems (nested menu)
    if (item.subItems && item.subItems.length > 0) {
      const isNestedItemActive = item.subItems.some(
        (nestedItem) => pathname === nestedItem.href,
      );
      const isThisNestedOpen = isNestedOpen[uniqueKey] || false;

      return (
        <div key={uniqueKey} className="w-full">
          <Collapsible
            open={isThisNestedOpen}
            onOpenChange={(open) =>
              setIsNestedOpen((prev) => ({ ...prev, [uniqueKey]: open }))
            }
            className="w-full"
          >
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  "flex w-full items-center justify-between rounded-lg py-2 text-sm font-medium transition-colors",
                  isSubItemActive || isNestedItemActive
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-accent",
                  "px-2",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-[28px] w-[28px] items-center justify-center rounded",
                      {
                        "bg-gradient-to-b from-[#E2FF91] to-[#D2FFBE] dark:from-banner dark:to-banner":
                          isSubItemActive || isNestedItemActive,
                      },
                    )}
                  >
                    {item.icon(isSubItemActive || isNestedItemActive)}
                  </span>
                  <span className="ml-1">{item.label}</span>
                </div>
                <ChevronDown
                  className={cn(
                    "h-4 w-4 transition-transform",
                    isThisNestedOpen && "rotate-180",
                  )}
                />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <div className="flex flex-col gap-1 pt-1 pl-4">
                {item.subItems.map((nestedItem, nestedIndex) => {
                  const isNestedItemActive = pathname === nestedItem.href;
                  const nestedUniqueKey =
                    nestedItem.key || `${nestedItem.label}-${nestedIndex}`;

                  if (nestedItem.href === "#") {
                    return (
                      <div key={nestedUniqueKey} className="cursor-not-allowed">
                        <Button
                          variant="ghost"
                          disabled
                          className={cn(
                            "flex w-full items-center justify-start gap-3 rounded-lg py-2 text-sm font-medium transition-colors hover:bg-accent/50",
                            "px-2 opacity-60 cursor-not-allowed",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-[28px] w-[28px] items-center justify-center rounded",
                            )}
                          >
                            {nestedItem.icon(false)}
                          </span>
                          <span className="ml-1">{nestedItem.label}</span>
                        </Button>
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={nestedUniqueKey}
                      href={nestedItem.href}
                      onClick={onNavigationClick}
                    >
                      <Button
                        variant="ghost"
                        className={cn(
                          "flex w-full items-center justify-start gap-3 rounded-lg py-2 text-sm font-medium transition-colors",
                          isNestedItemActive
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground hover:bg-accent",
                          "px-2",
                        )}
                      >
                        <span
                          className={cn(
                            "flex h-[28px] w-[28px] items-center justify-center rounded",
                            {
                              "bg-gradient-to-b from-[#E2FF91] to-[#D2FFBE] dark:from-banner dark:to-banner":
                                isNestedItemActive,
                            },
                          )}
                        >
                          {nestedItem.icon(isNestedItemActive)}
                        </span>
                        <span className="ml-1">{nestedItem.label}</span>
                      </Button>
                    </Link>
                  );
                })}
              </div>
            </CollapsibleContent>
          </Collapsible>
        </div>
      );
    }

    // Regular subitem without nested items
    if (item.href === "#") {
      return (
        <div key={uniqueKey} className="cursor-not-allowed">
          <Button
            variant="ghost"
            disabled
            className={cn(
              "flex w-full items-center justify-start gap-3 rounded-lg py-2 text-sm font-medium transition-colors hover:bg-accent/50",
              "px-2 opacity-60 cursor-not-allowed",
            )}
          >
            <span
              className={cn(
                "flex h-[28px] w-[28px] items-center justify-center rounded",
              )}
            >
              {item.icon(false)}
            </span>
            <span className="ml-1">{item.label}</span>
          </Button>
        </div>
      );
    }

    return (
      <Link key={uniqueKey} href={item.href} onClick={onNavigationClick}>
        <Button
          variant="ghost"
          className={cn(
            "flex w-full items-center justify-start gap-3 rounded-lg py-2 text-sm font-medium transition-colors",
            isSubItemActive
              ? "bg-muted text-foreground"
              : "text-muted-foreground hover:bg-accent",
            "px-2",
          )}
        >
          <span
            className={cn(
              "flex h-[28px] w-[28px] items-center justify-center rounded",
              {
                "bg-gradient-to-b from-[#E2FF91] to-[#D2FFBE] dark:from-banner dark:to-banner":
                  isSubItemActive,
              },
            )}
          >
            {item.icon(isSubItemActive)}
          </span>
          <span className="ml-1">{item.label}</span>
        </Button>
      </Link>
    );
  };

  return (
    <div className="w-full">
      {comingSoon && !isCollapsed && (
        <div className="mb-1 px-2 text-[10px] uppercase text-muted-foreground">
          Coming Soon
        </div>
      )}

      {/* For expanded state */}
      {!isCollapsed ? (
        <Collapsible open={isOpen} onOpenChange={setIsOpen} className="w-full">
          <CollapsibleTrigger asChild>
            <Button
              variant="ghost"
              className={cn(
                "group flex w-full items-center justify-between rounded-lg py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground hover:bg-accent",
                "px-2",
                comingSoon && "opacity-60",
              )}
              onClick={() => {
                if (onItemClick) onItemClick();
              }}
            >
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "flex h-[28px] w-[28px] items-center justify-center rounded",
                    {
                      "bg-gradient-to-b from-[#E2FF91] to-[#D2FFBE] dark:from-banner dark:to-banner":
                        isActive,
                    },
                  )}
                >
                  {icon(isActive)}
                </span>
                <span className="ml-1">{label}</span>
              </div>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="flex flex-col gap-1 pt-1">
              {subItems.map(renderSubItem)}
            </div>
          </CollapsibleContent>
        </Collapsible>
      ) : (
        /* For collapsed state */
        <CustomTooltip text={label} disabled={!isCollapsed}>
          <Button
            variant="ghost"
            onClick={() => {
              if (onItemClick) onItemClick();
            }}
            className={cn(
              "group flex w-full items-center justify-center rounded-lg py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-accent",
              "px-0",
              comingSoon && "opacity-60",
            )}
          >
            <span
              className={cn(
                "flex h-[28px] w-[28px] items-center justify-center rounded",
                {
                  "bg-gradient-to-b from-[#E2FF91] to-[#D2FFBE] dark:from-banner dark:to-banner":
                    isActive,
                },
              )}
            >
              {icon(isActive)}
            </span>
          </Button>
        </CustomTooltip>
      )}
    </div>
  );
};
