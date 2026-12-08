// Copyright (c) ZeroC, Inc.
//
// Build the search index the header's search palette loads.
//
//   node scripts/build-search-index.ts
//
// One JSON file per version under `public/search/`. Runs from
// `prebuild`/`predev`; the output is generated, and git-ignored.
//
// A record is one page. Its headings and the rest of its text are folded into
// blobs rather than becoming records of their own, so a search lists a page
// once however often it matches. The text every mapping sees matches for every
// reader; the text of a mapping's overlay, or of an `{% iflang %}` block of the
// shared text, matches only for the readers of the mappings that see it.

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
import { searchText } from '../lib/search-text.ts';

const OUT = path.join(process.cwd(), 'public', 'search');

/**
 * The strings every language sees, joined, and the rest of each language's,
 * joined.
 */
function splitByLanguage(
  seenBy: { [language: string]: string[] },
  separator: string
) {
  const seen = Object.values(seenBy).map((texts) => new Set(texts));
  const common = new Set(
    [...seen[0]].filter((text) => seen.every((set) => set.has(text)))
  );
  return {
    common: [...common].join(separator),
    rest: Object.fromEntries(
      Object.entries(seenBy)
        .map(([language, texts]): [string, string] => [
          language,
          [...new Set(texts)]
            .filter((text) => !common.has(text))
            .join(separator)
        ])
        .filter(([, joined]) => joined)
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
    const headings: { [language: string]: string[] } = {};
    const body: { [language: string]: string[] } = {};
    for (const language of LANGUAGES) {
      const text = searchText(projectLanguage(source, language));
      headings[language] = text.headings;
      body[language] = text.body;
    }
    const headingKeywords = splitByLanguage(headings, ' · ');
    const bodyText = splitByLanguage(body, '\n');
    records.push({
      t: frontmatter.title,
      d: frontmatter.description ?? '',
      c: crumbFor(nav, page.slug),
      k: frontmatter.type ?? '',
      h: pageHref(version, page.slug),
      x: headingKeywords.common,
      l: headingKeywords.rest,
      b: bodyText.common,
      bl: bodyText.rest,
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
