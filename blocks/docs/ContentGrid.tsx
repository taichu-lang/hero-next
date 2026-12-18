import type { TOCItemType } from "fumadocs-core/toc";
import type { ReactNode } from "react";
import { Toc } from "./Toc";

/**
 * Text column plus table of contents, centered together within `max-w-docs-article`; widths and the gap
 * between them come from the theme variables in styles.css. When space is short, the text column narrows and
 * the table of contents keeps its width. The table of contents sticks below the top bar (`--spacing-appbar`),
 * and is hidden below `xl`.
 */
export function ContentGrid({ toc, children }: { toc: TOCItemType[]; children: ReactNode }) {
  return (
    <div className="max-w-docs-article xl:gap-x-docs-column mx-auto xl:grid xl:grid-cols-[minmax(0,1fr)_var(--container-docs-toc)]">
      <div className="px-page max-w-docs-content mx-auto w-full min-w-0 pt-6 pb-16 md:pt-4 xl:pt-8">
        {children}
      </div>
      <aside className="top-appbar sticky hidden h-[calc(100dvh-var(--spacing-appbar))] pt-8 pb-6 xl:block">
        <Toc items={toc} />
      </aside>
    </div>
  );
}
