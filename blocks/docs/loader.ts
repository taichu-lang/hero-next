/*
 * fumadocs source helpers shared by apps. The collections themselves (`defineDocs`, `defineCollections`) stay
 * in the app: fumadocs-mdx reads their options statically, so they cannot come from a package.
 */
import { defineI18n } from "fumadocs-core/i18n";
import { routing } from "hero-next/i18n/routing";

export const docsI18n = defineI18n({
  languages: [...routing.locales],
  defaultLanguage: routing.defaultLocale,
  // Pages without a translation show the default language instead of a 404.
  fallbackLanguage: routing.defaultLocale,
  // content/{collection}/{locale}/...
  parser: "dir",
});

/**
 * Options for fumadocs' `loader()` of a collection served under `baseUrl`, localized by `docsI18n`. URLs carry
 * no locale: `Link` from hero-next/i18n/navigation adds it, and `usePathname` strips it.
 *
 *   loader(docs.toFumadocsSource(), docsLoaderOptions("/docs"))
 */
export function docsLoaderOptions(baseUrl: string) {
  return {
    baseUrl,
    i18n: docsI18n,
    url: (slugs: string[]) => [baseUrl, ...slugs].join("/"),
  };
}

interface PageLocation {
  /** File path inside the collection, e.g. `zh/design/layout.mdx`. */
  path: string;
}

/**
 * Language the content is written in. Not `page.locale`: that is the requested one, also for untranslated
 * pages.
 */
export function getContentLocale(page: PageLocation): string {
  return page.path.split("/", 1)[0];
}
