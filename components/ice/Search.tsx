// Copyright (c) ZeroC, Inc.
'use client';

import {
  type MouseEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from 'react';
import { clsx } from 'clsx';
import { usePathname, useRouter } from 'next/navigation';

import { goToHeading } from '@/components/ice/AnchorScroll';
import { searchArchive } from '@/components/ice/archive-search';
import { isExternalLink } from '@/components/nodes/app-link';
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

/** A line of text, split at a match. */
export interface Excerpt {
  before: string;
  match: string;
  after: string;
}

/** The line of `text` that holds the match of `length` characters at `at`, split at the match. */
function excerptAt(text: string, at: number, length: number): Excerpt {
  const lineStart = text.lastIndexOf('\n', at) + 1;
  const newline = text.indexOf('\n', at);
  const lineEnd = newline === -1 ? text.length : newline;
  return {
    before: text.slice(lineStart, at),
    match: text.slice(at, at + length),
    after: text.slice(at + length, lineEnd)
  };
}

/** A result row: the page, and the text and heading where the query matched. */
interface Hit {
  /** A page on this site, or one of an archived manual, which has no kind. */
  record: Pick<Record, 't' | 'c' | 'h'> & { k?: string };
  excerpt?: Excerpt;
  anchor?: string;
}

/** The end of the text before a match: a few words of lead-in. */
function leadIn(before: string): string {
  const start = before.lastIndexOf(' ', before.length - 40) + 1;
  return (start > 0 ? '…' : '') + before.slice(start);
}

// The highlight on the match of the body hit last opened, which
// `::highlight(search-hit)` in app/globals.css styles. Firefox before 140 and
// Safari before 17.2 have no highlight registry.
const MATCH_HIGHLIGHT = 'search-hit';

// A page's source and its rendering differ in whitespace.
const withoutSpace = (text: string) => text.replace(/\s+/g, '');

// What a block of the index's body text, which lib/search-text.ts collects,
// renders as: a paragraph, a list item, a table cell, a code block, or a code
// block's title.
const BLOCKS = 'p, li, td, th, pre, .code-block';

/**
 * The text on display in each block of the page's body, whitespace left out,
 * with the text node and offset of each character.
 */
function visibleBlocks() {
  const blocks = new Map<
    Element,
    { text: string; positions: [Text, number][] }
  >();
  const range = new Range();
  const walker = document.createTreeWalker(
    document.querySelector('.doc-body')!,
    NodeFilter.SHOW_TEXT
  );
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const element = node.parentElement!.closest(BLOCKS);
    // Text that is not on display, such as another mapping's, has no boxes.
    range.selectNodeContents(node);
    if (!element || range.getClientRects().length === 0) continue;
    const block = blocks.get(element) ?? { text: '', positions: [] };
    blocks.set(element, block);
    for (let i = 0; i < node.data.length; i++) {
      const character = withoutSpace(node.data[i]);
      if (!character) continue;
      block.text += character;
      block.positions.push([node, i]);
    }
  }
  return [...blocks.values()];
}

/**
 * Scrolls to a match in the body text of the page on display, highlights it
 * until the next click or Escape, and moves keyboard focus to the heading above
 * it.
 */
function showMatch({ before, match, after }: Excerpt) {
  const line = withoutSpace(before + match + after);
  const block = visibleBlocks().find(({ text }) => text === line);
  if (!block) return;
  const start = block.positions[withoutSpace(before).length];
  const last = block.positions[withoutSpace(before + match).length - 1];
  const range = new Range();
  range.setStart(...start);
  range.setEnd(last[0], last[1] + 1);

  // The match goes to the middle of its code block, which scrolls sideways,
  // and then to the middle of the window.
  const pre = range.startContainer.parentElement!.closest('pre');
  if (pre) {
    const { left, width } = range.getBoundingClientRect();
    const block = pre.getBoundingClientRect();
    pre.scrollBy({ left: left + width / 2 - block.left - block.width / 2 });
  }
  const { top, height } = range.getBoundingClientRect();
  window.scrollBy({ top: top + height / 2 - window.innerHeight / 2 });
  CSS.highlights?.set(MATCH_HIGHLIGHT, new Highlight(range));
  const listening = new AbortController();
  // In the capture phase, so that the click that opened the hit, which is still
  // on its way up, does not clear it.
  const options = { capture: true, signal: listening.signal };
  const clear = () => {
    CSS.highlights?.delete(MATCH_HIGHLIGHT);
    listening.abort();
  };
  document.addEventListener('click', clear, options);
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Escape') clear();
    },
    options
  );

  // Focus goes where a jump to the section's heading would put it.
  const headings = document.querySelectorAll<HTMLElement>(
    '.doc-body [role="heading"][tabindex]'
  );
  const heading = [...headings].findLast(
    (element) =>
      element.offsetParent !== null &&
      element.compareDocumentPosition(range.startContainer) &
        Node.DOCUMENT_POSITION_FOLLOWING
  );
  heading?.focus({ preventScroll: true });
}

