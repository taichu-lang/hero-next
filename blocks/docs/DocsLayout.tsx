import type { Root } from "fumadocs-core/page-tree";
import type { ReactNode } from "react";
import { DocsMobileNav } from "./DocsMobileNav";
import { DocsSidebar } from "./DocsSidebar";
import { DocsTabs } from "./DocsTabs";
import { SiteActions } from "./SiteActions";

export interface DocsLayoutProps {
  /** Page tree of the current locale, from fumadocs' `source.getPageTree(locale)`. */
  tree: Root;
  /** Top of the sidebar and of the mobile top bar, usually the logo linking home. */
  brand: ReactNode;
  /** Header of the mobile drawer. Defaults to `brand`. */
  drawerBrand?: ReactNode;
  /** Right of the top bar and bottom of the mobile drawer. Defaults to the language and theme switches. */
  actions?: ReactNode;
  children: ReactNode;
}

/**
 * Docs shell: sticky sidebar on the left from `md`, a top bar with a drawer below it. Root folders of the tree
 * become tabs on the left of the top bar, and the sidebar shows the pages of the current tab. Pages render
 * `ContentGrid` inside it for the text column and the table of contents.
 */
export function DocsLayout({
  tree,
  brand,
  drawerBrand = brand,
  actions = <SiteActions />,
  children,
}: DocsLayoutProps) {
  return (
    <div className="md:max-w-docs xl:gap-x-docs-column md:mx-auto md:grid md:grid-cols-[var(--container-docs-sidebar)_minmax(0,1fr)]">
      <DocsMobileNav tree={tree} brand={brand} drawerBrand={drawerBrand} actions={actions} />
      <aside className="sticky top-0 hidden h-dvh flex-col px-3 md:flex">
        {/* Same height as the top bar in <main>, so the brand lines up with the actions. */}
        <div className="h-appbar flex shrink-0 items-center px-2">{brand}</div>
        {/* pt-8 matches the text column and the table of contents, so all three start on one line. */}
        <div className="min-h-0 flex-1 overflow-y-auto mask-[linear-gradient(to_bottom,transparent,white_16px,white_calc(100%-32px),transparent)] pt-8 pb-4">
          <DocsSidebar tree={tree} />
        </div>
      </aside>
      <main className="min-w-0">
        <div className="bg-background h-appbar sticky top-0 z-20 hidden items-center gap-6 px-6 md:flex">
          <DocsTabs tree={tree} />
          <div className="ms-auto flex shrink-0 items-center">{actions}</div>
        </div>
        {children}
      </main>
    </div>
  );
}
