import { Link } from "hero-next/i18n/navigation";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { Callout } from "./Callout";
import { CopyButton } from "./CopyButton";

export function MdxLink({ href = "", children, ...props }: ComponentProps<"a">) {
  if (href.startsWith("/")) {
    // Written without a locale, e.g. `/docs/stack`: Link adds the current one.
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }

  const external = /^https?:/.test(href);
  return (
    <a href={href} {...props} {...(external && { target: "_blank", rel: "noreferrer" })}>
      {children}
    </a>
  );
}

/** A highlighted code block. `title` comes from the fence: ```ts title="lib/source.ts" */
export function CodeBlock({ title, children }: ComponentProps<"pre">) {
  return (
    <figure className="doc-code group">
      {title && <figcaption>{title}</figcaption>}
      <div className="relative">
        <pre>{children}</pre>
        <div
          data-selection-ignore=""
          className="absolute inset-e-2 top-2 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100"
        >
          <CopyButton />
        </div>
      </div>
    </figure>
  );
}

export function MdxTable(props: ComponentProps<"table">) {
  return (
    <div className="doc-table">
      <table {...props} />
    </div>
  );
}

export const mdxComponents: MDXComponents = {
  a: MdxLink,
  pre: CodeBlock,
  table: MdxTable,
  Callout,
};
