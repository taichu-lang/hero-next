"use client";

import { Popover, PopoverContentProps } from "@heroui/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export interface TextSelection {
  /** The trimmed selected text. */
  text: string;
  /** Bounding rect of the selection range, captured at mouseup time. */
  rect: DOMRect;
  /** Closest ancestor matching `role` that contains the selection. */
  container: HTMLElement;

  message_id: string;
}

interface SelectionContextValue {
  selection: TextSelection | null;
  /**
   * A real element ref for the message container. React Aria requires `triggerRef` to be a DOM node (it
   * observes/attaches listeners on it); the actual anchor point is supplied via `getTargetRect` in
   * `<SelectionPopper>`, not by this ref.
   */
  anchorRef: React.RefObject<HTMLElement | null>;
  clearSelection: () => void;
}

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function useSelectionContext() {
  const ctx = useContext(SelectionContext);
  if (!ctx) {
    throw new Error("Selection compound components must be used within <SelectionProvider>");
  }

  return ctx;
}

// --- Root ---

export interface SelectionProviderProps {
  /**
   * Only selections whose closest ancestor has `data-role` matching this value are treated as interactive;
   * everything else is ignored. Default is "assistant".
   */
  role?: string;

  children: React.ReactNode;
}

export function SelectionProvider({ role = "assistant", children }: SelectionProviderProps) {
  const [selection, setSelection] = useState<TextSelection | null>(null);

  const clearSelection = useCallback(() => setSelection(null), []);

  useEffect(() => {
    const isInsidePopper = (target: EventTarget | null) =>
      target instanceof Element && !!target.closest("[data-selection-popper]");

    const handleMouseDown = (event: MouseEvent) => {
      // A new interaction starting elsewhere dismisses the current popper, but not when it starts on the popper
      // itself (e.g. a "quote" button inside it) — otherwise the popper unmounts before its click fires.
      if (!isInsidePopper(event.target)) {
        clearSelection();
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (isInsidePopper(event.target)) {
        return;
      }

      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        return;
      }

      const text = sel.toString().trim();
      if (!text) {
        return;
      }

      const range = sel.getRangeAt(0);
      const anchorNode = range.commonAncestorContainer;
      const anchorElement = anchorNode instanceof Element ? anchorNode : anchorNode.parentElement;
      const container = anchorElement?.closest(`[data-role="${role}"]`);

      if (!(container instanceof HTMLElement)) {
        return;
      }

      setSelection({
        text,
        rect: range.getClientRects()[0],
        container,
        message_id: container.dataset.messageId || "",
      });
    };

    // The popper anchors to a captured rect, which drifts from the text as soon as the page scrolls — dismiss
    // rather than let it float free.
    const handleScroll = () => clearSelection();

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("scroll", handleScroll, true);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("scroll", handleScroll, true);
    };
  }, [role, clearSelection]);

  // React Aria only accepts a real element here (it observes/attaches listeners on the ref), so anchor to the
  // message container and let `<SelectionPopper>` override the anchor point with `getTargetRect`.
  const anchorRef = useMemo<React.RefObject<HTMLElement | null>>(
    () => ({ current: selection?.container ?? null }),
    [selection],
  );

  return (
    <SelectionContext.Provider value={{ selection, anchorRef, clearSelection }}>
      {children}
    </SelectionContext.Provider>
  );
}

// --- Popper ---

export interface SelectionPopperProps extends Omit<
  PopoverContentProps,
  "children" | "isOpen" | "onOpenChange" | "triggerRef" | "getTargetRect"
> {
  children: React.ReactNode;
}

export function SelectionPopper({ children, placement = "top start", ...props }: SelectionPopperProps) {
  const { selection, anchorRef, clearSelection } = useSelectionContext();

  return (
    <Popover.Content
      {...props}
      triggerRef={anchorRef}
      // Anchor the popover to the captured selection rect instead of the trigger element's own box. This is
      // React Aria's documented hook for text-selection / context-menu positioning.
      getTargetRect={() => selection?.rect}
      isOpen={selection != null}
      onOpenChange={(open) => {
        if (!open) {
          clearSelection();
        }
      }}
      // Context menus shouldn't trap focus or make the rest of the page inert.
      isNonModal
      placement={placement}
      data-selection-popper=""
    >
      {children}
    </Popover.Content>
  );
}
