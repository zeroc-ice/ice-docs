// Copyright (c) ZeroC, Inc.
'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { goToHeading } from '@/components/ice/AnchorScroll';
import { useLanguage } from '@/context/state';
import type { DocsVersion } from '@/lib/docs-model/nav';
import type { Heading } from '@/lib/search-text';

interface Record {
  /** Title */
  t: string;
  /** Description */
  d: string;
  /** Crumb, e.g. "Learn Ice › Slice" */
  c: string;
  /** Diátaxis kind */
  k: string;
  /** Href */
  h: string;
  /** Headings every mapping sees */
  x: Heading[];
  /** Headings each mapping sees beyond `x` */
  l: { [language: string]: Heading[] };
  /** Body text every mapping sees, a line per block */
  b: string;
  /** Body text each mapping sees beyond `b` */
  bl: { [language: string]: string };
  /** The languages the page is written for; every language when absent. */
  w?: string[];
}

/** The text around a match, split at the match. */
interface Excerpt {
  before: string;
  match: string;
  after: string;
}

/** The excerpt for the match of `length` characters at `at`, from the line of `text` that holds it. */
function excerptAt(text: string, at: number, length: number): Excerpt {
  const lineStart = text.lastIndexOf('\n', at) + 1;
  const newline = text.indexOf('\n', at);
  const lineEnd = newline === -1 ? text.length : newline;
  // A few words of lead-in; the result clamps what follows the match.
  const start = Math.max(lineStart, text.lastIndexOf(' ', at - 40) + 1);
  return {
    before: (start > lineStart ? '…' : '') + text.slice(start, at),
    match: text.slice(at, at + length),
    after: text.slice(at + length, Math.min(lineEnd, at + length + 200))
  };
}

