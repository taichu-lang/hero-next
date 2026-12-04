"use client";

import { Button, cn, Drawer, ScrollShadow, useMediaQuery, useOverlayState } from "@heroui/react";
import { useMobile } from "hero-next/hooks/useMobile";
import { usePathname } from "hero-next/i18n/navigation";
import { MenuIcon, PanelLeftCloseIcon } from "lucide-react";
import type { ReactNode } from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Item } from "./Item";

const COLLAPSE_BREAKPOINT = 1024;
const EXPANDED_WIDTH = 280;
const COLLAPSED_WIDTH = 68;

interface SidebarContextValue {
  isCollapsed: boolean;
  toggleCollapsed: () => void;
  isOpen: boolean;
  closeMobile: () => void;
  toggleMobile: () => void;
  setMobileOpen: (isOpen: boolean) => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function useSidebar() {
  const context = useContext(SidebarContext);

  if (!context) {
    throw new Error("Sidebar sub-components must be used within a <Sidebar> or <SidebarProvider>");
  }

  return context;
}

export interface SidebarProviderProps {
  children: ReactNode;
  /** Desktop viewport width, in px, below which the sidebar auto-collapses to a rail. @default 1024 */
  collapseBreakpoint?: number;
  /** Controlled collapsed state. When provided, auto-collapse-by-breakpoint is disabled. */
  isCollapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (isCollapsed: boolean) => void;
}

/**
 * Owns the sidebar state. Wrap the whole app shell with it when something outside `<Sidebar>` needs the state,
 * ex: a `<Sidebar.Toggler>` in the page header, which is the only way to open the mobile drawer.
 * `<Sidebar>` creates its own provider when rendered without one.
 */
export function SidebarProvider({
  children,
  collapseBreakpoint = COLLAPSE_BREAKPOINT,
  isCollapsed: isCollapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
}: SidebarProviderProps) {
  // Below the mobile breakpoint (see useMobile) the sidebar renders as a Drawer.
  const isMobile = useMobile();
  const isBelowCollapseBreakpoint = useMediaQuery(`(max-width: ${collapseBreakpoint - 1}px)`, {
    initializeWithValue: false,
  });

  const isControlled = isCollapsedProp !== undefined;
  const [internalCollapsed, setInternalCollapsed] = useState(defaultCollapsed);
  const isCollapsed = isControlled ? isCollapsedProp : internalCollapsed;

  const setCollapsed = useCallback(
    (value: boolean) => {
      if (!isControlled) setInternalCollapsed(value);
      onCollapsedChange?.(value);
    },
    [isControlled, onCollapsedChange],
  );

  const previousRangeRef = useRef<boolean | null>(null);

  useEffect(() => {
    if (isControlled || isMobile) return;
    if (previousRangeRef.current === isBelowCollapseBreakpoint) return;
    previousRangeRef.current = isBelowCollapseBreakpoint;
    setCollapsed(isBelowCollapseBreakpoint);
  }, [isBelowCollapseBreakpoint, isMobile, isControlled, setCollapsed]);

  const mobileState = useOverlayState();
  const { close: closeMobile } = mobileState;

  // Any navigation (sidebar item, conversation link, profile menu...) dismisses the mobile drawer.
  const pathname = usePathname();
  useEffect(() => {
    closeMobile();
  }, [pathname, closeMobile]);

  const context = useMemo<SidebarContextValue>(
    () => ({
      isCollapsed,
      toggleCollapsed: () => setCollapsed(!isCollapsed),
      isOpen: mobileState.isOpen,
      closeMobile: mobileState.close,
      toggleMobile: mobileState.toggle,
      setMobileOpen: mobileState.setOpen,
    }),
    [isCollapsed, mobileState, setCollapsed],
  );

  return <SidebarContext.Provider value={context}>{children}</SidebarContext.Provider>;
}

export interface SidebarProps extends Omit<SidebarProviderProps, "children"> {
  children: ReactNode;
  className?: string;
  /** Width in px when expanded. @default 280 */
  expandedWidth?: number;
  /** Width in px when collapsed to an icon rail. @default 68 */
  collapsedWidth?: number;
}

export function Sidebar({
  children,
  className,
  expandedWidth,
  collapsedWidth,
  ...providerProps
}: SidebarProps) {
  const context = useContext(SidebarContext);
  const view = (
    <SidebarView className={className} expandedWidth={expandedWidth} collapsedWidth={collapsedWidth}>
      {children}
    </SidebarView>
  );

  // An outer SidebarProvider owns the state, the provider props are ignored in that case.
  if (context) {
    return view;
  }

  return <SidebarProvider {...providerProps}>{view}</SidebarProvider>;
}

function SidebarView({
  children,
  className,
  expandedWidth = EXPANDED_WIDTH,
  collapsedWidth = COLLAPSED_WIDTH,
}: Pick<SidebarProps, "children" | "className" | "expandedWidth" | "collapsedWidth">) {
  const isMobile = useMobile();
  const { isCollapsed, isOpen, setMobileOpen } = useSidebar();

  if (isMobile) {
    return (
      // Control the backdrop directly instead of wrapping it in <Drawer>: the root is a DialogTrigger, which warns
      // ("PressResponder was rendered without a pressable child") when it has no trigger, and the toggler lives in
      // the page header, outside this tree.
      <Drawer.Backdrop isOpen={isOpen} onOpenChange={setMobileOpen}>
        <Drawer.Content placement="left">
          <Drawer.Dialog
            aria-label="Sidebar"
            // The drawer spans the full viewport height, so keep its content clear of the notch / status bar
            // and the home indicator, and of the left cutout in landscape.
            className={cn("flex h-full w-70 max-w-[85vw] flex-col p-0", "pt-safe pb-safe ps-safe", className)}
          >
            {children}
          </Drawer.Dialog>
        </Drawer.Content>
      </Drawer.Backdrop>
    );
  }

  return (
    <aside
      className={cn(
        "border-default flex h-full shrink-0 flex-col border-r",
        "pt-safe pb-safe ps-safe",
        "transition-[width] duration-300 ease-in-out motion-reduce:transition-none",
        className,
      )}
      style={{ width: isCollapsed ? collapsedWidth : expandedWidth }}
    >
      {children}
    </aside>
  );
}

export interface SidebarHeaderProps {
  children: ReactNode;
  className?: string;
}

Sidebar.Header = function SidebarHeader({ children, className }: SidebarHeaderProps) {
  return (
    <div className={cn("border-default flex h-14 shrink-0 items-center gap-2 px-3", className)}>{children}</div>
  );
};

export interface SidebarBodyProps {
  children: ReactNode;
  className?: string;
}

Sidebar.Body = function SidebarBody({ children, className }: SidebarBodyProps) {
  return (
    <ScrollShadow className="min-h-0 flex-1" orientation="vertical">
      <nav className={cn("flex flex-col gap-1 p-2", className)}>{children}</nav>
    </ScrollShadow>
  );
};

export interface SidebarFooterProps {
  children: ReactNode;
  className?: string;
}

Sidebar.Footer = function SidebarFooter({ children, className }: SidebarFooterProps) {
  return <div className={cn("mt-auto flex shrink-0 items-center gap-2 p-1.5", className)}>{children}</div>;
};

export interface SidebarItemProps {
  children: ReactNode;
  /** Destination URL. When set, the item renders as a Link. */
  href?: string;
  icon?: ReactNode;
  isActive?: boolean;
  disabled?: boolean;
}

Sidebar.Item = function SidebarItem({
  children,
  href,
  icon,
  isActive = false,
  disabled = false,
}: SidebarItemProps) {
  const isMobile = useMobile();
  const { isCollapsed, closeMobile } = useSidebar();

  const handleActivate = () => {
    if (isMobile) closeMobile();
  };

  return (
    <Item
      href={href}
      isActive={isActive}
      icon={icon}
      disabled={disabled}
      onClick={handleActivate}
      className={isCollapsed ? "w-fit self-center" : "items-center"}
    >
      <Item.Content visible={isMobile || !isCollapsed}>{children}</Item.Content>
    </Item>
  );
};

export interface SidebarTriggerProps {
  className?: string;
  "aria-label"?: string;
}

Sidebar.Toggler = function SidebarToggler({
  className,
  "aria-label": ariaLabel = "Toggle sidebar",
}: SidebarTriggerProps) {
  const isMobile = useMobile();
  const { toggleMobile, toggleCollapsed } = useSidebar();

  return (
    <Button
      aria-label={ariaLabel}
      className={cn(className, "shrink-0")}
      isIconOnly
      variant="ghost"
      onPress={isMobile ? toggleMobile : toggleCollapsed}
    >
      {isMobile ? <MenuIcon className="h-4.5 w-4.5" /> : <PanelLeftCloseIcon className="h-4.5 w-4.5" />}
    </Button>
  );
};

export function MenuItem({ href, ...props }: Omit<SidebarItemProps, "isActive">) {
  const path = usePathname();
  return <Sidebar.Item {...props} isActive={href === path} href={href} />;
}
