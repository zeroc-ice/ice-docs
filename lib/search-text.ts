// Copyright (c) ZeroC, Inc.
//
// A page's text for the search index that scripts/build-search-index.ts
// writes: what a reader sees, without the markup.

import type { Node } from '@markdoc/markdoc';

import { parse } from '../markdoc/parse.ts';

const singleLine = (text: string) => text.replace(/\s+/g, ' ').trim();

/** The text under a node, a code span's included. */
function textOf(node: Node): string {
  let text = '';
  for (const child of node.walk()) {
    if (child.type === 'text' || child.type === 'code')
      text += child.attributes.content as string;
    else if (child.type === 'softbreak' || child.type === 'hardbreak')
      text += ' ';
  }
  return singleLine(text);
}

/**
 * The headings of a page's Markdoc source, and the rest of its text: a string
 * per paragraph, list item, table cell, code block, and code block title. A
 * `## See Also` section is left out, since its text is the titles of other
 * pages.
 */
export function searchText(source: string): {
  headings: string[];
  body: string[];
} {
  const headings: string[] = [];
  const body: string[] = [];
  let inSeeAlso = false;
  const visit = (node: Node) => {
    if (node.type === 'heading') {
      const heading = textOf(node);
      inSeeAlso = heading === 'See Also';
      if (!inSeeAlso) headings.push(heading);
    } else if (inSeeAlso) return;
    else if (node.type === 'inline') body.push(textOf(node));
    else if (node.type === 'fence') {
      const { title, content } = node.attributes as {
        title?: string;
        content: string;
      };
      body.push(title ?? '', singleLine(content));
    } else node.children.forEach(visit);
  };
  visit(parse(source));
  return { headings, body: body.filter(Boolean) };
}