// Documentation this size is unusable without search. The index is per version and
// fetched the first time the palette opens.
export function Search({ version }: { version: DocsVersion }) {
  const router = useRouter();
  const pathname = usePathname();
  const language = useLanguage();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  // Where the pointer last moved to over the results.
  const pointer = useRef({ x: 0, y: 0 });

  // Cached under its version, rather than cleared when the version changes.
  const [index, setIndex] = useState<{ key: string; pages: Record[] } | null>(
    null
  );
  const records = index?.key === version.path ? index.pages : null;

  // The header controls render only after mount, so `navigator` exists here.
  const hotkey = /mac|iphone|ipad|ipod/i.test(navigator.userAgent)
    ? '⌘K'
    : 'Ctrl+K';

  // ⌘K / Ctrl-K from anywhere. The modal dialog closes itself on Escape.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        opener.current = document.activeElement as HTMLElement;
        setOpen((was) => !was);
        setSelected(0);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Modal, so the dialog sits in the top layer, clear of the header's backdrop
  // filter.
  useEffect(() => {
    const dialog = dialogRef.current!;
    if (!open) {
      dialog.close();
      opener.current?.focus();
      return;
    }
    if (!dialog.open) dialog.showModal();
    inputRef.current?.focus();
    if (records) return;
    fetch(`/search/${version.path}.json`)
      .then((response) => response.json() as Promise<{ pages: Record[] }>)
      .then((data) => setIndex({ key: version.path, pages: data.pages }))
      .catch(() => setIndex({ key: version.path, pages: [] }));
  }, [open, records, version]);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle || !records) return [];
    const scored = [];
    for (const record of records) {
      // The sidebar hides these pages from the reader; so does search.
      if (record.w && !record.w.includes(language)) continue;
      const title = record.t.toLowerCase();
      const heading = [...record.x, ...(record.l[language] ?? [])].find(
        ([text]) => text.toLowerCase().includes(needle)
      );
      // Rank by where the match is: a title beats a heading beats body text.
      // Body hits rank among themselves by how often the query appears.
      let score = 0;
      let bodyMatches = 0;
      let excerpt: Excerpt | undefined;
      let anchor: string | undefined;
      if (title === needle) score = 100;
      else if (title.startsWith(needle)) score = 80;
      else if (title.includes(needle)) score = 60;
      else if (heading) {
        const [text] = heading;
        const at = text.toLowerCase().indexOf(needle);
        score = 40;
        excerpt = excerptAt(text, at, needle.length);
        anchor = heading[1];
      } else if (record.c.toLowerCase().includes(needle)) score = 25;
      else if (record.d.toLowerCase().includes(needle)) score = 20;
      else {
        const body = `${record.b}\n${record.bl[language] ?? ''}`;
        const lowered = body.toLowerCase();
        const at = lowered.indexOf(needle);
        if (at !== -1) {
          score = 10;
          bodyMatches = lowered.split(needle).length - 1;
          excerpt = excerptAt(body, at, needle.length);
        }
      }
      if (score) scored.push({ record, score, bodyMatches, excerpt, anchor });
    }
    return scored
      .sort(
        (a, b) =>
          b.score - a.score ||
          b.bodyMatches - a.bodyMatches ||
          a.record.t.localeCompare(b.record.t)
      )
      .slice(0, 25);
  }, [query, records, language]);

  // Opens a result's page, at the matched heading for a heading hit.
  const go = useCallback(
    (record: Record, anchor?: string) => {
      setOpen(false);
      setQuery('');
      if (!anchor) router.push(record.h);
      // On this page, the router would scroll to the first heading with the
      // anchor, which may be another mapping's.
      else if (record.h === pathname) goToHeading(anchor);
      else router.push(`${record.h}#${anchor}`);
    },
    [router, pathname]
  );

  // Selects a result from the arrow keys, and scrolls the list to keep it in view.
  const moveSelection = (i: number) => {
    setSelected(i);
    listRef.current?.children[i]?.scrollIntoView({ block: 'nearest' });
  };

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          opener.current = event.currentTarget;
          setOpen(true);
          // The results may have changed with the mapping since it closed.
          setSelected(0);
        }}
        className="flex h-8 shrink-0 items-center gap-2 rounded-md border border-black/15 px-2 text-sm opacity-70 focus-ring hover:opacity-100 focus-visible:opacity-100 lg:px-3 dark:border-white/20"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="2" />
          <path
            d="M13.5 13.5 L18 18"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <span className="sr-only lg:not-sr-only">Search</span>
        <kbd className="hidden rounded border border-black/15 px-1 font-[inherit] text-xs leading-4 xl:inline dark:border-white/20">
          {hotkey}
        </kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Search the documentation"
        onClose={() => setOpen(false)}
        onClick={(event) => {
          // The content fills the dialog, so a click on the dialog itself is a
          // click on its backdrop.
          if (event.target === event.currentTarget) setOpen(false);
        }}
        className="mx-auto mt-[12vh] max-h-[70vh] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-lg border border-black/10 bg-white text-inherit shadow-2xl backdrop:bg-black/40 open:flex dark:border-white/10 dark:bg-neutral-900"
      >
        {/* No focus ring: the caret marks focus in the dialog's only text field. */}
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setSelected(0); // a new query starts at the top of its results
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              if (selected < results.length - 1) moveSelection(selected + 1);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              if (selected > 0) moveSelection(selected - 1);
            } else if (event.key === 'Enter') {
              event.preventDefault();
              const result = results[selected];
              if (result) go(result.record, result.anchor);
            }
          }}
          placeholder={`Search the ${version.title} documentation…`}
          aria-label="Search query"
          className="w-full border-b border-black/10 bg-transparent px-4 py-3.5 text-base outline-hidden dark:border-white/10"
        />

        <div ref={listRef} className="overflow-y-auto">
          {query && results.length === 0 && (
            <p className="px-4 py-6 text-sm opacity-60">
              {records === null
                ? 'Loading the index…'
                : `No page matches “${query}”.`}
            </p>
          )}

          {results.map(({ record, excerpt, anchor }, i) => (
            <button
              key={record.h}
              type="button"
              onMouseMove={(event) => {
                // A browser may also report a move when the list scrolls
                // under a resting pointer, which must not take the selection
                // from the arrow keys.
                const { clientX: x, clientY: y } = event;
                if (x === pointer.current.x && y === pointer.current.y) return;
                pointer.current = { x, y };
                setSelected(i);
              }}
              onClick={() => go(record, anchor)}
              className={`flex w-full flex-col items-start gap-0.5 px-4 py-2.5 text-left focus-ring focus-visible:rounded-md ${
                i === selected ? 'bg-blue-600/10' : ''
              }`}
            >
              <span className="flex items-center gap-2">
                <span className="font-medium">{record.t}</span>
                {record.k && (
                  <span className="rounded-full bg-black/5 px-1.5 py-0.5 text-xs tracking-wide uppercase opacity-60 dark:bg-white/10">
                    {record.k}
                  </span>
                )}
              </span>
              {record.c && (
                <span className="text-xs opacity-50">{record.c}</span>
              )}
              {excerpt && (
                <span className="line-clamp-2 text-sm opacity-70">
                  {excerpt.before}
                  <mark className="rounded-xs bg-blue-600/25 text-inherit">
                    {excerpt.match}
                  </mark>
                  {excerpt.after}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex gap-4 border-t border-black/10 px-4 py-2 text-xs opacity-50 dark:border-white/10">
          <span>↑↓ to navigate</span>
          <span>↵ to open</span>
          <span>esc to close</span>
        </div>
      </dialog>
    </>
  );
}
