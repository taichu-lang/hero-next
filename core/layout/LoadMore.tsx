"use client";

import { cn } from "@heroui/react";
import { Loading } from "hero-next/effects";
import { ReactNode, useEffect, useRef } from "react";

export interface LoadMoreProps {
  /** Called when the sentinel nears the viewport, or when the fallback button is pressed. */
  onLoad: () => void;
  hasMore: boolean;
  loading: boolean;
  /** Label of the fallback button, shown when the observer is unavailable or after an error. */
  label?: ReactNode;
  /** Shown when there is nothing more to load. */
  endLabel?: ReactNode;
  className?: string;
  /** Distance from the viewport, in px, at which loading starts. */
  rootMargin?: number;
}

/**
 * Bottom-of-list sentinel for simple cursor pagination: loads the next page before the reader reaches the end,
 * with a button as a fallback.
 */
export function LoadMore({
  onLoad,
  hasMore,
  loading,
  label = "Load more",
  endLabel,
  className,
  rootMargin = 400,
}: LoadMoreProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onLoadRef = useRef(onLoad);

  useEffect(() => {
    onLoadRef.current = onLoad;
  }, [onLoad]);

  useEffect(() => {
    const node = ref.current;
    if (!node || !hasMore || loading || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          onLoadRef.current();
        }
      },
      { rootMargin: `${rootMargin}px 0px` },
    );
    observer.observe(node);

    return () => observer.disconnect();
  }, [hasMore, loading, rootMargin]);

  return (
    <div ref={ref} className={cn("flex min-h-12 items-center justify-center py-4", className)}>
      {loading ? (
        <Loading />
      ) : hasMore ? (
        <button
          className="text-muted hover:text-foreground rounded-full px-4 py-1.5 text-sm"
          type="button"
          onClick={() => onLoad()}
        >
          {label}
        </button>
      ) : (
        endLabel && <span className="text-muted text-sm">{endLabel}</span>
      )}
    </div>
  );
}
