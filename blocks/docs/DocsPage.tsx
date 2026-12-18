import { cn, Prose } from "@heroui/react";
import type { BreadcrumbItem } from "fumadocs-core/breadcrumb";
import { Link } from "hero-next/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Fragment, type ReactNode } from "react";

/** Path of the page in the docs tree, from fumadocs' `getBreadcrumbItems`. Renders nothing when empty. */
export async function DocsBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  if (items.length === 0) {
    return null;
  }
  const t = await getTranslations();

  return (
    <nav aria-label={t("docs.breadcrumb")} className="text-muted mb-4 flex items-center gap-1.5 text-[13px]">
      {items.map((item, index) => (
        <Fragment key={index}>
          {index > 0 && <span aria-hidden>/</span>}
          {item.url ? (
            <Link href={item.url} className="hover:text-foreground">
              {item.name}
            </Link>
          ) : (
            <span>{item.name}</span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

export function DocsTitle({ children }: { children: ReactNode }) {
  return <h1 className="text-[30px] leading-9 font-semibold tracking-[-0.022em]">{children}</h1>;
}

/** Renders nothing without children, so `page.data.description` can be passed as is. */
export function DocsDescription({ children }: { children?: ReactNode }) {
  return children ? <p className="text-muted mt-3 text-base leading-6">{children}</p> : null;
}

/** The markdown content: HeroUI's prose with the `.doc-prose` adjustments of styles.css. */
export function DocsBody({ children, className }: { children: ReactNode; className?: string }) {
  return <Prose className={cn("doc-prose mt-8", className)}>{children}</Prose>;
}
