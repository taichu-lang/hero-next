"use client";

import { cn, Separator } from "@heroui/react";
import type { Root } from "fumadocs-core/page-tree";
import { usePathname } from "hero-next/i18n/navigation";
import { useTranslations } from "next-intl";
import { DocsLinkItem } from "./DocsSidebar";
import { findActiveTab, getDocsTabs, getTabUrl } from "./tree";

export interface DocsTabsProps {
  tree: Root;
  /** `horizontal` for the top bar, `vertical` for the top of the mobile drawer. */
  orientation?: "horizontal" | "vertical";
  onNavigate?: () => void;
}

/**
 * Links to the sections of the docs, one per root folder of the tree. Renders nothing when the tree has no root
 * folder.
 */
export function DocsTabs({ tree, orientation = "horizontal", onNavigate }: DocsTabsProps) {
  const t = useTranslations();
  const active = findActiveTab(tree, usePathname());
  const tabs = getDocsTabs(tree).flatMap((tab) => {
    const url = getTabUrl(tab);
    return url ? [{ tab, url }] : [];
  });

  if (tabs.length === 0) {
    return null;
  }

  const isVertical = orientation === "vertical";
  const nav = (
    <nav
      aria-label={t("docs.sections")}
      className={cn(
        isVertical
          ? "flex flex-col gap-0.5"
          : "flex min-w-0 [scrollbar-width:none] items-center gap-2 overflow-x-auto",
      )}
    >
      {tabs.map(({ tab, url }) => (
        <DocsLinkItem
          key={tab.$id ?? url}
          href={url}
          isActive={tab === active}
          onNavigate={onNavigate}
          className={isVertical ? undefined : "shrink-0 whitespace-nowrap"}
        >
          {tab.name}
        </DocsLinkItem>
      ))}
    </nav>
  );

  return isVertical ? (
    <div className="flex flex-col gap-3">
      {nav}
      <Separator />
    </div>
  ) : (
    nav
  );
}
