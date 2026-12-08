"use client";

import { cn } from "@heroui/react";
import { Link } from "hero-next/i18n/navigation";
import { ReactNode } from "react";

export interface BottomTab {
  key: string;
  label: ReactNode;
  icon: ReactNode;
  href: string;
}

export interface BottomTabBarProps {
  tabs: BottomTab[];
  activeKey?: string;
  className?: string;
  "aria-label"?: string;
}

/**
 * Fixed bottom navigation for mobile viewports (hidden from the `md` breakpoint up). Pads itself with the bottom
 * safe-area inset; reserve space in the page with `pb-[calc(3.5rem+env(safe-area-inset-bottom))]` or similar.
 */
export function BottomTabBar({ tabs, activeKey, className, "aria-label": ariaLabel }: BottomTabBarProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "bg-background/90 border-separator fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur md:hidden",
        "pb-safe",
        className,
      )}
    >
      <ul className="flex h-14 items-stretch">
        {tabs.map((tab) => {
          const active = tab.key === activeKey;

          return (
            <li key={tab.key} className="flex-1">
              <Link
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-0.5 text-[11px] outline-none",
                  "focus-visible:bg-default",
                  active ? "text-foreground font-medium" : "text-muted",
                )}
                href={tab.href}
              >
                <span className="[&>svg]:size-5">{tab.icon}</span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
