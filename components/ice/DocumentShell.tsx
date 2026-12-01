// Copyright (c) ZeroC, Inc.

import { ReactElement } from 'react';
import Link from 'next/link';
import { clsx } from 'clsx';

import { PageTypeBadge } from '@/components/ice/PageTypeBadge';
import { PageOutline } from '@/components/ice/PageOutline';
import {
  PageActions,
  type EditLinks,
  type MarkdownLinks
} from '@/components/ice/PageActions';
import type { PageType } from '@/lib/docs-model/nav';
import { Callout } from '@/components/tags/callout';
import { LanguageNotice } from '@/components/ice/LanguageNotice';

interface Heading {
  title?: string;
  id?: string;
  level?: number;
  langs?: string[];
}

interface Crumb {
  title: string;
  href?: string;
}

interface PageLink {
  title: string;
  href: string;
}

interface Pagination {
  /** The languages whose readers get these neighbors. */
  langs: string[];
  prev?: PageLink;
  next?: PageLink;
}

interface DocumentShellProps {
  children: ReactElement[] | ReactElement;
  title?: string;
  description?: string;
  type?: PageType;
  /** By language mapping: the page carries every mapping, and a reader reads theirs. */
  readingTime?: Record<string, string>;
  /** Every language a reader can choose. */
  languages: string[];
  /** The languages the page is written for; absent when it is written for all. */
  writtenFor?: string[];
  headings?: Heading[];
  breadcrumbs?: Crumb[];
  pagination: Pagination[];
  edit: EditLinks;
  markdown: MarkdownLinks;
  showAside?: boolean;
  /** Body layout when the page is not ordinary prose, e.g. "wide". */
  shape?: string;
}

// The one page template every article uses, so a reader can recognize the kind
// of page from its shape alone (Microsoft Learn's most useful property):
//
//   breadcrumb -> title -> reading time -> article
//   with "On this page" and the page's actions pinned to the right. A page
//   whose frontmatter declares a Diátaxis `type` gets a kind badge above its
//   title.
//
// The badge sits above the title rather than beside it: titles here range from
// "Facets" to "Well-Known Objects and Object Adapter Endpoints", and a badge on
// the baseline of a two-line title lands in the wrong place every time.
export const DocumentShell = ({
  children,
  title,
  description,
  type,
  readingTime,
  languages,
  writtenFor,
  headings = [],
  breadcrumbs = [],
  pagination,
  edit,
  markdown,
  showAside = true,
  shape
}: DocumentShellProps) => {
  const toc = headings
    .filter((h) => h && h.id && (h.level === 2 || h.level === 3))
    .map((h) => ({
      id: h.id!,
      title: h.title ?? '',
      level: h.level!,
      langs: h.langs
    }));
  const notWrittenFor = writtenFor
    ? languages.filter((language) => !writtenFor.includes(language))
    : [];

  // The outline keeps to the right edge of the window, as the sidebar keeps to
  // the left, and the article is centered in the space between them. Its width
  // keeps lines of text comfortable to read, and code, tables and diagrams stay
  // within it. A page that is not an essay, such as the front page, is wider.
  return (
    <div className="flex flex-row">
      <div className="min-w-0 grow sm:px-6 md:px-10 lg:px-2">
        <div
          className={clsx(
            'mx-auto contain-inline-size',
            shape === 'wide' ? 'max-w-4xl' : 'max-w-3xl'
          )}
        >
          {breadcrumbs.length > 0 && (
            <nav
              aria-label="Breadcrumb"
              className="mb-5 text-sm text-ink-secondary"
            >
              <ol className="flex flex-wrap items-center gap-1.5">
                {breadcrumbs.map((crumb, i) => (
                  <li key={i} className="flex items-center gap-1.5">
                    {i > 0 && (
                      <span aria-hidden="true" className="text-ink-disabled">
                        /
                      </span>
                    )}
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className="focus-ring-text font-medium text-link transition-colors hover:text-ink"
                      >
                        {crumb.title}
                      </Link>
                    ) : (
                      <span>{crumb.title}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <article>
            {title && (
              <header className="not-prose mb-10">
                {type && (
                  <div className="mb-2">
                    <PageTypeBadge type={type} />
                  </div>
                )}
                <h1 className="text-4xl font-bold tracking-tight text-ink">
                  {title}
                </h1>
                {description && (
                  <p className="mt-3 text-lg text-ink-secondary">
                    {description}
                  </p>
                )}
                {/* "1 min read" under a one-sentence signpost is noise; the time
                earns its place on an article long enough that the reader is
                deciding whether to start now. */}
                {Object.entries(readingTime ?? {})
                  .filter(
                    ([language, text]) =>
                      (!writtenFor || writtenFor.includes(language)) &&
                      Number.parseInt(text, 10) >= 2
                  )
                  .map(([language, text]) => (
                    <p
                      key={language}
                      data-langs={language}
                      className="mt-2 text-xs text-ink-muted"
                    >
                      {text}
                    </p>
                  ))}
              </header>
            )}

            {writtenFor && notWrittenFor.length > 0 && (
              <div data-langs={notWrittenFor.join(' ')}>
                <Callout type="note">
                  <LanguageNotice writtenFor={writtenFor} />
                </Callout>
              </div>
            )}

            {/* The body hides as the outline already does, leaving a reader the
              page is not written for the notice alone. */}
            <div data-langs={writtenFor?.join(' ')}>
              <div
                className="doc-body"
                style={{ counterReset: 'step-counter' }}
              >
                {children}
              </div>
            </div>

            {pagination
              .filter(({ prev, next }) => prev || next)
              .map(({ langs, prev, next }) => (
                <nav
                  key={langs.join(' ')}
                  data-langs={langs.join(' ')}
                  aria-label="Pagination"
                  className="mt-14 flex gap-3 border-t border-hairline pt-5 text-sm"
                >
                  {/* Text links, not cards. A bordered half-width card gives "the next
                page in this section" the same visual weight as the article, which
                is conspicuous on a short page where the card is most of it. */}
                  {prev ? (
                    <Link
                      href={prev.href}
                      className="group min-w-0 flex-1 focus-ring-text"
                    >
                      <div className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                        Previous
                      </div>
                      <div className="mt-0.5 truncate font-medium text-ink transition-colors group-hover:text-link">
                        <span aria-hidden="true">← </span>
                        {prev.title}
                      </div>
                    </Link>
                  ) : (
                    <div className="flex-1" />
                  )}
                  {next ? (
                    <Link
                      href={next.href}
                      className="group min-w-0 flex-1 focus-ring-text text-right"
                    >
                      <div className="text-xs font-semibold tracking-wider text-ink-muted uppercase">
                        Next
                      </div>
                      <div className="mt-0.5 truncate font-medium text-ink transition-colors group-hover:text-link">
                        {next.title}
                        <span aria-hidden="true"> →</span>
                      </div>
                    </Link>
                  ) : (
                    <div className="flex-1" />
                  )}
                </nav>
              ))}
          </article>
        </div>
      </div>

      {/* A long outline scrolls on its own, so the actions under it stay in
          view. */}
      {showAside && (
        <aside className="sticky top-22 ml-6 hidden h-[calc(100vh-7rem)] w-58 shrink-0 flex-col gap-2 xl:flex">
          <PageOutline
            headings={toc}
            languages={languages}
            writtenFor={writtenFor}
          />
          <PageActions edit={edit} markdown={markdown} />
        </aside>
      )}
    </div>
  );
};
