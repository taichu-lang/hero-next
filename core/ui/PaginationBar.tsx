"use client";

import { Pagination } from "@heroui/react";
import { useTranslations } from "next-intl";
import { pageCount } from "../pagination";

export interface PaginationBarProps {
  // 1-based.
  page: number;
  limit: number;
  // The `total` of the `Pagination` the api returned.
  total: number;
  onPageChange: (page: number) => void;
  isDisabled?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

/**
 * The pages to link to: the first, the last, and those around the current one. A gap of a single page shows it
 * instead of an ellipsis (i.e.: ...), as both take the same room.
 */
function pageLinks(page: number, pages: number): (number | "ellipsis")[] {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b);
  const links: (number | "ellipsis")[] = [];
  for (const p of shown) {
    const previous = links.at(-1);
    if (typeof previous === "number" && p - previous === 2) {
      links.push(p - 1);
    } else if (typeof previous === "number" && p - previous > 2) {
      links.push("ellipsis");
    }
    links.push(p);
  }
  return links;
}

/**
 * The HeroUI pagination of a paginated list: a summary of the items shown, the previous/next buttons and the
 * pages.
 */
export function PaginationBar({
  page,
  limit,
  total,
  onPageChange,
  isDisabled,
  size = "sm",
  className,
}: PaginationBarProps) {
  const t = useTranslations();
  const pages = pageCount(total, limit);
  const start = total === 0 ? 0 : (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <Pagination size={size} className={className}>
      <Pagination.Summary>{t("pagination.summary", { start, end, total })}</Pagination.Summary>
      <Pagination.Content>
        <Pagination.Item>
          <Pagination.Previous isDisabled={isDisabled || page <= 1} onPress={() => onPageChange(page - 1)}>
            <Pagination.PreviousIcon />
            <span>{t("pagination.previous")}</span>
          </Pagination.Previous>
        </Pagination.Item>
        {pageLinks(page, pages).map((link, index) => (
          <Pagination.Item key={link === "ellipsis" ? `ellipsis-${index}` : link}>
            {link === "ellipsis" ? (
              <Pagination.Ellipsis />
            ) : (
              <Pagination.Link
                isActive={link === page}
                isDisabled={isDisabled}
                onPress={() => onPageChange(link)}
              >
                {link}
              </Pagination.Link>
            )}
          </Pagination.Item>
        ))}
        <Pagination.Item>
          <Pagination.Next isDisabled={isDisabled || page >= pages} onPress={() => onPageChange(page + 1)}>
            <span>{t("pagination.next")}</span>
            <Pagination.NextIcon />
          </Pagination.Next>
        </Pagination.Item>
      </Pagination.Content>
    </Pagination>
  );
}
