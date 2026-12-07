"use client";

import { Popover, Pressable, useMediaQuery } from "@heroui/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { HoverTriggerProps } from "../hover";

type PressableChild = React.ComponentProps<typeof Pressable>["children"];
type PopoverContentProps = React.ComponentProps<typeof Popover.Content>;

export interface HoverPopoverProps {
  /**
   * Element that opens the popover while hovered. Must accept `onMouseEnter`,
   * `onMouseLeave` and `ref`; no wrapper element is rendered, so it can be
   * used anywhere (e.g. inside a `<p>`).
   */
  trigger: React.ReactElement<HoverTriggerProps>;
  /** Popover body. */
  children: React.ReactNode;
  /** Delay (ms) before opening after the pointer enters. */
  openDelay?: number;
  /** Delay (ms) before closing after the pointer leaves trigger and content. */
  closeDelay?: number;
  placement?: PopoverContentProps["placement"];
  offset?: number;
  /** Class for Popover.Content. */
  className?: string;
}

/**
 * A Popover that opens while its trigger (or the popover itself) is hovered.
 * Click outside / Escape still closes it.
 *
 * On devices without hover (touch screens) it falls back to a regular popover: tapping the trigger toggles it.
 */
export function HoverPopover({
  trigger,
  children,
  openDelay = 100,
  closeDelay = 200,
  placement = "bottom",
  offset,
  className,
}: HoverPopoverProps) {
  const [open, setOpen] = useState(false);
  // Touch devices fire emulated mouse events on tap, so hover handling would fight the press toggle there.
  const canHover = useMediaQuery("(hover: hover)", { initializeWithValue: false });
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

  return (
    <Popover
      isOpen={open}
      // With hover, only honor dismissals (blur / Escape) since opening is hover-driven.
      // Without hover, the trigger press toggles it like a regular popover.
      onOpenChange={(next) => {
        clearTimer();
        if (!next || !canHover) {
          setOpen(next);
        }
      }}
    >
      {/* Pressable gives the Popover a pressable child (anchor + no PressResponder warning) without a wrapper element. */}
      <Pressable>
        {canHover
          ? (React.cloneElement(trigger, {
              onMouseEnter: (e: React.MouseEvent<never>) => {
                trigger.props.onMouseEnter?.(e);
                handleEnter();
              },
              onMouseLeave: (e: React.MouseEvent<never>) => {
                trigger.props.onMouseLeave?.(e);
                handleLeave();
              },
            }) as PressableChild)
          : (trigger as PressableChild)}
      </Pressable>
      <Popover.Content
        // Modal popovers render a full-screen underlay that steals the pointer from the trigger, causing mouseleave
        // -> close -> mouseenter -> open flicker. Only needed for hover: non-modal popovers aren't dismissed by
        // outside interaction (only by blur), and tapping a non-focusable area on touch screens doesn't blur, so keep
        // it modal there to close on outside tap.
        isNonModal={canHover}
        placement={placement}
        offset={offset}
        className={className}
        onMouseEnter={canHover ? clearTimer : undefined}
        onMouseLeave={canHover ? handleLeave : undefined}
      >
        <Popover.Dialog>{children}</Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
