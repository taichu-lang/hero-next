/*
 * Clerk-style table of contents, ported from fumadocs-ui 17.0.1 (components/toc/clerk.tsx and index.tsx).
 * Changes: HeroUI tokens, no step numbers, no translation package.
 *
 * MIT License - Copyright (c) 2023 Fuma
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
 * documentation files (the "Software"), to deal in the Software without restriction, including without
 * limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
 * the Software, and to permit persons to whom the Software is furnished to do so, subject to the following
 * conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or substantial
 * portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
 * LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
 * EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN
 * AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE
 * OR OTHER DEALINGS IN THE SOFTWARE.
 */
"use client";

import { cn } from "@heroui/react";
import * as Primitive from "fumadocs-core/toc";
import { useTranslations } from "next-intl";
import { useCallback, useRef } from "react";

export function Toc({ items }: { items: Primitive.TOCItemType[] }) {
  const t = useTranslations();
  const viewRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) {
    return null;
  }

  return (
    <Primitive.AnchorProvider toc={items}>
      <nav aria-label={t("docs.toc")} className="flex max-h-full min-h-0 flex-col gap-1">
        <p className="text-foreground text-[13px] leading-5 font-medium">{t("docs.toc")}</p>
        <div
          ref={viewRef}
          className={cn(
            "relative min-h-0 [scrollbar-width:none] overflow-x-clip overflow-y-auto overscroll-contain py-3",
            "mask-[linear-gradient(to_bottom,transparent,white_16px,white_calc(100%-16px),transparent)]",
          )}
        >
          <Primitive.ScrollProvider containerRef={viewRef}>
            <div className="relative flex flex-col">
              <ThumbTrack items={items} />
              {items.map((item, index) => (
                <TocItem key={item.url} item={item} previous={items[index - 1]} next={items[index + 1]} />
              ))}
            </div>
          </Primitive.ScrollProvider>
        </div>
      </nav>
    </Primitive.AnchorProvider>
  );
}

interface ItemPosition {
  x: number;
  top: number;
  bottom: number;
}

/** The highlighted line: one path through every item, clipped to the active ones. */
function ThumbTrack({ items }: { items: Primitive.TOCItemType[] }) {
  const toc = Primitive.useTOC();
  const ref = useCallback(
    (track: HTMLDivElement) => {
      const container = track.parentElement!;
      const svg = track.querySelector("svg")!;
      const path = svg.querySelector("path")!;
      const positions = new Map<string, ItemPosition>();

      const update = (infos: Primitive.TOCItemInfo[]) => {
        let top = -1;
        let bottom = -1;
        for (const info of infos) {
          const position = info.active ? positions.get(info.original.url) : undefined;
          if (!position) continue;
          if (top === -1) top = position.top;
          bottom = position.bottom;
        }
        svg.style.clipPath =
          top === -1 ? "" : `polygon(0 ${top}px, 100% ${top}px, 100% ${bottom}px, 0 ${bottom}px)`;
      };

      // Called after layout and before paint, so the track never lags behind the items.
      const observer = new ResizeObserver(() => {
        if (container.clientHeight === 0) return;
        const anchors = new Map<string | null, HTMLElement>();
        for (const anchor of container.getElementsByTagName("a")) {
          anchors.set(anchor.getAttribute("href"), anchor);
        }

        let d = "";
        let width = 0;
        let height = 0;
        let last: ItemPosition | undefined;
        positions.clear();

        for (const item of items) {
          const anchor = anchors.get(item.url);
          if (!anchor) continue;

          const styles = getComputedStyle(anchor);
          const x = getLineOffset(item.depth) + 0.5;
          const top = anchor.offsetTop + parseFloat(styles.paddingTop);
          const bottom = anchor.offsetTop + anchor.clientHeight - parseFloat(styles.paddingBottom);

          d += last ? ` L ${last.x} ${last.bottom} ${x} ${top}` : `M${x} ${top}`;
          d += ` L${x} ${bottom}`;
          last = { x, top, bottom };
          positions.set(item.url, last);
          width = Math.max(width, x + 8);
          height = Math.max(height, bottom);
        }

        path.setAttribute("d", d);
        track.style.width = `${width}px`;
        track.style.height = `${height}px`;
        update(toc.get());
      });

      observer.observe(container);
      toc.listen(update);
      return () => {
        observer.disconnect();
        toc.unlisten(update);
      };
    },
    [items, toc],
  );

  return (
    <div ref={ref} className="absolute inset-s-0 top-0 origin-center rtl:-scale-x-100">
      <svg
        aria-hidden
        className="absolute size-full transition-[clip-path] [clip-path:polygon(0_0,100%_0,100%_0,0_0)]"
      >
        <path className="stroke-foreground" strokeWidth="1" fill="none" />
      </svg>
    </div>
  );
}

const BASE = 8;

function getItemOffset(depth: number): number {
  if (depth <= 2) return 12 + BASE;
  if (depth === 3) return 24 + BASE;
  return 36 + BASE;
}

function getLineOffset(depth: number): number {
  if (depth <= 2) return BASE;
  if (depth === 3) return 12 + BASE;
  return 24 + BASE;
}

/** An item with its own segment of the background line, bent where the depth changes. */
function TocItem({
  item,
  previous,
  next,
}: {
  item: Primitive.TOCItemType;
  previous?: Primitive.TOCItemType;
  next?: Primitive.TOCItemType;
}) {
  const l1 = getLineOffset(item.depth);
  const l0 = getLineOffset(previous?.depth ?? item.depth);
  const l2 = getLineOffset(next?.depth ?? item.depth);

  return (
    <Primitive.TOCItem
      href={item.url}
      className={cn(
        "text-muted hover:text-foreground data-[active=true]:text-foreground relative scroll-m-4 py-1.5",
        "text-[13px] leading-5 wrap-anywhere transition-colors",
        !previous && "pt-0",
        !next && "pb-0",
      )}
      style={{ paddingInlineStart: getItemOffset(item.depth) }}
    >
      <svg
        aria-hidden
        xmlns="http://www.w3.org/2000/svg"
        className={cn(
          "absolute inset-s-0 -top-1.5 bottom-0 -z-1 h-[calc(100%+(--spacing(1.5)))] rtl:-scale-x-100",
          l1 !== l2 && "bottom-1.5 h-full",
        )}
        style={{ width: Math.max(l0, l1) + 9 }}
      >
        {l0 !== l1 && (
          <path
            d={`M ${l0 + 0.5} 0 L ${l0 + 0.5} 0 ${l1 + 0.5} 12`}
            strokeWidth="1"
            fill="none"
            className="stroke-separator"
          />
        )}
        <line
          x1={l1 + 0.5}
          y1={l0 === l1 ? "6" : "12"}
          x2={l1 + 0.5}
          y2="100%"
          strokeWidth="1"
          className="stroke-separator"
        />
      </svg>
      {item.title}
    </Primitive.TOCItem>
  );
}
