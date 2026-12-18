import { cn } from "@heroui/react";
import type { ReactNode } from "react";

export interface DocsAppBarProps {
  /** Left side, usually the brand linking home. */
  start?: ReactNode;
  /** Right side, e.g. `<SiteActions />` or a menu button. */
  end?: ReactNode;
  className?: string;
}

/** Sticky, translucent top bar of content pages, `h-appbar` tall below the safe area. */
export function DocsAppBar({ start, end, className }: DocsAppBarProps) {
  return (
    <header className={cn("pt-safe px-page bg-background/80 sticky top-0 z-40 backdrop-blur-md", className)}>
      <div className="flex h-appbar items-center justify-between">
        {start}
        {end}
      </div>
    </header>
  );
}
