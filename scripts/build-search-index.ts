// Copyright (c) ZeroC, Inc.
//
// Build the search index the header's search palette loads.
//
//   npm run build:search
//
// One JSON file per version under `public/search/`. Runs from
// `prebuild`/`predev`; the output is generated, and git-ignored.
//
// A record is one page. Its headings, each with its anchor, and the rest of its
// text are folded into the record rather than becoming records of their own, so
// a search lists a page once however often it matches. The text every mapping
// sees matches for every reader; the text of a mapping's overlay, or of an
// `{% iflang %}` block of the shared text, matches only for the readers of the
// mappings that see it.

// cspell:words predev

import fs from 'node:fs';
import path from 'node:path';

import {
  listPages,
  readNavigation,
  readPageSources,
  snippetReader,
  writtenFor
} from '../lib/docs-model/content.ts';
import { ICE_VERSIONS } from '../app/ice/versions.ts';
import {
  LANGUAGES,
  pageHref,
  trailTo,
  type NavDoc
} from '../lib/docs-model/nav.ts';
import { projectLanguage } from '../lib/project-language.ts';
import { resolveDocument } from '../lib/docs-model/resolve.ts';
import { searchText, type Heading } from '../lib/search-text.ts';

const OUT = path.join(process.cwd(), 'public', 'search');

/**
 * The items every language sees, and the rest of each language's. Items with
 * the same JSON are one item.
 */
function splitByLanguage<T>(seenBy: { [language: string]: T[] }) {
  const unique = (items: T[]) => [
    ...new Map(items.map((item) => [JSON.stringify(item), item])).values()
  ];
  const seen = Object.values(seenBy).map(
    (items) => new Set(items.map((item) => JSON.stringify(item)))
  );
  const isCommon = (item: T) =>
    seen.every((keys) => keys.has(JSON.stringify(item)));
  return {
    common: unique(Object.values(seenBy)[0]).filter(isCommon),
    rest: Object.fromEntries(
      Object.entries(seenBy)
        .map(([language, items]): [string, T[]] => [
          language,
          unique(items).filter((item) => !isCommon(item))
        ])
        .filter(([, items]) => items.length > 0)
    )
  };
}

/** Where a page sits, for the result's context line: "The Slice Language › User-Defined Types". */
function crumbFor(nav: NavDoc, slug: string): string {
  const trail = trailTo(nav.sidebar, slug);
  return trail
    ? trail
        .slice(0, -1)
        .map((node) => node.title)
        .join(' › ')
    : '';
}

let files = 0;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const version of ICE_VERSIONS) {
  const nav = readNavigation(version);
  const readFile = snippetReader(version);

  const records: object[] = [];
  for (const page of listPages(version)) {
    const { shared, overlays, frontmatter } = readPageSources(page);
    let source: string;
    try {
      source = resolveDocument({ shared: shared ?? '', overlays, readFile });
    } catch (error) {
      throw new Error(`cannot assemble ${version.path}/${page.slug}`, {
        cause: error
      });
    }
    const headings: { [language: string]: Heading[] } = {};
    const body: { [language: string]: string[] } = {};
    for (const language of LANGUAGES) {
      const text = searchText(projectLanguage(source, language));
      headings[language] = text.headings;
      body[language] = text.body;
    }
    const pageHeadings = splitByLanguage(headings);
    const bodyText = splitByLanguage(body);
    records.push({
      t: frontmatter.title,
      d: frontmatter.description ?? '',
      c: crumbFor(nav, page.slug),
      k: frontmatter.type ?? '',
      h: pageHref(version, page.slug),
      x: pageHeadings.common,
      l: pageHeadings.rest,
      b: bodyText.common.join('\n'),
      bl: Object.fromEntries(
        Object.entries(bodyText.rest).map(([language, blocks]) => [
          language,
          blocks.join('\n')
        ])
      ),
      w: writtenFor(page, frontmatter)
    });
  }

  const file = path.join(OUT, `${version.path}.json`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
    JSON.stringify({ version: version.path, pages: records })
  );
  files++;
  const kb = Math.round(fs.statSync(file).size / 1024);
  console.log(`  ${version.path}: ${records.length} pages (${kb} kB)`);
}

console.log(`search index: ${files} file(s) under public/search`);
