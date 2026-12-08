"use client";

import { cn } from "@heroui/react";
import { Link } from "hero-next/i18n/navigation";
import { ReactNode } from "react";

export interface ChipGroupItem {
  key: string;
  label: ReactNode;
  /** Destination of the chip; chips are links so filters stay shareable and work without JavaScript. */
  href: string;
}

export interface ChipGroupProps {
  items: ChipGroupItem[];
  activeKey?: string;
  className?: string;
  "aria-label"?: string;
}

/**
 * A single-line row of pill links, e.g. feed filters. Scrolls horizontally on narrow screens instead of wrapping.
 */
export function ChipGroup({ items, activeKey, className, "aria-label": ariaLabel }: ChipGroupProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn("-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]", className)}
    >
      {items.map((item) => {
        const active = item.key === activeKey;

        return (
          <Link
            key={item.key}
            aria-current={active ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-sm whitespace-nowrap transition-colors",
              "focus-visible:ring-focus outline-none focus-visible:ring-2",
              active
                ? "border-foreground bg-foreground text-background"
                : "border-border text-muted hover:bg-default hover:text-foreground",
            )}
            href={item.href}
            scroll={false}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
