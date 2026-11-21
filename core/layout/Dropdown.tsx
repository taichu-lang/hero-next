"use client";

import { cn, Dropdown, DropdownItemProps } from "@heroui/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { HoverTriggerProps } from "../hover";

export function HoverDropdown({
  openDelay = 100,
  closeDelay = 200,
  trigger,
  children,
}: {
  openDelay?: number;
  closeDelay?: number;
  trigger: React.ReactElement<HoverTriggerProps>;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState<boolean>(false);
  const timer = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const handleEnter = useCallback(() => {
    clearTimer();
    timer.current = window.setTimeout(() => setOpen(true), openDelay);
  }, [clearTimer, openDelay]);

  const handleLeave = useCallback(() => {
    clearTimer();
    timer.current = window.setTimeout(() => setOpen(false), closeDelay);
  }, [clearTimer, closeDelay]);

  const Trigger = React.cloneElement(trigger, {
    onMouseEnter: (e: React.MouseEvent<never>) => {
      trigger.props.onMouseEnter?.(e);
      handleEnter();
    },
    onMouseLeave: (e: React.MouseEvent<never>) => {
      trigger.props.onMouseLeave?.(e);
      handleLeave();
    },
  });

  return (
    <Dropdown
      isOpen={open}
      // Only honor dismissals (blur / Escape); opening is hover-driven.
      onOpenChange={(next) => {
        if (!next) {
          clearTimer();
          setOpen(false);
        }
      }}
    >
      {Trigger}
      <Dropdown.Popover
        isNonModal
        placement="right"
        onMouseEnter={() => {
          clearTimer();
        }}
        onMouseLeave={handleLeave}
      >
        <Dropdown.Menu>{children}</Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

/**
 * DropdownItemEnd has an end indicator.
 */
export function DropdownItemEnd({
  className,
  children,
  ...props
}: Omit<DropdownItemProps, "children"> & { children: React.ReactNode }) {
  return (
    <Dropdown.Item {...props} className={cn("ps-2 pe-7", className)}>
      {children}
      <Dropdown.ItemIndicator className="inset-s-auto inset-e-2" />
    </Dropdown.Item>
  );
}