// The match of the body hit being opened, for the palette that mounts with the
// hit's page.
let pendingMatch: Excerpt | undefined;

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

  // The archived manual's matches for a query, under that query.
  const [manual, setManual] = useState<{ query: string; hits: Hit[] }>({
    query: '',
    hits: []
  });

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

  const results = useMemo((): Hit[] => {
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

  // An archived manual's matches follow this site's, and the last row hands the query to the manual's own
  // search page for the rest.
  const manualQuery = query.trim();
  const archived = version.archivedManual;
  useEffect(() => {
    if (!open || !archived || !manualQuery) return;
    let current = true;
    void searchArchive(manualQuery, archived.docs).then((found) => {
      if (!current || !found) return;
      setManual({
        query: manualQuery,
        hits: found.map(({ title, url, excerpt }) => ({
          record: { t: title, c: `${version.title} Manual`, h: url },
          excerpt
        }))
      });
    });
    return () => {
      current = false;
    };
  }, [open, archived, manualQuery, version.title]);

  const hits = [
    ...results,
    ...(manual.query === manualQuery ? manual.hits : [])
  ];
  const manualSearch =
    archived && manualQuery
      ? `${archived.search}?q=${encodeURIComponent(manualQuery)}`
      : undefined;
  const rows = hits.length + (manualSearch ? 1 : 0);
  const manualPending = Boolean(
    archived && manualQuery && manual.query !== manualQuery
  );

  // Opens a result's page: at the matched heading for a heading hit, and at the
  // match for a body hit, whose excerpt comes without an anchor.
  const go = useCallback(
    (href: string, anchor?: string, excerpt?: Excerpt) => {
      // Closed now rather than by the next render, so the page is no longer
      // inert when focus moves to the result, and the opener does not take
      // focus back.
      opener.current = null;
      dialogRef.current!.close();
      setOpen(false);
      setQuery('');
      CSS.highlights?.delete(MATCH_HIGHLIGHT);
      if (anchor) {
        // On this page, the router would scroll to the first heading with the
        // anchor, which may be another mapping's.
        if (href === pathname) goToHeading(anchor);
        else router.push(`${href}#${anchor}`);
      } else if (excerpt && href === pathname) {
        // A jump within the page gets a history entry, as a jump to a heading
        // does, so Back returns to where the reader was.
        history.pushState(null, '', href);
        showMatch(excerpt);
      } else {
        pendingMatch = excerpt;
        router.push(href);
      }
    },
    [router, pathname]
  );

  // The palette mounts with its page, so the page of the body hit being opened
  // is on display.
  useEffect(() => {
    if (pendingMatch) showMatch(pendingMatch);
    pendingMatch = undefined;
  }, []);

  // Selects a result from the arrow keys, and scrolls the list to keep it in view.
  const moveSelection = (i: number) => {
    setSelected(i);
    listRef.current?.children[i]?.scrollIntoView({ block: 'nearest' });
  };

  // Selects the result the pointer moved over. A browser may also report a move
  // when the list scrolls under a resting pointer, which must not take the
  // selection from the arrow keys.
  const pointAt = (i: number, { clientX: x, clientY: y }: MouseEvent) => {
    if (x === pointer.current.x && y === pointer.current.y) return;
    pointer.current = { x, y };
    setSelected(i);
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
              if (selected < rows - 1) moveSelection(selected + 1);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              if (selected > 0) moveSelection(selected - 1);
            } else if (event.key === 'Enter') {
              event.preventDefault();
              const hit = hits[selected];
              if (hit) go(hit.record.h, hit.anchor, hit.excerpt);
              else if (manualSearch) go(manualSearch);
            }
          }}
          placeholder={`Search the ${version.title} documentation…`}
          aria-label="Search query"
          className="w-full border-b border-black/10 bg-transparent px-4 py-3.5 text-base outline-hidden dark:border-white/10"
        />

        <div ref={listRef} className="overflow-y-auto">
          {query &&
            hits.length === 0 &&
            (records === null || !manualPending) && (
              <p className="px-4 py-6 text-sm opacity-60">
                {records === null
                  ? 'Loading the index…'
                  : `No page matches “${query}”.`}
              </p>
            )}

          {hits.map(({ record, excerpt, anchor }, i) => (
            <button
              key={record.h}
              type="button"
              onMouseMove={(event) => pointAt(i, event)}
              onClick={() => go(record.h, anchor, excerpt)}
              className={`flex w-full flex-col items-start gap-0.5 px-4 py-2.5 text-left focus-ring focus-visible:rounded-md ${
                i === selected ? 'bg-blue-600/10' : ''
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={clsx(
                    'font-medium',
                    isExternalLink(record.h) && 'with-arrow'
                  )}
                >
                  {record.t}
                </span>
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
                  {leadIn(excerpt.before)}
                  <mark className="rounded-xs bg-blue-600/25 text-inherit">
                    {excerpt.match}
                  </mark>
                  {/* The clamp only hides what it cuts, which would stay in
                      the result's name. */}
                  {excerpt.after.slice(0, 200)}
                </span>
              )}
            </button>
          ))}

          {manualSearch && (
            <button
              type="button"
              onMouseMove={(event) => pointAt(hits.length, event)}
              onClick={() => go(manualSearch)}
              className={`flex w-full flex-col items-start gap-0.5 border-t border-black/10 px-4 py-2.5 text-left focus-ring focus-visible:rounded-md dark:border-white/10 ${
                selected === hits.length ? 'bg-blue-600/10' : ''
              }`}
            >
              <span className="with-arrow font-medium">
                All {version.title} Manual results for “{manualQuery}”
              </span>
              <span className="text-xs opacity-50">On the archive site</span>
            </button>
          )}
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
