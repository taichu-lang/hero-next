/*
 * Docs tabs: each root folder at the top of the page tree (`"root": true` in its meta.json) is a tab of the top
 * bar, e.g. Agent, Pricing, Changelog. The sidebar only shows the tab the current page is in. fumadocs already
 * keeps the previous / next links and the breadcrumb inside a root folder.
 */
import type { Folder, Node, Root } from "fumadocs-core/page-tree";
import { flattenTree } from "fumadocs-core/page-tree";

/** Root folders directly under the tree, in the order of its meta.json. */
export function getDocsTabs(tree: Root): Folder[] {
  return tree.children.filter(
    (node): node is Folder => node.type === "folder" && node.root !== undefined && node.root !== false,
  );
}

/** Where a tab leads: its index page, or else its first page. */
export function getTabUrl(tab: Folder): string | undefined {
  return tab.index?.url ?? flattenTree(tab.children).find((item) => !item.external)?.url;
}

/** Landing page of the docs when they are split into tabs and have no index page of their own. */
export function getDocsHomeUrl(tree: Root): string | undefined {
  for (const tab of getDocsTabs(tree)) {
    const url = getTabUrl(tab);
    if (url) {
      return url;
    }
  }
}

/** The tab `url` belongs to, if any. */
export function findActiveTab(tree: Root, url: string): Folder | undefined {
  return getDocsTabs(tree).find((tab) => hasPage(tab, url));
}

/** Sidebar entries for `url`: the pages of its tab, or, outside any tab, the pages that belong to none. */
export function getSidebarNodes(tree: Root, url: string): Node[] {
  const tab = findActiveTab(tree, url);
  if (tab) {
    return tab.index ? [tab.index, ...tab.children] : tab.children;
  }
  return tree.children.filter((node) => !(node.type === "folder" && node.root));
}

export function hasPage(folder: Folder, url: string): boolean {
  return (
    folder.index?.url === url ||
    folder.children.some((node) =>
      node.type === "folder" ? hasPage(node, url) : node.type === "page" && node.url === url,
    )
  );
}
