"use client";

import { cn, Disclosure } from "@heroui/react";
import type { Folder, Item, Node, Root } from "fumadocs-core/page-tree";
import { Link, usePathname } from "hero-next/i18n/navigation";
import { useTranslations } from "next-intl";
import { type ReactNode, useState } from "react";
import { getSidebarNodes, hasPage } from "./tree";

/** Indent nested items by level, on top of the item's own padding. */
const indent = (level: number) => ({ paddingInlineStart: `calc(var(--spacing) * ${2 + level * 3})` });

/**
 * HeroUI's ghost look: transparent, `default` on hover. The start padding comes from `indent()`. The active row
 * is set apart in `DocsLinkItem`.
 */
const itemClass = cn(
  "text-default-foreground flex min-h-7 items-center rounded-lg py-1.25 pe-2 text-start text-sm font-medium",
  "hover:bg-default focus-visible:status-focused transition-colors",
);

/** Pages of the tab the current page is in (see `./tree`), or of the whole tree when it has no tabs. */
export function DocsSidebar({ tree, onNavigate }: { tree: Root; onNavigate?: () => void }) {
  const t = useTranslations();
  const nodes = getSidebarNodes(tree, usePathname());

  return (
    <nav aria-label={t("docs.title")} className="flex flex-col gap-0.5">
      <SidebarNodes nodes={nodes} level={0} onNavigate={onNavigate} />
    </nav>
  );
}

interface LevelProps {
  level: number;
  onNavigate?: () => void;
}

function SidebarNodes({ nodes, ...props }: LevelProps & { nodes: Node[] }) {
  return nodes.map((node, index) => {
    if (node.type === "separator") {
      return (
        <p key={node.$id ?? index} className="text-muted mt-5 mb-1 text-sm" style={indent(props.level)}>
          {node.name}
        </p>
      );
    }

    return node.type === "folder" ? (
      <SidebarFolder key={node.$id ?? index} folder={node} {...props} />
    ) : (
      <SidebarLink key={node.$id ?? node.url} item={node} {...props} />
    );
  });
}

function SidebarLink({ item, level, onNavigate }: LevelProps & { item: Item }) {
  return (
    <DocsLinkItem
      href={item.url}
      isActive={usePathname() === item.url}
      external={item.external}
      level={level}
      onNavigate={onNavigate}
    >
      {item.name}
    </DocsLinkItem>
  );
}

export interface DocsLinkItemProps {
  href: string;
  /** Shown as selected: the current page, or the tab the current page is in. */
  isActive?: boolean;
  /** Open in a new tab. */
  external?: boolean;
  /** Nesting depth in the sidebar, for the indent. */
  level?: number;
  onNavigate?: () => void;
  /** Layout only, e.g. `shrink-0` in a row. */
  className?: string;
  children: ReactNode;
}

/** A link row with the sidebar's look, also used by `DocsTabs`. */
export function DocsLinkItem({
  href,
  isActive = false,
  external,
  level = 0,
  onNavigate,
  className,
  children,
}: DocsLinkItemProps) {
  const pathname = usePathname();
  // For assistive technology: the link is the current page itself, or only leads to the part it is in.
  const current = isActive ? (href === pathname ? ("page" as const) : true) : undefined;

  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      onClick={onNavigate}
      aria-current={current}
      className={cn(itemClass, isActive && "bg-default hover:bg-default-hover", className)}
      style={indent(level)}
    >
      {children}
    </Link>
  );
}

function SidebarFolder({ folder, level, onNavigate }: LevelProps & { folder: Folder }) {
  const hasActive = hasPage(folder, usePathname());
  const [isExpanded, setIsExpanded] = useState(hasActive || folder.defaultOpen === true);
  const [hadActive, setHadActive] = useState(hasActive);

  // Reveal the current page when it is reached from elsewhere, e.g. the "next" link. The reader can still
  // close it.
  if (hasActive !== hadActive) {
    setHadActive(hasActive);
    if (hasActive) {
      setIsExpanded(true);
    }
  }

  return (
    <Disclosure isExpanded={isExpanded} onExpandedChange={setIsExpanded}>
      <Disclosure.Heading>
        <Disclosure.Trigger className={cn(itemClass, "w-full")} style={indent(level)}>
          {folder.name}
          <Disclosure.Indicator className="text-muted size-3.5" />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Content>
        <Disclosure.Body className="flex flex-col gap-0.5 p-0 pt-0.5">
          {folder.index && <SidebarLink item={folder.index} level={level + 1} onNavigate={onNavigate} />}
          <SidebarNodes nodes={folder.children} level={level + 1} onNavigate={onNavigate} />
        </Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  );
}
