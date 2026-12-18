"use client";

import { cn, Disclosure } from "@heroui/react";
import type { Folder, Item, Node, Root } from "fumadocs-core/page-tree";
import { Link, usePathname } from "hero-next/i18n/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

/** Indent nested items by level, on top of the item's own padding. */
const indent = (level: number) => ({ paddingInlineStart: `calc(var(--spacing) * ${2 + level * 3})` });

const itemClass = cn(
  "flex min-h-7 w-full items-center rounded-lg py-[5px] pe-2 text-start text-[13px] leading-[18px] font-medium",
  "hover:bg-foreground/3 dark:hover:bg-foreground/6 transition-colors",
);

export function DocsSidebar({ tree, onNavigate }: { tree: Root; onNavigate?: () => void }) {
  const t = useTranslations();

  return (
    <nav aria-label={t("docs.title")} className="flex flex-col gap-0.5">
      <SidebarNodes nodes={tree.children} level={0} onNavigate={onNavigate} />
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
        <p
          key={node.$id ?? index}
          className="text-muted mt-5 mb-1 text-[13px] leading-4.5"
          style={indent(props.level)}
        >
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
  const isActive = usePathname() === item.url;
  const props = {
    onClick: onNavigate,
    "aria-current": isActive ? ("page" as const) : undefined,
    className: cn(itemClass, isActive ? "bg-foreground/5 dark:bg-foreground/11" : "text-foreground/80"),
    style: indent(level),
  };

  return item.external ? (
    <a href={item.url} target="_blank" rel="noreferrer" {...props}>
      {item.name}
    </a>
  ) : (
    <Link href={item.url} {...props}>
      {item.name}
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
        <Disclosure.Trigger className={cn(itemClass, "text-foreground/80")} style={indent(level)}>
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

function hasPage(folder: Folder, url: string): boolean {
  return (
    folder.index?.url === url ||
    folder.children.some((node) =>
      node.type === "folder" ? hasPage(node, url) : node.type === "page" && node.url === url,
    )
  );
}
