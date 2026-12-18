import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import { Link } from "hero-next/i18n/navigation";
import type { ReactNode } from "react";

export interface PagerLink {
  label: string;
  title: ReactNode;
  url: string;
}

/**
 * Previous / next links at the end of a page, side by side at every width: next always in the right column,
 * even alone. Not part of the page content, so selections ignore it.
 */
export function Pager({ previous, next }: { previous?: PagerLink; next?: PagerLink }) {
  if (!previous && !next) {
    return null;
  }

  return (
    <div data-selection-ignore="" className="border-separator mt-16 grid grid-cols-2 gap-3 border-t pt-6">
      {previous && (
        <Link href={previous.url} className="hover:bg-foreground/3 flex min-w-0 flex-col gap-1 rounded-xl p-3">
          <span className="text-muted flex items-center gap-1.5 text-[13px]">
            <ArrowLeftIcon className="size-3.5" />
            {previous.label}
          </span>
          <span className="text-sm font-medium wrap-break-word">{previous.title}</span>
        </Link>
      )}
      {next && (
        <Link
          href={next.url}
          className="hover:bg-foreground/3 col-start-2 flex min-w-0 flex-col items-end gap-1 rounded-xl p-3 text-end"
        >
          <span className="text-muted flex items-center gap-1.5 text-[13px]">
            {next.label}
            <ArrowRightIcon className="size-3.5" />
          </span>
          <span className="text-sm font-medium wrap-break-word">{next.title}</span>
        </Link>
      )}
    </div>
  );
}
