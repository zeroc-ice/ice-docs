// Copyright (c) ZeroC, Inc.
//
// Search of a manual on the archive site, with the archive's own Pagefind index.

import type { Excerpt } from '@/components/ice/Search';
import { ARCHIVE_PAGEFIND_PATH, ARCHIVE_URL } from '@/lib/site';

/** A matching page of an archived manual. */
export interface ArchiveHit {
  title: string;
  /** The page's URL on the archive site, at the section with the most matches. */
  url: string;
  excerpt: Excerpt;
}

/** A page of Pagefind's results, and its sections. */
interface PagefindPage {
  url: string;
  excerpt: string;
  meta: { title: string };
  sub_results: { url: string; excerpt: string; locations: number[] }[];
}

/** The part of Pagefind's API the search uses. */
interface Pagefind {
  options(options: { baseUrl: string }): Promise<void>;
  debouncedSearch(
    query: string,
    options: { filters: { docs: string } }
  ): Promise<{ results: { data(): Promise<PagefindPage> }[] } | null>;
}

let pagefind: Promise<Pagefind> | undefined;

// The index, loaded once, the first time a manual is searched. Its pages' URLs
// are on the archive site.
function loadPagefind(): Promise<Pagefind> {
  pagefind ??= import(
    /* webpackIgnore: true */ `${ARCHIVE_PAGEFIND_PATH}/pagefind.js`
  ).then(async (module: Pagefind) => {
    await module.options({ baseUrl: `${ARCHIVE_URL}/` });
    return module;
  });
  return pagefind;
}

/** The excerpt in Pagefind's HTML, split at its first `<mark>`. */
function excerptOf(html: string): Excerpt {
  const excerpt = { before: '', match: '', after: '' };
  const body = new DOMParser().parseFromString(html, 'text/html').body;
  for (const node of body.childNodes) {
    const text = node.textContent ?? '';
    if (!excerpt.match && node.nodeName === 'MARK') excerpt.match = text;
    else if (excerpt.match) excerpt.after += text;
    else excerpt.before += text;
  }
  return excerpt;
}

/**
 * The top 8 pages matching `query` in the manual whose value of the index's
 * `docs` filter is `docs`, or null when a later search supersedes this one.
 */
export async function searchArchive(
  query: string,
  docs: string
): Promise<ArchiveHit[] | null> {
  const search = await (
    await loadPagefind()
  ).debouncedSearch(query, { filters: { docs } });
  if (!search) return null;
  const pages = await Promise.all(
    search.results.slice(0, 8).map((page) => page.data())
  );
  return pages.map((page) => {
    const section = page.sub_results.reduce(
      (best, sub) =>
        sub.locations.length > best.locations.length ? sub : best,
      { url: page.url, excerpt: page.excerpt, locations: [] }
    );
    return {
      title: page.meta.title,
      url: section.url,
      excerpt: excerptOf(section.excerpt)
    };
  });
}
