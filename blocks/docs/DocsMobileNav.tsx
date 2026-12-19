"use client";

import { cn, Drawer, Separator, useOverlayState } from "@heroui/react";
import type { Root } from "fumadocs-core/page-tree";
import { Button } from "hero-next/ui/Button";
import { MenuIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { DocsAppBar } from "./DocsAppBar";
import { DocsSidebar } from "./DocsSidebar";
import { DocsTabs } from "./DocsTabs";

export interface DocsMobileNavProps {
  tree: Root;
  /** Shown in the top bar. */
  brand: ReactNode;
  /** Shown in the drawer header. */
  drawerBrand: ReactNode;
  /** Shown at the bottom of the drawer. */
  actions: ReactNode;
}

/** Below `md` the sidebar does not fit: it moves into a drawer opened from a top bar. */
export function DocsMobileNav({ tree, brand, drawerBrand, actions }: DocsMobileNavProps) {
  const t = useTranslations();
  const state = useOverlayState();

  return (
    <DocsAppBar
      className="md:hidden"
      start={brand}
      end={
        <Drawer state={state}>
          <Button isIconOnly variant="ghost" aria-label={t("docs.menu")}>
            <MenuIcon className="size-4.5" />
          </Button>
          <Drawer.Backdrop>
            <Drawer.Content placement="right">
              <Drawer.Dialog
                aria-label={t("docs.title")}
                className={cn(
                  "flex h-full w-80 max-w-[85vw] flex-col gap-4 px-4",
                  "pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]",
                  "pe-[max(1rem,env(safe-area-inset-right))]",
                )}
              >
                <Drawer.Header className="flex h-10 flex-row items-center justify-between p-0">
                  {drawerBrand}
                  <Drawer.CloseTrigger className="static" />
                </Drawer.Header>
                <Drawer.Body className="flex flex-col gap-3 p-0">
                  <DocsTabs tree={tree} orientation="vertical" onNavigate={state.close} />
                  <DocsSidebar tree={tree} onNavigate={state.close} />
                </Drawer.Body>
                <Drawer.Footer className="flex flex-col items-stretch gap-3 p-0">
                  <Separator />
                  {actions}
                </Drawer.Footer>
              </Drawer.Dialog>
            </Drawer.Content>
          </Drawer.Backdrop>
        </Drawer>
      }
    />
  );
}
